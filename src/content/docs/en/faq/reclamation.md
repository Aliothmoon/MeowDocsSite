---
title: "Reclamation Algorithm: Relaunch Anchor (RA-4 / RA-15) & Fixes"
description: Where to launch Reclamation Algorithm in MaaMeow Tools, choosing RA-4 vs RA-15 in Relaunch Anchor, Tales Within the Sand setup, and fixes for failed base deployment.
sidebar:
  label: Reclamation Algorithm
  order: 7
---

:::caution[04:00 daily refresh]
Arknights briefly disconnects for its daily refresh at 04:00, which interrupts Reclamation Algorithm. Because Relaunch Anchor cannot be navigated to automatically yet, plan your unattended runs around 04:00 or wait for future navigation improvements.
:::

## Where to start Reclamation Algorithm

Reclamation Algorithm has moved to **Tasks → Tools → Misc → Reclamation Algorithm**, so it's expected that you can't find it in its old location:

1. Switch to the **Tools** tab, stay on **Misc**, and tap **Reclamation Algorithm**.
2. Choose the theme: **Tales Within the Sand** or **Relaunch Anchor** (then pick `RA-1`, `RA-4`, or `RA-15`).
3. Make sure the game is already running on the target stage screen and the bottom button reads **Start task** (if another task is running, tap **Stop task** first), then tap **Start task**.

![Open Tools → Misc → Reclamation Algorithm and choose theme and stage](../../../../assets/faq/recl-entry.jpg)

## Which stage to choose (Relaunch Anchor)

When you pick `RA-1`, `RA-4`, or `RA-15` in the app, the card below displays the exact reward estimate, operator requirements, and setup steps. **Always read the in-app stage instructions before starting**:

| Stage | Operator requirement | Efficiency & stability | Best for |
| --- | --- | --- | --- |
| `RA-1` | None | Lower yield (~2m 10s/run) | Lower-investment accounts |
| `RA-4` | Wiš'adel (support OK) + Strategy Planning Management unlocked | High efficiency (~1m 40s/run), occasional hiccups | Players who can check on MaaMeow occasionally |
| `RA-15` | Shengling Pramanix / Pramanix alt (support OK) + 5 Vanguards | Slower (~3m/run), very stable | Unattended runs with no supervision |

![In-app instructions for Relaunch Anchor RA-1, RA-4, and RA-15](../../../../assets/faq/recl-stage-tips.jpg)

## Common issues

<details class="faq" open>
<summary>Issue 1: Task fails or keeps entering and leaving the screen</summary>

**Do not start** Reclamation Algorithm from the overview map screen:

![The wrong screen to start from](../../../../assets/faq/image19.jpg)

For Relaunch Anchor, manually enter the `RA-1`, `RA-4`, or `RA-15` stage screen (where **Start Construction** is visible in the bottom right), as shown below. The fourth screenshot shows the starting screen for **Tales Within the Sand** (Season 1).

![RA-1](../../../../assets/faq/image20.jpg)![RA-4](../../../../assets/faq/image21.jpg)![RA-15](../../../../assets/faq/image22.jpg)

![Tales Within the Sand screen](../../../../assets/faq/image23.jpg)

:::caution[Confirm before starting]
- The game is running and sitting on the target stage's **Start Construction** screen.
- If another task is running, tap **Stop task** first, then tap **Start task**.
:::

</details>

<details class="faq" open>
<summary>Issue 2: Enters the map but never deploys the base</summary>

Check these two things in order:

1. **Extra starting items in the squad (most common)**: if you unlocked tech that grants starting items, extra items appear in the squad screen and break base deployment. Demolish all base facilities that grant starting items (such as food/drink supply stations and animal pens).
2. **Smart resolution enabled on Honor / Huawei phones**: open system display settings and turn off **Smart resolution**, then retry.

![How to demolish the base facilities](../../../../assets/faq/image26.jpg)![How to demolish the base facilities](../../../../assets/faq/image27.jpg)![How to demolish the base facilities](../../../../assets/faq/image28.jpg)![How to demolish the base facilities](../../../../assets/faq/image29.jpg)

</details>

<details class="faq">
<summary>Tales Within the Sand (Season 1) fails immediately on start</summary>

Check whether the game already has a save file while MAA is set to no-save mode (or whether operators are already in the squad). Open the **Log** tab and check the red error message:

![Red message in the log](../../../../assets/faq/image32.jpg)

</details>

<details class="faq">
<summary>Can Reclamation Algorithm borrow support units?</summary>

Yes. Relaunch Anchor `RA-4` and `RA-15` can automatically borrow support units. Follow the in-app card steps to pre-fill the first 5 squad slots and leave slot 6 empty, and make sure the desired support unit appears on the first page of that class's support list.

</details>
