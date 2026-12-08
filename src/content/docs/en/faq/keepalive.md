---
title: "Background Keep-Alive: HyperOS, ColorOS, OriginOS & One UI"
description: "Prevent Android ROMs from killing Arknights in virtual-display background mode: Game Space exclusion, battery whitelist, lock-task settings across 9 brands, and exit log diagnosis."
sidebar:
  label: Background Keep-Alive
  order: 3
---

When the preview turns black mid-run, tasks stop unexpectedly, or scheduled tasks fail to fire, MaaMeow rarely crashed — in most cases, the vendor ROM killed **Arknights** or **MaaMeow** in the background.

:::caution[Configure BOTH apps]
Many users only whitelist **MaaMeow** and forget **Arknights**. Every brand section below is split into **1. For Arknights** and **2. For MaaMeow** — make sure you apply both.
:::

## Why virtual-display games get killed more easily

Vendor ROMs enforce **two separate background-control pipelines**, so battery whitelisting alone is rarely enough:

1. **Game Space / Game Mode pipeline (most commonly missed — check this first)**
   - Examples: vivo **Game Box / Ultra Game Mode**, Xiaomi **Game Turbo**, OPPO / OnePlus / realme **Games / Game Space**, Honor **Game Manager**, Huawei **AppAssistant**, Meizu **Game Mode**, Lenovo **Game Assistant**, RedMagic **Game Space**.
   - These suites hijack scheduling, thermal limits, and memory cleanup by package name. When Arknights runs inside a **virtual display** instead of the main foreground display, the ROM often treats it as "backgrounded / abnormal idle" and force-stops or freezes it.
2. **Power & memory daemon pipeline**
   - Battery saver policies, high background power usage, app freezing, lock-screen memory cleanup, sleep standby optimization, autostart controls, and RAM expansion (which can worsen background reclaim on high-RAM phones).

:::note[Why manual settings are still needed after granting Shizuku / Root]
Before launching tasks, MaaMeow automatically grants standard Android (AOSP) battery-optimization exemptions, `RUN_IN_BACKGROUND`, `active` standby bucket, and attempts to disable Android's phantom process killer for **both MaaMeow and Arknights**. However, vendor-specific power daemons and Game Space ignore AOSP whitelists and **must be configured manually in system settings**.
:::

## Quick-reference matrix

Click a brand to jump straight to its full instructions:

| Brand / ROM | 1. Remove from Game Space (first!) | 2. Core battery & background settings | 3. Fallback lock |
| --- | --- | --- | --- |
| [vivo / iQOO (OriginOS / FuntouchOS)](#vivo) | **Settings → Game Box / Ultra Game Mode** → toggle off Arknights | **Battery → Background power consumption** → allow high background power usage; disable Sleep standby optimization; enable Autostart | Open game once on main screen & lock in Recents |
| [Xiaomi / Redmi / POCO / BlackShark (HyperOS / MIUI)](#xiaomi) | **Security → Game Turbo** → remove Arknights | **Battery saver → No restrictions** + Autostart; **Clear cache when device is locked → Never** | Lock card in Recents; optionally disable Memory extension |
| [OPPO / OnePlus / realme (ColorOS / realme UI)](#oppo) | **Games / Game Space → Game management** → remove Arknights | **Battery usage** → Allow background activity + Auto-launch; disable App quick freeze & Sleep standby optimization | Pull down to lock in Recents |
| [Honor (MagicOS)](#honor) | **Settings → Apps → Game Manager → Game Space** → remove Arknights | **App launch** → Manual (enable all 3 toggles); disable Battery optimization; stay connected while sleeping | Lock in Recents; plug in or enable Accessibility for long runs |
| [Huawei (HarmonyOS 4 / EMUI)](#huawei) | **Settings → Apps & services → AppAssistant → Game Space** → remove Arknights | **App launch** → Manual (enable all 3 toggles); disable Battery optimization; stay connected while sleeping | Lock in Recents; plug in or enable Accessibility for long runs |
| [Samsung (One UI)](#samsung) | Usually no need to disable Game Booster (watch for window drift) | **Battery → Unrestricted**; remove from Sleeping / Deep sleeping apps; CN ROMs: Smart Manager → Auto-run apps | Select **Keep open** in Recents |
| [Meizu (Flyme / Flyme AIOS)](#meizu) | **Settings → Game Mode → Game list** → remove Arknights | **Background management** → Allow background running; disable power-saving freeze; enable Autostart | Lock card in Recents |
| [Lenovo / Legion (ZUI / ZUXOS)](#lenovo) | **Game Assistant** → remove Arknights from library | **Battery → Unrestricted**; enable Autostart / Associated startup; disable background freeze & lock-screen cleanup | Pull down to lock in Recents |
| [nubia / RedMagic / ZTE (RedMagic OS / MyOS)](#nubia) | **Game Space / Competitive Mode** → remove Arknights & disable auto-add | Battery → Unrestricted / Allow background running; disable background freeze; enable Autostart | Lock card in Recents |

## Telling a system kill apart from a game crash

When the game disappears mid-run, open **Tasks → Log** and look for **`Exit cause (...): ... [...]`** (followed automatically by a tailored OEM tip):

| Log message & `[tag]` pattern | Meaning | What to do |
| --- | --- | --- |
| **"the system's background management killed the game" / "the game was force-stopped"**<br />Common tags: `com.vivo.abe`, `com.vivo.pem`, `com.vivo.sps`, `com.vivo.game*`, `com.miui.powerkeeper`, `MiuiMemoryService`, `AutoLockOffClean`, `AutoPowerKill`, `ScreenOffCpuCheckKill`, `com.oplus.athena`, `hans`, `osense`, `nirvana`, `o-kill`, `powergenie`, `iaware`, `freecess`, `mars`, `com.zui.safecenter`, `heartyservice`, `FREEZER`, `SIGNALED 9` | **Killed by the ROM** (Game Space, power daemon, or lock-screen cleanup) | Complete your brand's section below — **start with Game Space**. |
| **"the system ran low on memory and reclaimed the game"**<br />Common tag: `LOW_MEMORY` | **Out of RAM** | Close other heavy apps; on 12 GB / 16 GB devices, try disabling RAM expansion / memory extension. |
| **"the game itself crashed or stopped responding"**<br />Common tags: `CRASH`, `CRASH_NATIVE`, `ANR` | **Game crash** | Unrelated to keep-alive settings; restart the game or verify game files. |

---

## Brand-by-brand instructions

<span id="vivo" class="rom-anchor"></span>

### vivo / iQOO (OriginOS / FuntouchOS)

Applies to vivo and iQOO (OriginOS 4 / 5 / 6, FuntouchOS 13 / 14 / 15).

#### 1. For Arknights (prevent virtual-display kills)

1. **Remove from Game Box / Ultra Game Mode (highest priority)**
   - **OriginOS**: open **Settings → Game Box**, scroll to the bottom for **Game Management / My Games**, and toggle **Arknights** off.
   - **FuntouchOS**: open **Settings → Ultra Game Mode** and remove **Arknights** from the game list.
2. **Battery & background permissions**
   - **Allow high background power usage**: **Settings → Battery → Background power consumption management** → **Arknights** → **Allow high background power usage**.
   - **Disable Sleep standby optimization**: **Settings → Battery → Power management / More battery settings** → turn off **Sleep standby optimization**.
   - **Autostart / Associated startup**: **Settings → Apps & permissions → Permission management → Autostart** (and **Associated startup**) → allow Arknights.
3. **Lock in Recents (fallback)**
   - Launch Arknights once on the main screen, open Recents, and lock its card.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- **Settings → Battery → Background power consumption management**: set MaaMeow to **Allow high background power usage**.
- **iManager / Permission management**: allow **Autostart**, **Associated startup**, **Display pop-up windows in background**, and **Show on lock screen** for MaaMeow.
- Lock MaaMeow in Recents as well.

<details class="faq">
<summary>Known vivo / iQOO kill log tags</summary>

- `com.vivo.abe` (ABE background engine), `com.vivo.pem` (power manager), `com.vivo.sps` / `forceStopPackageByUid 1000`, `com.vivo.game*` (Game Box), `The system laoding is too high.` (ROM typo).

</details>

---

<span id="xiaomi" class="rom-anchor"></span>

### Xiaomi / Redmi / POCO / BlackShark (HyperOS / MIUI)

Applies to Xiaomi, Redmi, POCO, and BlackShark (MIUI 14, HyperOS 1 / 2 / 3).

#### 1. For Arknights (prevent virtual-display kills)

1. **Remove from Game Turbo (check first)**
   - Open **Security → Game Turbo** (or **Settings → Special features → Game Turbo**).
   - Tap **+** (**Add games**) in the top right, find **Arknights** in the added list, and switch it **off**.

   ![Disable Arknights in HyperOS 3.0 Game Turbo](../../../../assets/faq/hyperos-gameturbo.jpg)

2. **Battery saver & Autostart**
   - Long-press the Arknights icon → **App info → Battery saver → No restrictions**.
   - On the same App info page (or **Security → Permissions → Autostart**), enable **Autostart** for Arknights.

   ![HyperOS 3.0 App info battery & autostart](../../../../assets/faq/hyperos-appinfo.jpg)![HyperOS 3.0 Battery saver set to No restrictions](../../../../assets/faq/hyperos-app-battery.jpg)

3. **Disable "Clear cache when device is locked"**
   - **HyperOS 3.0**: **Settings → Battery → Additional features → Clear cache when device is locked → Never** (also consider disabling overnight sleep power-saving on the same page for overnight scheduled runs).
   - **MIUI 14 / HyperOS 1–2**: **Settings → Battery → gear icon (top right) → Clear cache when device is locked → Never**.

   ![HyperOS 3.0 Additional battery features: set lock-screen cleanup to Never](../../../../assets/faq/hyperos-lock-clean.jpg)

4. **Lock in Recents & Memory extension (fallback)**
   - Open Arknights once on the main screen, then long-press its card in Recents and tap the **lock** icon.
   - If you hit frequent `LOW_MEMORY` kills on a 12 GB / 16 GB phone, turn off **Memory extension** under **Settings → Additional settings → Memory extension**.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- **App info → Battery saver**: set to **No restrictions**.
- **Autostart**: enable; under **App info → Other permissions**, allow **Display pop-up windows while running in the background** and **Show on Lock screen**.
- **Developer options**: make sure **USB debugging (Security settings)** is enabled (see [Installation and Authorization](/en/faq/setup/#by-brand-developer-options--permissions)).
- Lock MaaMeow in Recents.

:::danger[Never uninstall Xiaomi system security packages via ADB]
**Do not** uninstall `com.miui.securitycenter` or `com.miui.powerkeeper` via ADB; doing so can cause bootloops or broken refresh rates.
:::

<details class="faq">
<summary>Known Xiaomi / HyperOS kill log tags</summary>

- `AutoLockOffClean` (lock-screen memory cleanup), `com.miui.powerkeeper`, `MiuiMemoryService`, `AutoPowerKill`, `ScreenOffCpuCheckKill`.

</details>

---

<span id="oppo" class="rom-anchor"></span>

### OPPO / OnePlus / realme (ColorOS / realme UI)

Applies to OPPO, OnePlus (ColorOS), and realme (ColorOS 14 / 15 / 16, realme UI 5 / 6).

#### 1. For Arknights (prevent virtual-display kills)

1. **Remove from Game Space / Games (check first)**
   - **Option A (recommended)**: open **Games** or **Game Space** → **Game management / +** → remove or toggle off **Arknights**.
   - **Option B**: open **Games → Me → Settings → Game Assistant** and disable the master toggle (affects other games too).
2. **Battery & background permissions**
   - **Allow background activity**: long-press Arknights → **App info → Battery usage** → enable **Allow background activity** (older builds: **Allow complete background behavior**), plus **Allow auto-launch** and **Allow associated launch** if shown.
   - **Disable App quick freeze**: **Settings → Battery → App quick freeze** → turn **off** Arknights.
   - **Disable Sleep standby optimization**: **Settings → Battery → More settings / Power saving scenarios** → disable **Sleep standby optimization**.
3. **Lock in Recents (fallback)**
   - Open Arknights once on the main screen, then pull down its card (or tap the card menu → **Lock**) in Recents.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- **App info → Battery usage**: enable **Allow background activity**, **Allow auto-launch**, and **Allow associated launch**.
- **Settings → Battery → App quick freeze**: turn **off** MaaMeow.
- **Developer options**: enable **Disable permission monitoring** (renamed **Disable system optimization** on ColorOS 16.0.7+; see [Installation and Authorization](/en/faq/setup/#by-brand-developer-options--permissions)).

<details class="faq">
<summary>Known ColorOS / realme UI kill log tags</summary>

- `com.oplus.athena`, `com.coloros.athena`, `com.oplus.battery`, `hans`, `osense`, `nirvana`, `o-kill`, `FREEZER`.

</details>

---

<span id="honor" class="rom-anchor"></span>

### Honor (MagicOS)

Applies to Honor devices (MagicOS 8 / 9 / 10).

#### 1. For Arknights (prevent virtual-display kills)

1. **Remove from Game Manager (check first)**: open **Settings → Apps → Game Manager → Game Space** (or the **Game Manager** app) and remove **Arknights**.
2. **App launch & battery settings**:
   - **Manual App launch (all 3 toggles)**: **Settings → Apps → App launch** → **Arknights** → turn off **Manage automatically** → enable **Auto-launch**, **Secondary launch**, and **Run in background**.
   - **Ignore battery optimization**: **Settings → Apps → Special access → Battery optimization** → All apps → set **Arknights** to **Don't allow**.
   - **Stay connected while sleeping**: **Settings → Battery → More battery settings** → enable **Stay connected when device sleeps**.
   - **Disable Smart resolution** in display settings.
3. **Lock in Recents (fallback)**: open Arknights once on the main screen, then pull down its card in Recents to lock it.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- Set **MaaMeow** to **Manual** in **App launch** (all 3 toggles on), disable battery optimization, and keep network connected while sleeping.
- For long screen-off runs, plug in a charger or enable Accessibility service assistance.

---

<span id="huawei" class="rom-anchor"></span>

### Huawei (HarmonyOS 4 / EMUI)

Applies to Huawei HarmonyOS 4 and earlier / EMUI (HarmonyOS 5 / 6 / 7 are not supported).

#### 1. For Arknights (prevent virtual-display kills)

1. **Remove from AppAssistant / Game Space (check first)**: open **Settings → Apps & services → AppAssistant → Game Space** and remove **Arknights**.
2. **App launch & battery settings**:
   - **Manual App launch (all 3 toggles)**: **Settings → Apps & services → App launch** → **Arknights** → turn off **Manage automatically** → enable **Auto-launch**, **Secondary launch**, and **Run in background**.
   - **Ignore battery optimization**: **Settings → Apps & services → Apps → More (top right) → Special access → Battery optimization** → All apps → set **Arknights** to **Don't allow**.
   - **Stay connected while sleeping**: **Settings → Battery → More battery settings** → enable **Stay connected when device sleeps**.
   - **Disable Smart resolution** in display settings.
3. **Lock in Recents (fallback)**: open Arknights once on the main screen and pull down its card in Recents to lock it.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- Set **MaaMeow** to **Manual** in **App launch** (all 3 toggles on), disable battery optimization, and keep network connected while sleeping.
- For long screen-off runs, plug in a charger or enable Accessibility service assistance.

<details class="faq">
<summary>Known Huawei / Honor kill components</summary>

- `powergenie` (vendor battery daemon) and `iaware` (`com.huawei.iaware` / `com.hihonor.iaware`).

</details>

---

<span id="samsung" class="rom-anchor"></span>

### Samsung (One UI)

Applies to Samsung devices (One UI 6 / 7 / 8).

#### 1. For Arknights (prevent background kills)

1. **Battery & sleeping app lists (core)**
   - **Unrestricted battery**: long-press Arknights → **App info → Battery → Unrestricted**.
   - **Sleeping app lists**: **Settings → Battery → Background usage limits** (or **Device care → Battery → Background usage limits**):
     - Ensure Arknights is NOT in **Sleeping apps** or **Deep sleeping apps**;
     - Add Arknights to **Never auto sleeping apps**.
   - **China ROMs**: open **Smart Manager → App management → Auto-run apps** and allow Arknights.
2. **Lock in Recents (fallback)**
   - Open Arknights once on the main screen, open Recents, tap the app icon at the top of its card, and choose **Keep open**.
3. **Virtual display window drift note**
   - One UI's Game Booster rarely kills virtual-display apps outright, but some devices pull the game window back onto the main display. MaaMeow automatically tries to move it back; if the log reports window drift failure, try switching **Virtual Display Mode** under **Settings → Background Mode** or switch to foreground mode.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- Set **App info → Battery → Unrestricted**, add MaaMeow to **Never auto sleeping apps**, and allow it in **Smart Manager → Auto-run apps** on China ROMs.

<details class="faq">
<summary>Known Samsung One UI kill tags</summary>

- `freecess` / `mars` (Samsung Freecess / MARS background freezing framework).

</details>

---

<span id="meizu" class="rom-anchor"></span>

### Meizu (Flyme / Flyme AIOS)

Applies to Meizu devices (Flyme 10 / 11 / Flyme AIOS).

#### 1. For Arknights (prevent virtual-display kills)

1. **Remove from Game Mode (check first)**: open **Settings → Accessibility / Special features → Game Mode → Game list** and remove **Arknights**.
2. **Battery & background permissions**:
   - **Background management**: set Arknights to **Allow running in background**.
   - **Power protection**: allow high background power usage / disable power-saving freeze, and enable **Autostart**.
3. **Lock in Recents (fallback)**: open Arknights once on the main screen and lock its card in Recents.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- Set **Background management** to **Allow running in background** and allow **Background pop-ups** for scheduled wake-ups.

---

<span id="lenovo" class="rom-anchor"></span>

### Lenovo / Legion (ZUI / ZUXOS)

Applies to Lenovo / Legion phones and Xiaoxin / Legion tablets (ZUI 15 / 16 / 17, ZUXOS).

#### 1. For Arknights (prevent virtual-display kills)

1. **Remove from Game Assistant (check first)**: open **Game Assistant** (or search "Game Assistant" in Settings) and remove **Arknights** from the game library / disable game acceleration.
2. **Battery & background permissions**:
   - Set Arknights battery policy to **Unrestricted**.
   - Enable **Autostart** and **Associated startup**, and disable **Background freeze** and **Lock-screen cleanup** in Security / App settings.
3. **Lock in Recents (fallback)**: open Arknights once on the main screen and pull down its card in Recents to lock it.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- Set battery to **Unrestricted**, allow **Autostart**, **Associated startup**, and **Background pop-ups**, and disable background freeze & lock-screen cleanup.

<details class="faq">
<summary>Known Lenovo ZUI / ZUXOS kill components</summary>

- `com.zui.safecenter` / `heartyservice`.

</details>

---

<span id="nubia" class="rom-anchor"></span>

### nubia / RedMagic / ZTE (RedMagic OS / MyOS)

Applies to RedMagic, nubia, and ZTE devices (RedMagic OS 9 / 10, MyOS 13 / 14).

#### 1. For Arknights (prevent virtual-display kills)

1. **Remove from Game Space / Competitive Mode (check first)**: open **Game Space**, long-press **Arknights**, select **Remove from Game Space**, and disable auto-adding new games.
2. **Battery & background permissions**:
   - Under **Settings → Battery → App power management**, allow background running / disable optimization and turn off **Background freeze**.
   - Enable **Autostart** and **Associated startup**.
3. **Lock in Recents (fallback)**: open Arknights once on the main screen and lock its card in Recents.

#### 2. For MaaMeow (scheduled wake-up & keep-alive)

- Allow background running / disable battery optimization and background freeze, enable **Autostart** and **Associated startup**, and lock MaaMeow in Recents.
