---
title: "Scheduled Tasks & Screen-Off Idle: Wake-Up & Keep-Alive"
description: "Configure scheduled Arknights runs in MaaMeow: health checks, trigger logs, three-step diagnosis, lock-screen wake-up tests, screen-off idle, and keep-alive."
sidebar:
  label: Scheduled Tasks
  order: 5
---

Reliable scheduled runs depend on three things: **working elevated permissions**, **the ROM not killing MaaMeow in the background**, and **automatic unlock when the screen is locked**.

:::caution[04:00 daily refresh]
Arknights refreshes daily at 04:00 and interrupts any running task. For long runs (such as Integrated Strategies), add a scheduled task shortly after 04:00 to relaunch it.
:::

## Tour of the Schedule tab

Open the **Schedule** tab at the bottom. From left to right, the five icons in the top bar are **Exact alarms permission**, **Wake & unlock**, **App blacklist**, **Trigger logs**, and **Add schedule**:

![Top bar icons on the Schedule tab](../../../../assets/faq/schedule-main.jpg)

- **Scheduling environment check**: when Shizuku / Root is disconnected, battery optimization is not ignored, notifications / overlay permissions are missing, or a lock-screen password is set without auto-unlock configured, a health-check card appears at the top with one-tap **Fix** actions.
- **App blacklist** (prohibition icon): select apps you actively use (games, video players, etc.) so scheduled triggers automatically skip and notify you instead of interrupting (background mode only).
- **Post-task actions**: each schedule can independently enable **Close game**, **Auto sleep** (with **Don't sleep if screen was already on**), and **Exit app** (stops the Shizuku / Root service and exits MaaMeow after closing the game, sleeping, and sending external notifications).

## Scheduled task not running

Tap **Trigger logs** (clock-history icon in the top bar). MaaMeow also detects and logs **missed schedules** with a notification:

- **Execution / failure entry exists**: expand it to read the exact reason (many failures include a direct Fix button).
- **Nothing in the log**: the trigger never woke up. Narrow it down in three steps:

### Three-step diagnosis

1. **Foreground, screen on**: schedule a task 3 minutes ahead and keep MaaMeow in the foreground. If it runs, the app itself is healthy; if not, turn on Debug Mode and export logs.
2. **Background, screen on**: schedule another task 3 minutes ahead and return to the home screen. If it doesn't fire, the ROM killed or froze MaaMeow — complete [Background Keep-Alive](/en/faq/keepalive/) (focus on the **For MaaMeow** items: unrestricted battery, autostart, associated launch, and background pop-ups).
3. **Locked screen**: if step 2 passes but locked triggers fail, configure and test **Wake & unlock** below, and verify lock-screen / background pop-up permissions.

## Waking from the lock screen

Tap the **padlock icon (Wake & unlock)** in the Schedule top bar to choose one of three methods:

![Wake & unlock screen: unlock methods, recording, and test button](../../../../assets/faq/schedule-unlock.jpg)

| Method | Requirements & notes |
| --- | --- |
| No password | Device uses swipe unlock or no lock screen. |
| Manual gesture recording (strongly recommended) | Locks the screen and wakes it once so you can unlock normally with your PIN or pattern. **Single-finger touch only — do not use fingerprint or face unlock while recording.** |
| PIN | Enter a 4–16 digit numeric PIN (patterns and alphanumeric passwords are not supported). If fingerprint unlock is enabled, the system may intercept automated PIN entry. |

:::tip[Always tap "Test" after setup]
Tap **Test** below the recorder to lock the phone and verify automatic unlocking immediately. Also keep **Register schedules as system alarms** enabled at the bottom for accurate timing.
:::

<details class="faq">
<summary>Common "Test" failure messages</summary>

- **Blocked by proximity / pocket-mode overlay**: the top proximity sensor is covered; uncover the top of the phone or disable pocket / anti-mistouch mode.
- **Screen went back to sleep mid-unlock**: extend the lock-screen timeout or re-record a brisker unlock gesture.
- **Screen orientation or resolution mismatch**: re-record in your normal portrait resolution.
- **Cannot read touchscreen input device**: some ROMs restrict Shizuku from reading touch input; switch to Root mode or PIN.
- **Xiaomi / Redmi doesn't wake or start on time**: under **App info → Other permissions**, allow **Show on Lock screen** and **Display pop-up windows while running in the background** for MaaMeow.

</details>

## Screen-off idle

- **Built-in screen-off idle (recommended)**: under **Tasks → Quick options**, tap **Screen-off idle** to dim/black out the screen and prevent accidental touches. On supported devices, also tick **Turn off screen power during screen-off idle** (available in schedule strategies too).
- **Running while truly locked**: only reliable on devices with generous RAM (e.g. 16 GB) that have completed all [Background Keep-Alive](/en/faq/keepalive/) steps.

<details class="faq">
<summary>Can I swipe MaaMeow away from Recents?</summary>

**No.** On almost every Android ROM, manually swiping MaaMeow (or Shizuku) away from Recents blocks autostart and prevents subsequent schedules from firing.

</details>

:::tip[Need advanced triggers?]
To trigger MaaMeow from **MacroDroid** or **Tasker** (charger, NFC, or custom multi-app chains), see [External Automation](/en/faq/automation/).
:::
