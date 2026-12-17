---
title: "Auto Farming: Recruitment, Base, Sanity & Daily Tasks"
description: "Set up MaaMeow daily Arknights automation: Startup, Auto Recruitment, Base Management (Normal, Queue, Custom modes), Sanity Farming, Credit Store, and Rewards."
sidebar:
  label: Farming
  order: 4
---

**Farming** is the core of daily automation. Tap any task name in the list on the left to open its settings. **A task is only selected when its checkbox is ticked.**

## Startup

:::danger[Don't fill in the account-switching field unless you're switching accounts]
Filling it in will cause the app to freeze.
:::

![Startup settings](../../../../assets/faq/image5.jpg)

Startup is the foundation of everything MAA does. Without it nothing works: if the game isn't open, MAA has nothing to farm.

What it does: **launch the game → select the account → enter the game**.

<details class="faq">
<summary>Why does the game restart as soon as I tap Start task?</summary>

This is normal behavior. MAA will automatically launch the game and enter the main menu. You don't need to open Arknights yourself.

</details>

<details class="faq">
<summary>Failed to launch game</summary>

If Arknights needs an update, MAA will report an error and fail to launch. Make sure you have Arknights installed on your phone and it's up to date.

</details>

<details class="faq">
<summary>Account switching and server switching</summary>

Both are tied to the currently selected Startup task. Every time that Startup task runs, it switches account and server once.

</details>

## Auto Recruitment

![Auto Recruitment settings](../../../../assets/faq/image6.jpg)

Supports automatically using Expedited Plans and setting the maximum number of recruitments per task run.

:::note
The **Auto use Expedited Plans** option won't be saved automatically. You need to check it again each time you run the task.
:::

## Base Management

![Base Management settings](../../../../assets/faq/image7.png)![Base Management settings](../../../../assets/faq/image8.png)

![Base Management settings](../../../../assets/faq/image9.png)

### Normal Mode

- Automatically calculates and selects the optimal solution within each facility, supporting all common skill types and special skill combinations.
- Automatically identifies EXP Records, Gold Bars, Originium Shards, and Chips, and uses corresponding operator combinations for each.
- Uses drones according to the method selected in **Drone Usage**.
- Automatically identifies morale progress, and places operators with remaining morale below the **Base Facility Morale Threshold** in the Dormitory.
- You can select which facility types you want MAA to handle; all are selected by default.
- Until the Reception Room has collected all the clues, MAA won't place clues on the clue board, and it removes any that are already there.

<details class="faq">
<summary>Why did MAA remove all clues from the clue board?</summary>

This is by design:

- When you don't have all 7 clues, MAA will remove all clues from the board and return them to storage during shift changes.
- When you have all 7 clues, MAA uses one-tap placement and starts the Clue Exchange.

This is because of two game rules:

- Personal clue total is capped at 10, including clues already on the board.
- Clues on the board don't count toward "duplicate clue" determination.

If you put many clues on the board early but can't complete the exchange, clue flow will get stuck. For example, if the board has 6 clues and you have 4 different clues in storage: the total reaches the cap, the Reception Room can't produce or receive new clues anymore; your storage has no duplicates, so one-tap gifting can't send anything. You can only wait for a friend to send you the missing one.

By returning all clues to storage, they all participate in duplicate detection, so one-tap gifting keeps working.

</details>

<details class="faq">
<summary>How does Fiammetta morale recovery work?</summary>

When **Enable Fiammetta morale recovery** is on, MAA pairs your chosen target with a full-morale Fiammetta in the Dormitory at the start of a shift change to swap morale, then leaves Fiammetta in the Dormitory to recover.

- Select **1–3 targets** (picking a 4th replaces the earliest one); MAA automatically swaps with whichever target currently has the lowest morale.
- Although Shamare / Tequila 007 loops are possible manually, automatic shift changes rarely keep them synced reliably, so selecting Shamare or Tequila is not recommended.

</details>

### Queue Mode

You need to set up preset queues in-game first. MaaMeow rotates them automatically using the same rule as the in-game queue rotation (replacing the whole shift whenever any operator's morale hits 0). To customize shift rotations, use Custom Base Mode.

### Custom Base Mode

Custom Base Mode lets you pick a built-in preset (such as `153`, `243`, or `252`) or generate a tailored shift schedule on the [Yituliu schedule generator](https://ark.yituliu.cn/tools/scheduleV3) and import it into MaaMeow.

Yituliu supports two ways to import operator data:

- **Skland Token**: Yituliu provides a full guide on its site.
- **MAA JSON**: exported with **Tools → Operator Recognition** and saved locally before importing to Yituliu.

:::tip[Yituliu OpenAPI Token]
If you also sync operator data with Yituliu (for roster matching in [Auto Combat's built-in Search Copilots](/en/faq/copilot/#search-copilots-in-app-recommended)) or enable drop reporting, configure your OpenAPI token under **Settings → Third-party services → Yituliu** (supports setting a separate token per configuration).
:::

#### Quick steps

1. **Export operator data (optional, if using MAA JSON)**: run **Startup** → switch to **Tools → Operator Recognition** and tap **Start task** → tap **Export file** and choose **JSON** (keep the `.json` extension).
2. **Generate and export the schedule on Yituliu**: in **Base Management**, switch mode to **Custom base config**, tap **Custom base schedule maker** or open [Yituliu](https://ark.yituliu.cn/tools/scheduleV3) → import your roster → configure your base layout → tap **Export MAA schedule file** in the bottom right.
3. **Import into MaaMeow**: return to **Base Management → Custom base config** → tap **Tap to select a custom file** → select the exported schedule JSON (usually prefixed with `一图流` unless renamed).

![Tools → Operator Recognition to export JSON](../../../../assets/faq/toolbox-operbox.jpg)![Base Management → Custom base config and file import](../../../../assets/faq/infra-custom-config.jpg)

:::caution[Timing must match your scheduled tasks]
If you use [Scheduled Tasks](/en/faq/schedule/), set the shift times in the schedule to match your scheduled tasks exactly (for example, 04:05 and 16:05).
:::

<details class="faq">
<summary>File picker screenshots by phone brand (Xiaomi / OPPO / vivo)</summary>

- **Exporting operator JSON (`operbox...`)**: on Xiaomi save to the default **Downloads** folder; on OPPO / OnePlus / realme tap **All files** and choose a folder you can find; on vivo tablets tap **Save**.

![Xiaomi save interface](../../../../assets/faq/infra-export-miui.jpg)![OPPO save interface](../../../../assets/faq/infra-export-oppo.jpg)![vivo tablet save interface](../../../../assets/faq/infra-export-vivo.jpg)

- **Selecting the exported schedule file in MaaMeow** (generated and exported on Yituliu's **Layout planning** page — scroll up manually if the page doesn't auto-jump): after tapping **Tap to select a custom file**, on Xiaomi check **Browse → Download → DLManager**; on OPPO / OnePlus / realme check **Files → Download**.

![Xiaomi select file](../../../../assets/faq/infra-select-miui.jpg)![OPPO select file](../../../../assets/faq/infra-select-oppo.jpg)

</details>

<details class="faq">
<summary>How does the schedule move to the next shift?</summary>

The shift automatically advances after Base Management finishes. To switch shifts on a timetable, pair it with [Scheduled Tasks](/en/faq/schedule/).

</details>

## Sanity Farming

![Sanity Farming settings](../../../../assets/faq/image11.png)

When **Use Sanity Potion**, **Perform Battles** and **Material** are all checked, the task stops as soon as any one of them is met. For daily use, check only one.

<details class="faq">
<summary>Auto-deploy multiplier</summary>

- **auto**: Automatically detects and maintains the maximum auto-deploy multiplier for the stage. Uses Sanity Potions without overflowing Sanity.
- **Don't switch**: leaves the in-game auto-deploy multiplier as it is.

</details>

![Annihilation and alternate stage settings](../../../../assets/faq/image12.png)

<details class="faq">
<summary>Custom Annihilation</summary>

When checked, you can select any one from the current Annihilation and three permanent ones (Lungmen Outskirts, Lungmen Downtown, Chernobog).

</details>

<details class="faq">
<summary>Alternate stage</summary>

In Normal Mode, you can select a preferred stage and alternate stages. Which alternate is used depends on what is open that day: MAA picks the first one that is open.

It works like a weekly timetable. **It is not a fallback for when a task fails.**

</details>

<details class="faq">
<summary>Dr. Grandet mode</summary>

Waits for Sanity to recover, then starts operations as Sanity is about to overflow. Doesn't take effect with infinite potion use.

</details>

<details class="faq">
<summary>The stage I want isn't in the stage selection</summary>

In MAA, select **Current/Last**, then navigate to the stage manually in the game. Leave the game on the stage details screen: stage name and remaining Sanity in the top right, **Auto Deploy** and **Start Operation** in the bottom right.

</details>

## Credit Store

![Credit Store settings](../../../../assets/faq/image13.png)![Credit Store settings](../../../../assets/faq/image14.png)

When checked, automatically visits friends to earn credits and then goes to the Credit Store to shop.

<details class="faq">
<summary>Earn credits by borrowing a support unit</summary>

MAA uses a support operator to clear Heart of Surging Flame OF-1 once. Make sure that stage is unlocked. This earns extra credits every day, but it uses up one of your friend support uses.

When stage selection is set to **Current/Last**, the borrow support unit task won't run.

</details>

<details class="faq">
<summary>Purchase priority and blacklist</summary>

Turn on sort mode to change the priority order; tap × to remove an item. Items in the priority list will be purchased in order. Items in the blacklist won't be purchased, unless credits overflow and forced purchase is enabled.

</details>

## Rewards

![Rewards settings](../../../../assets/faq/image15.png)

:::note
If after a version update MAA can't collect certain rewards, manually collect them and wait for an update.
:::
