# Audit follow-up — Heritage private content and editorial candidate (27 Dec 2026)

This follow-up branches from the validated chalet candidate bf0d763ac720ed843b733fd6efab30607e6f4783. It does not alter frontend runtime code or deploy a new application. Neither main nor the previous frozen beta is modified.

## Heritage — private server staging
The two schema migrations have already been applied to the connected database. The stage is intentionally private and unavailable to API roles: no table grants, RLS with no permissive policy, no anonymous/authenticated/service-role function execute, no public RPC. The security advisor's RLS-without-policy informational finding is intentional; do not add a blanket policy.

Private approved-source provisioning is a separate step; do not commit role text, outcome text or bulk dumps to the repository. 745 staged entries (all 745 exact payload and source-revision matches): Cendres 35 role projections and 15 base outcomes; Kuroi 35 and 15; Maître 630 role projections and 15 base outcomes (all chapters/roles/variants/relationship states). Tests: 2,100/2,100 role projections at reading/play/decision are exact and have no outcome; 90/90 base-outcome projections at reveal/finished match; malformed role, bad variant, lobby, unknown token rejected; API grants absent. The stage validates only static/private projections, not full live-game authorization or visual rendering. No actual player sessions have been modified or used as tests.

Important: the current web/mobile bundles and the public source repository still expose narrative content. No claim of secrecy or paid-release readiness until dynamic evidence, consequences, carry state, role assignments and offline/licensed modes are migrated; server responses must enforce membership/phase, avoid CDN and PWA caching, and client assets must be redacted. Repository visibility is a separate owner decision. Previously downloaded bundles or public repository copies cannot be recalled. Maintain versioned legacy packs for existing rooms and build tests for no cross-role or premature reveal. Do not enable native purchases until billing and sandbox entitlements are tested.

## DLC manuscript 009
Six long role cards have sixteen staged revisions. Four stale suggestions for already-short cards in scenarios 001 and 002 were rejected; no live changes. Read-only QA on the actual 009 pack builder verified sixteen exact source matches and runtime matches, six revised cards, longest 151 words, unchanged non-card pack, chronology, objectives and identity. This is mechanical QA, not a human review of narrative nuance. The activation SQL is a manually reviewed release candidate, not an automatic migration; do not execute until editorial review and release authorization. It snapshots canonical packs in a transaction, requires all sixteen exact changes, matches source hashes and original text, asserts actual output equals the preflight projection, and rolls back on a mismatch. Existing pinned room packs remain unchanged; validate fresh rooms and all three variants after approval.

## Preview release blocker
The chalet candidate returned HTTP 200. Same-origin preview TURN preflight returned 204 with no-store; missing authentication returned 401; a synthetic call reached the relay configuration check and returned 503 turn_not_configured. The preview requires CF_TURN_KEY_ID and CF_TURN_KEY_TOKEN configured through the appropriate secret mechanism. No actual credentials have been read, copied or logged here. After setup, verify two real devices, different networks, permissions, renegotiation, relay and no pre-reveal data. Do not equate successful CI with a successful live camera call.

## Release gates
- [ ] Owner decision on repository visibility and access integrations.
- [ ] Configure preview TURN credentials, validate a real two-network call and mobile permissions.
- [ ] Editorial approval and fresh-room test of 009.
- [ ] Integrate private projections and remove static leaks; re-run entitlement and phase checks.
- [ ] Human multiplayer tests, including Cartel 029 independent reviewers and full Heritage chapters.
- [ ] Native store billing sandbox, entitlement restoration, refunds, and privacy validation before monetization.

No live activation, no purchase, no merge.
