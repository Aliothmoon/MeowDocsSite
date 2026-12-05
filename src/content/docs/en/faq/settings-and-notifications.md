---
title: Notifications, HyperOS Island, Backup & Custom Packages
description: Set up 12 notification channels, Live Updates & HyperOS Island styles, config backup/restore, custom game packages, custom Shizuku apps, and PiP in MaaMeow.
sidebar:
  label: Notifications & Settings
  order: 10
---

The **Settings** tab at the bottom covers notification channels, configuration backup, runtime tweaks, and customization (use the **Search settings** bar at the top to jump straight to any option).

![Settings: custom game package name, Data Management export/import, and Notifications](../../../../assets/faq/settings-task-data.jpg)

## Live notifications & external push channels

### Running notification styles (Island / Live Updates / Standard)

Open **Settings → Notifications → Notification settings** and **Running notification style**:

![Notification settings: live display mode, internal notifications, and external notifications](../../../../assets/faq/settings-notifications.jpg)![Running notification style: status bar text, progress color, and icon](../../../../assets/faq/settings-live-update.jpg)

- **Display mode**: choose between **HyperOS Super Island** (experimental), **Android 16 Live Updates**, and **Standard notification**; tap **Send live test** to preview immediately.
  - If Super Island doesn't render properly on your device, switch to Live Updates or Standard notification.
- **Style customization**: customize status bar / Island content (Task + progress / Progress only / Task only / Latest log / Hidden), progress bar color, and status icon (Orundum / MAA icon / Dot / Custom image).

### External notifications (12 channels)

Scroll down to **External notifications** inside **Notification settings** to toggle alerts for **Task completed**, **Task failed**, and **Service terminated**, with 12 supported providers:

| Category | Supported providers |
| --- | --- |
| Chat & community | **Telegram**, **Discord**, **Discord Webhook**, **DingTalk**, **KOOK**, **Qmsg (legacy / 3.0)** |
| Mobile push | **ServerChan**, **Bark**, **Gotify** |
| Email & custom | **SMTP**, **Custom Webhook** (built-in presets for WeCom, KOOK channel/DM, Discord, ntfy, MeoW; also pairs cleanly with [MacroDroid / Tasker](/en/faq/automation/)) |

## Backup & device migration

Under **Settings → Data Management**, use **Export config** and **Import config**:

- Before switching phones, flashing a ROM, or reinstalling MaaMeow, tap **Export config** to save all settings and task profiles to a single backup file.
- Importing validates backup version and file size; restart the app when prompted to apply restored settings.

:::note[What is NOT included in backups?]
For security, [recorded lock-screen unlock gestures](/en/faq/schedule/#waking-from-the-lock-screen) are equivalent to device unlock credentials and stay strictly in local private storage — re-record them after moving to a new device.
:::

## Useful advanced settings

### Custom game client package name

Path: **Settings → Task Settings → Custom game client package name**.

If you play a channel-store build, a repackaged client, or a cloned/dual-app copy and **Startup** reports that the game is not installed, bind the exact installed package name for your server here (stop any running task first; one tap restores the default package name).

### Custom Shizuku app & Home shortcut

Path: **Settings → Runtime Environment**.

- **Launch mode**: switch between **Shizuku** and built-in **Root**.
- **Show quick launch shortcut**: adds a Shizuku launch button on the Home tab for quick restart after phone reboots.
- **Custom Shizuku app**: point MaaMeow to a modified Shizuku build or compatible alternative if you don't use the official package.

### Auto Picture-in-Picture (PiP)

Path: **Settings → Background Mode → Auto Picture-in-Picture while running in background**.

Automatically pops out a floating PiP mini-window of the virtual display when you leave MaaMeow for another app during a run.

### Anonymous telemetry (Help improve this project)

Path: **Settings → Third-party services → Help improve this project**.

Enabled by default to help diagnose crashes, ROM background-kill patterns, and failure modes. Only anonymous diagnostic data is sent — never game accounts, passwords, unlock gestures, or personal data (full breakdown in the repo's [TELEMETRY.md](https://github.com/Aliothmoon/MAA-Meow/blob/main/docs/en-us/develop/TELEMETRY.md)). Toggle this switch off anytime to opt out.

### MAA Task Override (advanced)

Path: **Settings → Task Settings → MAA Task Override / Edit override JSON**.

:::caution[Do not edit unless you know MAA's task protocol]
Overrides raw MAA Core task JSON parameters. Invalid or unintended overrides can break recognition or prevent tasks from running.
:::
