Bêta actuelle : version interne v12.11.0 ; version store 1.0.0, build initial 121100. Voir `MOBILE_BETA_RELEASE_V60.md`.

# Inside Grey Room — App Store release candidate

## Native baseline

- Capacitor 8.5.2
- Bundle ID: `com.insidegreyroom.game`
- iOS deployment target: iOS 15.0+
- Submission toolchain: Xcode 26+ / iOS 26 SDK+
- First release target: iPhone (`TARGETED_DEVICE_FAMILY = 1`)
- Internal version comes from `package.json`. The shared native release profile defaults to public version `1.0.0` and internal-derived build `121100` (for internal 12.11.0). Use `IGR_STORE_VERSION` / `IGR_STORE_BUILD` or the platform overrides `IOS_MARKETING_VERSION` / `IOS_BUILD_NUMBER`. Increase the build for every upload.
- Camera and microphone usage strings are injected in `Info.plist`
- `PrivacyInfo.xcprivacy` is included in the app resources
- Standard Apple/WebKit encryption only; `ITSAppUsesNonExemptEncryption=false`
- Native background lifecycle releases live media and resynchronizes the room on return
- Local notification permission is opt-in and requested only from the Notifications settings
- Native bundle excludes the private web beta DLC invite/code unlock module

## Build locally on a Mac

Requirements: Node 22+, Xcode 26+ and an Apple Developer account for device signing/distribution.

```bash
npm install
npm run ios:init
npm run ios:open
```

After the first initialization:

```bash
npm run ios:sync
npm run ios:open
```

Unsigned simulator validation:

```bash
npm run ios:sim
```

Example first public version:

```bash
IOS_MARKETING_VERSION=1.0.0 IOS_BUILD_NUMBER=121100 IOS_TEAM_ID=YOUR_TEAM_ID npm run ios:archive
```

You can also use **Product > Archive** in Xcode and then **Distribute App > App Store Connect**.

## Manual signed TestFlight candidate (GitHub Actions)

The `iOS TestFlight Candidate` workflow creates a signed, checked IPA and release manifest; it **never uploads** to Apple or enables payments. The existing unsigned iOS CI continues to run without signing credentials.

Before running it:

1. Activate the Apple Developer membership, register the explicit App ID `com.insidegreyroom.game`, and create the corresponding App Store Connect app.
2. On a trusted Mac, export the Apple Distribution certificate **with its private key** as a password-protected P12 and download an App Store Connect distribution provisioning profile for that exact app/team. Keep a secure offline copy.
3. In GitHub Settings → Environments, configure `mobile-beta-signing` with approval by the owner and allowed branches restricted to reviewed `main` and `chalet/beta-2027-01-candidate`. Add the environment secrets:
   - `IOS_DISTRIBUTION_CERT_P12_BASE64` (base64 P12)
   - `IOS_DISTRIBUTION_CERT_PASSWORD`
   - `IOS_APP_STORE_PROFILE_BASE64` (base64 .mobileprovision)
   - `IOS_TEAM_ID` (10-character Apple Team ID)
4. Do not paste or commit any certificate, profile, password or private key into chat or source. The manual workflow must first exist on the default GitHub branch; the candidate PR does not authorize that merge.
5. Run Actions → **iOS TestFlight Candidate** on the reviewed commit. Set public version `1.0.0` and the next unused build number (`121100` only if it has not yet been uploaded). The workflow checks the profile's app ID, team, expiration, certificate match and distribution entitlements, then verifies the exported IPA's signature and metadata.
6. Download `inside-grey-room-testflight-ipa`; compare `ios-release-manifest.json` with the Android manifest (same source commit, public version and build for the group test). Verify SHA-256. Upload the IPA manually to App Store Connect with Apple's Transporter or Xcode Organizer, then assign the build in TestFlight. External testers may require Beta App Review.

The first real signing run and store acceptance remain unverified until owner-supplied credentials and a physical device are available. See [Apple's provisioning profile guide](https://developer.apple.com/help/account/provisioning-profiles/create-an-app-store-provisioning-profile/) and [GitHub's signing guidance](https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/sign-xcode-applications).

## Premium content / StoreKit blocker

Inside Grey Room already contains premium DLC/access states. The private web/PWA beta may use owner-issued tester codes, but those controls are removed from the Capacitor native bundle.

Before exposing paid premium content in a public App Store build:

1. create the corresponding non-consumable in-app purchases in App Store Connect;
2. connect StoreKit purchase + restore behavior to `window.IGR_STORE_COMMERCE_ADAPTER`;
3. verify transactions server-side before granting the matching Supabase entitlement;
4. handle revoked/refunded transactions;
5. test sandbox/TestFlight purchase and **Restore Purchases** on a second installation/device.

Do not restore the legacy invite-code UI to the native app as an alternate premium unlock path. In the no-sale beta, locked extensions explicitly show purchase unavailability and do not offer a clickable buy button or fallback CHF price. Existing server-authorized host/test licences remain available. Native purchase UI requires a complete configured adapter and a real localized store price.

`npm run store:check` validates the test build. `npm run store:commercial-check` is intentionally RED for a paid release until the above billing and receipt-validation work is implemented and verified. Do not treat a green beta check as permission to start selling.

## App Store Connect — privacy answers

The native candidate contains no advertising SDK and does not track users across apps or websites.

Declare, matching `PrivacyInfo.xcprivacy` and the actual backend behavior:

- Identifiers > User ID — linked to user — App Functionality
- User Content > Gameplay Content — linked to user — App Functionality
- User Content > Other User Content — linked to user — App Functionality
- User Content > Customer Support — linked to user — App Functionality

Camera/microphone WebRTC media is live-only and is not recorded by Inside Grey Room. Do not declare stored audio/video unless that behavior changes.

## User-generated content / safety

Before release keep all of these functional:

- server-side text filtering for pseudo/messages/support inputs;
- acceptance of Terms + Community Rules before multiplayer/social actions;
- report flow;
- block flow;
- support/contact form;
- moderation review of reports;
- profile photo uploads disabled in the native store candidate until image moderation exists.

## Account lifecycle

The app exposes profile recovery and permanent server-profile deletion from the in-app account center. The public `delete-account.html` path is retained as a second route.

## Review notes

Explain to App Review that Inside Grey Room is a synchronous multiplayer investigation game. The base game also provides a one-device local mode, which gives reviewers a reliable path through a dossier without assembling a full room.

State clearly:

- how to start the local mode;
- how to create a multiplayer room;
- how another device joins with the five-character room code;
- that camera/microphone are optional and only used during a voluntarily activated live interrogation stream;
- that no live media is recorded;
- where Report, Block, Privacy, Support and Delete Account are located;
- that scenarios are fictional and may include mature themes including murder, suicide, drugs, coercion and moral responsibility;
- how premium products are purchased/restored once StoreKit is enabled.

Keep the backend online throughout review. If premium products require a reviewer account or special review instructions, provide them in App Review Information rather than adding a secret unlock mechanism to the app.

## Age rating

Complete Apple's current age-rating questionnaire in App Store Connect based on the real scenario content. Do not rely only on the in-app 16+ confirmation; the App Store rating must independently reflect violence, death/suicide references, drugs and unrestricted user communication.

## Release checklist

1. `npm run store:check` green.
2. Android and iOS CI green.
3. Test on at least one recent physical iPhone and one older supported iPhone.
4. Test deny/allow flows for camera, microphone and notifications.
5. Test background/foreground during a room and during an interrogation.
6. Test Wi-Fi <-> cellular reconnection.
7. Test report, block, friend request, profile recovery and permanent deletion.
8. Check every legal/support URL from the native app.
9. If premium products are exposed: purchase, cancel, restore, reinstall and refund/revocation behavior all pass.
10. Check that the final native bundle contains no legacy DLC invite/code UI.
11. Run Xcode Organizer validation on the final archive.
12. Complete Privacy, Age Rating, IAP metadata and App Review Information in App Store Connect.
13. Upload through Xcode Organizer/TestFlight before production review.
