---
title: Shizuku 安装、无线调试配对与 MaaMeow 免 Root 授权
description: MAA 手机版（MaaMeow）安装教程：下载 Shizuku、完成小米 HyperOS / OPPO ColorOS / vivo OriginOS 开发者选项前置设置、无线调试配对码启动与免 Root 授权完整步骤。
sidebar:
  label: 安装与授权
  order: 2
---

MaaMeow 通过 Shizuku（或 Root）获得运行所需的系统权限。Shizuku 方案分四步：下载 Shizuku、完成前置设置、配对并启动 Shizuku、给 MaaMeow 授权。MaaMeow 本体的下载方式见[入门须知](/faq/getting-started/#下载-maameow)。

## 下载 Shizuku

- **MaaMeow 自带**（推荐）：装好 MaaMeow 后会附带 Shizuku 安装包。
- **官方渠道**：Shizuku 官网或 GitHub Releases。
- **群文件**：交流群的群文件里有多个版本。

:::caution[特殊设备与系统限制]
- **天玑系列处理器**：建议在群文件下载专用的 Shizuku 版本。
- **Android 10 及以下 / HarmonyOS 4（及以下）**：无法使用无线调试，需要连接电脑通过 ADB 启动 Shizuku；另外 **Android 10 及以下系统不支持后台模式**，仅可使用前台模式。
- **HarmonyOS 5 / 6 / 7（原生鸿蒙 NEXT）**：不支持。
:::

## 前置权限与设置

配对之前先把下面的开发者选项和通知权限设置做完，否则配对、启动或后台触控很容易失败。开发者选项的打开方式请自行在 B 站搜索对应品牌教程。

### 所有品牌都要做

1. 在「开发者选项」中打开 **「停用 adb 授权超时功能」**。
2. 打开 Shizuku 的通知权限，确认全部开启，包括悬浮通知 / 弹窗权限。
3. 关闭省电模式、护眼模式、智能分辨率等任何会改变系统分辨率或画面的设置。MAA 靠捕获画面识别，这些设置会影响识别准确性。
4. **完成后台保活设置**：国产 ROM 对虚拟屏里的《明日方舟》和后台常驻的 MaaMeow 都有严格管控，配对完成后请务必按自己手机品牌完成[后台保活](/faq/keepalive/)（特别是**将《明日方舟》移出游戏空间 / 游戏魔盒**）。

### 按品牌设置（开发者选项与授权）

| 品牌 | 必做设置 |
| --- | --- |
| 小米 / 红米（MIUI、HyperOS） | 1. 打开 **「USB 调试（安全设置）」**。它与「USB 调试」是分开的两个选项，必须插 SIM 卡并登录小米账号才能开启。<br />2. 系统设置 → 通知管理 → 通知显示设置，切为 **「原生样式」**（HyperOS 3 可跳过）。<br />3. 不要使用「手机管家」的一键扫描，它会关闭开发者选项。 |
| OPPO / 一加（ColorOS）、真我（realme UI） | 1. 在「开发者选项」中打开 **「禁止权限监控」**（未开启时 MaaMeow 启动任务前会弹出检测警告）。<br />2. ColorOS 16.0.7 及以上改名为 **「禁用系统优化」** 且开关默认隐藏，开启方法见下方折叠块。 |
| 华为（EMUI、HarmonyOS 4） | 1. 在「开发者选项」中开启 **「"仅充电"模式下允许 ADB 调试」**。<br />2. 在显示设置中关闭 **「智能分辨率」**。 |
| 荣耀（MagicOS） | 在显示设置中关闭 **「智能分辨率」**。 |
| 魅族（Flyme） | 在「开发者选项」中关闭 **「Flyme 支付保护」**。 |

<details class="faq">
<summary>小米 / 红米：USB 调试（安全设置）在哪</summary>

设置 → 更多设置 → 开发者选项，找到「USB 调试（安全设置）」并打开。

![小米开发者选项路径](../../../assets/faq/ts-miui-usb.jpg)

</details>

<details class="faq">
<summary>小米 / 红米：切换原生通知样式</summary>

设置 → 通知与状态栏 → 通知样式设置，选择「原生样式」。

![小米通知样式设置](../../../assets/faq/ts-miui-notify.jpg)

</details>

<details class="faq">
<summary>OPPO / 一加 / 真我：禁止权限监控在哪</summary>

设置 → 系统与更新 → 开发者选项，拉到接近最底部找到「禁止权限监控」并打开。

![OPPO 开发者选项路径](../../../assets/faq/ts-oppo.jpg)

</details>

<details class="faq">
<summary>ColorOS 16.0.7 及以上：找不到「禁止权限监控」</summary>

新系统把这一项改名为「禁用系统优化」，并且隐藏了开关：

1. 将系统语言临时切换到英文。
2. 打开 **Developer options**，拉到最下面，在 Autofill 上方找到 **Disable system optimization** 并打开。
3. 弹窗里点最下面的 **Turn on anyway**，不要点上面的 Not now。

开启后可以把系统语言切回中文，开关状态会保持生效。

</details>

## 配对 Shizuku 并授权

### 第一步：进入无线调试

打开 Shizuku，点击「配对」，按提示打开开发者选项并进入「无线调试」页面。

无线调试需要连接 Wi-Fi。如果没有 Wi-Fi，连另一台设备开的热点也可以，热点不需要能上网。

### 第二步：输入配对码

点击「使用配对码配对设备」。通常会出现一个弹窗，长按它就能输入配对码。如果没有弹窗，下拉通知栏找到 Shizuku 的通知，长按后输入配对码。

<details class="faq">
<summary>没有弹出配对码输入框</summary>

- **小米 HyperOS 3**：可能不弹输入框，需要下拉通知栏长按 Shizuku 通知来输入配对码。
- **ColorOS / realme UI**：既没有弹窗，通知栏里也没有通知，大概率是 Shizuku 被系统后台限制了。把 Shizuku 挂成小窗，回到 Shizuku 首页重新点「配对」，就会弹出配对框。
- **其他设备**：同样可以试试把 Shizuku 挂成小窗后重新点「配对」。

</details>

### 第三步：启动 Shizuku

输入配对码后点确定。显示配对成功后点击通知回到 Shizuku，再点「启动」。

看到下面这行字就是启动成功：

```text
Service started, this window will be automatically closed in 3 seconds
```

:::caution[启动时不要切走]
必须停留在启动界面等待，直到出现 `Service started` 再离开。提前返回会导致 Shizuku 显示未运行，见[故障排查](/faq/troubleshooting/#shizuku-问题)。
:::

### 第四步：给 MaaMeow 授权

在 Shizuku 主界面点击「已授权 0 个应用」，给 MaaMeow 打开授权。

回到 MaaMeow，首页的服务状态正常即可开始使用；服务状态异常时按[故障排查](/faq/troubleshooting/#服务状态异常)处理。

:::tip[下一步必做：后台保活]
授权完成后，建议立即按自己的手机品牌完成[后台保活](/faq/keepalive/)，避免挂机时游戏突然黑屏或定时任务不触发。
:::
