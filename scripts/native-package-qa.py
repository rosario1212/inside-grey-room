"""Fail builds when the compiled native package diverges from reviewed web assets.

No signing credentials, player data, or external network access are used.
"""
import collections
import hashlib
import json
import os
from pathlib import Path
import plistlib
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile

ANDROID = "{http://schemas.android.com/apk/res/android}"
APP_ID = "com.insidegreyroom.game"
FORBIDDEN = {
    "dlc-invites-v12-45.js", "dlc-invites-v12-45.css", "heritage-access-code-v14.js"
}


def check(condition, message):
    if not condition:
        raise ValueError(message)


def digest(stream):
    h = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        h.update(block)
    return h.hexdigest()


def expected_files(www):
    check(www.is_dir(), "Native web bundle is missing")
    result = {}
    for file in www.rglob("*"):
        check(not file.is_symlink(), "Symlink in reviewed web bundle")
        if file.is_file():
            relative = file.relative_to(www).as_posix()
            check(file.name.lower() not in FORBIDDEN, "Legacy access-code asset in native build: " + relative)
            with file.open("rb") as stream:
                result[relative] = digest(stream)
    check({"index.html", "native-store-boundary-v14.js"} <= result.keys(),
          "Reviewed web bundle lacks required runtime files")
    return result


def verify_web_assets(expected, names, open_file, prefix):
    counts = collections.Counter(name for name in names if name.startswith(prefix))
    check(all(count == 1 for count in counts.values()), "Duplicate packaged web asset")
    for name in counts:
        check(Path(name).name.lower() not in FORBIDDEN, "Legacy access-code asset in native package: " + name)
    for rel, sha in expected.items():
        name = prefix + rel
        check(name in counts, "Missing packaged web asset: " + rel)
        with open_file(name) as stream:
            check(digest(stream) == sha, "Packaged web asset differs: " + rel)
    print(f"PASS {len(expected)} reviewed web assets match the compiled package (SHA-256)")


def verify_archive(www, archive, prefix):
    expected = expected_files(www)
    with zipfile.ZipFile(archive) as package:
        verify_web_assets(expected, package.namelist(), package.open, prefix)


def verify_ios_app(www, app, release):
    check(app.is_dir(), "Compiled iOS application missing")
    public = app / "public"
    names = ["public/" + f.relative_to(public).as_posix() for f in public.rglob("*") if f.is_file()]
    verify_web_assets(expected_files(www), names, lambda name: (app / name).open("rb"), "public/")
    with (app / "Info.plist").open("rb") as stream:
        info = plistlib.load(stream)
    check(info.get("CFBundleIdentifier") == APP_ID, "iOS bundle identifier mismatch")
    check(info.get("CFBundleShortVersionString") == release["marketingVersion"], "iOS marketing version mismatch")
    check(str(info.get("CFBundleVersion")) == str(release["build"]), "iOS build mismatch")
    check((app / "PrivacyInfo.xcprivacy").is_file(), "Privacy manifest missing from compiled iOS app")
    for permission in ("NSCameraUsageDescription", "NSMicrophoneUsageDescription"):
        check(bool(info.get(permission)), "Missing iOS permission disclosure " + permission)
    print("PASS compiled iOS identity, version, privacy manifest and permission disclosures")


def verify_android_manifest(xml, release, *, debug):
    top = ET.fromstring(xml)
    check(top.get("package") == APP_ID, "Android application identifier mismatch")
    check(top.get(ANDROID + "versionName") == release["marketingVersion"], "Android marketing version mismatch")
    check(top.get(ANDROID + "versionCode") == str(release["build"]), "Android build mismatch")
    sdk = top.find("uses-sdk")
    check(sdk is not None and sdk.get(ANDROID + "minSdkVersion") == "24"
          and sdk.get(ANDROID + "targetSdkVersion") == "36", "Android SDK baseline mismatch")
    app = top.find("application")
    check(app is not None, "Android manifest lacks application")
    for key in ("allowBackup", "fullBackupContent", "usesCleartextTraffic"):
        check(app.get(ANDROID + key) == "false", "Android unsafe or absent manifest attribute: " + key)
    rules = app.get(ANDROID + "dataExtractionRules") or ""
    # APK Analyzer can decode references as names or numeric resource IDs.
    check(rules.startswith("@") and rules not in ("@", "@null", "@0x0", "@0"), "Android data extraction rules missing")
    check(not app.get(ANDROID + "networkSecurityConfig"), "Unexpected Android network security override")
    if not debug:
        check(app.get(ANDROID + "debuggable", "false") == "false", "Release is debuggable")
    names = {p.get(ANDROID + "name") for p in top.findall("uses-permission")}
    check({"android.permission.CAMERA", "android.permission.RECORD_AUDIO"} <= names,
          "Android camera or microphone permission missing")
    print("PASS Android identity, version, SDK, backup/transfer and transport manifest settings")


def verify_backup_rules(xml):
    top = ET.fromstring(xml)
    check(top.tag == "data-extraction-rules", "Wrong Android extraction rule root")
    expected = {"root", "file", "database", "sharedpref", "external",
                "device_root", "device_file", "device_database", "device_sharedpref"}
    for section in ("cloud-backup", "device-transfer"):
        rule = top.find(section)
        check(rule is not None and not rule.findall("include"), "Unexpected inclusion in " + section)
        exclusions = {x.get("domain") for x in rule.findall("exclude") if x.get("path") == "."}
        check(exclusions == expected, "Incomplete Android backup/transfer exclusions: " + section)


def release_for(platform):
    script = """
import {readFileSync} from 'node:fs';
import {resolveNativeRelease} from './scripts/mobile-release-version.mjs';
console.log(JSON.stringify(resolveNativeRelease(JSON.parse(readFileSync('package.json')).version, process.argv[1])));
"""
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", script, platform], text=True))


def apk_analyzer():
    found = shutil.which("apkanalyzer")
    if found:
        return found
    sdk = os.getenv("ANDROID_HOME") or os.getenv("ANDROID_SDK_ROOT")
    if sdk:
        candidate = Path(sdk) / "cmdline-tools/latest/bin/apkanalyzer"
        if candidate.is_file():
            return str(candidate)
    raise ValueError("Android SDK APK Analyzer is required")


def release_manifest():
    # AGP places the final manifest-for-package in this variant-specific directory.
    # The merged-manifest fallback is used only if this AGP has no packaged output.
    root = Path("android/app/build/intermediates")
    for folder in ("packaged_manifests", "merged_manifests"):
        candidates = list((root / folder / "release").rglob("AndroidManifest.xml"))
        if candidates:
            check(len(candidates) == 1, "Ambiguous release Android manifest")
            return candidates[0].read_bytes()
    raise ValueError("Release Android manifest missing")


def main():
    check(len(sys.argv) == 3, "Usage: native-package-qa.py apk|aab|ios-app path")
    mode, name = sys.argv[1:]
    target = Path(name)
    www = Path("www")
    if mode in ("apk", "aab"):
        release = release_for("android")
        rules = Path("android/app/src/main/res/xml/igr_data_extraction_rules.xml")
        verify_backup_rules(rules.read_bytes())
        if mode == "apk":
            verify_archive(www, target, "assets/public/")
            xml = subprocess.check_output([apk_analyzer(), "manifest", "print", str(target)])
            verify_android_manifest(xml, release, debug=True)
        else:
            verify_archive(www, target, "base/assets/public/")
            verify_android_manifest(release_manifest(), release, debug=False)
    elif mode == "ios-app":
        verify_ios_app(www, target, release_for("ios"))
    else:
        raise ValueError("Unknown native package mode")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Native package verification failed: {exc}", file=sys.stderr)
        sys.exit(1)
