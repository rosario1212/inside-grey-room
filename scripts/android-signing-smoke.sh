#!/usr/bin/env bash
# Credential-free proof of the exact Android signing command on a disposable COPY.
set -euo pipefail
umask 077
artifact=${1:?Usage: android-signing-smoke.sh unsigned.aab}
test -s "$artifact"
work="$(mktemp -d "${RUNNER_TEMP:-/tmp}/igr-signing-smoke.XXXXXX")"
trap 'rm -rf "$work"' EXIT
before="$(sha256sum "$artifact" | cut -d' ' -f1)"
cp "$artifact" "$work/smoke.aab"
export STORE_PASS="$(openssl rand -hex 24)"
export KEY_PASS="$STORE_PASS"
keytool -genkeypair -noprompt -storetype PKCS12 -keystore "$work/disposable.p12" \
  -storepass:env STORE_PASS -keypass:env KEY_PASS -alias disposable \
  -dname 'CN=IGR disposable CI fixture - never distribute' -keyalg RSA -keysize 2048 -validity 2
bash scripts/sign-android-aab.sh "$work/smoke.aab" "$work/disposable.p12" disposable
node scripts/mobile-artifact-manifest.mjs android "$work/smoke.aab" "$work/smoke-manifest.json"
after="$(sha256sum "$artifact" | cut -d' ' -f1)"
signed="$(sha256sum "$work/smoke.aab" | cut -d' ' -f1)"
test "$before" = "$after" || { echo 'Unsigned build artifact was modified' >&2; exit 1; }
test "$signed" != "$before" || { echo 'Disposable signing did not change the copy' >&2; exit 1; }
echo 'PASS disposable AAB signing, verification and manifest; unsigned artifact preserved.'
# Neither the generated keystore nor the signed copy is uploaded.
