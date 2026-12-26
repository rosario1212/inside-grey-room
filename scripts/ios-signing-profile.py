"""Validate App Store signing inputs without exposing certificate/profile data.

The runner decodes the CMS profile with macOS security. This module checks the
decoded plist against the intended app/team and usable certificate identity, then
generates Xcode's manual export options. It never uploads or grants entitlements.
"""
import argparse
import datetime as dt
import hashlib
import plistlib
import re
import sys
from pathlib import Path

BUNDLE_ID = "com.insidegreyroom.game"


class SigningError(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise SigningError(message)


def utc(value):
    require(isinstance(value, dt.datetime), "Missing or invalid profile expiration")
    return value.replace(tzinfo=dt.timezone.utc) if value.tzinfo is None else value.astimezone(dt.timezone.utc)


def validate_profile(profile, team, identity_text, now=None):
    require(re.fullmatch(r"[A-Z0-9]{10}", team or ""), "Invalid Apple Team ID")
    require(isinstance(profile, dict), "Invalid provisioning profile")
    teams, platforms = profile.get("TeamIdentifier"), profile.get("Platform")
    require(isinstance(teams, list) and team in teams, "Provisioning profile team mismatch")
    require(isinstance(platforms, list) and "iOS" in platforms, "Profile does not support iOS")
    require(utc(profile.get("ExpirationDate")) > (now or dt.datetime.now(dt.timezone.utc)), "Provisioning profile expired")
    uuid = profile.get("UUID", "")
    require(isinstance(uuid, str) and re.fullmatch(r"[A-Fa-f0-9]{8}(?:-[A-Fa-f0-9]{4}){3}-[A-Fa-f0-9]{12}", uuid), "Invalid profile UUID")
    ent = profile.get("Entitlements")
    require(isinstance(ent, dict), "Profile has no entitlements")
    require(ent.get("application-identifier") == f"{team}.{BUNDLE_ID}", "Profile is not for the explicit Inside Grey Room App ID")
    require(ent.get("com.apple.developer.team-identifier", team) == team, "Profile entitlement team mismatch")
    require(ent.get("get-task-allow") is False, "Development/debug signing is not permitted")
    require("ProvisionedDevices" not in profile and not profile.get("ProvisionsAllDevices", False), "Ad-hoc or enterprise profile is not permitted")
    certs = profile.get("DeveloperCertificates", [])
    require(isinstance(certs, list) and certs and all(isinstance(cert, bytes) for cert in certs), "Profile has no valid distribution certificate")
    # security find-identity is the authoritative list of usable code-signing
    # identities, including the private key. Match the profile's cert digest.
    # SHA-1 here is an identifier used by macOS, not a security signature scheme.
    certified = {hashlib.sha1(cert).hexdigest().upper() for cert in certs}
    usable = set(re.findall(r'^\s*\d+\)\s+([A-Fa-f0-9]{40})\s+"Apple Distribution:', identity_text, re.M))
    require(bool(certified & {item.upper() for item in usable}), "No usable Apple Distribution signing identity matches the provisioning profile")
    return uuid


def export_options(team, uuid):
    return {
        "method": "app-store-connect",
        "destination": "export",
        "signingStyle": "manual",
        "signingCertificate": "Apple Distribution",
        "teamID": team,
        "provisioningProfiles": {BUNDLE_ID: uuid},
        "manageAppVersionAndBuildNumber": False,
    }


def validate_ipa_metadata(info, entitlements, team, version, build):
    require(info.get("CFBundleIdentifier") == BUNDLE_ID, "IPA app ID mismatch")
    require(info.get("CFBundleShortVersionString") == version, "IPA marketing version mismatch")
    require(str(info.get("CFBundleVersion")) == str(build), "IPA build number mismatch")
    require(entitlements.get("application-identifier") == f"{team}.{BUNDLE_ID}", "IPA signing entitlement mismatch")
    require(entitlements.get("get-task-allow", False) is False, "IPA allows debug attachment")
    require(entitlements.get("com.apple.developer.team-identifier", team) == team, "IPA signing team mismatch")


def read_plist(path):
    with Path(path).open("rb") as source:
        return plistlib.load(source)


def main():
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest="command", required=True)
    profile = commands.add_parser("profile")
    for arg in ("profile_plist", "identities", "team", "export_plist"):
        profile.add_argument(arg)
    ipa = commands.add_parser("ipa")
    for arg in ("info_plist", "entitlements_plist", "team", "version", "build"):
        ipa.add_argument(arg)
    args = parser.parse_args()
    try:
        if args.command == "profile":
            uuid = validate_profile(read_plist(args.profile_plist), args.team, Path(args.identities).read_text())
            with Path(args.export_plist).open("wb") as output:
                plistlib.dump(export_options(args.team, uuid), output)
            # The UUID is the only profile data consumed by the calling shell.
            print(uuid)
        else:
            validate_ipa_metadata(read_plist(args.info_plist), read_plist(args.entitlements_plist), args.team, args.version, args.build)
            print("IPA identifier, version, build and distribution entitlements verified.")
    except (SigningError, OSError, plistlib.InvalidFileException, TypeError) as error:
        # Avoid printing certificate contents, paths of secret material or raw plist.
        print("Signing validation failed: " + (str(error) if isinstance(error, SigningError) else "unreadable or malformed signing input"), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
