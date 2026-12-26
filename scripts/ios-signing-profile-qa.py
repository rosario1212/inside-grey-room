"""Credential-free tests with synthetic profiles. No real certificate is used."""
import datetime as dt
import hashlib
import importlib.util
from pathlib import Path
import unittest

s = importlib.util.spec_from_file_location("igr_signing", Path(__file__).with_name("ios-signing-profile.py"))
m = importlib.util.module_from_spec(s)
s.loader.exec_module(m)
TEAM = "ABCDE12345"
UUID = "a1b2c3d4-1234-5678-abcd-0123456789ab"
NOW = dt.datetime(2026, 12, 26, tzinfo=dt.timezone.utc)
CERT = b"synthetic distribution certificate fixture"
IDENTITY = f'  1) {hashlib.sha1(CERT).hexdigest().upper()} "Apple Distribution: fixture"'
def profile():
    return {"TeamIdentifier": [TEAM], "Platform": ["iOS"], "UUID": UUID,
            "ExpirationDate": NOW + dt.timedelta(days=30), "DeveloperCertificates": [CERT],
            "Entitlements": {"application-identifier": f"{TEAM}.{m.BUNDLE_ID}",
                             "com.apple.developer.team-identifier": TEAM, "get-task-allow": False}}

class SigningTests(unittest.TestCase):
    def test_distribution_profile_and_export(self):
        self.assertEqual(m.validate_profile(profile(), TEAM, IDENTITY, NOW), UUID)
        options = m.export_options(TEAM, UUID)
        self.assertEqual(options["method"], "app-store-connect")
        self.assertEqual(options["destination"], "export")
        self.assertEqual(options["provisioningProfiles"], {m.BUNDLE_ID: UUID})
        self.assertFalse(options["manageAppVersionAndBuildNumber"])
    def test_wrong_team_bundle_and_expiration(self):
        for mutate in (
            lambda p: p.update(TeamIdentifier=["WRONG12345"]),
            lambda p: p.update(TeamIdentifier=TEAM),
            lambda p: p["Entitlements"].update({"application-identifier": f"{TEAM}.*"}),
            lambda p: p.update(ExpirationDate=NOW),
            lambda p: p.update(UUID="../../outside"),
            lambda p: p.update(Platform=["macOS"]),
        ):
            p = profile()
            mutate(p)
            with self.assertRaises(m.SigningError):
                m.validate_profile(p, TEAM, IDENTITY, NOW)
    def test_development_adhoc_enterprise_and_unmatched_certificate(self):
        for mutate in (
            lambda p: p["Entitlements"].update({"get-task-allow": True}),
            lambda p: p.update(ProvisionedDevices=["fixture-device"]),
            lambda p: p.update(ProvisionsAllDevices=True),
            lambda p: p.update(DeveloperCertificates=[b"wrong cert"]),
        ):
            p = profile()
            mutate(p)
            with self.assertRaises(m.SigningError):
                m.validate_profile(p, TEAM, IDENTITY, NOW)
        for bad in ("0 valid identities found", IDENTITY.replace("Apple Distribution:", "Apple Development:")):
            with self.assertRaises(m.SigningError):
                m.validate_profile(profile(), TEAM, bad, NOW)
    def test_exported_ipa_metadata(self):
        info = {"CFBundleIdentifier": m.BUNDLE_ID, "CFBundleShortVersionString": "1.0.0", "CFBundleVersion": "121100"}
        ent = profile()["Entitlements"]
        m.validate_ipa_metadata(info, ent, TEAM, "1.0.0", "121100")
        for key, value in (("CFBundleIdentifier", "wrong.app"), ("CFBundleShortVersionString", "12.11.0"), ("CFBundleVersion", "1")):
            with self.assertRaises(m.SigningError):
                m.validate_ipa_metadata(dict(info, **{key: value}), ent, TEAM, "1.0.0", "121100")
        with self.assertRaises(m.SigningError):
            m.validate_ipa_metadata(info, dict(ent, **{"get-task-allow": True}), TEAM, "1.0.0", "121100")

if __name__ == "__main__":
    unittest.main(verbosity=2)
