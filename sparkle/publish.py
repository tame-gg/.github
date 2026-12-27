"""Generate and publish Sparkle feeds from the latest stable GitHub release."""
from pathlib import Path
import hashlib
import json
import os
import plistlib
import re
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET

CDN = "https://cdn.tame.gg"
NS = "{http://www.andymatuschak.org/xml-namespaces/sparkle}"
# The bundle identifier distinguishes the direct build from the App Store build.
APPS = {
    "freshlock": ("freshlock", "gg.tame.freshlock", "FreshLock.zip"),
    "pulse": ("pulse", "gg.tame.pulse", "Pulse-*-arm64.zip"),
    "notchagent": ("notchagent", "gg.tame.notchagent", "NotchAgent.zip"),
    "powerflow": ("powerflow", "Powerflow", "Powerflow*.zip"),
    "lychee": ("lychee", "gg.tame.lychee", "*-mac.zip"),
    "flavor": ("flavor-desktop", "dev.lunarlabs.flavor", "*.app.tar.gz"),
    "kestrel": ("kestrel", "gg.tame.kestrel", "*.app.tar.gz"),
}
SPLIT = {"lychee", "flavor-desktop", "kestrel"}


def run(*args, data=None):
    return subprocess.check_output(args, input=data, text=True).strip()


def require(test, message):
    if not test:
        raise ValueError(message)


def sha(path):
    digest = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def stage(repo, tag, assets, tools, output, seed=None):
    slug, identifier, pattern = APPS[repo]
    version = tag.removeprefix("v")
    if slug == "powerflow":
        version = version.replace("-", ".")
    require(re.fullmatch(r"\d+(\.\d+){1,3}", version), "Expected a stable version")
    protocol = ""
    if slug == "flavor-desktop":
        major = json.loads((assets / "latest.json").read_text())["protocol_major"]
        require(type(major) is int and major > 0, "Invalid flavord protocol")
        protocol = f"v{major}/"
    account = f"gg.tame.{slug}"
    key = ["--ed-key-file", "-"] if seed else ["--account", account]
    public = (run("swift", Path(__file__).with_name("public.swift"), data=seed)
              if seed else run(tools / "generate_keys", "--account", account, "-p"))
    seen = set()
    for asset in sorted(assets.glob(pattern)):
        require(re.fullmatch(r"[\w.-]+", asset.name), "Unsafe asset name")
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            if asset.suffix == ".zip":
                run("ditto", "-x", "-k", asset, root)
            else:
                run("tar", "-xzf", asset, "-C", root)
            app, = root.glob("*.app")
            run("codesign", "--verify", "--deep", "--strict", app)
            details = subprocess.run(["codesign", "-dv", app], check=True, capture_output=True, text=True)
            require("adhoc,runtime" not in details.stderr, "Ad-hoc library validation blocks Sparkle")
            contents = app / "Contents"
            info = plistlib.loads((contents / "Info.plist").read_bytes())
            require(info["CFBundleIdentifier"] == identifier, "Wrong bundle ID")
            require(info["CFBundleShortVersionString"] == version, "Version/tag mismatch")
            require(info["SUPublicEDKey"] == public, "Signing key mismatch")
            require(info["SUVerifyUpdateBeforeExtraction"] and info["SURequireSignedFeed"],
                    "Unsigned updates are not allowed")
            require((contents / "Frameworks/Sparkle.framework/Sparkle").is_file(), "Missing Sparkle")
            archs = run("lipo", "-archs", contents / "MacOS" / info["CFBundleExecutable"]).split()
            channel = ""
            if slug in SPLIT:
                arch, = archs
                require(arch in ("arm64", "x86_64"), "Unsupported architecture")
                channel = f"{protocol}{arch}/"
            require(channel not in seen, "Duplicate channel")
            seen.add(channel)
            # Tauri selects the CPU-specific URL with its updater delegate.
            configured = info["SUFeedURL"]
            expected = f"{CDN}/{slug}/{channel}appcast.xml"
            if slug in ("flavor-desktop", "kestrel"):
                expected = expected.replace("/x86_64/", "/arm64/")
            require(configured == expected, "Unexpected feed URL")
            with tempfile.TemporaryDirectory() as folder:
                work = Path(folder)
                archive = work / (app.stem + ".zip")
                if asset.suffix == ".zip":
                    shutil.copyfile(asset, archive)
                else:
                    run("ditto", "-c", "-k", "--keepParent", app, archive)
                path = f"{channel}{version}/{sha(archive)}/"
                prefix = f"{CDN}/{slug}/{path}"
                run(tools / "generate_appcast", *key, "--maximum-deltas", "0",
                    "--download-url-prefix", prefix, work, data=seed)
                feed = work / "appcast.xml"
                item, = ET.parse(feed).findall("./channel/item")
                enclosure = item.find("enclosure")
                require(enclosure.get("url") == prefix + archive.name, "Unexpected download URL")
                require(item.findtext(NS + "version") == info["CFBundleVersion"], "Build mismatch")
                require(int(enclosure.get("length")) == archive.stat().st_size, "Size mismatch")
                run(tools / "sign_update", *key, "--verify", archive,
                    enclosure.attrib[NS + "edSignature"], data=seed)
                run(tools / "sign_update", *key, "--verify", feed, data=seed)
                destination = output / "downloads" / path
                destination.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(archive, destination / archive.name)
                alias = output / "downloads" / channel / "latest"
                alias.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(archive, alias / archive.name)
                destination = output / "feeds" / channel
                destination.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(feed, destination / "appcast.xml")
    required = {f"{protocol}{arch}/" for arch in ("arm64", "x86_64")} if slug in SPLIT else {""}
    require(seen == required, f"Missing channels: {required - seen}")


def main():
    repo = os.environ["GITHUB_REPOSITORY"]
    name = repo.split("/")[-1].lower()
    slug, _, pattern = APPS[name]
    tag = os.environ["RELEASE_TAG"]
    seed = os.environ.pop("SPARKLE_PRIVATE_KEY").strip()
    require(seed, "Missing Sparkle signing key")
    host = os.environ.pop("SPARKLE_CDN_HOST")
    require(re.fullmatch("[A-Za-z0-9.-]+", host), "Invalid CDN host")
    key = Path("deploy")
    key.touch(mode=0o600)
    key.write_text(os.environ.pop("SPARKLE_CDN_KEY").strip() + "\n")
    Path("known").write_text(os.environ.pop("SPARKLE_KNOWN_HOSTS").strip() + "\n")

    def current():
        release = json.loads(run("gh", "api", f"repos/{repo}/releases/latest"))
        require(tag == release["tag_name"] and not release["prerelease"] and not release["draft"],
                "Only the latest published stable release can be promoted")
        return release["id"]

    release_id = current()
    patterns = ["-p", pattern]
    if name == "flavor":
        patterns += ["-p", "latest.json"]
    run("gh", "release", "download", tag, "-R", repo, "-D", "assets", *patterns)
    stage(name, tag, Path("assets"), Path("bin"), Path("stage"), seed)
    ssh = "ssh -i deploy -o BatchMode=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=known"
    for batch in ("downloads", "feeds"):
        require(current() == release_id, "Release changed during publish")
        run("rsync", "-rOc", "--chmod=D755,F644", "-e", ssh, f"stage/{batch}/", f"cdn-ci@{host}:./")
        # Never advertise an enclosure before validating its exact bytes over HTTPS.
        root = Path("stage") / batch
        for file in root.rglob("*"):
            if file.is_file():
                url = f"{CDN}/{slug}/{file.relative_to(root)}"
                run("curl", "-fsS", "--retry", "3", url, "-o", "received")
                require(sha(Path("received")) == sha(file), f"CDN verification failed for {url}")
                print(url)


if __name__ == "__main__":
    main()
