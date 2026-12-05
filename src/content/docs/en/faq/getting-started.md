---
title: Getting Started with MaaMeow (MAA Android)
description: How MaaMeow runs MAA natively on Android for Arknights via virtual display background mode, system requirements, APK downloads, updates, and log collection.
sidebar:
  label: Getting Started
  order: 1
---

This guide focuses on **background mode** and helps you get up to speed with MaaMeow's core screens and settings.

:::note[About this site]
MaaMeow is the native Android port of MAA. This site covers setup, ROM keep-alive, scheduling, and pitfalls specific to MaaMeow. For full rules of every MAA task, see the [official MAA docs](https://docs.maa.plus/en-us/manual/introduction/startup.html).
:::

## How it works

MaaMeow uses image recognition to run Arknights inside a headless virtual display in the background. It does not inject code or modify game files, so it generally will not cause account bans.

:::caution[Check before you start]
- **OS requirement**: background mode requires **Android 11+**; Android 10 and below support foreground mode only.
- **Notch UI**: set in-game notch adaptation to `0` so recognition coordinates match.
- **Display & power interference**: turn off **eye comfort mode**, **power saving mode**, **smart resolution**, **Game Space / Game Turbo**, and **custom fonts**, and complete [Background Keep-Alive](/en/faq/keepalive/) for your device brand.
- **Scheduled tasks while locked**: configure an unlock method first — see [Waking from the lock screen](/en/faq/schedule/#waking-from-the-lock-screen).
:::

<details class="faq">
<summary>Can I use foreground mode?</summary>

Yes, though background mode is recommended for daily use. Foreground mode is more easily interrupted by notifications, floating buttons, and non-16:9 aspect ratios.

Background mode lets you tap the preview to interact directly with the game, and its fullscreen preview includes a draggable edge toolbar plus virtual-display text input. Prefer background mode unless your device runs Android 10 or below.

</details>

<details class="faq">
<summary>Can I use a cloud phone?</summary>

Cloud phones vary widely:

- Prefer Wireless debugging over root-mode Shizuku when available.
- Older Android versions (Android 10 and below) or non-16:9 resolutions reduce compatibility.
- If background mode fails, fall back to foreground mode or try a different cloud-phone image.

</details>

## Downloads and updates

### Download MaaMeow

- **Community QQ group files** (recommended, Chinese-language): always hosts the newest APK. [Join the community group](https://join.maameow.com).
- **Download mirror group**: QQ group `915168210`.
- **GitHub**: download the APK from [MAA-Meow Releases](https://github.com/Aliothmoon/MAA-Meow/releases).

After installing, follow [Installation and Authorization](/en/faq/setup/) and [Background Keep-Alive](/en/faq/keepalive/).

### Update the app and resources

On the **Home → Update management** card, you can check **App** and **MAA resource** updates separately and switch between **GitHub** and **MirrorChyan**. Under **Settings → Updates**, you can also configure check-on-launch, **Auto-download updates (Off / Wi-Fi only / Always)**, release channel (Stable / Beta), and **Reinitialize resources** if local resources get corrupted.

![Home overview: service status, run mode, update management, and stop all services](../../../../assets/faq/home-overview.jpg)

When a resource update prompt appears at launch, update promptly — old resources may fail on new events.

:::tip[Choosing a download source]
Use **GitHub** when you have fast access (make sure your proxy allows MaaMeow). If GitHub downloads stall at a few KB/s in mainland China, switch to **MirrorChyan** (paid high-speed mirror; Settings also verifies CDK remaining days).
:::

<details class="faq">
<summary>There's an announcement pop-up every time I open the app</summary>

Announcements contain important update notes. To silence the current one, wait five seconds, check **Don't remind me until the next announcement** in the bottom left, and tap Confirm.

</details>

## How to ask for help

<details class="faq" open>
<summary>A task failed — how do I collect useful logs?</summary>

1. Switch to the **Settings** tab at the bottom and turn on **Debug Mode** under **Logs**.
2. Reproduce the issue **after** turning Debug Mode on, and record a screen video.
3. Return to **Settings → Logs** and tap **Export Log Archive** (automatically bundles runtime logs and core `crash.log`).
4. Share both the recording and the exported ZIP archive.

Without Debug Mode enabled, logs rarely contain enough detail to diagnose the problem.

![Settings: auto-download updates, Export Log Archive, and Debug Mode](../../../../assets/faq/settings-update-log.jpg)

</details>

## Understanding the main screens

The bottom navigation bar has four main tabs: **Home**, **Tasks**, **Schedule**, and **Settings**.

![Tasks overview: virtual display preview, task list, Start task, and Quick options](../../../../assets/faq/task-overview.jpg)![Quick options sheet: screen-off idle, standalone launch/close game, duration limit, and screen power-off](../../../../assets/faq/task-quick-options.jpg)

- **Top virtual-display preview**: tap directly on the preview to control the game, or tap/drag the chevron below it to collapse into a slim bar. Fullscreen preview provides a draggable edge handle toolbar and independent text input.
- **Left task list**: tap a task name to open its settings; **tick the checkbox** to include it in a run.
- **Quick options (bottom right)**:
  - **Screen-off idle**: overlays a pure black screen to save power and prevent accidental taps; enable **Turn off screen power during screen-off idle** on supported devices for further power savings.
  - **Launch / Close game**: start or stop Arknights in the virtual display independently without running Startup (handy for [Auto Combat](/en/faq/copilot/) and [Reclamation Algorithm](/en/faq/reclamation/)).
  - **Screenshot / Mute game**: quick screenshot capture or audio toggle.
  - **Limit single run duration**: set a per-configuration runtime cap to prevent runaway loops.

## Edit tasks and edit config

<details class="faq">
<summary>Edit tasks</summary>

Tap **Edit tasks** to rename tasks, or **Add task** to insert another task module.

**Tap Confirm when done**, otherwise tapping task modules won't open their settings.

</details>

<details class="faq">
<summary>Edit config</summary>

Create multiple configurations (Profiles) and reorder tasks by long-pressing and dragging them (tasks run top to bottom). You can also copy a configuration's Profile ID at the bottom of its edit section for [External Automation](/en/faq/automation/).

:::caution
For normal daily runs, keep **Startup** at the top of the list so the game launches before subsequent tasks execute.
:::

</details>
