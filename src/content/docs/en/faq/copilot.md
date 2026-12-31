---
title: "MAA Copilot & Auto Combat: PRTS Plus Codes on Android"
description: "Run Arknights auto-battle copilots in MaaMeow: built-in copilot search with roster matching, PRTS Plus codes, Job List queuing, and stage entry screens."
sidebar:
  label: Auto Combat
  order: 8
---

Under **Tasks → Auto Combat**, you can load strategies via **Search Copilots (built-in, recommended)**, **PRTS Plus Copilot Codes**, or **importing local JSON files**.

![Updated Auto Combat tab: built-in Search Copilots and Copilot Code input](../../../../assets/faq/copilot-main.jpg)![Built-in Search Copilots sheet: switch Copilots/Sets, filter by stage or keyword, and one-tap Use](../../../../assets/faq/copilot-search.jpg)

## Search Copilots in-app (recommended)

MaaMeow now includes built-in copilot search, so you no longer need to bounce out to a browser every time:

1. On the **Auto Combat** tab, tap **Search Copilots**.
2. Switch between **Copilots** (single stage) and **Copilot sets** (multi-stage collections), search by **keyword (title, operator, author)** or **stage (e.g. `1-7`)**, and sort by Hot / Latest / Views.
3. Tap **Use** on a result to load it directly (when **Job List / Multi-Job mode** is enabled, you can add multiple copilots or an entire set).

:::tip[Match copilots against your own roster]
Configure your Yituliu OpenAPI token under **Settings → Third-party services → Yituliu** (or sync via **Tools → Operator Recognition**) so search results highlight how well each copilot matches your operators.
:::

## Copilot Code from PRTS Plus (alternative)

If you prefer browsing PRTS Plus in a web browser, tap **Open Copilot Hub** in the top right of the search page, or visit [PRTS Plus (prts.plus)](https://prts.plus/), and copy a code:

![PRTS Plus operations and operation sets](../../../../assets/faq/cp-prts.jpg)

Back on **Auto Combat**, tap the paste icon on the **Copilot Code** field (accepts `prts://1234`, `prts://s1234`, or bare numbers) and tap **Load Copilot**.

:::note[Browser blocks copying]
If your browser asks to allow clipboard access, allow it and tap Copy again, or try a different browser.
:::

<details class="faq">
<summary>Loading fails with "Hostname prts.maa.plus not verified"</summary>

This indicates an SSL certificate verification error when connecting to `prts.maa.plus`. Common causes:

- Incorrect device system clock.
- A proxy, game booster, or packet-capture tool replacing certificates.
- Outdated MaaMeow build after a server certificate rotation.

Try in order:

1. Sync your phone's date and time.
2. Turn off proxies, boosters, and capture tools, and toggle between Wi-Fi and mobile data.
3. Update MaaMeow to the latest version.
4. Visit `https://prts.maa.plus` in a browser to verify reachability.

</details>

## Startup order

Nothing happens after entering a stage, buttons vanish, or "Failed to open the client" appears — almost always due to launch order:

1. Launch Arknights inside the virtual display first: either run **Startup** (with **Launch game** checked) or tap **Quick options → Launch game** in the bottom right.
2. Make sure no other task is currently running.
3. Use the top virtual-display preview to navigate the game manually to the required screen:
   - **Single copilot**: the squad screen or stage details screen.
   - **Copilot set / Job List**: the event home screen or matching entry page.
4. Load your copilot and tap **Start task**.

<details class="faq">
<summary>Nothing happens after entering a stage</summary>

Check in order:

1. Was the game launched inside MaaMeow's virtual display (not opened manually on the phone's main screen)?
2. Is the game sitting on the required starting screen listed below?
3. Did you accidentally enable **Close game when task finishes**?

If UI state becomes glitched (buttons missing or nothing recognized), clearing MaaMeow's app data and setting up fresh usually resolves it.

</details>

<details class="faq">
<summary>"Failed to open the client" is shown</summary>

Check two things:

1. Is **Launch game** checked in **Startup**?
2. Does **Client type** match the server you actually play on (Global, JP, KR, CN Official, Bilibili, TW)?

</details>

## Options & notes

Enabling **Auto Squad** exposes **Use squad**, **Ignore operator requirements**, **Support unit**, and **Add low-trust operators**. Enabling **Job List** lets you queue multiple stages and optionally use Sanity Potions:

- Auto Squad may not recognize favorited operators.
- **Ignore operator requirements** can cause under-leveled squads to fail.
- The Job List is not cleared automatically — remove finished stages before starting a new event (long-press to drag-reorder, or use **Remove Unchecked** / **Clear List**).

## Where to start each stage type

:::tip
When using the Job List, make sure the first entry is the stage you want to run next.
:::

<details class="faq">
<summary>Main Story, Vignette, Side Story</summary>

Start from the stage screen where **Start Operation** is visible in the bottom right.

</details>

<details class="faq">
<summary>Stationary Security Service (SSS)</summary>

Several strategies are built in (tap the dropdown icon inside the Copilot Code box to pick them). Form your squad manually first, then start from the screen where **Start Deployment** is visible in the bottom right.

</details>

<details class="faq">
<summary>Paradox Simulation</summary>

After picking skills, start from the skill selection screen where **Start Simulation** is visible (for 1★/2★ operators without skills, start where **Start Simulation** appears in the bottom right).

When using the Job List, start from the operator list sorted by **Level / Rarity**.

</details>

<details class="faq">
<summary>Using a friend's support unit</summary>

Turn off **Auto Squad** and **Job List**, select operators and the support unit manually, then start from the squad screen showing **Start Operation** in the bottom right.

</details>
