// APEXONE-EXT: two-sided market — supplier-side copy.
// Note: vue-i18n treats "@" and "|" as syntax; a literal @ must be written {'@'}.
export default {
  supply: {
    // navLabel is separate from title: a sidebar has no room for a sentence.
    // Deliberately NOT placed in common.ts's `nav` namespace — that is an upstream
    // file, and this module is a pure addition.
    navLabel: 'Share Subscription',
    // Section heading, deliberately different from the item label: the heading
    // says what this whole block is for (earning), the item says where it goes.
    navSection: 'Earn by Sharing',
    title: 'Share my subscription',
    description:
      'Connect your AI subscription. When someone else uses your idle quota, you earn a share of it.',

    // Sharing mode on the console. Kept separate from the /supply page's
    // wallet.* copy: the same number sits in a different context here — on a
    // screen mixed with consumption charts, a label has to say which side it is.
    console: {
      modeLabel: 'Console',
      usageMode: 'Usage mode',
      sharingMode: 'Sharing mode',
      // Same wording as supply.wallet.available on purpose: one pot of money
      // must carry one name across pages, or people will think there are two.
      available: 'Ready to withdraw',
      availableHint: 'Past the hold period',
      // Deliberately not "this month": there is no monthly supplier-side
      // aggregate on the backend, and a label has to describe the number it shows.
      history: 'Total earned',
      frozenHint: '{amount} still in the hold period',
      accounts: 'Accounts in pool',
      schedulableHint: '{count} currently serving',
      actionsTitle: 'Quick actions',
      connect: 'Connect a subscription',
      connectDesc: 'Put idle quota to work and start earning',
      withdraw: 'Withdraw',
      withdrawDesc: 'Move your earnings on-chain'
    },

    disabled: {
      title: 'The supply market is not open yet',
      body: 'This site has no supply pool configured. Once an administrator sets one up, you will be able to connect your subscription here.'
    },

    settlementOff: {
      title: 'Settlement is currently off',
      body: 'Accounts you connect now will work, but the usage they serve will not be credited for the time being. Any balance you already earned is unaffected.'
    },

    wallet: {
      title: 'My earnings',
      // Deliberately NOT "Available balance" — that name belongs to the
      // consumer top-up balance (common.availableBalance). A user who both
      // supplies and consumes would otherwise see two "available balances"
      // governed by entirely different rules: one is topped up and can only be
      // spent; this one is earned and can be withdrawn on-chain.
      available: 'Ready to withdraw',
      availableHint: 'Past the freeze window; can be withdrawn or spent',
      frozen: 'Frozen',
      frozenHint: 'Moves to available automatically once the freeze window passes',
      history: 'Total earned',
      spent: 'Spent',
      refresh: 'Refresh'
    },

    // Onboarding guide, written for someone who just landed here and has no
    // idea what they are supposed to do.
    //
    // Three self-imposed rules:
    //   1. No amounts, no "earn $X a month", no projected figures — the only
    //      things we can commit to are the revenue share and how withdrawals
    //      work. Any number here would be read as a promise, and the day it is
    //      not met, the whole supply side stops trusting us. after3 is that
    //      rule stated out loud.
    //   2. Every step says why it exists and how long it takes, the review
    //      window above all: a new account not taking traffic is by design, and
    //      unexplained it reads as "I connected it and nothing happened".
    //   3. No comparison against any third-party service.
    guide: {
      title: 'Start earning in three steps',
      subtitle:
        'You already pay for a Claude subscription. Share the quota you do not use, and you earn a share of it whenever someone else does.',
      step1: {
        title: 'Accept the supplier agreement',
        desc: 'A one-time step. The agreement spells out how your data is handled and what you take on as a supplier.'
      },
      step2: {
        title: 'Connect your subscription',
        desc: 'An authorized connection (OAuth) is recommended — requests reach Anthropic through the encrypted platform gateway and never pass through any device of yours. You can also point us at a compatible API endpoint.'
      },
      step3: {
        title: 'Wait for verification',
        desc: 'A newly connected account starts in a review window: the platform probes it periodically and it only starts serving after consecutive passes. Earning nothing during that window is normal.'
      },
      afterTitle: 'Once it starts serving',
      after1: 'Every request is split from what the platform charges the user; the ratio is shown in the connect card below.',
      after2: 'Earnings sit in a hold period, after which you can withdraw them to your on-chain address with zero fees.',
      // This line is the floor. It must not be deleted or softened. It answers
      // "how much will I actually make" — and if we do not answer it honestly,
      // the reader will invent a number instead.
      after3:
        'What you actually earn depends on real demand on the platform. The platform is still early, and early earnings may be very limited — what we commit to is the revenue share, not an amount.',
      docsCta: 'Read the full guide',
      docsHref: 'https://docs.apex1.us/earn/share-subscription/',
      // Button on the compact console version. There is no connect form on that
      // page, so the only meaningful action is to send the person over.
      cta: 'Connect now'
    },

    // Four states, four sentences: unpublished / never accepted / accepted an
    // older version / accepted. Telling someone who did click accept to
    // "accept first" reads as a broken system, hence the separate updatedTitle.
    agreement: {
      title: 'Read and accept the supplier agreement before connecting',
      updatedTitle: 'The supplier agreement has been updated — please review it again',
      version: 'Current version: {version}',
      openFullText: 'Read the full agreement',
      checkbox: 'I have read and accept version {version} of the Supplier Agreement',
      accept: 'Accept and continue',
      accepting: 'Submitting…',
      acceptedToast: 'Your acceptance has been recorded',
      acceptedAt: 'You accepted version {version} on {time}.',
      unpublishedTitle: 'No supplier agreement has been published yet',
      unpublishedBody: 'Subscriptions cannot be connected until the agreement is published. Only an administrator can do this — please contact the site admin.'
    },

    // APEXONE-EXT: "we cannot reach your own data". The first thing a prospective
    // contributor wants to know, and nothing in the product answered it before.
    privacy: {
      title: "We can't see your chats",
      body: "What you hand over is a key that does exactly one thing: run other people's requests against your quota. Reading your chat history takes a different key, and we never asked for it — so this isn't us promising not to look. We simply don't hold that key. Before you approve, the authorization screen lists everything we asked for; check it yourself.",
      scopeGranted: "What it can do: run other people's requests on your quota",
      scopeDenied: 'What it cannot do: read your chats, your profile, your files',
      docsCta: 'Want to verify? See the full permission list',
      docsHref: 'https://docs.apex1.us/earn/share-subscription/'
    },

    // APEXONE-EXT: worked earnings example. The only previous answer to
    // "how much can I earn" was a percentage, which answers nothing to someone
    // who has never counted tokens.
    earnings: {
      title: 'What that looks like on a real task',
      basis: "Derived from Claude Fable 5's published rates (billed at 14% of list, your share 50%). An example, not a forecast.",
      colTask: 'Task',
      colTokens: 'Tokens',
      colList: 'List price',
      colYou: 'You receive',
      taskSmall: 'Fix a small bug',
      taskMedium: 'Build a feature',
      taskLarge: 'Refactor a module'
    },

    connect: {
      title: 'Connect a subscription',
      description: 'Two steps: authorize, then paste the code back here.',
      // Served by the backend rather than hardcoded: it is an operator setting, and a
      // hardcoded number becomes a lie the moment operations changes it.
      shareRatio: 'Current revenue share: you keep {ratio} of every fee the platform charges the user.',
      platformLabel: 'Which subscription do you want to share?',
      platformAnthropic: 'Claude (Anthropic)',
      platformOpenAI: 'ChatGPT (OpenAI / Codex)',
      start: 'Connect my subscription',
      starting: 'Generating authorization link…',
      step1: 'Step 1 — authorize in a new tab',
      step1Hint: 'The link below opens the official authorization page. It will hand you an authorization code when you are done.',
      openAuthUrl: 'Open authorization page',
      copyAuthUrl: 'Copy link',
      authUrlCopied: 'Authorization link copied',
      step2: 'Step 2 — paste the code back',
      codeLabel: 'Authorization code',
      codePlaceholder: 'Paste the code from the authorization page',
      nameLabel: 'Name this account (optional)',
      namePlaceholder: 'Defaults to the upstream account email',
      submit: 'Finish connecting',
      submitting: 'Connecting…',
      cancel: 'Cancel',
      success: 'Connected. This account is now in review.',
      expiryHint: 'The authorization link is valid for 15 minutes. Start over if it expires.',
      pendingHint:
        'A newly connected account starts in review and does not take traffic. It only starts serving once the platform has verified it.'
    },

    accounts: {
      title: 'Connected subscriptions',
      empty: 'You have not connected any subscription yet.',
      name: 'Name',
      platform: 'Platform',
      state: 'Supply state',
      status: 'Account status',
      createdAt: 'Connected at',
      lastUsedAt: 'Last used',
      actions: 'Actions',
      never: 'Never used',
      // The labels carry the *reversibility*, not the timing. "now" only said
      // when it happens, while the real difference is whether you can undo it —
      // and the asymmetry is steep: picking the irreversible one by mistake costs
      // a full re-review (15–30 min), picking the other costs a 10-minute wait.
      // A supplier asked us what the difference was; that was the signal the
      // labels were not carrying it.
      pause: 'Take offline',
      pausing: 'Taking offline…',
      pauseNow: "Take offline (can't undo)",
      resume: 'Put back',
      resuming: 'Putting back…',
      cancelPause: 'Cancel offline',
      // Hover copy. One sentence each, stating the consequence rather than the
      // mechanism — someone hovering wants to know which button to press.
      // Lead with "stays offline until you turn it back on". A provider asked us
      // whether the account comes back by itself after the window — it does not,
      // and the old copy left them to infer that. The wrong inference is costly
      // in one direction only: someone who believes it auto-resumes takes the
      // account offline, walks away, and quietly earns nothing for days. The
      // 10-minute window is a CANCELLATION window, not a "comes back" timer.
      pauseTitle: 'Stops new requests. The account stays offline until you put it back — it does not resume on its own. For 10 minutes you can still cancel; after that, putting it back means going through the review period again. In-flight requests finish normally.',
      pauseNowTitle: 'Stops new requests immediately and cannot be undone — there is no cancellation window. The account stays offline until you put it back, and doing so means going through the review period again (15–30 min). In-flight requests finish normally.',
      resumeTitle: 'Puts the account back in the pool. It re-enters the review period before it starts earning again.',
      cancelPauseTitle: 'Keeps the account serving — cancels the pending offline and returns it to its previous state immediately.',
      detachTitle: 'Stops serving AND permanently deletes the credential we hold for this account. Cannot be undone.',
      pauseHint:
        'Both options stop the account and it stays stopped until you put it back — neither one resumes on its own. "Take offline" gives you a 10-minute window in which you can still cancel; "Take offline now" skips that window and cannot be undone. Putting an account back means going through the review period again. Neither one cuts off requests already streaming — those finish normally.',
      // The confirm dialog is the last thing shown before the action, so it has
      // to answer the question people actually have — "does it come back?" —
      // rather than only describing the drain window.
      pauseConfirm:
        'The account stops taking new requests immediately. It will stay offline until you put it back yourself — it does not come back automatically. For the next 10 minutes you can still cancel. Earnings already accrued are unaffected. Take it offline?',
      pauseNowConfirm:
        'Taking it offline now is final and cannot be cancelled; putting the account back means going through review again. Requests already streaming still finish. Continue?',
      paused: 'Taken offline',
      detach: 'Disconnect',
      detaching: 'Disconnecting…',
      // The whole job of this copy is to spell out how disconnecting differs from
      // taking offline: the latter leaves the credential with us, only this deletes it.
      // Glossing over that lets someone who wants out believe "take offline" was enough.
      detachConfirm:
        'Disconnecting "{name}" stops it from taking requests immediately and permanently deletes the authorization credential we hold for it, after which the platform can no longer use the account. This cannot be undone. Earnings already accrued are unaffected and remain withdrawable. Disconnect it?',
      detached: 'Disconnected — the platform no longer holds a credential for this account',
      // The grant on the upstream side survives — Anthropic publishes no revoke endpoint
      // for the platform to call. Without this line people assume disconnecting revoked it.
      detachUpstreamHint:
        'The credential on our side is deleted. To revoke the grant on Anthropic’s side as well, go to your claude.ai account settings and remove the Claude Code authorization.',
      draining: 'Stopped taking new requests — draining',
      pauseCancelled: 'Offline cancelled — the account keeps serving',
      resumed: 'Put back — it re-enters review',
      schedulable: 'Serving',
      notSchedulable: 'Not serving',
      probePasses: '{passes} consecutive health checks passed',
      eligibleAt: 'Observation window is met no earlier than {time}',
      probeError: 'Health check failed: {reason}. You most likely need to re-authorize this account.',
      drainUntil: 'Draining until {time}',

      // ---- Daily share cap ----
      dailyCap: 'Daily cap',
      dailyCapUnlimited: 'Unlimited',
      dailyCapEdit: 'Set',
      dailyCapCancel: 'Cancel',
      dailyCapSave: 'Save',
      dailyCapSaving: 'Saving…',
      dailyCapSaved: 'Saved. Resets at 00:00 UTC.',
      dailyCapCostLabel: 'Daily spend cap (USD, blank = unlimited)',
      dailyCapTokenLabel: 'Daily token cap (blank = unlimited)',
      dailyCapTokensUnit: 'tokens',
      // Load-bearing: the denominator is list price, not your earnings (they differ
      // by the platform multiplier). Without this line providers compare it against
      // their revenue share and conclude the number is wrong.
      dailyCapBasisHint: 'Counted at official list price, not your earnings',
      dailyCapResetAt: 'Resets {time}',
      // The account still reads as schedulable in the database when the cap trips,
      // so this line is the only place a provider can learn why they are not earning.
      dailyCapReached: 'Daily cap reached — resumes automatically at 00:00 UTC',
      dailyCapHint: 'Whichever cap is hit first applies. The account stops taking new requests for the rest of the day and resumes at 00:00 UTC; earnings already accrued are unaffected.'
    },

    // Relay onboarding (M7). trustNotice is the one sentence that must never be
    // cut: the platform forwards consumer requests to the supplier's server,
    // and that has to be said BEFORE they hand over an endpoint.
    relay: {
      title: 'Or: connect an API relay',
      description: 'Provide an Anthropic-compatible /v1/messages endpoint and its API key; the platform forwards requests to it and you earn a share of the usage.',
      trustNotice: 'Note: once connected, the platform forwards user request content to the server you provide. You are obliged to handle that data properly — this is also part of the supplier agreement.',
      baseUrlLabel: 'Endpoint (base URL)',
      baseUrlHint: 'Must be https, without a path suffix — the platform appends /v1/messages itself.',
      apiKeyLabel: 'API key',
      nameLabel: 'Name this account (optional)',
      namePlaceholder: 'Defaults to the endpoint host',
      submit: 'Submit & verify',
      submitting: 'Verifying the endpoint…',
      probeHint: 'On submit, one minimal real request (1 token, same model as the review-period probe, claude-sonnet-4-5 by default) is sent to verify reachability and the key.',
      submitted: 'Connected. This account is now in review.',
      failed: 'Failed to connect',
      fieldsRequired: 'Both the base URL and the API key are required'
    },

    // In-place re-authorization: swap a fresh token into the SAME account when the
    // credential expires.
    //
    // Two lines here are load-bearing; read the reasoning before editing:
    //   - hint: the fix providers have been taught so far is "disconnect and
    //     reconnect" (new id, review period restarts, daily cap lost). Without
    //     saying plainly that this is NOT reconnecting, they will not believe it.
    //   - mismatch: a generic "authorization failed" pushes people straight back
    //     to disconnect-and-reconnect, which is exactly what this path removes.
    reauth: {
      badge: 'Needs re-authorization',
      cta: 'Re-authorize',
      starting: 'Generating the authorization link…',
      title: 'Re-authorize this account',
      hint: 'Authorize again with the same Anthropic account. The account id, daily cap and earnings already accrued are all kept — this is not a reconnection.',
      sameAccountHint: 'Make sure you are signed in as {email}.',
      submit: 'Finish re-authorization',
      submitting: 'Swapping in the new credential…',
      cancel: 'Cancel',
      success: 'Re-authorized — this account is serving again.',
      successPending: 'Re-authorized — it will go through the review period again.',
      failed: 'Re-authorization failed',
      mismatch: 'That authorization is for a different Anthropic account. Please try again with {email}.',
      // Replaces the raw upstream error, which may carry token fragments, internal
      // hostnames or a whole JSON body — what the provider needs is what to do.
      // Non-reauth errors still show the raw text; that is their only diagnostic.
      statusHint: 'The platform can no longer use this account’s credential. Use “Re-authorize” on the right to swap in a new one.'
    },

    // Translations for account.status. This column used to render internal values
    // such as 'error' straight at the provider.
    accountStatus: {
      active: 'Healthy',
      error: 'Broken',
      disabled: 'Disabled by the platform',
      unknown: 'Unknown'
    },

    state: {
      pending_review: 'In review',
      active: 'Live',
      draining: 'Draining',
      retired: 'Offline',
      unknown: 'Unknown'
    },

    stateHint: {
      pending_review: 'Being verified; not serving yet',
      active: 'Serving normally',
      draining: 'No longer taking new requests; goes offline when the drain window ends',
      retired: 'You took this account offline'
    },

    ledger: {
      title: 'Earnings ledger',
      empty: 'No entries yet.',
      time: 'Time',
      action: 'Type',
      amount: 'Amount',
      basis: 'Basis',
      ratio: 'Share',
      frozenUntil: 'Unfreezes at',
      remark: 'Note',
      prev: 'Previous',
      next: 'Next',
      pageInfo: 'Page {page} of {pages} — {total} entries'
    },

    action: {
      accrue: 'Accrual',
      spend: 'Spend',
      thaw: 'Unfreeze',
      clawback: 'Clawback',
      withdraw: 'Withdrawal',
      // Kept separate from `withdraw` on purpose: a refund has to read as money
      // coming back, not as income from nowhere.
      withdraw_revert: 'Withdrawal refund',
      unknown: 'Other'
    },

    // Withdrawals. Three things must be visible on screen, because all three
    // get misread: (1) the money leaves when you submit, not when it is
    // approved; (2) an amount below the minimum is rejected, not rounded up;
    // (3) "enabled but no channel" is the platform's misconfiguration.
    withdrawal: {
      title: 'Withdraw',
      closedTitle: 'Withdrawals are not open yet',
      closedBody: 'This platform has not opened withdrawals. Your balance is not going anywhere — you can withdraw it once they do.',
      channelsMissingTitle: 'Payout channels are being set up',
      channelsMissingBody: 'Withdrawals are enabled, but no payout channel has been configured yet. This is a platform-side configuration issue — contact an administrator instead of retrying.',
      deductHint: 'The amount leaves your available balance the moment you submit, not when the request is approved. If it is rejected or you cancel it, the money returns to your available balance.',
      pendingCount: '{count} / {max} pending',
      amountLabel: 'Amount (minimum {min})',
      useAll: 'All available ({amount})',
      channelLabel: 'Payout channel',
      channelPlaceholder: 'Select a payout channel',
      // With a single channel there is no dropdown: a choice with no choices is noise.
      singleChannel: '{channel} · paid automatically to your bound address',
      noteLabel: 'Note (optional)',
      notePlaceholder: 'Anything the operator should know',
      submit: 'Submit withdrawal request',
      submitting: 'Submitting…',
      submitted: 'Request submitted. The amount has been deducted from your available balance.',
      empty: 'No withdrawal requests yet.',
      createdAt: 'Requested',
      amount: 'Amount',
      channel: 'Payout',
      status: 'Status',
      reviewNote: 'Review note',
      actions: 'Actions',
      externalRef: 'Payment reference: {ref}',
      cancel: 'Cancel',
      cancelling: 'Cancelling…',
      cancelConfirm: 'Cancel this {amount} withdrawal request? The amount returns to your available balance.',
      cancelled: 'Cancelled. The amount is back in your available balance.',

      wallet: {
        autoNotice: '{channel} pays out automatically to the on-chain address you bind — there is no account to type in.',
        empty: 'You have not bound a {network} payout address yet. This channel cannot be used until you do.',
        label: '{network} payout address ({token})',
        placeholder: 'The 0x address copied from your wallet',
        hint: 'Copy and paste it from your wallet — do not type it out and do not adjust a single character from memory. On-chain transfers cannot be reversed: a wrong address means the money successfully lands in someone else\'s hands and cannot be recovered.',
        bind: 'Bind',
        binding: 'Binding…',
        rebind: 'Change',
        cancelEdit: 'Cancel',
        rebindNotice: 'Changing it does not affect requests you already submitted — those carry the address as it was at submission time.',
        unbind: 'Unbind',
        unbinding: 'Unbinding…',
        unbindConfirm: 'Unbind your payout address on {network}? This channel becomes unusable until you bind a new one; requests already submitted are unaffected.',
        bindSuccess: 'Payout address bound.',
        unbindSuccess: 'Payout address unbound.'
      },

      // Fees. Withdrawals are fee-free now (the treasury covers gas);
      // `line` only renders on historical requests where fee_amount > 0.
      fee: {
        line: 'fee {fee} · net {net}',
        auto: 'auto payout · {network}'
      },

      state: {
        pending: 'Pending',
        // The two on-chain intermediate states (M4). "failed" deliberately
        // avoids the word itself: it means "automatic payout hit a snag and a
        // human is on it" — the money is still on the request.
        processing: 'Paying out',
        failed: 'Payout issue (being handled)',
        paid: 'Paid',
        rejected: 'Rejected',
        canceled: 'Cancelled',
        unknown: 'Unknown'
      }
    },

    error: {
      loadFailed: 'Failed to load',
      startFailed: 'Failed to start authorization',
      completeFailed: 'Failed to connect',
      sessionExpired: 'This authorization session has expired or was already used. Generate a new authorization link and try again.',
      noFableQuota: 'This account has no Claude Fable quota (likely a free account or no paid plan), so it can\'t be shared. Subscribe to a paid Claude plan, then connect again.',
      pauseFailed: 'Failed to take offline',
      resumeFailed: 'Failed to put back',
      detachFailed: 'Failed to disconnect',
      acceptFailed: 'Failed to accept the agreement',
      codeRequired:'Enter the authorization code first',
      withdrawalAmountInvalid: 'Enter a withdrawal amount greater than 0',
      withdrawalChannelRequired: 'Select a payout channel',
      withdrawalFailed: 'Failed to submit the withdrawal request',
      withdrawalCancelFailed: 'Failed to cancel the withdrawal request',
      payoutAddressRequired: 'Enter the payout address',
      payoutWalletRequired: 'Bind an on-chain payout address for this channel first',
      payoutBindFailed: 'Failed to bind the payout address',
      payoutUnbindFailed: 'Failed to unbind the payout address',
      dailyCapInvalid: 'A cap must be a number of 0 or more; leave blank for unlimited',
      dailyCapFailed: 'Failed to save the daily cap'
    }
  },

  supplyAdmin: {
    navLabel: 'Two-sided market',
    title: 'Two-sided market',
    description: 'Configure supplier revenue share, supply-pool routing, probation, agreement and withdrawals. Each group saves separately.',

    // Pricing and supply health (read-only). Deliberately above the settings
    // cards: whether any parameter below is right can only be answered by these
    // numbers, which are derived from the money that actually moved — not by
    // whatever the input boxes say.
    health: {
      title: 'Pricing & supply health',
      description: 'Whether the multiplier, the share and the fallback are set right can only be read back from the money that moved. Everything on this card is read-only.',
      window: 'Window',
      windowDays: 'Last {days} days',
      loadFailed: 'Failed to load health readings',
      retry: 'Reload',
      listValue: 'Volume, last {days} days (list-price equivalent)',
      listValueHint: 'Platform revenue (what consumers actually paid): {revenue}',
      grossMargin: 'Gross margin',
      grossMarginHint: 'Revenue {revenue} − supplier share {payout}. Excludes fallback subscriptions, servers and other fixed costs; to see whether those are covered, compare this against your monthly fixed spend.',
      medianOutput: 'Median monthly output per supply account',
      medianOutputHint: '{suppliers} suppliers · {accounts} accounts producing. Median rather than mean: one or two heavy accounts pull the mean up and hide the fact that most suppliers earn almost nothing — which is exactly what precedes supply churn.',
      overflowShare: 'Fallback-served share',
      overflowShareHint: 'Platform-owned accounts served {value} of list-price equivalent. A high number means shared supply is thin and you should recruit suppliers; it does not mean the fallback accounts are running out.',

      selfCheck: {
        title: 'Configuration self-check',
        multiplier: 'Multiplier',
        share: 'Revenue share',
        effective: 'Effective {value}',
        configured: 'Configured {value}',
        aligned: 'aligned',
        drift: 'off by {drift}',
        noPool: 'no supply group configured, nothing to compare against',
        noShare: 'share configured as 0, nothing to compare against',
        // The causes are ordered by how often they happen: after a pricing
        // change this highlight stays on for a whole window, and copy that only
        // mentions "keys bound to another group" sends the operator hunting for
        // an incident that never occurred.
        mismatch:
          'The effective values differ from the configured ones. Two common causes: (1) the window spans a parameter change, so old and new billing are mixed inside it — expected right after a repricing, and it converges over time; (2) some consumer keys are bound to a different group, which uses its own multiplier. Switch to the 7-day window and see whether it converges to tell the two apart.'
      },

      exhausted: {
        title: '{count} requests today hit an empty supply pool AND an empty fallback pool.',
        body: 'Those consumers got "no available account" on the spot. This is the only signal that justifies adding fallback accounts — a high fallback-served share does not; that only means the fallback is being used.'
      },

      accounts: {
        title: 'Supply account output',
        description: 'Sorted by output in the window, descending. Accounts producing under $1500 a month land in the lowest band of the pricing plan, where the prescribed action is to raise the multiplier or suppliers will not stay.',
        name: 'Account',
        monthlyOutput: 'Monthly output',
        earned: 'Supplier earnings',
        requests: 'Requests',
        low: 'below expectation',
        empty: 'No supply account produced anything in this window.'
      },

      empty: {
        title: 'No volume in this window.',
        body: 'With no usage there is no multiplier or share to read back, so the tiles and the self-check stay hidden. Try a longer window, or come back once the first requests have run.'
      }
    },

    settlement: {
      title: 'Settlement',
      description: 'Decides how much suppliers earn and when they can touch it.',
      enabled: 'Enable settlement',
      enabledHint:
        'When off, supply accounts degrade to ordinary first-party accounts: they still serve traffic, but no revenue share is produced.',
      shareRatio: 'Share ratio (default / Claude)',
      shareRatioHint:
        'Applied to what the consumer actually paid (not list price). 0.7 means the supplier keeps 70%. Max {max}.',
      openaiShareRatio: 'OpenAI share ratio (optional)',
      openaiShareRatioHint:
        'Applies only to OpenAI supply accounts. 0 = not set, falls back to the default above. The two platforms have different subscription economics, so they can be tuned separately.',
      freezeHours: 'Freeze hours',
      freezeHoursHint:
        'How long an accrual stays frozen. Must be at least as long as your payment provider chargeback window, or a chargeback after the freeze expires comes out of the platform. Max {max} hours.',
      spendFromWalletFirst: 'Spend from earn wallet first',
      spendFromWalletFirstHint:
        'When on, a user spends earned balance before topped-up balance. You can enable accrual first and open this outlet later.',
      save: 'Save settlement',
      saved: 'Settlement saved'
    },

    pool: {
      title: 'Supply-pool routing',
      description: 'When the supply pool has no usable account, fall back to the first-party pool.',
      enabled: 'Enable overflow',
      enabledHint: 'When off, scheduling behaves exactly as upstream.',
      supplyGroupId: 'Supply group ID',
      supplyGroupIdHint:
        'Only requests that resolve to this group overflow. The narrow gate is deliberate: if any empty group could overflow, one misconfigured group would silently serve traffic from platform-owned accounts.',
      openaiTitle: 'OpenAI supply pool (optional)',
      openaiHint:
        'The three fields above are the Claude (anthropic) default pool; this block is the separate OpenAI pool. Leave supply group as 0 to not configure an OpenAI pool.',
      overflowGroupId: 'Fallback group ID (first-party pool)',
      overflowGroupIdHint:
        'Must differ from the supply group. Existence is not validated here — a group can be deleted after configuration, so the real backstop lives in the scheduler.',
      dailyOverflowLimit: 'Daily overflow cap',
      dailyOverflowLimitHint:
        '0 = unlimited (still counted). Once the cap is used up, an exhausted supply pool returns the same "no available account" error it would have returned anyway — no new failure mode. If the counter is unreachable, overflow is refused: spending platform money cannot rest on not knowing how much was already spent.',
      overflowUsage: 'Today ({day}): {used} overflowed, {denied} blocked by the cap.',
      costWarning:
        'Every overflow serves traffic at first-party cost while charging supply-pool price. Overflow rate is an operational metric worth watching (server log: [SupplyPool] supply pool exhausted).',
      save: 'Save pool routing',
      saved: 'Pool routing saved'
    },

    probation: {
      title: 'Review period and offboarding',
      description: 'What a newly connected account must satisfy before it joins the supply pool, and how long a graceful offline waits.',
      enabled: 'Enable automatic admission',
      enabledHint:
        'When off, the review period still probes and still records, but nothing is admitted automatically — an operator has to make the account schedulable by hand. It ships off by default: watch a few days of data first.',
      minObservation: 'Minimum observation (minutes)',
      minObservationHint:
        'Counted from the moment the account is connected. ANDed with the success count: no matter how well the probes go, this much time still has to pass. Max {max} minutes.',
      advancedTucked:
        'Engineering knobs (probe interval, required passes, drain window, probe model, idle failure threshold) are tucked away: the defaults are the recommendation, and the settings API still accepts manual overrides.',
      clampNotice:
        'Out-of-range values in this group are clamped and saved (not rejected). After saving, the form shows what is actually stored.',
      idleProbeEnabled: 'Re-check idle accounts',
      idleProbeEnabledHint:
        'After admission, revoked credentials and rejected live requests are already handled. The one failure that leaves no trace is a downgraded or cancelled subscription whose OAuth grant is still valid — an account that never receives traffic stays counted as live forever. When on, accounts with no traffic for a while get one probe, and only repeated credential/quota failures take them out. Rate-limited or overloaded accounts are never probed: a maxed-out quota is evidence of successful supply.',
      idleAfterHours: 'Idle threshold (hours)',
      idleAfterHoursHint:
        'How long without traffic counts as idle, and also the minimum gap between two re-checks. Each probe spends the contributor\'s own subscription quota, so keep this generous. Range {min}–{max} hours.',
      save: 'Save review settings',
      saved: 'Review settings saved'
    },

    // APEXONE-EXT: onboarding caps. The two gates get separate copy because they
    // stop different things, and the operator needs to know how wide the second
    // one's blast radius is before turning it on.
    onboarding: {
      relayEnabled: 'Allow “URL + API key” relay onboarding',
      relayEnabledHint: 'When on, suppliers can self-submit Anthropic-compatible relay endpoints, going through the same review and settlement as subscription accounts.',
      relayTrustWarning: 'Turning this on means accepting that consumer request content is forwarded to supplier-controlled servers. Make sure the supplier agreement spells out the data-handling obligations.',
      title: 'Onboarding limits',
      description: 'How many supply accounts one person, and one egress network, may connect. 0 means unlimited for both.',
      maxPerUser: 'Max accounts per user',
      maxPerUserHint:
        'Counts currently connected accounts — detaching one frees a slot. This gate is only a polite guardrail: registering a second user bypasses it. Set 0 for unlimited. Max {max}.',
      ipWarning:
        'This gate is on. Carrier-grade NAT, campus and office networks put hundreds of unrelated real users behind one address; anyone it blocks simply sees "cannot connect" and will not file a report. Look at your actual IP distribution first, then set a number far larger than one household.',
      clampNotice:
        'Out-of-range values in this group are clamped and saved (not rejected). After saving, the form shows what is actually stored.',
      save: 'Save onboarding limits',
      saved: 'Onboarding limits saved'
    },

    // APEXONE-EXT: dynamic supply/demand balance gate.
    balance: {
      title: 'New-session load balancing',
      description: 'Route new sessions to the shared account with the least output today. This covers what LRU cannot: LRU balances session counts, but contributor earnings depend on usage volume. Off by default.',
      enabled: 'Enable output balancing',
      enabledHint: 'When off, scheduling order is byte-for-byte what it was before (priority → load → LRU) and no extra queries are issued. Sticky sessions are never affected either way.',
      bandUsd: 'Band width (USD, list price)',
      bandUsdHint: 'Accounts whose output today differs by less than this fall in the same band, and LRU still spreads within it. Default {d}; 0 is clamped back to the default — a strict “pick the lowest” would send concurrent new sessions to the same account.',
      save: 'Save balancing',
      saved: 'Balancing saved'
    },
    incentive: {
      title: 'Uptime rewards',
      description: 'Pay contributors in USDT once a connected account stays online for N days, cumulative across tiers. A standing, configurable rule — not a one-off campaign. Off by default.',
      enabled: 'Enable uptime rewards',
      enabledHint: 'When off, no rewards are granted, but online days keep accruing — the day counter is a property of the account and should not restart every time the program is toggled.',
      budgetCap: 'Budget cap {amount}',
      budgetUnbounded: 'Budget unbounded (a tier has slots set to 0)',
      budgetHint: 'The budget is not a setting — it is Σ(slots × amount). Because the threshold is uptime rather than usage, rewards do not pay for themselves: slots are the only cost gate, and any tier left at 0 has no upper bound.',
      empty: 'No programs yet. Add a program, then give it a few tiers.',
      slug: 'Program slug',
      slugPlaceholder: 'bind26q4',
      slugHint: 'Lowercase letters and digits only. It forms part of the idempotency key — do not change it after creation, or already-paid accounts will be paid again.',
      platform: 'Platform',
      platformAny: 'All platforms (shared slot pool)',
      startAt: 'Start date (UTC)',
      startAtHint:
        "This campaign's time origin. Online-day counters are bucketed per campaign and only start accruing for this one from this date, so every campaign starts everyone at zero and a second campaign never inherits days from the first. Past dates are rejected — buckets only accrue forward and history cannot be rebuilt. When editing a campaign that has already started, leave this field as it is.",
      newUsersOnly: 'New contributors only',
      newUsersOnlyHint:
        'New means the person had no supply account at all before the start date, including disconnected ones. Existing contributors get nothing even if they connect another account. Counting disconnected accounts is deliberate: otherwise disconnecting and reconnecting would launder anyone into a new user.',
      platformHint: 'Leave on “all platforms” to let Claude and ChatGPT accounts share the same tiers and slots, first come first served.',
      minActiveDays: 'Online days',
      amountUsd: 'Reward (USDT)',
      slots: 'Slots (0 = unlimited)',
      tierHint: 'Tiers are cumulative: an account reaching the third tier receives the sum of the first three. Slots count accounts, not people.',
      addTier: 'Add tier',
      removeTier: 'Remove',
      addProgram: 'Add program',
      removeProgram: 'Remove program',
      save: 'Save uptime rewards',
      saved: 'Uptime rewards saved'
    },
    demandGate: {
      title: 'Supply/demand balance gate',
      description: 'By headcount ratio (active shared accounts vs active users), reject new entries on one side when supply and demand are clearly out of balance. Off by default.',
      enabled: 'Enable balance gate',
      enabledHint: 'When off, no supply/demand check runs (default). When on, rejects new suppliers / new users per the thresholds below.',
      sampleFloor: 'Active-user sample floor',
      sampleFloorHint: 'Below this many active users the gate is inactive (fail-open at cold start, so early noise does not block everyone).',
      maxSuppliersPerUser: 'Supplier gate (max shared accounts per user)',
      maxSuppliersPerUserHint: 'When a platform’s shared-accounts/active-users exceeds this → oversupplied, reject new sharing on that platform. 0 disables the supplier gate.',
      minSuppliersPerUser: 'Consumer gate (min shared accounts per user)',
      minSuppliersPerUserHint: 'When global shared-accounts/active-users falls below this → undersupplied, reject new signups. 0 disables the consumer gate.',
      save: 'Save balance gate',
      saved: 'Balance gate saved'
    },

    // APEXONE-EXT: public homepage stats display.
    homepageBanner: {
      title: 'Homepage banner',
      description: 'A strip at the top of the homepage, visible to logged-out visitors. Copy and link are configured here, so running a new campaign does not require a release.',
      enabled: 'Show banner',
      enabledHint: 'Turn this off and the strip disappears from the homepage. Off by default.',
      textZh: 'Body (Chinese)',
      textEn: 'Body (English)',
      ctaTextZh: 'Button label (Chinese)',
      ctaTextEn: 'Button label (English)',
      ctaUrlZh: 'Button link (Chinese visitors)',
      ctaUrlEn: 'Button link (English visitors)',
      ctaUrlHint: 'http/https only. Each language points at its own landing page — the docs site is bilingual, so a Chinese visitor should land on the Chinese page. Filling in just one is fine; the other language falls back to it. A button label requires at least one link — a button that goes nowhere reads as a fault, so the backend rejects it outright.',
      variant: 'Style',
      variantPromo: 'Campaign (prominent)',
      variantInfo: 'Notice (restrained)',
      notice: 'If only one language is filled in, visitors in the other language see the one you filled rather than a blank. Overlong body text is truncated and echoed back; enabling with no text, a label without a link, or a malformed link are all rejected on save. Visitors who dismiss the banner will not see it again until the copy changes.',
      save: 'Save banner',
      saved: 'Banner saved'
    },
    homepageStats: {
      title: 'Homepage public stats',
      description: 'The platform numbers shown on the homepage = real aggregates + the baseline offsets below. Off by default, zero offsets.',
      enabled: 'Show platform stats on the homepage',
      enabledHint: 'When off, the homepage hides this band (default).',
      offsetWarning: 'Offsets are added to publicly displayed numbers — this is marketing packaging. The agreed approach is "real + offset", not pure fabrication; the offsets are yours to control and can be zeroed any time.',
      sharedAccountsOffset: 'Shared accounts offset',
      activeUsersOffset: 'Active users offset',
      totalRequestsOffset: 'Requests served offset',
      totalTokensOffset: 'Tokens processed offset',
      contributorEarningsOffset: 'Paid to contributors (USDT) offset',
      save: 'Save homepage stats',
      saved: 'Homepage stats saved'
    },

    // APEXONE-EXT: supplier agreement. Keep the tone narrow: this page decides
    // which version is published, not what the agreement says.
    agreement: {
      title: 'Supplier agreement',
      description: 'The text a supplier must accept before their first connection. With no agreement published, self-service onboarding is closed entirely.',
      publishedNotice: 'Agreement published. The consent gate is live: anyone who has not accepted this version cannot start an authorization.',
      unpublishedNotice: 'No agreement published — nobody can connect an account right now (the backend refuses to start authorization). Fill in a version and save to open it up.',
      version: 'Version',
      versionPlaceholder: 'e.g. v1, 2026-08-01',
      versionHint: 'Clearing the version withdraws the agreement and closes self-service onboarding. Changing it to a new value forces everyone who already accepted to accept again — including a typo fix. Handle with care.',
      url: 'Full-text link',
      urlHint: 'Optional. Absolute http/https URLs only. When set, the consent screen shows a "read the full text" link.',
      body: 'Agreement text',
      bodyPlaceholder: 'Paste plain text. The frontend renders it as plain text and does not parse HTML or Markdown.',
      bodyHint: 'Optional (leaving it empty means the link is all suppliers get). Up to {max} characters, counted as characters and not bytes.',
      rejectNotice: 'Out-of-range values here are rejected with an error rather than silently clamped like the review settings — half a truncated agreement is not an acceptable outcome.',
      save: 'Save agreement',
      saved: 'Agreement saved'
    },

    // On-chain treasury (M6). The key goes in and never comes back out:
    // nothing on this card ever echoes the signer key; after saving, all you
    // can see is the treasury address derived from it.
    payoutChain: {
      title: 'On-chain treasury',
      description: 'Withdrawals are paid out on-chain by the treasury configured here. Saving takes effect immediately, no restart.',
      statusLive: 'Payout client is assembled (LIVE); chain id verified against the node.',
      statusUnverified: 'Client assembled, but the chain id could not be verified or there is a warning — see the error below.',
      statusOff: 'On-chain payout is off. The withdrawal entry is unavailable to suppliers.',
      enabled: 'Enable on-chain payout',
      enabledHint: 'With the treasury configured, withdrawal requests are settled on-chain by the worker. While off, suppliers cannot request withdrawals.',
      rpcUrl: 'Node RPC URL',
      chainId: 'Chain ID',
      chainIdHint: 'BSC mainnet is 56, testnet 97. Verified against the node on save.',
      tokenAddress: 'Stablecoin contract address',
      tokenAddressHint: 'Changing this address changes the coin: old requests are pinned to the contract at creation time, and the worker refuses to pay them in the new coin (failed → operator).',
      disperseAddress: 'Batch contract address (optional)',
      disperseHint: 'Leave empty for one transfer per request. With it, same-coin requests in a round are combined into one disperseToken call.',
      signerKey: 'Treasury signer key',
      signerKeyPlaceholder: '64 hex characters, 0x prefix optional',
      signerKeyKeep: 'Configured. Leave empty to keep it',
      signerKeyHint: 'Stored encrypted (AES-256-GCM) and never echoed back; the only thing shown is the treasury address derived from it.',
      treasury: 'Treasury address: {address}',
      verify: 'Test connection',
      verifying: 'Verifying…',
      save: 'Save & apply',
      saved: 'Treasury configuration saved and applied'
    },

    // Withdrawal parameters. Every hint here describes what goes wrong when the
    // value is wrong, because this group fails silently: enabled with no channel
    // configured looks perfectly healthy on the dashboard and hard-rejects every
    // supplier who tries.
    withdrawal: {
      title: 'Withdrawals',
      description: 'Decides whether suppliers can take their balance out, the minimum, and which payout channels exist.',
      openNotice: 'Withdrawals are open. The amount leaves the supplier\'s available balance the moment they submit, and waits for you on the Supply Operations page.',
      closedNotice: 'Withdrawals are closed. Balances keep accruing; they just cannot be taken out.',
      noNotifyNotice:
        'Withdrawals are on, but nobody gets alerted when an on-chain payout fails — a failed payout holds the money on the request waiting for a human verdict, and the dashboard does not pop up by itself. Fill in recipients below.',
      enabled: 'Enable withdrawals',
      enabledHint: 'When off, balances keep accruing but no new request can be submitted. Requests already in flight are unaffected.',
      minAmount: 'Minimum amount',
      minAmountHint: 'A request below this is **rejected**, not rounded up to it. Max {max}.',
      notifyEmails: 'Payout-failure alert recipients',
      // A bare @ is vue-i18n linked-message syntax; it must be escaped as {'@'}.
      notifyEmailsPlaceholder: "finance{'@'}example.com\nops{'@'}example.com",
      notifyEmailsHint:
        'One per line, up to {max}, each at most {len} characters. Empty means nobody is called in when an on-chain payout fails — that money sits on a request nobody knows about. Kept separate from the quota-alert recipients: payout failures go to finance, alerts to ops. A malformed address fails the save with the culprit named, never silently dropped.',
      notice: 'Notice shown to suppliers',
      noticePlaceholder: 'Processing time, fees, what information you need…',
      noticeHint: 'Displayed on the supplier withdrawal form. Plain text, at most {max} characters.',
      rejectNotice: 'Out-of-range values are rejected outright rather than clamped: a minimum silently clamped to the cap would lock everyone out of their money with nothing visibly wrong on this page.',
      channelsRetired:
        'Payout channels are now derived from the on-chain treasury card: whatever coin the treasury can settle is what suppliers can withdraw. The old channel whitelist is no longer read.',
      save: 'Save withdrawal settings',
      saved: 'Withdrawal settings saved'
    },

    error: {
      loadFailed: 'Failed to load settings',
      saveFailed: 'Failed to save'
    }
  },

  // APEXONE-EXT: read-only operations view. Kept apart from supplyAdmin (the
  // settings page): that one changes parameters, this one only reports numbers.
  supplyOps: {
    navLabel: 'Supply ops',
    title: 'Supply operations',
    description: 'What the supply side looks like right now: what is owed, who is serving, whose accounts are broken, what is stuck in review. Read-only.',
    search: 'Search',
    loading: 'Loading…',
    empty: 'Nothing matches.',

    window: {
      label: 'Window',
      days: 'Last {days} days'
    },

    overview: {
      owed: 'Owed to suppliers',
      owedBreakdown: 'Available {available} · Frozen {frozen}',
      suppliers: 'Suppliers',
      wallets: '{count} of them have a wallet record',
      accounts: 'Supply accounts',
      accountsBreakdown: 'Active {active} · Serving {schedulable}',
      accrued: 'Accrued in {days} days',
      windowBreakdown: 'Clawed back {clawed} · Spent by suppliers {spent}',
      unhealthy: 'Unhealthy accounts',
      thawHint: 'Thawed {thawed}, requested {withdrawn} and refunded {reverted} in this window. Thawing only moves frozen balance into available — do not add it to accruals, that counts the same money twice. Withdrawals are deducted **when requested**, so {withdrawn} is the requested amount, not what has been paid out; rejections and cancellations are reported separately as {reverted}. Do not net the two — the number of refunds is itself the signal that a channel is misconfigured or that review standards are off.'
    },

    roster: {
      title: 'Supplier roster',
      description: 'Everyone who has had a supply account or a wallet balance. Deleted users who are still owed money stay listed — hiding them only makes the liability reappear at reconciliation time.',
      keywordPlaceholder: 'Email / username',
      supplier: 'Supplier',
      accounts: 'Accounts',
      accountsHint: 'Active {active} · In review {pending} · Unhealthy {unhealthy}',
      owed: 'Owed',
      history: 'Lifetime accrued',
      lastAccrual: 'Last accrual',
      neverAccrued: 'Never accrued',
      actions: 'Actions',
      viewAccounts: 'Their accounts',
      viewLedger: 'Their ledger',
      sort: {
        owed: 'Sort by owed',
        history: 'Sort by lifetime accrued',
        accounts: 'Sort by account count',
        recent: 'Sort by last accrual'
      }
    },

    accounts: {
      title: 'Supply accounts',
      description: 'Only accounts with an owner. First-party accounts are not listed here.',
      account: 'Account',
      owner: 'Owner',
      state: 'Supply state',
      health: 'Upstream health',
      lastUsedAt: 'Last used',
      never: 'Never used',
      anyState: 'Any state',
      anyHealth: 'Any health',
      healthy: 'Healthy',
      unhealthy: 'Unhealthy',
      schedulable: 'Serving traffic',
      notSchedulable: 'Not serving',
      probationSince: 'In review since {time}',
      probePasses: '{passes} consecutive probe successes',
      probeError: 'Probe failed: {reason}',
      drainUntil: 'Draining until {time}',
      ownerFilter: 'Owner #{id} only'
    },

    ledger: {
      title: 'Site-wide ledger',
      description: 'Wallet ledger across all suppliers. Reconciliation usually starts from a single request_id, so it can be matched exactly.',
      time: 'Time',
      user: 'Payee',
      action: 'Action',
      amount: 'Amount',
      basis: 'Basis',
      requestId: 'Request ID',
      anyAction: 'Any action',
      requestIdPlaceholder: 'Exact request_id',
      userFilter: 'User #{id} only'
    },

    // Withdrawal review: the only write path on this page. The tone differs
    // from the rest — every line here describes an irreversible action.
    withdrawals: {
      title: 'Withdrawal review',
      description: 'The money already left the supplier\'s available balance when they submitted; this only moves the request forward. Marking paid cannot be undone. Rejecting returns the amount to their available balance.',
      anyStatus: 'Any status',
      userFilter: 'Only #{id}',
      requestedAt: 'Requested',
      user: 'Supplier',
      amount: 'Amount',
      payout: 'Payout',
      status: 'Status',
      actions: 'Actions',
      markPaid: 'Mark paid',
      markPaidConfirm: 'Confirm you have paid {amount} to {account}? There is no undo — the amount will not be returned.',
      externalRefPrompt: 'Payment reference / transaction id (may be left empty, but it is the only shared record if this is ever disputed)',
      markedPaid: 'Marked as paid.',
      reject: 'Reject',
      rejectPrompt: 'Reject this {amount} request. Enter a reason — it is shown to the supplier verbatim and is the only explanation they get:',
      rejected: 'Rejected. The amount is back in the supplier\'s available balance.'
    },

    // Two different time bases live side by side here (window vs. right now);
    // the copy has to say which is which or the numbers read as contradictory.
    incidents: {
      title: 'Supply account failures',
      description: 'One failure = one row. The account table above answers "how is it right now"; this answers "what happened over this period" — once an account recovers, the table above can no longer tell you it broke five times this month.',
      openOnly: 'Unresolved only',
      userFilter: 'Only #{id}',
      opened: 'New failures',
      resolved: 'Recovered',
      open: 'Currently broken',
      openNoWindow: 'Not limited by the window: accounts broken for months are counted',
      suppliers: 'Suppliers affected',
      inWindow: 'Last {days} days',
      ofAccounts: '{count} supply accounts in total',
      supplier: 'Supplier',
      accountsCol: 'Accounts',
      incidentsCol: 'Failures in window',
      openCol: 'Still broken',
      rateCol: 'Failure rate',
      lastDetectedAt: 'Last seen',
      detectedAt: 'Detected',
      account: 'Account',
      reason: 'Upstream status',
      state: 'State',
      closed: 'Recovered',
      stillOpen: 'Still broken',
      notNotified: 'Supplier not notified yet'
    },

    export: {
      button: 'Export last {days}d (CSV)',
      running: 'Exporting…',
      done: 'Export finished ({note})',
      truncated: 'Export was truncated: {note}. Narrow the time window and export again.',
      incomplete:
        'This file is incomplete and must not be used for payouts: the server failed mid-write. Saved as {name}. Please export again.'
    },

    error: {
      overviewFailed: 'Failed to load the dashboard',
      exportFailed: 'Export failed',
      rosterFailed: 'Failed to load the roster',
      accountsFailed: 'Failed to load accounts',
      ledgerFailed: 'Failed to load the ledger',
      withdrawalsFailed: 'Failed to load withdrawal requests',
      incidentSummaryFailed: 'Failed to load the failure report',
      incidentsFailed: 'Failed to load failure events',
      withdrawalResolveFailed: 'Failed to resolve the withdrawal request',
      rejectNoteRequired: 'A rejection needs a reason'
    }
  }
}
