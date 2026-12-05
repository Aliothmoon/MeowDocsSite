---
title: Stronghold Protocol, Misc Tools & Advanced Daily Tasks
description: How to use Stronghold Protocol fast simulation, Misc utilities, recognition/export tools, Depot Maintain, Operator Progress, and Weekly Schedules in MaaMeow.
sidebar:
  label: Tools & Advanced Tasks
  order: 9
---

Beyond standard daily **Farming** and **Auto Combat**, MaaMeow includes dedicated event utilities, recognition tools, and advanced daily task modules under **Tasks → Tools** and **Edit tasks → Add task**.

## Tools (Misc & Recognition)

### Stronghold Protocol (Fast Simulation)

Path: **Tasks → Tools → Misc → Stronghold Protocol**. Two modes are supported:

- **Badge farming (full clear)**: target Gold badge (3 clears) or Rainbow badge (6 clears); automatically selects unfinished strategies compatible with Fast Simulation and plays through each run.
- **Score farming (fast pass)**: skips combat micro and cycles turns quickly to farm milestone rewards.

![Tools → Misc → Stronghold Protocol: modes and launch prerequisites](../../../../assets/faq/tools-stronghold.jpg)

:::caution[Prerequisites before starting]
1. Use the **default Stronghold Protocol UI theme**.
2. Start from the event home screen where **Fast Simulation** is visible.
3. **Abandon any existing active save manually first** before starting.
4. Currently tailored for CN Simplified Chinese UI; badge mode supports borrowing up to 30 support operators (prioritize shop-recommended operators and Tier VI / V DPS per the in-app hint for higher win rates).
:::

### Other Misc utilities

**Tasks → Tools → Misc** gathers permanent and rotating utilities in one place:

- **Permanent modes**: [Reclamation Algorithm](/en/faq/reclamation/), Secret Front, Stronghold Protocol.
- **Permanent utilities**: Event Store, Green Certificate Store, Yellow Certificate Store, Reclamation Store, Auto Raise Potential, Material Synthesis, and Phantom Victoria Crown farming.
- **Current event**: automatically shows limited-time mini-games when updated MAA resources arrive.

### Recognition & export tools

The remaining tabs inside **Tools** help with roster & depot planning:

- **Recruit Calc**: scans current Recruitment tags and highlights guaranteed high-rarity combinations.
- **Depot Recognition**: scans warehouse items and exports JSON (for Penguin Statistics, Yituliu, or Depot Maintain).
- **Operator Recognition**: scans owned operators and levels, exporting JSON for [Custom Base Mode](/en/faq/daily/#custom-base-mode) or Auto Combat roster matching.
- **Gacha Simulator**: built-in headhunting simulator.

## Advanced daily tasks

Under **Tasks → Farming → Edit tasks → Add task**, you can add these specialized modules to your task chain:

### Depot Maintain

Automatically farms stages to keep chosen warehouse materials above target stock counts during downtime.

- Tap a plan card to add items, reorder priority, and set target quantities; each plan displays remaining deficit, target met, or closed-stage status.
- **Skipping during events / all-open resource periods**: if the log says Depot Maintain was skipped because an event or all-open resource period is active, this is intentional protection so Sanity isn't spent on regular farming stages unintentionally.

### Operator Progress

Automatically performs **promotions (Elite), skill level-ups, and masteries** in plan order — synthesizing missing materials, crafting dualchips, and buying Chip Catalysts with Red Certificates when needed:

- Supports editing plans online in the Arknights Toolbox and reordering plan cards via the left drag handle.
- **Mastery note**: each run only starts the next mastery level; the next scheduled/manual run verifies completion and advances.

### Weekly Schedule

Selected daily tasks support **Enable weekly schedule**, restricting execution to checked days of the week (**aligned to game server time, resetting daily at `04:00`**).

<details class="faq">
<summary>Error: "No executable tasks (may be filtered by weekly schedule)"</summary>

Every ticked task in your current configuration was excluded for today by its Weekly Schedule. Open each task's settings to review its checked weekdays, or disable Weekly Schedule where not needed.

</details>
