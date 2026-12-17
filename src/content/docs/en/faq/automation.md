---
title: "External Automation: Trigger MaaMeow via MacroDroid & Tasker"
description: "Trigger MaaMeow profiles from MacroDroid, Tasker, or root am start commands via Android Intents: Profile ID lookup, force-start options, and Webhook callbacks."
sidebar:
  label: External Automation
  order: 12
---

MaaMeow already includes built-in [Scheduled Tasks](/en/faq/schedule/) and automatic lock-screen unlocking for most daily runs. When you need more complex workflows, you can trigger a specific MaaMeow profile externally via Intent / `am` commands from tools like MacroDroid or Tasker:

- Combine custom unlock/lock or charger triggers into an unattended automation chain
- Time-share one device between MaaMeow and other automation tasks
- Trigger runs from third-party schedulers or external events

Typical flow:

```text
External trigger → Unlock screen → am start launches target profile → MaaMeow runs tasks → Webhook callback → Lock screen
```

## Prerequisites

| Requirement | Description |
| --- | --- |
| Run mode | Must be set to **Background mode** (**Home → Run mode**). Foreground mode does not support external triggers. |
| App state | MaaMeow must remain running in the background with Shizuku / Root connected (see [Background Keep-Alive](/en/faq/keepalive/)). |
| Execution privilege | Running `am` requires Root. Enable Root execution for the Shell action in MacroDroid / Tasker. |

## Step 1: Get the Profile ID

Every configuration (Profile) has a unique UUID used to identify it in external triggers:

1. Open MaaMeow and go to the **Tasks** tab at the bottom.
2. Tap **Edit config** at the top of the left task list to open profile management.
3. Locate the target profile and tap the **edit (pencil) icon** to expand it.
4. At the bottom of the expanded area, tap the copy icon next to the Profile ID.

A Profile ID looks like `3f4a1b2c-xxxx-xxxx-xxxx-xxxxxxxxxxxx`.

## Step 2: Build the `am` command

**Basic usage**

```bash
am start \
  -a com.aliothmoon.maameow.action.LAUNCH_PROFILE \
  -n com.aliothmoon.maameow/.MainActivity \
  --es extra_profile_id "YOUR_PROFILE_ID"
```

**Force start** (interrupts the currently running task and switches immediately)

```bash
am start \
  -a com.aliothmoon.maameow.action.LAUNCH_PROFILE \
  -n com.aliothmoon.maameow/.MainActivity \
  --es extra_profile_id "YOUR_PROFILE_ID" \
  --ez extra_force_start true
```

### Parameters

| Parameter | Required | Description |
| --- | --- | --- |
| `extra_profile_id` | Yes | UUID of the target profile |
| `extra_force_start` | No | `true` interrupts any running task before starting; defaults to `false` |

:::note[Debug build package name]
The commands above target the release package `com.aliothmoon.maameow`. If you are testing a self-built debug APK, replace the action prefix and component package with `com.aliothmoon.maameow.dev`.
:::

## MacroDroid example

1. Create a new macro and add any trigger you need (schedule, power connected, NFC, Webhook, etc.).
2. Add Action → **Shell Script**, and enter:

   ```bash
   am start -a com.aliothmoon.maameow.action.LAUNCH_PROFILE -n com.aliothmoon.maameow/.MainActivity --es extra_profile_id "YOUR_PROFILE_ID"
   ```

3. Enable **Use Root**.
4. To lock the screen or chain another macro after completion, configure a custom Webhook under **Settings → Notifications → Notification settings → External notifications** (see [External notifications](/en/faq/settings-and-notifications/#external-notifications-12-channels)) and have MacroDroid listen for the callback.

## Tasker example

1. Create a new task and add Action → **Code** → **Run Shell**.
2. Enter:

   ```bash
   am start -a com.aliothmoon.maameow.action.LAUNCH_PROFILE -n com.aliothmoon.maameow/.MainActivity --es extra_profile_id "YOUR_PROFILE_ID"
   ```

3. Enable **Use Root**.

## Notes

- After triggering, a **30-second countdown** begins. You can tap **Run now** inside the app to skip the wait, or **Cancel** to abort.
- If MaaMeow is in foreground mode, the trigger is rejected with a toast and the mode will not switch automatically.
- If a task is already running and `--ez extra_force_start true` is not passed, the trigger is skipped as busy.
- Wait 1–2 seconds after unlocking the screen before running the `am` command so the system and app are ready.
