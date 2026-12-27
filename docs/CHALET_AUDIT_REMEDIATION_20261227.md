# Audit remediation / candidate for January 2027

Baseline: frozen commit f102955fa8436d03b73ad8c1788e131172d9a44a. Working branch: chalet/audit-fix-2027-01. Draft PR: #867. Production and original frozen preview are not modified.

| Audit item | State | Acceptance |
|---|---|---|
| IGR-03 TURN | Fixed in code; offline regression passes | Validate exact preview hostname, secret bindings and real relay via two networks. |
| IGR-04 Black flow recovery | Fixed in code; offline regression passes | Real iPhone/Android camera and audio, background/resume, private cut and failure recovery. |
| IGR-07 Maître narrative | Fixed in code | Verify selected outcome and carried narrative. |
| IGR-08 Cartel 030/031 English copy | Fixed in code | Check FR/EN display. |
| IGR-06 editorial | 20 private draft changes staged for eight cards (001, 002, 009); max 151 words; no activation | Review exact source / candidate in private database, preserve all clues and outcomes. Extend display overlay or pack assembly compatibly and prove exact match before activating. Do not publish role texts. |
| IGR-01 Heritage | Commercial blocker; explicit known-pattern asset guard added | Move online private cards, conditional evidence and calculated outcomes to authorized server projections. Never send a whole online pack to guests. Separate licensed local Pass & Play; verify cache purge and asset access for public/guest/host. Existing beta must not be described as secure. |
| IGR-02 native commerce | Commercial blocker remains | Store account/product setup, verified transactions and restoration in sandbox; do not accept real payments during playtest. |
| IGR-05 Cartel 029 | No fabricated approvals | Independent narrative review and a complete 6–11-player run. |
| IGR-09 dependencies/permissions | Full dependency audit locally clean after pinned Capacitor 8.7.2 and in-range lock refresh (8 advisories → 0); production-only audit also clean. Native build CI pending. | Verify CI on new lock. RPCs without token parameters checked: four create/join/support functions rate-limited, one read-only catalogue status; remaining token-gated RPCs need granular verification, no blanket revocations. |
| IGR-10 physical QA / staging | Pending | Test isolated rooms or separate staging database. Record pass/fail by device and network, not synthetic claims. |

## Chalet test protocol

Use four phones (at least one iOS and one Android); create a dedicated test room with no real player data. Test each supported four-person setup without spoilers; each person reads their own role. For two complete games record room creation/join, assigned roles, phase timers, investigation, verdict, restart and reconnect, including a temporary network loss and host departure where supported. For video verify both media directions, permissions rejected then granted, direct video, confidential cut (60s), black screen retry, return from background and camera/microphone off on exit. Use distinct Wi-Fi/mobile networks. Log phase, device/OS, symptom and whether reproducible; never record private role content or audio/video.

## Release policy

No merge or public paid release based solely on green unit tests. All pending checks are explicit. A licensed local campaign may necessarily disclose its complete local pack to the device owner; online guest role/phase isolation is the strict requirement. Native store commercial check remains intentionally red until the actual billing and confidentiality boundaries are implemented and tested. Do not change the production DB or accept independent reviewer attestations without real evidence.
