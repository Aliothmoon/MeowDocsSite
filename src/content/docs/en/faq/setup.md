---
title: Shizuku Setup, Wireless Debugging Pairing & Authorization
description: Install Shizuku, set brand-specific Android Developer options, pair via Wireless Debugging with a pairing code (no root needed), and authorize MaaMeow.
sidebar:
  label: Installation & Auth
  order: 2
---

MaaMeow obtains system privileges through Shizuku (or Root). The Shizuku setup has four steps: download Shizuku, complete prerequisite settings, pair and start Shizuku, and authorize MaaMeow. See [Getting Started](/en/faq/getting-started/#download-maameow) for how to download MaaMeow.

## Download Shizuku

- **Bundled with MaaMeow** (recommended): Shizuku's installer is bundled inside MaaMeow.
- **Official channels**: Shizuku's official website or GitHub Releases.
- **QQ group shared files**: multiple versions are archived there.

:::caution[Special devices & OS limits]
- **MediaTek Dimensity devices**: use the dedicated Shizuku build from the QQ group files if the standard one fails.
- **Android 10 and below / HarmonyOS 4 (and earlier)**: Wireless debugging is unavailable, so Shizuku must be started via USB ADB from a computer. Also, **background mode is not supported on Android 10 and below** (foreground mode only).
- **HarmonyOS 5 / 6 / 7 (HarmonyOS NEXT)**: not supported.
:::

## Prerequisite settings

Finish these Developer options and notification settings before pairing; skipping them often causes pairing, startup, or background touch failures.

### All devices

1. In **Developer options**, enable **Disable adb authorization timeout**.
2. Enable all notification permissions for Shizuku, including floating / pop-up notifications.
3. Turn off power saving mode, eye comfort mode, smart resolution, and any display setting that alters resolution or colors.
4. **Configure background keep-alive**: vendor ROMs aggressively kill both Arknights on a virtual display and MaaMeow in the background. After authorizing Shizuku, follow [Background Keep-Alive](/en/faq/keepalive/) for your phone brand (especially **removing Arknights from Game Space / Game Turbo**).

### By brand (Developer options & permissions)

| Brand | Required settings |
| --- | --- |
| Xiaomi / Redmi (MIUI, HyperOS) | 1. Enable **USB debugging (Security settings)** — a separate toggle from "USB debugging" that requires a SIM card and a Xiaomi account.<br />2. Settings → Notifications → Notification style: switch to **Android (native)** style (can be skipped on HyperOS 3).<br />3. Avoid using the Security app's one-tap scan, which disables Developer options. |
| OPPO / OnePlus (ColorOS), realme (realme UI) | 1. In **Developer options**, enable **Disable permission monitoring** (MaaMeow now checks this before starting tasks and warns if it is off).<br />2. On ColorOS 16.0.7+, it was renamed to **Disable system optimization** and hidden; see the fold-out below. |
| Huawei (EMUI, HarmonyOS 4) | 1. In **Developer options**, enable **Allow ADB debugging in charge only mode**.<br />2. Turn off **Smart resolution** in display settings. |
| Honor (MagicOS) | Turn off **Smart resolution** in display settings. |
| Meizu (Flyme) | In **Developer options**, disable **Flyme payment protection**. |

<details class="faq">
<summary>Xiaomi / Redmi: Where is USB debugging (Security settings)</summary>

Go to Settings → Additional settings → Developer options, then enable **USB debugging (Security settings)**.

![Xiaomi Developer options path](../../../../assets/faq/ts-miui-usb.jpg)

</details>

<details class="faq">
<summary>Xiaomi / Redmi: Switch to Android (native) notification style</summary>

Go to Settings → Notifications & Control center → Notification style, and select **Android (native)**.

![Xiaomi notification style settings](../../../../assets/faq/ts-miui-notify.jpg)

</details>

<details class="faq">
<summary>OPPO / OnePlus / realme: Where is Disable permission monitoring</summary>

Go to Settings → System & updates → Developer options, scroll near the bottom, and enable **Disable permission monitoring**.

![OPPO Developer options path](../../../../assets/faq/ts-oppo.jpg)

</details>

<details class="faq">
<summary>ColorOS 16.0.7+: Can't find Disable permission monitoring</summary>

Newer ColorOS builds renamed this toggle to **Disable system optimization** and hid it:

1. Temporarily switch the system language to English.
2. Open **Developer options**, scroll to the bottom, and enable **Disable system optimization** (just above Autofill).
3. In the confirmation dialog, tap **Turn on anyway** at the bottom (not "Not now").

You can switch the system language back afterward; the toggle stays enabled.

</details>

## Pair Shizuku and authorize MaaMeow

### Step 1: Enter Wireless debugging

Open Shizuku, tap **Pair**, and follow the prompt into **Developer options → Wireless debugging**.

Wireless debugging requires Wi-Fi. If no Wi-Fi is available, connecting to another device's hotspot (even without internet) works as well.

### Step 2: Enter the pairing code

Tap **Pair device with pairing code**. Long-press the pop-up or pull down the notification shade and long-press Shizuku's notification to enter the code.

<details class="faq">
<summary>No pairing code input pop-up appears</summary>

- **Xiaomi HyperOS 3**: the pop-up may not appear; pull down the notification shade and long-press Shizuku's notification to type the code.
- **ColorOS / realme UI**: if neither a pop-up nor a notification appears, put Shizuku into a **floating window**, return to Shizuku's home screen, and tap **Pair** again.
- **Other devices**: placing Shizuku in a floating window and tapping **Pair** again often helps too.

</details>

### Step 3: Start Shizuku

After pairing succeeds, tap the notification to return to Shizuku and tap **Start**.

Startup succeeds when you see:

```text
Service started, this window will be automatically closed in 3 seconds
```

:::caution[Don't switch away while it starts]
Stay on the start screen until `Service started` appears. Leaving early leaves Shizuku showing as not running; see [Troubleshooting](/en/faq/troubleshooting/#shizuku-problems).
:::

### Step 4: Authorize MaaMeow

On Shizuku's main screen, tap **Authorized 0 apps** and grant access to MaaMeow.

Return to MaaMeow and check that the service status on the **Home** tab is normal. If it shows an error, see [Troubleshooting](/en/faq/troubleshooting/#service-status-errors).

:::tip[Next step: Background Keep-Alive]
Right after authorization, complete [Background Keep-Alive](/en/faq/keepalive/) for your device brand so the system does not kill Arknights on the virtual display or block scheduled tasks.
:::
