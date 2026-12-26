"""Credential-free regression fixtures; never distributed as binaries."""
import importlib.util
import os
from pathlib import Path
import plistlib
import subprocess
import tempfile
import unittest
import zipfile

SCRIPT = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("package_qa", SCRIPT / "native-package-qa.py")
qa = importlib.util.module_from_spec(spec)
spec.loader.exec_module(qa)
RELEASE = {"marketingVersion": "1.0.0", "build": 121100}
MANIFEST = '''<manifest xmlns:android="http://schemas.android.com/apk/res/android"
 package="com.insidegreyroom.game" android:versionName="1.0.0" android:versionCode="121100">
 <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="36"/>
 <uses-permission android:name="android.permission.CAMERA"/>
 <uses-permission android:name="android.permission.RECORD_AUDIO"/>
 <application android:allowBackup="false" android:fullBackupContent="false"
 android:usesCleartextTraffic="false" android:dataExtractionRules="@xml/igr_data_extraction_rules"/>
 </manifest>'''


class Contracts(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.www = self.root / "www"
        self.www.mkdir()
        for filename, text in (("index.html", "<html/>"), ("native-store-boundary-v14.js", "// beta")):
            (self.www / filename).write_text(text)

    def test_compiled_archive_assets(self):
        for prefix in ("assets/public/", "base/assets/public/"):
            for issue in ("none", "missing", "changed", "legacy"):
                file = self.root / "fixture.zip"
                with zipfile.ZipFile(file, "w") as z:
                    for f in self.www.iterdir():
                        if issue == "missing" and f.name == "index.html":
                            continue
                        z.writestr(prefix + f.name, b"wrong" if issue == "changed" and f.name == "index.html" else f.read_bytes())
                    if issue == "legacy":
                        z.writestr(prefix + "dlc-invites-v12-45.js", "forbidden")
                if issue == "none":
                    qa.verify_archive(self.www, file, prefix)
                else:
                    with self.assertRaises(ValueError, msg=issue):
                        qa.verify_archive(self.www, file, prefix)

    def test_android_manifest(self):
        qa.verify_android_manifest(MANIFEST, RELEASE, debug=False)
        for old, new in (
            ('allowBackup="false"', 'allowBackup="true"'),
            ('fullBackupContent="false"', 'fullBackupContent="true"'),
            ('usesCleartextTraffic="false"', 'usesCleartextTraffic="true"'),
            ('android:dataExtractionRules="@xml/igr_data_extraction_rules"', ''),
            ('versionCode="121100"', 'versionCode="121101"'),
            ('targetSdkVersion="36"', 'targetSdkVersion="35"'),
            ('<application ', '<application android:debuggable="true" '),
            ('<application ', '<application android:networkSecurityConfig="@xml/override" '),
        ):
            with self.assertRaises(ValueError, msg=new):
                qa.verify_android_manifest(MANIFEST.replace(old, new), RELEASE, debug=False)

    def test_prepare_android_overwrites_existing_defaults_idempotently(self):
        main = self.root / "android/app/src/main"
        main.mkdir(parents=True)
        manifest = main / "AndroidManifest.xml"
        manifest.write_text(MANIFEST.replace('allowBackup="false"', 'allowBackup="true"')
                            .replace('usesCleartextTraffic="false"', 'usesCleartextTraffic=\'true\'')
                            .replace('fullBackupContent="false"', 'fullBackupContent="@xml/old"'))
        (self.root / "android/variables.gradle").write_text("minSdkVersion = 23\ncompileSdkVersion = 35\ntargetSdkVersion = 35")
        (self.root / "android/app/build.gradle").write_text('versionCode 1\nversionName "old"')
        (self.root / "assets").mkdir()
        (self.root / "assets/icon-master-v14.jpg").write_bytes(b"fixture")
        (self.root / "package.json").write_text('{"version":"12.11.0"}')
        fixture_env = {k: v for k, v in os.environ.items() if k not in
                       ("ANDROID_VERSION_NAME", "ANDROID_VERSION_CODE", "IGR_STORE_VERSION", "IGR_STORE_BUILD")}
        for _ in range(2):
            subprocess.run(["node", str(SCRIPT / "prepare-android.mjs")], cwd=self.root,
                           env=fixture_env, check=True, capture_output=True)
            qa.verify_android_manifest(manifest.read_bytes(), RELEASE, debug=False)
            rules = main / "res/xml/igr_data_extraction_rules.xml"
            qa.verify_backup_rules(rules.read_bytes())
        broken = rules.read_text().replace('<exclude domain="device_root" path="." />', '')
        with self.assertRaises(ValueError):
            qa.verify_backup_rules(broken)

    def test_ios_payload(self):
        app = self.root / "App.app"
        public = app / "public"
        public.mkdir(parents=True)
        for f in self.www.iterdir():
            (public / f.name).write_bytes(f.read_bytes())
        (app / "PrivacyInfo.xcprivacy").write_bytes(b"fixture")
        info = {"CFBundleIdentifier": qa.APP_ID, "CFBundleShortVersionString": "1.0.0",
                "CFBundleVersion": "121100", "NSCameraUsageDescription": "fixture",
                "NSMicrophoneUsageDescription": "fixture"}
        (app / "Info.plist").write_bytes(plistlib.dumps(info))
        qa.verify_ios_app(self.www, app, RELEASE)
        info["CFBundleVersion"] = "121101"
        (app / "Info.plist").write_bytes(plistlib.dumps(info))
        with self.assertRaises(ValueError):
            qa.verify_ios_app(self.www, app, RELEASE)


if __name__ == "__main__":
    unittest.main()
