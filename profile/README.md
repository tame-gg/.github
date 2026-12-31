<!-- The images are generated: edit profile/art/build.mjs, not the SVGs. -->
<a href="https://tame.gg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="/profile/assets/hero-dark.svg">
    <img src="/profile/assets/hero-light.svg" width="100%" alt="tame.gg. Small team. Useful tools. Mac and desktop apps, networking and developer tools.">
  </picture>
</a>

**[tame.gg](https://tame.gg)** is a small, independent team. We make Mac and desktop apps, networking software and developer tools, mostly because we wanted them ourselves.

<p>
  <a href="https://tame.gg"><picture><source media="(prefers-color-scheme: dark)" srcset="/profile/assets/button-site-dark.svg"><img src="/profile/assets/button-site-light.svg" height="42" alt="Visit tame.gg"></picture></a>
  <a href="https://tame.gg/projects"><picture><source media="(prefers-color-scheme: dark)" srcset="/profile/assets/button-projects-dark.svg"><img src="/profile/assets/button-projects-light.svg" height="42" alt="All projects"></picture></a>
  <a href="https://tame.gg/utilities"><picture><source media="(prefers-color-scheme: dark)" srcset="/profile/assets/button-tools-dark.svg"><img src="/profile/assets/button-tools-light.svg" height="42" alt="Browser tools"></picture></a>
</p>

## What we make

<p align="center">
  <a href="https://github.com/tame-gg/Flavor"><img src="/profile/assets/flavor.svg" width="49%" alt="Flavor: every tailnet connected, side by side. One computer linked to its work, home and lab networks at the same time."></a>
  <a href="https://github.com/tame-gg/lychee"><img src="/profile/assets/lychee.svg" width="49%" alt="Lychee: one download, every network you have. Blocks arrive over Wi-Fi, Ethernet and USB and assemble into a pixel lychee."></a>
  <a href="https://tame.gg/projects/kestrel"><img src="/profile/assets/powerflow.svg" width="49%" alt="Powerflow is now part of Kestrel. 96 watts flow into the battery, chip, screen and fans."></a>
  <a href="https://github.com/tame-gg/NotchAgent"><img src="/profile/assets/notchagent.svg" width="49%" alt="NotchAgent: your AI agents, live in the notch. The notch opens to ask whether an agent may run a command."></a>
  <a href="https://tame.gg/projects/kestrel"><img src="/profile/assets/kestrel.svg" width="49%" alt="Kestrel: what every app did, for 30 days. One row of daily activity per app."></a>
  <a href="https://github.com/tame-gg/freshlock"><img src="/profile/assets/freshlock.svg" width="49%" alt="FreshLock: Touch ID for any app on your Mac. A fingerprint clears the shutter covering a window."></a>
</p>

| | What it does | Get it for |
| --- | --- | --- |
| **[Flavor](https://github.com/tame-gg/Flavor)** | Keeps several Tailscale and Headscale networks connected at once, and shows you both paths when two of them share an address | [Linux, macOS, Windows 11](https://github.com/tame-gg/Flavor/wiki/Install) |
| **[Lychee](https://github.com/tame-gg/lychee)** | Downloads one file over Wi-Fi, Ethernet and a tethered phone together. Torrents too | [Windows, macOS, Linux](https://github.com/tame-gg/lychee/releases/latest) |
| **[Powerflow](https://github.com/tame-gg/powerflow)** | Powerflow has moved into [Kestrel](https://tame.gg/projects/kestrel). Open **Battery** for live power flow and charging history | [Migration guide](https://tame.gg/projects/powerflow) |
| **[NotchAgent](https://github.com/tame-gg/NotchAgent)** | Approvals, tool calls and status from Claude Code, Codex, Cursor and more | [macOS 14+](https://github.com/tame-gg/NotchAgent/releases/latest) |
| **[Kestrel](https://tame.gg/projects/kestrel)** | Tracks app activity, drive health and power use. Check connected devices in **More Devices** | [Apple silicon and Intel Macs](https://tame.gg/projects/kestrel) |
| **[FreshLock](https://github.com/tame-gg/freshlock)** | Locks any app behind Touch ID, Apple Watch or your password | [macOS 15+](https://github.com/tame-gg/freshlock/releases/latest) |

<details>
<summary><b>Install with Homebrew or Scoop</b></summary>

```bash
# macOS
brew tap tame-gg/tap
brew trust tame-gg/tap   # Homebrew 6+

brew install --cask freshlock
brew install flavor && brew services start flavor
brew install --cask flavor-desktop
```

```powershell
# Windows 11
scoop bucket add tame-gg https://github.com/tame-gg/scoop-bucket
scoop install tame-gg/flavor
```

</details>

## Tools in your browser

<a href="https://tame.gg/utilities">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="/profile/assets/tools-dark.svg">
    <img src="/profile/assets/tools-light.svg" width="100%" alt="Your browser. Your toolbox. Benchmark, JSON, regex, color, hash, UUID, JWT and diff tools at tame.gg/utilities. No install.">
  </picture>
</a>

## Cloud compute

<a href="https://github.com/VoltiumSH">
  <img src="/profile/assets/voltium.svg" width="100%" alt="Voltium. A Linux microVM for every task. A processor powers a build, a test and an AI agent in parallel.">
</a>

**[Voltium](https://github.com/VoltiumSH)** is a tame.gg subsidiary building cloud infrastructure for AI agents and CI pipelines. If a test fails overnight, we want you to be able to restore its Linux microVM in the morning and debug it with the same files and dependencies.

## Also from us

- **[Pulse](https://github.com/tame-gg/pulse)**: temperatures, fans and memory in the menu bar, for Apple silicon.
- **[Universe](https://github.com/tame-gg/Universe)**: a single-JAR orchestrator that deploys and manages app instances across machines.
- **Game servers**: we maintain [Conduit](https://github.com/tame-gg/conduit), [conduit-native](https://github.com/tame-gg/conduit-native), [Palladium](https://github.com/tame-gg/palladium) and [Silk](https://github.com/tame-gg/Silk) for people who run Minecraft networks, plus a [stats tracker](https://tame.gg/stats) and its [Discord bot](https://github.com/tame-gg/tame-stats-bot). Not affiliated with Mojang or Hypixel.

## How we work

- **Your data stays yours.** Flavor has no telemetry. Lychee's browser extension only talks to the app on your own machine. FreshLock never sees your password.
- **Credit goes upstream.** Lychee builds on [Plexo](https://github.com/anmolkapil/plexo), and Powerflow started from [lzt1008/powerflow](https://github.com/lzt1008/powerflow). Each README names what it inherits.
- **Pull requests are welcome.** Start with the contributing guide for [Flavor](https://github.com/tame-gg/Flavor/blob/main/CONTRIBUTING.md), [Lychee](https://github.com/tame-gg/lychee/blob/main/CONTRIBUTING.md), [FreshLock](https://github.com/tame-gg/freshlock/blob/main/CONTRIBUTING.md) or [Silk](https://github.com/tame-gg/Silk/blob/main/CONTRIBUTING.md).

> [!IMPORTANT]
> Found a security problem? Please report it privately, not in an issue. Use [private reporting](https://github.com/tame-gg/Flavor/security/advisories/new) for Flavor, security@tame.gg for FreshLock, and hey@tame.gg for everything else.

<br>

<img src="/profile/assets/footer.svg" width="100%" alt="">

<p align="center">
  <a href="https://tame.gg">tame.gg</a> &nbsp;·&nbsp; <a href="https://tame.gg/projects">projects</a> &nbsp;·&nbsp; <a href="https://tame.gg/utilities">utilities</a> &nbsp;·&nbsp; <a href="https://tame.gg/devs">team</a> &nbsp;·&nbsp; <a href="https://status.tame.gg">status</a> &nbsp;·&nbsp; <a href="https://koels.net">koels.net</a>
</p>
