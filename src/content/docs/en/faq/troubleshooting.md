---
title: "Troubleshooting: Black Screen, Background Kills & Shizuku"
description: Fix MaaMeow service errors, virtual-display black screens and background kills, screenshot/low-FPS issues, screen drift, touch bugs, Shizuku failures, and muted Arknights audio.
sidebar:
  label: Troubleshooting
  order: 11
---

Start by doing three things: update to the latest version, restart MaaMeow completely, and turn on **Debug Mode** under **Settings → Logs** before reproducing so you can export the log archive (see [How to ask for help](/en/faq/getting-started/#how-to-ask-for-help)).

## Service status errors

Check **Home → Service status** after opening MaaMeow.

<details class="faq" open>
<summary>Service status shows "Service error" or elevated service disconnected</summary>

In most cases Shizuku authorization was lost (normal after a phone reboot). **Open Shizuku and re-authorize MaaMeow first.**

If it still fails:

- **Shizuku started with Root**: unstable on Android 12–14. Switch Shizuku to Wireless debugging, or switch **Settings → Runtime Environment → Launch mode** directly to MaaMeow's built-in **Root** mode.
- **Root mode on Android 10**: known compatibility issues; use Wireless-debugging Shizuku instead (note Android 10 and below support foreground mode only).
- **Stuck on "Connecting to service"**: try another Shizuku build from the QQ group files.
- **Still failing**: tap **Stop all services** on the Home tab and retry; as a last resort, reinstall Shizuku and reboot.

</details>

<details class="faq">
<summary>"Resource loading failed" or "MAA core inference process terminated"</summary>

1. Tap **Stop all services** on the Home tab and reload.
2. If resource loading still fails, run **Settings → Updates → Reinitialize resources**.
3. If the log repeatedly reports core worker termination or `binder died`, reproduce with **Debug Mode** enabled and tap **Settings → Logs → Export Log Archive** (automatically includes `crash.log`) when asking for help.

</details>

<details class="faq">
<summary>Service status shows "Task error"</summary>

Usually a stale display status. If tasks start normally, you can ignore it or restart the app.

</details>

## Black screen, game killed, or tasks stop mid-run

<details class="faq" open>
<summary>Screen goes black mid-run, task stops, or exits right after entering battle</summary>

Usually MaaMeow did not crash — **Arknights was killed in the background by your phone's ROM**.

**Step 1: Open Tasks → Log and read the `Exit cause (...): ... [...]` line**

- **"the system's background management killed the game" / "force-stopped"**: killed by vendor Game Space or power management (a brief brand tip appears right below it). Complete **[Background Keep-Alive](/en/faq/keepalive/)** for your device (**removing Arknights from Game Space / Game Turbo is step 1!**).
- **"the system ran low on memory" (`LOW_MEMORY`)**: close other heavy apps; on 12 GB / 16 GB phones, try disabling RAM expansion / memory extension.
- **"the game itself crashed or stopped responding" (`CRASH` / `ANR`)**: game crash unrelated to keep-alive; restart the game.

**Direct brand links**: [vivo / iQOO](/en/faq/keepalive/#vivo) · [Xiaomi / Redmi](/en/faq/keepalive/#xiaomi) · [OPPO / OnePlus / realme](/en/faq/keepalive/#oppo) · [Honor](/en/faq/keepalive/#honor) · [Huawei](/en/faq/keepalive/#huawei) · [Samsung](/en/faq/keepalive/#samsung) · [Meizu](/en/faq/keepalive/#meizu) · [Lenovo](/en/faq/keepalive/#lenovo) · [RedMagic / nubia](/en/faq/keepalive/#nubia)

</details>

<details class="faq">
<summary>"Game window left the virtual display and could not be moved back"</summary>

Some ROMs (especially Samsung One UI) pull virtual-display game windows back to the main screen. MaaMeow automatically tries to move the game back; if it still drifts, try switching **Virtual Display Mode** under **Settings → Background Mode**, or use foreground mode.

![Settings → Background Mode: Background Resolution and Virtual Display Mode](../../../../assets/faq/settings-background-run.jpg)

</details>

<details class="faq">
<summary>System denied FOREGROUND_SERVICE_SPECIAL_USE permission</summary>

If the log warns that `FOREGROUND_SERVICE_SPECIAL_USE` was denied (no progress notification and prone to background kills), a system or app-control tool is blocking foreground services. Grant it via ADB or Root shell and retry:

```bash
adb shell appops set --uid com.aliothmoon.maameow FOREGROUND_SERVICE_SPECIAL_USE allow
```

</details>

<details class="faq">
<summary>ColorOS warns that "Disable permission monitoring / Disable system optimization" is off</summary>

Follow the ColorOS steps in [Installation and Authorization](/en/faq/setup/#by-brand-developer-options--permissions) (on ColorOS 16.0.7+, switch the OS language to English temporarily to reveal **Disable system optimization** in Developer options).

</details>

## Screenshot failures, low FPS, and stuck navigation

<details class="faq">
<summary>"Screenshot failed" or game must be launched via Startup</summary>

In background mode, Arknights must be launched inside MaaMeow's virtual display — do not open it manually from your launcher first. Clear Arknights from Recents, check **Startup** and tap **Start task** (or use **Quick options → Launch game**), and verify **Client type** matches your server.

![Check Startup and tap Start task](../../../../assets/faq/ts-wake.jpg)

</details>

<details class="faq">
<summary>Log warns that game frame rate is below 30 / 50 FPS</summary>

Low FPS throws off Auto Combat deployment timing. Enable **High frame rate** inside Arknights settings and turn off phone battery saver / Game Space frame caps.

</details>

<details class="faq">
<summary>Reaches Base Management or Sanity Farming page, then stops with an error</summary>

Usually caused by a resolution change breaking template matching:

- Turn off **Smart resolution** (especially on Honor / Huawei), eye comfort mode, battery saver, and Game Mode.
- Under **Settings → Background Mode → Background Resolution**, switch to **1080p** and retry.

</details>

<details class="faq">
<summary>Nothing happens after entering a stage or "Failed to open the client"</summary>

Usually a startup-order issue — see [Startup order](/en/faq/copilot/#startup-order).

</details>

<details class="faq">
<summary>Pre-launch validation errors (game not installed / weekly schedule / client mismatch)</summary>

- **"Game package not found for selected client type"**: double-check the server under **Startup**; for channel builds or cloned dual-apps, bind the actual package under **Settings → Task Settings → Custom game client package name** (see [Notifications, Backup & Settings](/en/faq/settings-and-notifications/#custom-game-client-package-name)).
- **"No executable tasks (may be filtered by weekly schedule)"**: all enabled tasks are excluded for today under Weekly Schedule (resets at `04:00` server time).
- **"Multiple conflicting client types in task chain"**: ensure every Startup / switching task in the profile targets the same server.
- **"Eye comfort / Night Light is enabled"**: color filters reduce recognition accuracy; turn them off before running.

</details>

## Virtual display & screen display glitches

<details class="faq">
<summary>Virtual Display Mode (Auto / Legacy / VDM) and VDM creation failure</summary>

Leave **Settings → Background Mode → Virtual Display Mode** on **Auto** for normal use (tries Legacy first and upgrades to VDM automatically when needed).

- If manually selecting **VDM (experimental)** reports creation failure, switch back to **Auto** or **Legacy**.
- After changing Virtual Display Mode, tap **Quick options → Close game** before launching again if the old virtual display is still active.

</details>

<details class="faq" open>
<summary>A window title bar covers the top of the game preview</summary>

Desktop mode in Developer options is treating the virtual display as a freeform window:

![Example of the bar covering the picture](../../../../assets/faq/ts-bar-before.jpg)

Open system **Developer options** and turn off **Enable freeform windows on secondary display**.

![Turn off the corresponding toggle](../../../../assets/faq/ts-bar-dev.jpg)

</details>

<details class="faq">
<summary>The background preview only shows half the picture</summary>

Open system **Developer options** and turn off **Force desktop mode**.

</details>

## Touch problems

First verify all brand prerequisites in [Prerequisite settings](/en/faq/setup/#prerequisite-settings) (such as Xiaomi's **USB debugging (Security settings)** and OPPO's **Disable permission monitoring**).

<details class="faq">
<summary>Dropped touches or stutter on older devices</summary>

Older SoCs (such as Snapdragon 870, 888, and chips older than Snapdragon 8 Gen 1 — especially 870) can drop occasional touches. Rare missed taps usually do not break runs; lowering in-game graphics does not improve dropped touches.

</details>

## Shizuku problems

:::tip[Official video walkthrough]
Search **BV1reLp6GEeF** on Bilibili for MAA's official Android setup tutorial (Chinese). Text instructions are in [Installation and Authorization](/en/faq/setup/#pair-shizuku-and-authorize-maameow).
:::

<details class="faq" open>
<summary>Shizuku says "started in the background" but still shows "not running"</summary>

![Shizuku shows not running but says it started in the background](../../../../assets/faq/ts-shizuku-notrun.jpg)

Almost always caused by leaving the Shizuku startup screen while it was still displaying `Waiting for service. This may take up to 1 minute...`.

Fix: swipe Shizuku away from Recents, reopen it, tap **Start**, and **stay on the screen** until `Service started` appears. If it persists, reinstall and re-pair Shizuku.

![Startup log comparison](../../../../assets/faq/ts-shizuku-log.jpg)

</details>

<details class="faq">
<summary>Stuck on "Waiting for service" or TimeoutException</summary>

When the log shows `java.util.concurrent.TimeoutException: Failed to receive binder within 1 minute`:

1. Re-check every item in [Prerequisite settings](/en/faq/setup/#prerequisite-settings), kill Shizuku, and pair again.
2. Try a different Shizuku build (MediaTek Dimensity devices should try the dedicated build from the QQ group).
3. Reboot the phone and retry.

</details>

## The game has no sound

<details class="faq">
<summary>After muting the game in MAA, Arknights stays silent when opened normally</summary>

A leftover system mute state causes this (the built-in mute relies on a system API that may not auto-restore on every device — **the safest everyday method is simply turning media volume to 0 with your volume buttons**). If the game is already muted, use either fix:

**Method 1: Reinstall and restart Shizuku.** Uninstall Shizuku, reinstall it, pair and start once.

**Method 2: Unmute via ADB:**

```bash
adb shell cmd audio set-master-mute false
```

If `cmd audio` is unavailable, try the legacy call:

```bash
adb shell service call audio 21 i32 0
```

If audio is still silent, restart the audio server without rebooting:

```bash
adb shell killall audioserver
```

</details>

## Reclamation Algorithm won't run / won't deploy base

Reclamation Algorithm has moved to **Tools → Misc → Reclamation Algorithm**. See [Reclamation Algorithm](/en/faq/reclamation/) for the new entry, stage cards, and base-deployment fixes.

## Nothing above helped

1. Open **Settings → Logs** and enable **Debug Mode**.
2. Reproduce the issue once while recording your screen.
3. Tap **Export Log Archive** and share both files when asking for help (see [How to ask for help](/en/faq/getting-started/#how-to-ask-for-help)).
