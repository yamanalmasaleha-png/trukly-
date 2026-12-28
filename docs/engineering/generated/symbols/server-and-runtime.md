# Symbol Catalog — Server & Runtime Adapter (`server/`, `packages/`)

> [!NOTE]
> **Machine-Generated Reference Inventory** — Do not hand-edit. Regenerate via `npm run registry:docs` (`node tools/code-registry/cli.mjs generate-docs`).
> - **Repository**: `https://github.com/yamanalmasaleha-png/trukly-`
> - **Provenance Mode**: `committed_source_digest` *(branch/detached-HEAD invariant; commit-bound runs use `npm run registry:scan -- --include-timestamp`)*
> - **Generator**: `biteshark-code-registry@2.0.0` (`biteshark.code-registry.v2`)
> - **Source Analysis Digest**: `bbd275eda279dd0217d5763f72c4785b1c9df7f43cb422513b4981812573220c`
> - **Analysis Scope & Limits**: Static AST, HTML, CSS, and SQL analysis without executing application modules. Relationships distinguish confirmed_static, documented_wrapper, inferred_candidate, and dynamic_unresolved; static analysis does not prove runtime behavioral correctness.

- [← Back to Symbol & Module Index](../SYMBOL-INDEX.md)
- **Relationship Labels**: `confirmed` = resolved via lexical scope, explicit ESM/CJS import/alias, unique `window.*` namespace, or page-level script binding. `candidate` = ambiguous multi-script or unverified member call (never conflated as confirmed).

## [packages/runtime-adapter/index.js](../../../../packages/runtime-adapter/index.js) (`module`)
- **Imports / Dependencies**: `node:async_hooks`
- **Exports**: `configureStandaloneAdapter`, `bindVerifiedRequestUser`, `runWithRequestContext`, `getActiveRequestContext`, `db`, `auth`
- **Top-Level Constants (4)**: `requestAls`, `verifiedRequestUsers`, `db` *(exported)*, `auth` *(exported)*

| Symbol | Kind | Exported | Parameters (Observed Basis) | Returns / Throws | Confirmed Callers (Inferred in italics) | Contracts | Lines |
|---|---|---|---|---|---|---|---|
| `configureStandaloneAdapter` | `function` | Yes | `({ db, getUser }: object)` | `void_or_implicit` | `server/app.js:createStandaloneServer` | — | [packages/runtime-adapter/index.js:L13](../../../../packages/runtime-adapter/index.js#L13) |
| `bindVerifiedRequestUser` | `function` | Yes | `(req: unknown, user: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35`, `server/customer-profile-routes.js:handlePublicSharedPageRequest`, `server/customer-profile-routes.js:handlePublicSharedPhotoRequest` | — | [packages/runtime-adapter/index.js:L23](../../../../packages/runtime-adapter/index.js#L23) |
| `runWithRequestContext` | `function` | Yes | `(context: unknown, fn: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [packages/runtime-adapter/index.js:L47](../../../../packages/runtime-adapter/index.js#L47) |
| `getActiveRequestContext` | `function` | Yes | `()` | `sync_value` | — | — | [packages/runtime-adapter/index.js:L51](../../../../packages/runtime-adapter/index.js#L51) |
| `resolveActiveDb` | `function` | No | `()` | `sync_value (throws: thrown_value)` | `packages/runtime-adapter/index.js:db.connect`, `packages/runtime-adapter/index.js:db.query`, `packages/runtime-adapter/index.js:db.transaction` | — | [packages/runtime-adapter/index.js:L55](../../../../packages/runtime-adapter/index.js#L55) |
| `db.query` | `object_method` | No | `(text: unknown, params: unknown)` | `sync_value` | — | — | [packages/runtime-adapter/index.js:L67](../../../../packages/runtime-adapter/index.js#L67) |
| `db.connect` | `object_method` | No | `()` | `sync_value (throws: Error)` | — | — | [packages/runtime-adapter/index.js:L71](../../../../packages/runtime-adapter/index.js#L71) |
| `db.transaction` | `object_method` | No | `(fn: unknown)` | `async -> promise (throws: thrown_value)` | — | — | [packages/runtime-adapter/index.js:L82](../../../../packages/runtime-adapter/index.js#L82) |
| `db.pool` | `object_method` | No | `()` | `sync_value` | — | — | [packages/runtime-adapter/index.js:L116](../../../../packages/runtime-adapter/index.js#L116) |
| `auth.getUser` | `object_method` | No | `(req: unknown)` | `async -> promise` | — | — | [packages/runtime-adapter/index.js:L125](../../../../packages/runtime-adapter/index.js#L125) |

## [server/admin-routes.js](../../../../server/admin-routes.js) (`module`)
- **Imports / Dependencies**: `../lib/admin-governance.js`, `../lib/admin-test-customer.js`, `../lib/age-policy.js`, `../lib/authz.js`, `../lib/client-ip.js`, `../lib/customer-exploration.js`, `../lib/db-tx.js`, `../lib/diagnostics.js`, `../lib/env-compat.js`, `../lib/feature-controls.js`, `../lib/pager-notifications.js`, `../lib/standalone-auth.js`, `../lib/style-guide-admin.js`, `../lib/support-tickets.js`, `./customer-exploration-routes.js`, `./customer-profile-routes.js`, `./vendor-operations-routes.js`, `@biteshark/runtime-adapter`
- **Exports**: `EVIDENCE_UPLOAD_MAX_JSON_BYTES`, `isGovernanceApiPath`, `handleGovernanceApiRequest`
- **Top-Level Constants (6)**: `EVIDENCE_UPLOAD_MAX_JSON_BYTES` *(exported)*, `GOVERNANCE_PATHS`, `READINESS_STATUS_CATALOG`, `VALID_READINESS_STATUSES`, `LAUNCH_INCOMPLETE_REMINDER_TEXT`, `DEPLOYMENT_PORTAL_REMINDER_NOTE`

| Symbol | Kind | Exported | Parameters (Observed Basis) | Returns / Throws | Confirmed Callers (Inferred in italics) | Contracts | Lines |
|---|---|---|---|---|---|---|---|
| `isGovernanceApiPath` | `function` | Yes | `(pathname: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/admin-routes.js:L190](../../../../server/admin-routes.js#L190) |
| `maskEmail` | `function` | No | `(email: unknown)` | `sync_value` | `server/admin-routes.js:handleGovernanceApiRequest>anon@L1052C49`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L4332C49>anon@L4410C27`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L5702C49>anon@L5717C45`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L5702C49>formatAdminIssueRow` (+2) | — | [server/admin-routes.js:L200](../../../../server/admin-routes.js#L200) |
| `validateIsoCalendarDate` | `function` | No | `(raw: unknown, { allowFuture }: object)` | `sync_value` | `server/admin-routes.js:handleGovernanceApiRequest` | — | [server/admin-routes.js:L228](../../../../server/admin-routes.js#L228) |
| `serializeReadinessItemForActor` | `function` | No | `(row: unknown, actorRole: unknown, historyRows: array)` | `sync_value` | `server/admin-routes.js:handleGovernanceApiRequest>anon@L6782C49>anon@L6878C24`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L6928C53`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L7065C53` | — | [server/admin-routes.js:L253](../../../../server/admin-routes.js#L253) |
| `enableAdminTxGuards` | `function` | No | `(tx: unknown, ctx: unknown)` | `async -> promise` | `server/admin-routes.js:deliverAndFinalizeIssuedInvitation>anon@L375C53`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L1170C53`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L2041C55`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L3034C49` (+28) | — | [server/admin-routes.js:L296](../../../../server/admin-routes.js#L296) |
| `getRuntimeReleaseSha` | `function` | No | `()` | `sync_value` | `server/admin-routes.js:deliverAndFinalizeIssuedInvitation`, `server/admin-routes.js:handleGovernanceApiRequest` | — | [server/admin-routes.js:L308](../../../../server/admin-routes.js#L308) |
| `loadInvitationEventsMapInTx` | `function` | No | `(tx: unknown, invitationIds: unknown)` | `async -> promise (throws: thrown_value)` | `server/admin-routes.js:deliverAndFinalizeIssuedInvitation>anon@L375C53`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L4737C49`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L4825C53` | — | [server/admin-routes.js:L317](../../../../server/admin-routes.js#L317) |
| `deliverAndFinalizeIssuedInvitation` | `function` | No | `({ dbAdapter, ctx, invitationId, tokenVersion, rawToken, recipientEmail, requestedRole, vendorId, vendorName, expiresAt, actorId, actorRole }: object)` | `async -> promise` | `server/admin-routes.js:handleGovernanceApiRequest` | — | [server/admin-routes.js:L344](../../../../server/admin-routes.js#L344) |
| `deliverAndFinalizeIssuedInvitation>anon@L375C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L375](../../../../server/admin-routes.js#L375) |
| `recordAndDispatchSupportNotification` | `function` | No | `({ dbAdapter, issueId, ticketNumber, recipientUserId, recipientEmail, eventKind, dedupeKey, statusLabel, isCritical }: object)` | `async -> promise (throws: thrown_value)` | `server/admin-routes.js:handleGovernanceApiRequest` | — | [server/admin-routes.js:L488](../../../../server/admin-routes.js#L488) |
| `recordAndDispatchSupportNotification>anon@L510C37` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L510](../../../../server/admin-routes.js#L510) |
| `recordAndDispatchSupportNotification>anon@L564C37` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L564](../../../../server/admin-routes.js#L564) |
| `handleGovernanceApiRequest` | `function` | Yes | `({ pathname, method, req, query, body, dbAdapter, sendJson, rawRes }: object)` | `async -> promise (throws: thrown_value)` | `server/app.js:createStandaloneServer>anon@L562C35>anon@L1001C10>anon@L1010C14` | [CTR-SUPPORT-TICKETS](../CONTRACTS-CATALOG.md) | [server/admin-routes.js:L612](../../../../server/admin-routes.js#L612) |
| `handleGovernanceApiRequest>anon@L682C50` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L682](../../../../server/admin-routes.js#L682) |
| `handleGovernanceApiRequest>anon@L793C24` | `anonymous_function` | No | `()` | `sync_value` | — | — | [server/admin-routes.js:L793](../../../../server/admin-routes.js#L793) |
| `handleGovernanceApiRequest>anon@L871C39` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise (throws: thrown_value)` | — | — | [server/admin-routes.js:L871](../../../../server/admin-routes.js#L871) |
| `handleGovernanceApiRequest>anon@L1052C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1052](../../../../server/admin-routes.js#L1052) |
| `handleGovernanceApiRequest>anon@L1170C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1170](../../../../server/admin-routes.js#L1170) |
| `handleGovernanceApiRequest>anon@L1403C51` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1403](../../../../server/admin-routes.js#L1403) |
| `handleGovernanceApiRequest>anon@L1403C51>anon@L1418C28` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L1418](../../../../server/admin-routes.js#L1418) |
| `handleGovernanceApiRequest>anon@L1439C55` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1439](../../../../server/admin-routes.js#L1439) |
| `handleGovernanceApiRequest>anon@L1489C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1489](../../../../server/admin-routes.js#L1489) |
| `handleGovernanceApiRequest>anon@L1620C51` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1620](../../../../server/admin-routes.js#L1620) |
| `handleGovernanceApiRequest>anon@L1747C55` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1747](../../../../server/admin-routes.js#L1747) |
| `handleGovernanceApiRequest>anon@L1906C51` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1906](../../../../server/admin-routes.js#L1906) |
| `handleGovernanceApiRequest>anon@L1976C55` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L1976](../../../../server/admin-routes.js#L1976) |
| `handleGovernanceApiRequest>anon@L2041C55` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L2041](../../../../server/admin-routes.js#L2041) |
| `handleGovernanceApiRequest>anon@L2135C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L2135](../../../../server/admin-routes.js#L2135) |
| `handleGovernanceApiRequest>anon@L2211C51` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L2211](../../../../server/admin-routes.js#L2211) |
| `handleGovernanceApiRequest>anon@L2211C51>anon@L2345C36` | `anonymous_function` | No | `(i: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L2345](../../../../server/admin-routes.js#L2345) |
| `handleGovernanceApiRequest>anon@L2435C55` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L2435](../../../../server/admin-routes.js#L2435) |
| `handleGovernanceApiRequest>anon@L2745C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L2745](../../../../server/admin-routes.js#L2745) |
| `handleGovernanceApiRequest>anon@L2864C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L2864](../../../../server/admin-routes.js#L2864) |
| `handleGovernanceApiRequest>anon@L3005C37` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L3005](../../../../server/admin-routes.js#L3005) |
| `handleGovernanceApiRequest>anon@L3034C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L3034](../../../../server/admin-routes.js#L3034) |
| `handleGovernanceApiRequest>anon@L3218C57` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L3218](../../../../server/admin-routes.js#L3218) |
| `handleGovernanceApiRequest>anon@L3241C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L3241](../../../../server/admin-routes.js#L3241) |
| `handleGovernanceApiRequest>anon@L3375C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L3375](../../../../server/admin-routes.js#L3375) |
| `handleGovernanceApiRequest>anon@L3375C49>anon@L3458C31` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L3458](../../../../server/admin-routes.js#L3458) |
| `handleGovernanceApiRequest>anon@L3522C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L3522](../../../../server/admin-routes.js#L3522) |
| `handleGovernanceApiRequest>anon@L3888C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L3888](../../../../server/admin-routes.js#L3888) |
| `handleGovernanceApiRequest>anon@L3888C49>anon@L3993C26` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L3993](../../../../server/admin-routes.js#L3993) |
| `handleGovernanceApiRequest>anon@L4020C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L4020](../../../../server/admin-routes.js#L4020) |
| `handleGovernanceApiRequest>anon@L4020C53>pickBool` | `arrow_function` | No | `(a: unknown, b: unknown, fallback: unknown)` | `sync_value` | `server/admin-routes.js:handleGovernanceApiRequest>anon@L4020C53` | — | [server/admin-routes.js:L4149](../../../../server/admin-routes.js#L4149) |
| `handleGovernanceApiRequest>anon@L4332C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L4332](../../../../server/admin-routes.js#L4332) |
| `handleGovernanceApiRequest>anon@L4332C49>anon@L4410C27` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L4410](../../../../server/admin-routes.js#L4410) |
| `handleGovernanceApiRequest>anon@L4456C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L4456](../../../../server/admin-routes.js#L4456) |
| `handleGovernanceApiRequest>anon@L4456C53>anon@L4508C10` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L4508](../../../../server/admin-routes.js#L4508) |
| `handleGovernanceApiRequest>anon@L4593C13` | `anonymous_function` | No | `(err: unknown)` | `sync_value (throws: thrown_value)` | — | — | [server/admin-routes.js:L4593](../../../../server/admin-routes.js#L4593) |
| `handleGovernanceApiRequest>anon@L4629C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L4629](../../../../server/admin-routes.js#L4629) |
| `handleGovernanceApiRequest>anon@L4706C13` | `anonymous_function` | No | `(err: unknown)` | `sync_value (throws: thrown_value)` | — | — | [server/admin-routes.js:L4706](../../../../server/admin-routes.js#L4706) |
| `handleGovernanceApiRequest>anon@L4737C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L4737](../../../../server/admin-routes.js#L4737) |
| `handleGovernanceApiRequest>anon@L4737C49>anon@L4793C30` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L4793](../../../../server/admin-routes.js#L4793) |
| `handleGovernanceApiRequest>anon@L4825C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L4825](../../../../server/admin-routes.js#L4825) |
| `handleGovernanceApiRequest>anon@L5079C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L5079](../../../../server/admin-routes.js#L5079) |
| `handleGovernanceApiRequest>anon@L5443C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L5443](../../../../server/admin-routes.js#L5443) |
| `handleGovernanceApiRequest>anon@L5567C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L5567](../../../../server/admin-routes.js#L5567) |
| `handleGovernanceApiRequest>anon@L5702C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L5702](../../../../server/admin-routes.js#L5702) |
| `handleGovernanceApiRequest>anon@L5702C49>anon@L5717C45` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L5717](../../../../server/admin-routes.js#L5717) |
| `handleGovernanceApiRequest>anon@L5702C49>formatAdminIssueRow` | `arrow_function` | No | `(r: unknown)` | `sync_value` | `server/admin-routes.js:handleGovernanceApiRequest>anon@L5702C49`, `server/admin-routes.js:handleGovernanceApiRequest>anon@L5702C49>anon@L6079C25` | — | [server/admin-routes.js:L5756](../../../../server/admin-routes.js#L5756) |
| `handleGovernanceApiRequest>anon@L5702C49>anon@L5866C45` | `anonymous_function` | No | `(l: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L5866](../../../../server/admin-routes.js#L5866) |
| `handleGovernanceApiRequest>anon@L5702C49>anon@L6079C25` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L6079](../../../../server/admin-routes.js#L6079) |
| `handleGovernanceApiRequest>anon@L6146C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L6146](../../../../server/admin-routes.js#L6146) |
| `handleGovernanceApiRequest>anon@L6146C53>resolveEffectiveAdminLevelInTx` | `arrow_function` | No | `(uid: unknown, dbRole: unknown)` | `async -> promise` | `server/admin-routes.js:handleGovernanceApiRequest>anon@L6146C53` | — | [server/admin-routes.js:L6208](../../../../server/admin-routes.js#L6208) |
| `handleGovernanceApiRequest>anon@L6561C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L6561](../../../../server/admin-routes.js#L6561) |
| `handleGovernanceApiRequest>anon@L6782C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L6782](../../../../server/admin-routes.js#L6782) |
| `handleGovernanceApiRequest>anon@L6928C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L6928](../../../../server/admin-routes.js#L6928) |
| `handleGovernanceApiRequest>anon@L7065C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L7065](../../../../server/admin-routes.js#L7065) |
| `handleGovernanceApiRequest>anon@L7065C53>cleanOptStr` | `arrow_function` | No | `(val: unknown, maxLen: unknown)` | `sync_value` | `server/admin-routes.js:handleGovernanceApiRequest>anon@L7065C53` | — | [server/admin-routes.js:L7099](../../../../server/admin-routes.js#L7099) |
| `handleGovernanceApiRequest>anon@L7394C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L7394](../../../../server/admin-routes.js#L7394) |
| `handleGovernanceApiRequest>anon@L7394C49>anon@L7437C23` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L7437](../../../../server/admin-routes.js#L7437) |
| `handleGovernanceApiRequest>anon@L7457C57` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L7457](../../../../server/admin-routes.js#L7457) |
| `handleGovernanceApiRequest>anon@L7516C53` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L7516](../../../../server/admin-routes.js#L7516) |
| `handleGovernanceApiRequest>anon@L7625C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L7625](../../../../server/admin-routes.js#L7625) |
| `handleGovernanceApiRequest>anon@L7625C49>anon@L7768C32` | `anonymous_function` | No | `(g: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L7768](../../../../server/admin-routes.js#L7768) |
| `handleGovernanceApiRequest>anon@L7789C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L7789](../../../../server/admin-routes.js#L7789) |
| `handleGovernanceApiRequest>anon@L7911C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L7911](../../../../server/admin-routes.js#L7911) |
| `handleGovernanceApiRequest>anon@L8019C49` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L8019](../../../../server/admin-routes.js#L8019) |
| `handleGovernanceApiRequest>anon@L8080C57` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L8080](../../../../server/admin-routes.js#L8080) |
| `handleGovernanceApiRequest>anon@L8121C39` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L8121](../../../../server/admin-routes.js#L8121) |
| `handleGovernanceApiRequest>anon@L8144C57` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L8144](../../../../server/admin-routes.js#L8144) |
| `handleGovernanceApiRequest>anon@L8155C37` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L8155](../../../../server/admin-routes.js#L8155) |
| `handleGovernanceApiRequest>anon@L8209C51` | `anonymous_function` | No | `(tx: unknown)` | `async -> promise` | — | — | [server/admin-routes.js:L8209](../../../../server/admin-routes.js#L8209) |
| `handleGovernanceApiRequest>anon@L8209C51>anon@L8261C47` | `anonymous_function` | No | `(r: unknown)` | `sync_value` | — | — | [server/admin-routes.js:L8261](../../../../server/admin-routes.js#L8261) |
| `handleGovernanceApiRequest>appendRawCookie` | `arrow_function` | No | `(cookieStr: unknown)` | `void_or_implicit` | `server/admin-routes.js:handleGovernanceApiRequest` | — | [server/admin-routes.js:L8405](../../../../server/admin-routes.js#L8405) |

## [server/app.js](../../../../server/app.js) (`module`)
- **Imports / Dependencies**: `../lib/admin-test-customer.js`, `../lib/age-policy.js`, `../lib/authz.js`, `../lib/client-ip.js`, `../lib/db-tx.js`, `../lib/diagnostics.js`, `../lib/env-compat.js`, `../lib/feature-controls.js`, `../lib/pager-notifications.js`, `../lib/photo-storage.js`, `../lib/request-context.js`, `../lib/standalone-auth.js`, `../scripts/staging-runtime-probe.js`, `./admin-routes.js`, `./customer-profile-routes.js`, `./routes.js`, `@biteshark/runtime-adapter`, `node:fs`, `node:http`, `node:path`, `node:url`
- **Exports**: `DEFAULT_MAX_JSON_BYTES`, `AUTH_MAX_JSON_BYTES`, `DIAGNOSTICS_REPORT_MAX_JSON_BYTES`, `createStandaloneServer`
- **Top-Level Constants (8)**: `SERVER_DIR`, `DEFAULT_PUBLIC_DIR`, `DEFAULT_MAX_JSON_BYTES` *(exported)*, `AUTH_MAX_JSON_BYTES` *(exported)*, `DIAGNOSTICS_REPORT_MAX_JSON_BYTES` *(exported)*, `ALLOWED_STATIC_MIME`, `NO_CACHE_STATIC_FILES`, `MUTATING_HTTP_METHODS`

| Symbol | Kind | Exported | Parameters (Observed Basis) | Returns / Throws | Confirmed Callers (Inferred in italics) | Contracts | Lines |
|---|---|---|---|---|---|---|---|
| `safeDecodeSegment` | `function` | No | `(raw: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L133](../../../../server/app.js#L133) |
| `escapeHtml` | `function` | No | `(raw: unknown)` | `sync_value` | `server/app.js:renderAdminAccessDeniedHtml` | — | [server/app.js:L141](../../../../server/app.js#L141) |
| `sanitizeLoggedRequestPath` | `function` | No | `(pathname: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L150](../../../../server/app.js#L150) |
| `renderProfileFeatureDisabledHtml` | `function` | No | `()` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L162](../../../../server/app.js#L162) |
| `renderAdminAccessDeniedHtml` | `function` | No | `(userEmail: unknown, roleLabels: array)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L195](../../../../server/app.js#L195) |
| `parseActOnBehalfHeaders` | `function` | No | `(req: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L236](../../../../server/app.js#L236) |
| `applyBaselineSecurityHeaders` | `function` | No | `(res: unknown)` | `void_or_implicit` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L263](../../../../server/app.js#L263) |
| `appendSetCookie` | `function` | No | `(res: unknown, cookieValue: unknown)` | `void_or_implicit` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L270](../../../../server/app.js#L270) |
| `isIntentionalMaintenanceResponse` | `function` | No | `(statusCode: unknown, payload: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35>res.__bsDiagHook` | — | [server/app.js:L282](../../../../server/app.js#L282) |
| `sendJsonResponse` | `function` | No | `(res: unknown, statusCode: unknown, payload: unknown, extraHeaders: object)` | `void_or_implicit` | `server/app.js:createHandlerResponseAdapter>json`, `server/app.js:createHandlerResponseAdapter>send`, `server/app.js:createStandaloneServer>anon@L562C35`, `server/app.js:createStandaloneServer>anon@L562C35>anon@L1001C10>anon@L1010C14>sendJson` (+5) | — | [server/app.js:L290](../../../../server/app.js#L290) |
| `createHandlerResponseAdapter` | `function` | No | `(rawRes: unknown, govState: null_or_object)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L311](../../../../server/app.js#L311) |
| `createHandlerResponseAdapter>setHeader` | `object_method` | No | `(name: unknown, value: unknown)` | `sync_value` | — | — | [server/app.js:L314](../../../../server/app.js#L314) |
| `createHandlerResponseAdapter>getHeader` | `object_method` | No | `(name: unknown)` | `sync_value` | — | — | [server/app.js:L320](../../../../server/app.js#L320) |
| `createHandlerResponseAdapter>status` | `object_method` | No | `(code: unknown)` | `sync_value` | — | — | [server/app.js:L323](../../../../server/app.js#L323) |
| `createHandlerResponseAdapter>json` | `object_method` | No | `(payload: unknown)` | `sync_value` | — | — | [server/app.js:L328](../../../../server/app.js#L328) |
| `createHandlerResponseAdapter>send` | `object_method` | No | `(payload: unknown)` | `sync_value` | — | — | [server/app.js:L345](../../../../server/app.js#L345) |
| `createHandlerResponseAdapter>end` | `object_method` | No | `(chunk: unknown)` | `sync_value` | — | — | [server/app.js:L365](../../../../server/app.js#L365) |
| `BodyParseError.constructor` | `constructor` | No | `(status: unknown, code: unknown, message: unknown)` | `void_or_implicit` | — | — | [server/app.js:L375](../../../../server/app.js#L375) |
| `readBoundedJsonBody` | `function` | No | `(req: unknown, maxBytes: unknown)` | `async -> promise (throws: BodyParseError)` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L382](../../../../server/app.js#L382) |
| `parseQueryObject` | `function` | No | `(searchParams: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L419](../../../../server/app.js#L419) |
| `resolveSafePublicFile` | `function` | No | `(realPublicRoot: unknown, rawPathname: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L433](../../../../server/app.js#L433) |
| `readSafeSecurityFlag` | `function` | No | `(suffix: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/app.js:L508](../../../../server/app.js#L508) |
| `createStandaloneServer` | `function` | Yes | `({ dbAdapter, publicDir, releaseSha, trustProxy, maxJsonBytes, logger }: object)` | `sync_value (throws: Error)` | `server/index.js:main` | — | [server/app.js:L516](../../../../server/app.js#L516) |
| `createStandaloneServer>anon@L520C16` | `anonymous_function` | No | `()` | `sync_value` | — | — | [server/app.js:L520](../../../../server/app.js#L520) |
| `createStandaloneServer>getUser` | `object_method` | No | `(req: unknown)` | `async -> promise` | — | — | [server/app.js:L538](../../../../server/app.js#L538) |
| `createStandaloneServer>anon@L544C27` | `anonymous_function` | No | `()` | `sync_value` | — | — | [server/app.js:L544](../../../../server/app.js#L544) |
| `createStandaloneServer>anon@L562C35` | `anonymous_function` | No | `(req: unknown, res: unknown)` | `async -> promise` | — | — | [server/app.js:L562](../../../../server/app.js#L562) |
| `createStandaloneServer>anon@L562C35>res.__bsDiagHook` | `arrow_function` | No | `(statusCode: unknown, payload: unknown, extraHeaders: object)` | `async -> promise` | — | — | [server/app.js:L607](../../../../server/app.js#L607) |
| `createStandaloneServer>anon@L562C35>anon@L1001C10` | `anonymous_function` | No | `()` | `sync_value` | — | — | [server/app.js:L1001](../../../../server/app.js#L1001) |
| `createStandaloneServer>anon@L562C35>anon@L1001C10>anon@L1010C14` | `anonymous_function` | No | `()` | `sync_value` | — | — | [server/app.js:L1010](../../../../server/app.js#L1010) |
| `createStandaloneServer>anon@L562C35>anon@L1001C10>anon@L1010C14>sendJson` | `object_method` | No | `(status: unknown, payload: unknown, headers: unknown)` | `sync_value` | — | — | [server/app.js:L1018](../../../../server/app.js#L1018) |
| `createStandaloneServer>anon@L562C35>anon@L1242C32` | `anonymous_function` | No | `()` | `void_or_implicit` | — | — | [server/app.js:L1242](../../../../server/app.js#L1242) |
| `createStandaloneServer>anon@L562C35>anon@L1338C32` | `anonymous_function` | No | `()` | `void_or_implicit` | — | — | [server/app.js:L1338](../../../../server/app.js#L1338) |
| `createStandaloneServer>anon@L562C35>anon@L1356C34` | `anonymous_function` | No | `()` | `sync_value` | — | — | [server/app.js:L1356](../../../../server/app.js#L1356) |
| `createStandaloneServer>anon@L562C35>anon@L1401C32` | `anonymous_function` | No | `()` | `void_or_implicit` | — | — | [server/app.js:L1401](../../../../server/app.js#L1401) |
| `createStandaloneServer>anon@L562C35>anon@L1491C29` | `anonymous_function` | No | `()` | `void_or_implicit` | — | — | [server/app.js:L1491](../../../../server/app.js#L1491) |
| `createStandaloneServer>anon@L562C35>anon@L1515C29` | `anonymous_function` | No | `()` | `void_or_implicit` | — | — | [server/app.js:L1515](../../../../server/app.js#L1515) |
| `createStandaloneServer>closeGracefully` | `function` | No | `(timeoutMs: number)` | `async -> promise` | — | — | [server/app.js:L1557](../../../../server/app.js#L1557) |
| `createStandaloneServer>closeGracefully>anon@L1561C22` | `anonymous_function` | No | `(resolve: unknown)` | `void_or_implicit` | — | — | [server/app.js:L1561](../../../../server/app.js#L1561) |
| `createStandaloneServer>closeGracefully>anon@L1561C22>anon@L1562C31` | `anonymous_function` | No | `()` | `void_or_implicit` | — | — | [server/app.js:L1562](../../../../server/app.js#L1562) |

## [server/customer-exploration-routes.js](../../../../server/customer-exploration-routes.js) (`module`)
- **Imports / Dependencies**: `../lib/authz.js`, `../lib/customer-exploration.js`, `../lib/diagnostics.js`, `../lib/discovery.js`, `../lib/editorial-stories.js`, `../lib/feature-controls.js`, `../lib/photo-storage.js`, `@biteshark/runtime-adapter`
- **Exports**: `CUSTOMER_EXPLORATION_PATHS`, `handleCustomerExplorationRoute`
- **Top-Level Constants (1)**: `CUSTOMER_EXPLORATION_PATHS` *(exported)*

| Symbol | Kind | Exported | Parameters (Observed Basis) | Returns / Throws | Confirmed Callers (Inferred in italics) | Contracts | Lines |
|---|---|---|---|---|---|---|---|
| `shortInternalActorTag` | `function` | No | `(userId: unknown)` | `sync_value` | `server/customer-exploration-routes.js:recordExplorationDiagnostic` | — | [server/customer-exploration-routes.js:L55](../../../../server/customer-exploration-routes.js#L55) |
| `resolveCallerExplorationFeatureFlags` | `function` | No | `(dbAdapter: unknown, req: unknown, verifiedUser: unknown)` | `async -> promise` | `server/customer-exploration-routes.js:handleCustomerExplorationRoute` | — | [server/customer-exploration-routes.js:L61](../../../../server/customer-exploration-routes.js#L61) |
| `recordExplorationDiagnostic` | `function` | No | `(dbAdapter: unknown, req: unknown, { featureKey, operationName, routeTemplate, httpMethod, httpStatus, severity, errorCode, message, retryable, outcomeState, actorId, safeContext }: object)` | `async -> promise` | `server/customer-exploration-routes.js:handleCustomerExplorationRoute`, `server/customer-exploration-routes.js:sendExplorationError` | — | [server/customer-exploration-routes.js:L106](../../../../server/customer-exploration-routes.js#L106) |
| `sendExplorationError` | `function` | No | `(dbAdapter: unknown, req: unknown, sendJson: unknown, err: unknown, { featureKey, operationName, routeTemplate, method, userId }: object)` | `sync_value (throws: thrown_value)` | `server/customer-exploration-routes.js:handleCustomerExplorationRoute` | — | [server/customer-exploration-routes.js:L150](../../../../server/customer-exploration-routes.js#L150) |
| `sendExplorationError>anon@L173C17` | `anonymous_function` | No | `()` | `void_or_implicit` | — | — | [server/customer-exploration-routes.js:L173](../../../../server/customer-exploration-routes.js#L173) |
| `handleCustomerExplorationRoute` | `function` | Yes | `({ pathname, method, req, query, body, verifiedUser, dbAdapter, sendJson, rawRes }: object)` | `async -> promise` | `server/admin-routes.js:handleGovernanceApiRequest` | [CTR-CUSTOMER-EXPLORATION](../CONTRACTS-CATALOG.md) | [server/customer-exploration-routes.js:L203](../../../../server/customer-exploration-routes.js#L203) |

## [server/customer-profile-routes.js](../../../../server/customer-profile-routes.js) (`module`)
- **Imports / Dependencies**: `../lib/authz.js`, `../lib/customer-profile.js`, `../lib/db-tx.js`, `../lib/diagnostics.js`, `../lib/env-compat.js`, `../lib/feature-controls.js`, `../lib/pager-notifications.js`, `../lib/photo-storage.js`, `@biteshark/runtime-adapter`
- **Exports**: `CUSTOMER_PROFILE_PATHS`, `resolveCallerProfileFeatureFlags`, `recordProfileDiagnostic`, `handleCustomerProfileRoute`, `applyUnlistedSharedSecurityHeaders`, `handlePublicSharedPageRequest`, `handlePublicSharedPhotoRequest`
- **Top-Level Constants (1)**: `CUSTOMER_PROFILE_PATHS` *(exported)*

| Symbol | Kind | Exported | Parameters (Observed Basis) | Returns / Throws | Confirmed Callers (Inferred in italics) | Contracts | Lines |
|---|---|---|---|---|---|---|---|
| `shortInternalActorTag` | `function` | No | `(userId: unknown)` | `sync_value` | `server/customer-profile-routes.js:recordProfileDiagnostic` | — | [server/customer-profile-routes.js:L75](../../../../server/customer-profile-routes.js#L75) |
| `resolveCallerProfileFeatureFlags` | `function` | Yes | `(dbAdapter: unknown, req: unknown, verifiedUser: unknown)` | `async -> promise` | `server/customer-profile-routes.js:handleCustomerProfileRoute`, `server/customer-profile-routes.js:handlePublicSharedPageRequest`, `server/customer-profile-routes.js:handlePublicSharedPhotoRequest` | — | [server/customer-profile-routes.js:L81](../../../../server/customer-profile-routes.js#L81) |
| `recordProfileDiagnostic` | `function` | Yes | `(dbAdapter: unknown, req: unknown, { featureKey, operationName, routeTemplate, httpMethod, httpStatus, severity, errorCode, message, retryable, outcomeState, actorId, safeContext }: object)` | `async -> promise` | `server/customer-profile-routes.js:handleCustomerProfileRoute`, `server/customer-profile-routes.js:handlePublicSharedPageRequest`, `server/customer-profile-routes.js:handlePublicSharedPhotoRequest` | — | [server/customer-profile-routes.js:L126](../../../../server/customer-profile-routes.js#L126) |
| `sendProfileError` | `function` | No | `(sendJson: unknown, req: unknown, err: unknown)` | `sync_value` | `server/customer-profile-routes.js:handleCustomerProfileRoute` | — | [server/customer-profile-routes.js:L170](../../../../server/customer-profile-routes.js#L170) |
| `handleCustomerProfileRoute` | `function` | Yes | `({ pathname, method, req, query, body, verifiedUser, dbAdapter, sendJson, rawRes }: object)` | `async -> promise (throws: CustomerProfileDomainError, thrown_value)` | `server/admin-routes.js:handleGovernanceApiRequest` | — | [server/customer-profile-routes.js:L192](../../../../server/customer-profile-routes.js#L192) |
| `applyUnlistedSharedSecurityHeaders` | `function` | Yes | `(res: unknown)` | `void_or_implicit` | `server/customer-profile-routes.js:handlePublicSharedPageRequest` | — | [server/customer-profile-routes.js:L697](../../../../server/customer-profile-routes.js#L697) |
| `handlePublicSharedPageRequest` | `function` | Yes | `({ rawToken, method, req, res, dbAdapter, viewerAuthenticated, viewerUser }: object)` | `async -> promise` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/customer-profile-routes.js:L715](../../../../server/customer-profile-routes.js#L715) |
| `handlePublicSharedPhotoRequest` | `function` | Yes | `({ rawToken, attachmentId, method, req, res, dbAdapter, viewerUser }: object)` | `async -> promise` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/customer-profile-routes.js:L793](../../../../server/customer-profile-routes.js#L793) |

## [server/index.js](../../../../server/index.js) (`module`)
- **Imports / Dependencies**: `../lib/env-compat.js`, `../lib/standalone-auth.js`, `./app.js`, `pg`

| Symbol | Kind | Exported | Parameters (Observed Basis) | Returns / Throws | Confirmed Callers (Inferred in italics) | Contracts | Lines |
|---|---|---|---|---|---|---|---|
| `validateStartupEnvironment` | `function` | No | `()` | `sync_value (throws: Error)` | `server/index.js:main` | — | [server/index.js:L23](../../../../server/index.js#L23) |
| `main` | `function` | No | `()` | `async -> promise (throws: Error)` | `server/index.js:<top_level>` | — | [server/index.js:L56](../../../../server/index.js#L56) |
| `main>anon@L68C19` | `anonymous_function` | No | `(err: unknown)` | `void_or_implicit` | — | — | [server/index.js:L68](../../../../server/index.js#L68) |
| `dbAdapter.query` | `object_method` | No | `(text: unknown, params: unknown)` | `sync_value` | — | — | [server/index.js:L100](../../../../server/index.js#L100) |
| `dbAdapter.connect` | `object_method` | No | `()` | `sync_value` | — | — | [server/index.js:L101](../../../../server/index.js#L101) |
| `main>handleSignal` | `function` | No | `(signal: unknown)` | `async -> promise` | `server/index.js:main>anon@L152C24`, `server/index.js:main>anon@L153C23`, `server/index.js:main>anon@L155C26` | — | [server/index.js:L131](../../../../server/index.js#L131) |
| `main>anon@L155C26` | `anonymous_function` | No | `(msg: unknown)` | `void_or_implicit` | — | — | [server/index.js:L155](../../../../server/index.js#L155) |
| `top>anon@L163C13` | `anonymous_function` | No | `(err: unknown)` | `void_or_implicit` | — | — | [server/index.js:L163](../../../../server/index.js#L163) |

## [server/routes.js](../../../../server/routes.js) (`module`)
- **Imports / Dependencies**: `../api/bookings/create.js`, `../api/bookings/list.js`, `../api/catalog/cities.js`, `../api/catalog/cuisines.js`, `../api/catalog/featured.js`, `../api/community/list.js`, `../api/community/mine.js`, `../api/community/moderate.js`, `../api/community/post.js`, `../api/favorites/list.js`, `../api/favorites/toggle.js`, `../api/notifications/settings.js`, `../api/owner/bookings.js`, `../api/owner/location.js`, `../api/owner/profile.js`, `../api/owner/requests.js`, `../api/owner/schedule.js`, `../api/owner/stats.js`, `../api/pager/staff.js`, `../api/pager/status.js`, `../api/pager/subscriptions.js`, `../api/pager/telemetry.js`, `../api/pager/update.js`, `../api/pager/worker.js`, `../api/schedule/today.js`, `../api/trucks.js`, `../api/trucks/[id].js`, `../api/trucks/availability.js`, `../api/trucks/nearby.js`, `../api/trucks/search.js`
- **Exports**: `STATIC_API_ROUTES`, `DYNAMIC_TRUCK_BY_ID_ROUTE`, `REGISTERED_DOMAIN_ROUTE_COUNT`, `matchDomainApiRoute`
- **Top-Level Constants (3)**: `STATIC_API_ROUTES` *(exported)*, `DYNAMIC_TRUCK_BY_ID_ROUTE` *(exported)*, `REGISTERED_DOMAIN_ROUTE_COUNT` *(exported)*

| Symbol | Kind | Exported | Parameters (Observed Basis) | Returns / Throws | Confirmed Callers (Inferred in italics) | Contracts | Lines |
|---|---|---|---|---|---|---|---|
| `defineRoute` | `function` | No | `(pattern: unknown, mod: unknown, extra: object)` | `sync_value (throws: Error)` | `server/routes.js:<top_level>` | — | [server/routes.js:L35](../../../../server/routes.js#L35) |
| `matchDomainApiRoute` | `function` | Yes | `(pathname: unknown)` | `sync_value` | `server/app.js:createStandaloneServer>anon@L562C35` | — | [server/routes.js:L103](../../../../server/routes.js#L103) |

## [server/vendor-operations-routes.js](../../../../server/vendor-operations-routes.js) (`module`)
- **Imports / Dependencies**: `../lib/authz.js`, `../lib/db-tx.js`, `../lib/diagnostics.js`, `../lib/vendor-operations.js`, `@biteshark/runtime-adapter`
- **Exports**: `VENDOR_OPERATIONS_PATHS`, `handleVendorOperationsRoute`
- **Top-Level Constants (1)**: `VENDOR_OPERATIONS_PATHS` *(exported)*

| Symbol | Kind | Exported | Parameters (Observed Basis) | Returns / Throws | Confirmed Callers (Inferred in italics) | Contracts | Lines |
|---|---|---|---|---|---|---|---|
| `resolveNow` | `function` | No | `(req: unknown)` | `sync_value` | `server/vendor-operations-routes.js:handleVendorOperationsRoute` | — | [server/vendor-operations-routes.js:L32](../../../../server/vendor-operations-routes.js#L32) |
| `handleVendorOperationsRoute` | `function` | Yes | `({ pathname, method, req, query, body, dbAdapter, sendJson }: object)` | `async -> promise` | `server/admin-routes.js:handleGovernanceApiRequest` | [CTR-VENDOR-DAILY-OPERATIONS](../CONTRACTS-CATALOG.md) | [server/vendor-operations-routes.js:L38](../../../../server/vendor-operations-routes.js#L38) |
