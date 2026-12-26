#!/usr/bin/env bash
# Sign ONLY the supplied AAB with the supplied upload keystore. No network/upload.
set -euo pipefail
artifact=${1:?Usage: sign-android-aab.sh artifact.aab keystore alias}
keystore=${2:?Missing keystore}
alias=${3:?Missing key alias}
: "${STORE_PASS:?Missing STORE_PASS environment variable}"
: "${KEY_PASS:?Missing KEY_PASS environment variable}"
case "$artifact" in *.aab) ;; *) echo 'Expected an Android App Bundle (.aab)' >&2; exit 1;; esac
test -s "$artifact" && test -s "$keystore" || { echo 'Missing or empty signing input' >&2; exit 1; }
# Passwords stay in environment variables rather than command-line arguments.
jarsigner -sigalg SHA256withRSA -digestalg SHA-256 \
  -keystore "$keystore" -storepass:env STORE_PASS -keypass:env KEY_PASS "$artifact" "$alias"
verified="$(jarsigner -J-Duser.language=en -J-Duser.country=US -verify "$artifact")"
printf '%s\n' "$verified" | grep -Fx 'jar verified.' >/dev/null || { echo 'AAB signature was not verified' >&2; exit 1; }
echo 'AAB signature verified.'
