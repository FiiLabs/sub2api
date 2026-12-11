// APEXONE-EXT: 双边市场——供给者自助接入的 SQL 实现。
//
// 三类数据：
//  1. supplier_oauth_sessions（迁移 226）——扩展层新表，不进 ent schema。
//  2. accounts.owner_user_id——ent 里有字段，但刻意没暴露到 service.Account 上，
//     所以归属的读写都在这里用 raw SQL 完成（理由见 service/supplier_onboarding.go）。
//  3. supplier_agreement_acceptances（228）与 supplier_account_origins（230）——
//     两张追加式的证据表，同样是扩展层新表。
package repository

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	dbent "github.com/Wei-Shaw/sub2api/ent"
	"github.com/Wei-Shaw/sub2api/internal/domain"
	"github.com/Wei-Shaw/sub2api/internal/service"
)

// supplierOnboardingSessionCleanupDefaultLimit 单轮清理最多删多少条过期会话。
const supplierOnboardingSessionCleanupDefaultLimit = 1000

// supplierOnboardingStateScanDefaultLimit 单轮按状态扫描最多取多少个账号。
//
// 有上限是因为观察期任务每扫到一个账号就可能打一次上游探测；一轮扫出几千个号、
// 同时探测，烧的是**供给者自己**的额度。宁可分几轮扫完。
const supplierOnboardingStateScanDefaultLimit = 200

type supplierOnboardingRepository struct {
	client *dbent.Client
}

// NewSupplierOnboardingRepository 构造自助接入仓储。
func NewSupplierOnboardingRepository(client *dbent.Client) service.SupplierOnboardingRepository {
	return &supplierOnboardingRepository{client: client}
}

// supplierOAuthSessionInsertSQL 落一条待兑换会话。
//
// account_id 走 NULLIF($8, 0)：service 侧用 0 表示「接入会话」（Go 里没有可空整数
// 又不想为一个字段引入指针），库里存 NULL。转换只此一处，两侧各自用自己顺手的
// 表示法，而不是让 0 这个哨兵值渗进 SQL——领取语句的 IS NOT DISTINCT FROM
// 依赖的是 NULL 语义，不是 0。
const supplierOAuthSessionInsertSQL = `
INSERT INTO supplier_oauth_sessions (
    session_id, user_id, platform, state, code_verifier, scope, expires_at, account_id, created_at, updated_at
)
VALUES ($1, $2, $3, $4, $5, $6, $7, NULLIF($8::bigint, 0), NOW(), NOW())`

// supplierOAuthSessionClaimSQL 原子领取一条会话。
//
// 四个 WHERE 条件（归属人、会话种类、未消费、未过期）和「打上消费标记」必须在同一条
// 语句里完成，否则并发重放会让两个请求都通过检查、同一个授权码被兑换两次、建出两个账号。
// 拿不到行就是拿不到，调用方不需要知道是四个条件里的哪一个没满足。
//
// `account_id IS NOT DISTINCT FROM NULLIF($3, 0)` 是会话种类那一条：NULL 与 NULL 相等、
// NULL 与任何数不等，于是一条为账号 N 发起的重新授权会话换不出新号，一条接入会话也
// 修不了 N。放进 WHERE 而不是领取之后再校验——后者是一句可以被重构顺手删掉的 if，
// 而这里删掉就没有行返回。
const supplierOAuthSessionClaimSQL = `
UPDATE supplier_oauth_sessions
SET consumed_at = NOW(), updated_at = NOW()
WHERE session_id = $1
  AND user_id = $2
  AND account_id IS NOT DISTINCT FROM NULLIF($3::bigint, 0)
  AND consumed_at IS NULL
  AND expires_at > NOW()
RETURNING session_id, user_id, platform, state, code_verifier, scope, expires_at, created_at, COALESCE(account_id, 0)`

// supplierOAuthSessionReleaseSQL 退回一条已领取的会话。不动 expires_at：退回不续期。
const supplierOAuthSessionReleaseSQL = `
UPDATE supplier_oauth_sessions
SET consumed_at = NULL, updated_at = NOW()
WHERE session_id = $1
  AND user_id = $2
  AND consumed_at IS NOT NULL
  AND expires_at > NOW()`

const supplierOAuthSessionCountPendingSQL = `
SELECT COUNT(*)
FROM supplier_oauth_sessions
WHERE user_id = $1 AND consumed_at IS NULL AND expires_at > NOW()`

// supplierOAuthSessionDeleteExpiredSQL 只删「过期且从未被消费」的行。
//
// 已消费的行留着：它们是「这个账号是谁在什么时候挂上来的」的唯一证据，
// 出了归属纠纷要靠它对账。留存清理是独立的一刀，不混在过期清理里。
const supplierOAuthSessionDeleteExpiredSQL = `
DELETE FROM supplier_oauth_sessions
WHERE id IN (
    SELECT id FROM supplier_oauth_sessions
    WHERE consumed_at IS NULL AND expires_at <= NOW()
    ORDER BY id
    LIMIT $1
)`

func (r *supplierOnboardingRepository) CreateSession(ctx context.Context, session *service.SupplierOAuthSession) error {
	if session == nil {
		return fmt.Errorf("session cannot be nil")
	}
	_, err := r.client.ExecContext(ctx, supplierOAuthSessionInsertSQL,
		session.SessionID, session.UserID, session.Platform,
		session.State, session.CodeVerifier, session.Scope, session.ExpiresAt,
		session.AccountID)
	if err != nil {
		return fmt.Errorf("insert supplier oauth session: %w", err)
	}
	return nil
}

func (r *supplierOnboardingRepository) ClaimSession(ctx context.Context, sessionID string, userID, accountID int64) (*service.SupplierOAuthSession, error) {
	rows, err := r.client.QueryContext(ctx, supplierOAuthSessionClaimSQL, sessionID, userID, accountID)
	if err != nil {
		return nil, fmt.Errorf("claim supplier oauth session: %w", err)
	}
	defer func() { _ = rows.Close() }()

	if !rows.Next() {
		if err := rows.Err(); err != nil {
			return nil, fmt.Errorf("claim supplier oauth session: %w", err)
		}
		return nil, service.ErrSupplierOAuthSessionInvalid
	}

	var session service.SupplierOAuthSession
	if err := rows.Scan(
		&session.SessionID, &session.UserID, &session.Platform,
		&session.State, &session.CodeVerifier, &session.Scope,
		&session.ExpiresAt, &session.CreatedAt, &session.AccountID,
	); err != nil {
		return nil, fmt.Errorf("scan supplier oauth session: %w", err)
	}
	return &session, rows.Err()
}

func (r *supplierOnboardingRepository) ReleaseSession(ctx context.Context, sessionID string, userID int64) error {
	if _, err := r.client.ExecContext(ctx, supplierOAuthSessionReleaseSQL, sessionID, userID); err != nil {
		return fmt.Errorf("release supplier oauth session: %w", err)
	}
	return nil
}

func (r *supplierOnboardingRepository) CountPendingSessions(ctx context.Context, userID int64) (int, error) {
	rows, err := r.client.QueryContext(ctx, supplierOAuthSessionCountPendingSQL, userID)
	if err != nil {
		return 0, fmt.Errorf("count pending supplier oauth sessions: %w", err)
	}
	defer func() { _ = rows.Close() }()

	var count int
	if rows.Next() {
		if err := rows.Scan(&count); err != nil {
			return 0, fmt.Errorf("scan pending session count: %w", err)
		}
	}
	return count, rows.Err()
}

func (r *supplierOnboardingRepository) DeleteExpiredSessions(ctx context.Context, limit int) (int64, error) {
	if limit <= 0 {
		limit = supplierOnboardingSessionCleanupDefaultLimit
	}
	result, err := r.client.ExecContext(ctx, supplierOAuthSessionDeleteExpiredSQL, limit)
	if err != nil {
		return 0, fmt.Errorf("delete expired supplier oauth sessions: %w", err)
	}
	affected, err := result.RowsAffected()
	if err != nil {
		return 0, nil
	}
	return affected, nil
}

// supplierAccountSetOwnerSQL 写归属。
//
// `AND owner_user_id IS NULL` 让这条语句只能把自营账号变成供给账号，永远不能把
// 一个已经属于 A 的账号改成属于 B。归属是钱的去向，改归属必须是一次显式的运营动作，
// 不能是某条接入路径的副作用。
const supplierAccountSetOwnerSQL = `
UPDATE accounts
SET owner_user_id = $2, updated_at = NOW()
WHERE id = $1 AND owner_user_id IS NULL AND deleted_at IS NULL`

const supplierAccountGetOwnerSQL = `
SELECT COALESCE(owner_user_id, 0)
FROM accounts
WHERE id = $1 AND deleted_at IS NULL`

const supplierAccountListByOwnerSQL = `
SELECT id
FROM accounts
WHERE owner_user_id = $1 AND deleted_at IS NULL
ORDER BY id DESC`

// supplierAccountCountByOwnerSQL 数某人名下还活着的供给账号。
//
// 口径与 supplierAccountListByOwnerSQL 一字不差（同样的 WHERE），刻意如此：
// 供给者仪表盘上看到的号数就是这道闸数出来的数。两者若不同口径，会出现
// 「我明明只有 3 个号，它说我到 5 个上限了」这种他无法自查的拒绝。
const supplierAccountCountByOwnerSQL = `
SELECT COUNT(*)
FROM accounts
WHERE owner_user_id = $1 AND deleted_at IS NULL`

// supplierActiveSupplyCountByPlatformSQL 数当前可调度的共享账号，按平台分组。
//
// schedulable = TRUE 是刻意的：观察期里 pending_review 的号 schedulable=false，
// 它还没在供货，不该被算进「当前活跃供给」——供需平衡门比的是真正在扛流量的容量。
const supplierActiveSupplyCountByPlatformSQL = `
SELECT platform, COUNT(*)
FROM accounts
WHERE owner_user_id IS NOT NULL AND deleted_at IS NULL AND schedulable = TRUE
GROUP BY platform`

// supplierAccountListByStateSQL 按接入状态列出供给账号。
//
// extra 的键名与「状态缺失时算 pending_review」这条兜底规则都从 service 侧的常量
// 拼进来，而不是在 SQL 里再写一遍字面量：这两处一旦漂移，症状是观察期任务扫不到
// 任何账号——一个完全静默的失效。拼接的是包内常量，不是任何外部输入。
var supplierAccountListByStateSQL = fmt.Sprintf(`
SELECT id
FROM accounts
WHERE deleted_at IS NULL
  AND owner_user_id IS NOT NULL
  AND COALESCE(NULLIF(extra->>'%s', ''), '%s') = $1
ORDER BY id
LIMIT $2`, service.SupplyStateExtraKey, service.SupplyStatePendingReview)

// supplierAccountListIdleActiveSQL 列出「已入池、但长期没接过单」的供给账号。
//
// # 后半段那三个条件是这条查询的全部要点
//
//	AND (rate_limit_reset_at ...)   限流中
//	AND (overload_until ...)        上游过载中
//	AND (temp_unschedulable_until ...) 临时不可调度中
//
// 它们排除的恰恰是**正忙**的号。这不是性能优化，是判据本身：额度被打满（429）
// 意味着这个订阅确实在被使用，那是供给成功的证据，不是失效的证据。把它们探一遍
// 只会得到一次必然的失败，然后按失败计数把一个干得最多的号摘掉——
// 「干得越多越先被停」是这个功能唯一不能犯的错。
//
// 同理 `status = 'active'`：已经是错误态的号不必再探（凭证失效那条路已经把它停了），
// 再戳一次只会把一句写明原因的 ErrorMessage 覆盖成一句更含糊的探测失败。
//
// `last_used_at IS NULL` 必须算作闲置：一个入池后**从未**被派过单的号是这里最该
// 被查的那一类——它的问题永远不会通过真实流量暴露。刚 promote 的号不会因此被立刻
// 探到，节流由 service 侧的 SupplyIdleProbeAtExtraKey / SupplyProbeAtExtraKey 兜住
// （见 supplier_lifecycle_service.go 的 shouldIdleProbe），不在这条 SQL 里。
var supplierAccountListIdleActiveSQL = fmt.Sprintf(`
SELECT id
FROM accounts
WHERE deleted_at IS NULL
  AND owner_user_id IS NOT NULL
  AND schedulable = TRUE
  AND status = '%s'
  AND COALESCE(NULLIF(extra->>'%s', ''), '%s') = '%s'
  AND (last_used_at IS NULL OR last_used_at < $1)
  AND (rate_limit_reset_at IS NULL OR rate_limit_reset_at <= NOW())
  AND (overload_until IS NULL OR overload_until <= NOW())
  AND (temp_unschedulable_until IS NULL OR temp_unschedulable_until <= NOW())
ORDER BY id
LIMIT $2`,
	service.StatusActive,
	service.SupplyStateExtraKey, service.SupplyStatePendingReview, service.SupplyStateActive)

// supplierAccountListOrphanedSQL 列出「归属人已经不可用、号却还在供货」的账号。
//
// 不可用的两种形态都必须查，而且都不体现在 accounts 行上：
//   - `u.deleted_at IS NOT NULL`：用户注销。本仓的销号是**软删**（user_repo.deleteUser
//     只清认证身份再走 mixin 的软删），所以 accounts.owner_user_id 上那条
//     `ON DELETE SET NULL` 一次也不会触发——这正是"注销后号还在跑"的成因。
//   - `u.status <> 'active'`：用户被停用（含内容风控自动封禁）。
//
// 最后一个条件是**降噪**，不是判据：已经 retired 且不可调度的号无事可做，再返回它们
// 只会让每一轮扫描重复处理同一批历史行。两个条件用 OR 而不是 AND——一个
// state=retired 却仍然 schedulable 的号是最危险的那种（它在接单），必须被扫到。
//
// 状态字面量与 extra 键名从 service 常量拼进来，理由同 supplierAccountListByStateSQL：
// 漂移了不会报错，只会让这条闸静默失效。拼的全是包内常量，不是外部输入。
var supplierAccountListOrphanedSQL = fmt.Sprintf(`
SELECT a.id
FROM accounts a
JOIN users u ON u.id = a.owner_user_id
WHERE a.deleted_at IS NULL
  AND a.owner_user_id IS NOT NULL
  AND (u.deleted_at IS NOT NULL OR u.status <> '%s')
  AND (
        a.schedulable = TRUE
        OR COALESCE(NULLIF(a.extra->>'%s', ''), '%s') <> '%s'
      )
ORDER BY a.id
LIMIT $1`,
	domain.StatusActive,
	service.SupplyStateExtraKey, service.SupplyStatePendingReview, service.SupplyStateRetired)

// supplierAccountScrubCredentialsSQL 抹掉凭证并把行标成已解绑。
//
// `credentials = '{}'` 而不是 NULL：这一列在 ent 里是非空 JSON，写 NULL 会让任何
// 还在读它的代码路径拿到一个 nil map 之外的东西（扫描期的 sql.Null 处理、
// mapper 里的类型断言），空对象则处处都能安全地读成"没有凭证"。
//
// 三个 WHERE 条件里 `owner_user_id = $2` 是要紧的那个：它让这条语句在任何调用点上
// 都只能抹掉调用者自己的号。上层已经查过归属了，这里再查一遍是因为两次之间隔着
// 一次网络往返——归属在那期间变了，没有这个条件就会抹错人。
//
// schedulable 也在这里再压一次。上层已经先调过 SetSchedulable（那条路还会清调度
// 快照、发事件，这条 SQL 做不到，所以不能省），这里只是保证「凭证没了但还标着
// 可调度」这个状态一秒钟都不存在。
//
// 状态字面量与 extra 键名从 service 常量拼进来，同本文件其它语句。
var supplierAccountScrubCredentialsSQL = fmt.Sprintf(`
UPDATE accounts
SET credentials = '{}'::jsonb,
    extra = COALESCE(extra, '{}'::jsonb) || jsonb_build_object(
        '%s', '%s',
        '%s', to_char(NOW() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
    ),
    schedulable = FALSE,
    updated_at = NOW()
WHERE id = $1
  AND owner_user_id = $2
  AND deleted_at IS NULL`,
	service.SupplyStateExtraKey, service.SupplyStateRetired,
	service.SupplyDetachedAtExtraKey)

// supplierAccountApplyReauthSQL 原地换掉一个供给账号的凭证，并合并一批 extra 键。
//
// 必须是一条语句：拆成「先写凭证再写 extra」会留下一个窗口，窗口里凭证已经是新的、
// 观察期计数还是旧的——而那正是下一轮探测会读到的状态（它会拿一个刚换过的号
// 去对一份属于上一份凭证的连续成功计数）。
//
// credentials 用 `=` 整体替换而不是 `||` 合并：旧的 access_token / refresh_token
// 必须消失。合并的语义是「新的覆盖同名键」，而上一份凭证里可能有这一份没有的键
// （比如上次授权给了 refresh_token、这次没给），那些残留会让刷新走到一份
// 已经作废的 token 上。整体替换是唯一能保证「这个号现在只持有这一份凭证」的写法。
//
// extra 用 `||` 合并：这里要改的只是观察期那几个键，而同一个 extra 里还放着
// 供给者自己设的每日上限、接入状态。整体替换会把它们一起抹掉。
//
// `owner_user_id = $2` 进 WHERE，理由与 supplierAccountScrubCredentialsSQL 一字不差：
// 上层已经查过归属（getOwnedAccount），但那次查与这次写之间隔着一次网络往返。
//
// 刻意**不碰** status / schedulable：那两样要发调度变更事件、同步调度快照，
// 这条 raw SQL 做不到，所以由 accountRepo 的 ClearError / SetSchedulable 单独改。
// 分工同 DetachAccount 里 SetSchedulable 与 ScrubAccountCredentials 的关系。
const supplierAccountApplyReauthSQL = `
UPDATE accounts
SET credentials = $3::jsonb,
    extra       = COALESCE(extra, '{}'::jsonb) || $4::jsonb,
    updated_at  = NOW()
WHERE id = $1
  AND owner_user_id = $2
  AND deleted_at IS NULL`

// 按上游身份键找已存在的账号。每个键一条写死的语句，**键名不拼进 SQL**。
//
// 为什么不写成一条 `credentials->>$2 = $3` 的通用语句：那样键名就成了运行期数据，
// 一个拼错的键会静默地永远查不到任何行——查重于是变成一个恒真的放行闸，而症状
// （重复的号悄悄进池）要到对账时才看得见。写死成几条，键名错了是编译期的事。
//
// 三条共同约束：
//   - **不限 owner**：同一个上游订阅被另一个供给者提交过同样必须拒绝——那正是
//     「一号两卖」的形态，两边都会按同一份额度计分成。
//   - **不限 schedulable**：一个挂着但停用的号仍然占着这个身份。
//   - **不限接入状态**：已下线（retired）的号也算占着——它随时能被主人重新挂回来。
const supplierAccountFindByAccountUUIDSQL = `
SELECT id
FROM accounts
WHERE deleted_at IS NULL
  AND platform = $1
  AND credentials->>'account_uuid' = $2
LIMIT 1`

// 邮箱比对大小写不敏感：上游对 Foo@x.com 与 foo@x.com 是同一个账号，
// 按字节比会让改一下大小写就能把同一份订阅再挂一遍。
const supplierAccountFindByEmailSQL = `
SELECT id
FROM accounts
WHERE deleted_at IS NULL
  AND platform = $1
  AND LOWER(credentials->>'email_address') = LOWER($2)
LIMIT 1`

// OpenAI 去重（凭证键名与 Claude 不同：chatgpt_account_id / email）。
// platform=$1 已把跨平台误命中挡在外面（OpenAI 号 platform='openai'）。
const supplierAccountFindByChatGPTAccountIDSQL = `
SELECT id
FROM accounts
WHERE deleted_at IS NULL
  AND platform = $1
  AND credentials->>'chatgpt_account_id' = $2
LIMIT 1`

const supplierAccountFindByOpenAIEmailSQL = `
SELECT id
FROM accounts
WHERE deleted_at IS NULL
  AND platform = $1
  AND LOWER(credentials->>'email') = LOWER($2)
LIMIT 1`

// supplierAccountFindByRelayEndpointSQL 中转账号查重（M7）。
//
// 键是 (base_url, api_key) 组合而不是单独的 key：同一把 key 在两个不同端点
// 上是两份供给（转售商常这么发），同一个端点配两把 key 也是（限速分片）。
// 刻意**不**限定 type='apikey'：credentials 里同时有这两个键的只有 apikey
// 账号，而多一个条件就多一个「新类型忘了改这里」的静默放行位。
const supplierAccountFindByRelayEndpointSQL = `
SELECT id
FROM accounts
WHERE deleted_at IS NULL
  AND platform = $1
  AND credentials->>'base_url' = $2
  AND credentials->>'api_key' = $3
LIMIT 1`

func (r *supplierOnboardingRepository) FindAccountIDByRelayEndpoint(ctx context.Context, platform, baseURL, apiKey string) (int64, error) {
	if strings.TrimSpace(baseURL) == "" || strings.TrimSpace(apiKey) == "" {
		return 0, nil
	}
	rows, err := r.client.QueryContext(ctx, supplierAccountFindByRelayEndpointSQL, platform, baseURL, apiKey)
	if err != nil {
		return 0, fmt.Errorf("find account by relay endpoint: %w", err)
	}
	defer func() { _ = rows.Close() }()
	if !rows.Next() {
		return 0, rows.Err()
	}
	var id int64
	if err := rows.Scan(&id); err != nil {
		return 0, err
	}
	return id, rows.Err()
}

func (r *supplierOnboardingRepository) SetAccountOwner(ctx context.Context, accountID int64, userID int64) error {
	result, err := r.client.ExecContext(ctx, supplierAccountSetOwnerSQL, accountID, userID)
	if err != nil {
		return fmt.Errorf("set account owner: %w", err)
	}
	affected, err := result.RowsAffected()
	if err != nil {
		// 驱动不报行数时不能假定失败——语句本身已经成功了。
		return nil
	}
	if affected == 0 {
		return fmt.Errorf("account %d is missing or already owned", accountID)
	}
	return nil
}

func (r *supplierOnboardingRepository) ScrubAccountCredentials(ctx context.Context, accountID int64, userID int64) error {
	result, err := r.client.ExecContext(ctx, supplierAccountScrubCredentialsSQL, accountID, userID)
	if err != nil {
		return fmt.Errorf("scrub supply account credentials: %w", err)
	}
	affected, err := result.RowsAffected()
	if err != nil {
		// 驱动不报行数——语句本身已经成功了，不能倒过来当成没抹掉。
		return nil
	}
	if affected == 0 {
		// 号不存在、不是他的、或已经被删。三种情况对调用方是同一个回答，
		// 理由同 ErrSupplierAccountNotFound 本身。
		return service.ErrSupplierAccountNotFound
	}
	return nil
}

func (r *supplierOnboardingRepository) ApplyReauthCredentials(
	ctx context.Context, accountID int64, userID int64, credentials map[string]any, extra map[string]any,
) error {
	if len(credentials) == 0 {
		// 空凭证会把号写成一个「存在但一定用不了」的壳，且不可逆——上一份凭证
		// 在同一条语句里就被覆盖掉了。这是调用方的 bug，不是一种可以兜底的输入。
		return fmt.Errorf("apply reauth credentials requires credentials")
	}
	credentialsJSON, err := json.Marshal(credentials)
	if err != nil {
		return fmt.Errorf("marshal reauth credentials: %w", err)
	}
	// extra 为空时也要给一个合法的 jsonb：`|| NULL` 会让整个 extra 变成 NULL，
	// 把这个号的接入状态和每日上限一起抹掉。空对象合并是恒等操作。
	if extra == nil {
		extra = map[string]any{}
	}
	extraJSON, err := json.Marshal(extra)
	if err != nil {
		return fmt.Errorf("marshal reauth extra: %w", err)
	}

	result, err := r.client.ExecContext(ctx, supplierAccountApplyReauthSQL,
		accountID, userID, string(credentialsJSON), string(extraJSON))
	if err != nil {
		return fmt.Errorf("apply supply account reauth credentials: %w", err)
	}
	affected, err := result.RowsAffected()
	if err != nil {
		// 驱动不报行数时不能倒过来当成没写——语句本身已经成功了。
		return nil
	}
	if affected == 0 {
		// 号不存在、不是他的、或已经被删。三种情况对调用方是同一个回答，
		// 理由同 ErrSupplierAccountNotFound 本身。
		return service.ErrSupplierAccountNotFound
	}
	return nil
}

func (r *supplierOnboardingRepository) GetAccountOwner(ctx context.Context, accountID int64) (int64, error) {
	rows, err := r.client.QueryContext(ctx, supplierAccountGetOwnerSQL, accountID)
	if err != nil {
		return 0, fmt.Errorf("get account owner: %w", err)
	}
	defer func() { _ = rows.Close() }()

	if !rows.Next() {
		if err := rows.Err(); err != nil {
			return 0, fmt.Errorf("get account owner: %w", err)
		}
		return 0, service.ErrSupplierAccountNotFound
	}
	var ownerID int64
	if err := rows.Scan(&ownerID); err != nil {
		return 0, fmt.Errorf("scan account owner: %w", err)
	}
	return ownerID, rows.Err()
}

func (r *supplierOnboardingRepository) ListAccountIDsByOwner(ctx context.Context, userID int64) ([]int64, error) {
	rows, err := r.client.QueryContext(ctx, supplierAccountListByOwnerSQL, userID)
	if err != nil {
		return nil, fmt.Errorf("list accounts by owner: %w", err)
	}
	defer func() { _ = rows.Close() }()

	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, fmt.Errorf("scan owned account id: %w", err)
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}

func (r *supplierOnboardingRepository) CountAccountsByOwner(ctx context.Context, userID int64) (int, error) {
	if userID <= 0 {
		// 0 会匹配不到任何行（owner_user_id 要么是正数要么是 NULL），但让它走一趟
		// 数据库只会把一个调用方的 bug 变成一个看起来正常的 0。
		return 0, fmt.Errorf("count accounts by owner requires a user id")
	}
	return r.countOne(ctx, supplierAccountCountByOwnerSQL, "count accounts by owner", userID)
}

// CountActiveSupplyAccounts 数当前可调度的共享账号数，按平台分组（供需平衡门用）。
//
// 读失败返回错误，让 supply_demand_balance.go 按 fail-open 放行——这道门读不到
// 供给数时正确的动作是放行，而不是拿一个空 map（会被当成「供给为 0」）去比。
func (r *supplierOnboardingRepository) CountActiveSupplyAccounts(ctx context.Context) (map[string]int, error) {
	rows, err := r.client.QueryContext(ctx, supplierActiveSupplyCountByPlatformSQL)
	if err != nil {
		return nil, fmt.Errorf("count active supply accounts: %w", err)
	}
	defer rows.Close()

	counts := make(map[string]int)
	for rows.Next() {
		var platform string
		var n int
		if err := rows.Scan(&platform, &n); err != nil {
			return nil, fmt.Errorf("scan active supply count: %w", err)
		}
		counts[platform] = n
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate active supply counts: %w", err)
	}
	return counts, nil
}

// supplierContributorEarningsSumSQL 累计贡献者入账。history_credit 只增不减，
// 是「平台累计给贡献者记了多少收益」最直接的口径。
const supplierContributorEarningsSumSQL = `
SELECT COALESCE(SUM(history_credit), 0)::double precision
FROM supplier_credits`

// SumContributorEarnings 累计贡献者入账（首页美化数据用）。
func (r *supplierOnboardingRepository) SumContributorEarnings(ctx context.Context) (float64, error) {
	rows, err := r.client.QueryContext(ctx, supplierContributorEarningsSumSQL)
	if err != nil {
		return 0, fmt.Errorf("sum contributor earnings: %w", err)
	}
	defer rows.Close()

	var total float64
	if rows.Next() {
		if err := rows.Scan(&total); err != nil {
			return 0, fmt.Errorf("scan contributor earnings: %w", err)
		}
	}
	if err := rows.Err(); err != nil {
		return 0, fmt.Errorf("iterate contributor earnings: %w", err)
	}
	return total, nil
}

// countOne 跑一条只回一个整数的查询。
//
// 抽出来是因为「没有行」这个分支在计数语句上必须返回 0 而不是错误——COUNT(*) 永远
// 有一行，走到那个分支说明驱动层出了别的问题，但把它做成错误会让一道闸在数据库
// 抖动时**拒绝所有人**。三个 COUNT 各写一遍这个判断，迟早写岔一个。
func (r *supplierOnboardingRepository) countOne(ctx context.Context, query, what string, args ...any) (int, error) {
	rows, err := r.client.QueryContext(ctx, query, args...)
	if err != nil {
		return 0, fmt.Errorf("%s: %w", what, err)
	}
	defer func() { _ = rows.Close() }()

	var count int
	if rows.Next() {
		if err := rows.Scan(&count); err != nil {
			return 0, fmt.Errorf("scan %s: %w", what, err)
		}
	}
	return count, rows.Err()
}

func (r *supplierOnboardingRepository) ListAccountIDsBySupplyState(ctx context.Context, state string, limit int) ([]int64, error) {
	if state == "" {
		return nil, nil
	}
	if limit <= 0 {
		limit = supplierOnboardingStateScanDefaultLimit
	}
	rows, err := r.client.QueryContext(ctx, supplierAccountListByStateSQL, state, limit)
	if err != nil {
		return nil, fmt.Errorf("list accounts by supply state: %w", err)
	}
	defer func() { _ = rows.Close() }()

	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, fmt.Errorf("scan supply state account id: %w", err)
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}

// ListIdleActiveSupplyAccountIDs 列出已入池但在 idleBefore 之后没接过单的供给账号 id。
func (r *supplierOnboardingRepository) ListIdleActiveSupplyAccountIDs(
	ctx context.Context, idleBefore time.Time, limit int,
) ([]int64, error) {
	// 零值时间会让 `last_used_at < $1` 只剩 NULL 那一支命中，看起来"能跑"但语义
	// 完全不是调用方要的（只扫从未用过的号）。拒绝比默默降级好。
	if idleBefore.IsZero() {
		return nil, fmt.Errorf("list idle active supply accounts: zero idleBefore")
	}
	if limit <= 0 {
		limit = supplierOnboardingStateScanDefaultLimit
	}
	rows, err := r.client.QueryContext(ctx, supplierAccountListIdleActiveSQL, idleBefore, limit)
	if err != nil {
		return nil, fmt.Errorf("list idle active supply accounts: %w", err)
	}
	defer func() { _ = rows.Close() }()

	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, fmt.Errorf("scan idle active supply account id: %w", err)
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}

func (r *supplierOnboardingRepository) ListAccountIDsWithUnavailableOwner(ctx context.Context, limit int) ([]int64, error) {
	if limit <= 0 {
		limit = supplierOnboardingStateScanDefaultLimit
	}
	rows, err := r.client.QueryContext(ctx, supplierAccountListOrphanedSQL, limit)
	if err != nil {
		return nil, fmt.Errorf("list accounts with unavailable owner: %w", err)
	}
	defer func() { _ = rows.Close() }()

	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, fmt.Errorf("scan orphaned account id: %w", err)
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}

// ============================================================================
// 协议同意记录（迁移 228）。
// ============================================================================

// supplierAgreementInsertSQL 记一次同意。
//
// ON CONFLICT DO NOTHING 而不是 DO UPDATE：唯一索引是 (user_id, version)，冲突意味着
// 这个人已经同意过这一版了。保留**最早**那一行是刻意的——那是他真正做出决定的时刻，
// 后面几次不过是重复点击或者刷新页面。用 DO UPDATE 覆盖时间戳，等于每刷新一次就把
// 证据往后挪一次，最后留下的是一个和决定无关的时刻。
const supplierAgreementInsertSQL = `
INSERT INTO supplier_agreement_acceptances (user_id, version, accepted_at, ip, user_agent, created_at)
VALUES ($1, $2, NOW(), NULLIF($3, ''), NULLIF($4, ''), NOW())
ON CONFLICT (user_id, version) DO NOTHING`

// supplierAgreementFindSQL 精确版本查询——门禁比对的就是它。
const supplierAgreementFindSQL = `
SELECT user_id, version, accepted_at, COALESCE(ip, ''), COALESCE(user_agent, '')
FROM supplier_agreement_acceptances
WHERE user_id = $1 AND version = $2
LIMIT 1`

// supplierAgreementLatestSQL 最近一次同意，用于在界面上区分「没同意过」与「同意的是旧版」。
//
// 按 accepted_at 排序，同刻再按 id：两条同一秒的记录在翻页/展示间换位是小事，
// 但一个不确定的 ORDER BY 会让同一个页面刷两次显示不同的版本号。
const supplierAgreementLatestSQL = `
SELECT user_id, version, accepted_at, COALESCE(ip, ''), COALESCE(user_agent, '')
FROM supplier_agreement_acceptances
WHERE user_id = $1
ORDER BY accepted_at DESC, id DESC
LIMIT 1`

func (r *supplierOnboardingRepository) RecordAgreementAcceptance(ctx context.Context, acceptance *service.SupplierAgreementAcceptance) error {
	if acceptance == nil {
		return fmt.Errorf("acceptance cannot be nil")
	}
	if acceptance.UserID <= 0 || strings.TrimSpace(acceptance.Version) == "" {
		// 空版本号会插出一条谁也解释不了的记录：它既不匹配任何一版协议，
		// 又会被 LatestAgreementAcceptance 当成"他最近同意的版本"显示出来。
		return fmt.Errorf("acceptance requires a user and a version")
	}
	_, err := r.client.ExecContext(ctx, supplierAgreementInsertSQL,
		acceptance.UserID, strings.TrimSpace(acceptance.Version), acceptance.IP, acceptance.UserAgent)
	if err != nil {
		return fmt.Errorf("record supplier agreement acceptance: %w", err)
	}
	return nil
}

func (r *supplierOnboardingRepository) FindAgreementAcceptance(ctx context.Context, userID int64, version string) (*service.SupplierAgreementAcceptance, error) {
	version = strings.TrimSpace(version)
	if userID <= 0 || version == "" {
		return nil, nil
	}
	return r.queryAgreementAcceptance(ctx, supplierAgreementFindSQL, userID, version)
}

func (r *supplierOnboardingRepository) LatestAgreementAcceptance(ctx context.Context, userID int64) (*service.SupplierAgreementAcceptance, error) {
	if userID <= 0 {
		return nil, nil
	}
	return r.queryAgreementAcceptance(ctx, supplierAgreementLatestSQL, userID)
}

// queryAgreementAcceptance 两条查询共用的取行与扫描。
//
// 「没有记录」是 (nil, nil) 而不是一个错误：调用方要区分的是「没同意过」和
// 「查不了」，把前者做成错误会让门禁在这两种情况下走同一条分支——而它们一个该
// 提示用户去点同意，一个该让请求失败。
func (r *supplierOnboardingRepository) queryAgreementAcceptance(ctx context.Context, query string, args ...any) (*service.SupplierAgreementAcceptance, error) {
	rows, err := r.client.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query supplier agreement acceptance: %w", err)
	}
	defer func() { _ = rows.Close() }()

	if !rows.Next() {
		return nil, rows.Err()
	}
	var acceptance service.SupplierAgreementAcceptance
	if err := rows.Scan(&acceptance.UserID, &acceptance.Version, &acceptance.AcceptedAt,
		&acceptance.IP, &acceptance.UserAgent); err != nil {
		return nil, fmt.Errorf("scan supplier agreement acceptance: %w", err)
	}
	return &acceptance, rows.Err()
}

// ============================================================================
// 接入来源（迁移 230）。每 IP 上限那道闸的数据。
// ============================================================================

// supplierAccountOriginInsertSQL 记一次接入来源。
//
// ON CONFLICT DO NOTHING 而不是 DO UPDATE：account_id 是主键，冲突意味着这个账号
// 已经有一条来源记录了。保留第一次那行——这是取证材料，第二次写进来的值只能来自
// 某条不该存在的重复路径，覆盖它等于把证据改掉。
const supplierAccountOriginInsertSQL = `
INSERT INTO supplier_account_origins (account_id, user_id, client_ip, created_at)
VALUES ($1, $2, $3, NOW())
ON CONFLICT (account_id) DO NOTHING`

// supplierAccountCountByOriginIPSQL 数某个来源 IP 上还活着的供给账号。
//
// JOIN 回 accounts 并过滤 deleted_at 是这条语句的全部要点：来源表只增不删，
// 不 JOIN 的话，一个正常换过几次号的供给者会被自己早就解绑的历史记录顶到上限，
// 而他在仪表盘上只看得见现存的号，永远想不明白为什么挂不上。
//
// IP 比对是精确串比而不是网段：CIDR 归并要先决定用哪个前缀长度，而那个数字对
// IPv4 和 IPv6、对家宽和运营商 NAT 全都不一样——猜错的方向是「一整个网段被当成
// 一个来源」，也就是误伤。精确比对的漏是「换一个 IP 就绕过」，但那对攻击者是有
// 成本的，而误伤对真实用户是没有申诉途径的。
const supplierAccountCountByOriginIPSQL = `
SELECT COUNT(*)
FROM supplier_account_origins o
JOIN accounts a ON a.id = o.account_id
WHERE o.client_ip = $1 AND a.deleted_at IS NULL`

func (r *supplierOnboardingRepository) RecordAccountOrigin(ctx context.Context, accountID int64, userID int64, clientIP string) error {
	clientIP = strings.TrimSpace(clientIP)
	if accountID <= 0 || userID <= 0 {
		return fmt.Errorf("account origin requires an account and a user")
	}
	if clientIP == "" {
		// 不是错误：拿不到真实 IP（反向代理没配好）不该让接入本身失败。
		// 也**不写一行空 IP**——见 service 接口那里的说明，那种行会把所有人
		// 聚成同一个来源。
		return nil
	}
	_, err := r.client.ExecContext(ctx, supplierAccountOriginInsertSQL, accountID, userID, clientIP)
	if err != nil {
		return fmt.Errorf("record supply account origin: %w", err)
	}
	return nil
}

func (r *supplierOnboardingRepository) CountAccountsByOriginIP(ctx context.Context, clientIP string) (int, error) {
	clientIP = strings.TrimSpace(clientIP)
	if clientIP == "" {
		// 空 IP 不是一个来源。返回 0 而不是查一遍——空串在来源表里永远查不到行
		// （那一列 NOT NULL 且从不写空），但让它走一趟数据库会让「IP 拿不到」
		// 这件事看起来像「这个来源很干净」。
		return 0, nil
	}
	return r.countOne(ctx, supplierAccountCountByOriginIPSQL, "count accounts by origin ip", clientIP)
}

// supplierIdentitySQL 把身份键翻译成对应的那条语句。
//
// 未知的键返回空串而不是随便挑一条：调用方据此报错，而不是拿一条不相干的语句
// 去查一个恒假的条件——后者会把「加了新键但忘了加语句」变成静默放行。
func supplierIdentitySQL(key service.SupplierIdentityKey) string {
	switch key {
	case service.SupplierIdentityAccountUUID:
		return supplierAccountFindByAccountUUIDSQL
	case service.SupplierIdentityEmailAddress:
		return supplierAccountFindByEmailSQL
	case service.SupplierIdentityChatGPTAccountID:
		return supplierAccountFindByChatGPTAccountIDSQL
	case service.SupplierIdentityEmail:
		return supplierAccountFindByOpenAIEmailSQL
	default:
		return ""
	}
}

func (r *supplierOnboardingRepository) FindAccountIDByUpstreamIdentity(ctx context.Context, platform string, key service.SupplierIdentityKey, value string) (int64, error) {
	if strings.TrimSpace(value) == "" {
		return 0, nil
	}
	query := supplierIdentitySQL(key)
	if query == "" {
		return 0, fmt.Errorf("unsupported supplier identity key %q", key)
	}
	rows, err := r.client.QueryContext(ctx, query, platform, value)
	if err != nil {
		return 0, fmt.Errorf("find account by upstream identity %s: %w", key, err)
	}
	defer func() { _ = rows.Close() }()

	if !rows.Next() {
		return 0, rows.Err()
	}
	var id int64
	if err := rows.Scan(&id); err != nil {
		return 0, fmt.Errorf("scan account id: %w", err)
	}
	return id, rows.Err()
}
