---
title: 故障排查：黑屏杀后台、截屏失败、虚拟屏异常与 Shizuku 问题
description: MaaMeow（MAA 安卓端）高频故障一站式排查：后台模式黑屏杀后台、截屏失败与低帧率、虚拟屏漂移遮挡、触控失效、Shizuku 启动异常与游戏无声修复。
sidebar:
  label: 故障排查
  order: 11
---

遇到问题先做三件事：更新到最新版本、完整重启一次 MaaMeow、按[正确的提问方式](/faq/getting-started/#关于提问的正确方式)在 **「设置 → 日志」** 开启调试模式并导出日志压缩包。下面按高频场景分类排查。

## 服务状态异常

打开 MaaMeow 后先看 **「首页 → 服务状态」**。

<details class="faq" open>
<summary>服务状态显示「服务异常」或提权服务断开</summary>

服务异常绝大多数是 Shizuku 授权失效，极少数才是 MaaMeow 本身的问题。

**先去 Shizuku 里重新授权一次。** 手机重启后需要重新启动 Shizuku 并授权，这是正常现象。

授权后仍异常，按顺序排查：

- **用 Root 方式启动的 Shizuku**：在 Android 12 / 13 / 14 上容易异常，请换成无线调试启动 Shizuku，或在 **「设置 → 运行环境 → 启动模式」** 中直接切为 MaaMeow 自带的 **Root** 模式。
- **Android 10 的 Root 模式**：存在系统兼容问题，请改用无线调试的 Shizuku（注意 Android 10 及以下仅支持前台模式）。
- **一直显示「服务连接中」**：更换群文件里的 Shizuku 版本。
- **还是不行**：在首页点 **「关闭所有服务」** 后重试，最后兜底重启手机并重装 Shizuku。

</details>

<details class="faq">
<summary>服务状态显示「资源加载失败」或核心推理进程异常终止</summary>

1. 先在首页点 **「关闭所有服务」** 后重试。
2. 如仍提示资源加载失败，前往 **「设置 → 更新管理 → 重新初始化资源」** 恢复内置资源包。
3. 若日志反复出现 **「MAA 核心推理进程异常终止」** 或 `binder died`，请开启调试模式复现一次，并在 **「设置 → 日志 → 导出日志压缩包」** 中导出（会自动包含核心进程 `crash.log`）提交反馈。

</details>

<details class="faq">
<summary>服务状态显示「任务异常」</summary>

通常是偶发的状态展示残留，后台任务仍可正常启动时忽略即可；影响使用时重启 App。

</details>

## 黑屏、游戏被杀、任务中途停止

<details class="faq" open>
<summary>跑着跑着黑屏、任务中断，或一进战斗就退出</summary>

绝大多数情况下不是 MaaMeow 崩溃，而是 **《明日方舟》在虚拟屏后台运行时被系统杀掉了**。

**第一步：打开「任务 → 日志」，找到 `退出原因（...）：... [...]`**

- **提示「被系统的后台管控结束 / 被强行停止」**：这是 ROM 游戏空间或省电策略强杀，日志下方会附带当前机型的精简建议。请直接按你的手机品牌完成 **[后台保活](/faq/keepalive/)**（**第一步一定要把《明日方舟》移出游戏空间 / 游戏魔盒！**）。
- **提示「系统内存不足，游戏被回收」(`LOW_MEMORY`)**：关闭其他占内存的应用；12 GB / 16 GB 等大内存机型可尝试关闭系统的「内存扩展 / 内存融合」。
- **提示「游戏自身崩溃或无响应」(`CRASH` / `ANR`)**：游戏自身异常，与后台保活设置无关，重启游戏即可。

**各品牌直达入口**：[vivo / iQOO](/faq/keepalive/#vivo) · [小米 / Redmi](/faq/keepalive/#xiaomi) · [OPPO / 一加 / 真我](/faq/keepalive/#oppo) · [荣耀](/faq/keepalive/#honor) · [华为](/faq/keepalive/#huawei) · [三星](/faq/keepalive/#samsung) · [魅族](/faq/keepalive/#meizu) · [联想](/faq/keepalive/#lenovo) · [红魔 / 努比亚](/faq/keepalive/#nubia)

</details>

<details class="faq">
<summary>提示「游戏窗口已离开虚拟显示器且自动拉回失败」</summary>

部分机型（尤其是三星 One UI 等）会把虚拟屏里的游戏窗口强行拉回主屏。MaaMeow 已内置看门狗尝试自动拉回；若依然反复漂移，可在 **「设置 → 后台运行」** 中尝试切换 **「虚拟屏模式」**，或改用前台模式。

![设置 → 后台运行：后台分辨率与虚拟屏模式](../../../assets/faq/settings-background-run.jpg)

</details>

<details class="faq">
<summary>系统拒绝了前台服务权限（FOREGROUND_SERVICE_SPECIAL_USE）</summary>

如果日志提示：

> 系统拒绝了前台服务权限(`FOREGROUND_SERVICE_SPECIAL_USE`)，本次无进度通知，切到后台后可能被系统回收

通常是系统或第三方应用管控工具限制了 MaaMeow 的前台服务权限。在电脑 ADB 或手机 Root 终端执行下面命令放行后重试：

```bash
adb shell appops set --uid com.aliothmoon.maameow FOREGROUND_SERVICE_SPECIAL_USE allow
```

</details>

<details class="faq">
<summary>ColorOS 启动前提示未开启「禁止权限监控 / 禁用系统优化」</summary>

未开启该项会导致系统拦截 MaaMeow 的授权与控制操作。按[安装与授权](/faq/setup/#按品牌设置开发者选项与授权)中的 ColorOS 步骤开启（ColorOS 16.0.7+ 需先将系统语言切为英文，在开发者选项底部开启 `Disable system optimization`）。

</details>

## 截图失败、帧率过低与卡页面

<details class="faq">
<summary>提示「截图失败」或「后台模式下游戏应由开始唤醒任务启动」</summary>

后台模式下必须让 MaaMeow 在虚拟屏中启动游戏，不能自己从桌面打开《明日方舟》。请先清理游戏后台，勾选 **「开始唤醒」** 后点「开始任务」（或用「快捷选项 → 启动游戏」），并确认 **「客户端类型」**（官服 / B 服 / 国际服 / 日服 / 韩服 / 繁中服）选择正确。

![勾选开始唤醒并点击开始任务](../../../assets/faq/ts-wake.jpg)

</details>

<details class="faq">
<summary>日志提示「游戏画面帧率低于 30 / 50 FPS」</summary>

帧率过低会导致自动战斗下干员时机偏移甚至漏操作。请在《明日方舟》游戏设置中开启 **高帧率模式**，并关闭手机的 **省电模式** 与 **游戏空间限帧**。

</details>

<details class="faq">
<summary>基建、理智作战能导航到页面，但不进行下一步并报错</summary>

通常是分辨率发生变化导致图像无法匹配：

- 关闭系统 **智能分辨率**、**护眼模式**、**省电模式** 与 **游戏模式**（荣耀 / 华为尤其注意「智能分辨率」）。
- 前往 **「设置 → 后台运行 → 后台分辨率」** 切换为 **1080p** 重试。

</details>

<details class="faq">
<summary>进关卡不动、提示「打开客户端失败」</summary>

多半是启动顺序不对，见自动战斗页的[启动顺序](/faq/copilot/#启动顺序)。

</details>

<details class="faq">
<summary>启动前拦截报错速查（未检测到游戏 / 周计划过滤 / 客户端不一致）</summary>

- **「未检测到当前客户端类型对应的游戏安装包」**：检查「开始唤醒」里的服务器类型是否选对；如果是渠道服或应用双开分身，前往 **「设置 → 任务设置 → 自定义游戏客户端包名」** 指定实际安装包名，见[通知、备份与实用设置](/faq/settings-and-notifications/#自定义游戏客户端包名)。
- **「当前没有可执行的任务（可能被周计划过滤）」**：你勾选的任务今天都被「周计划」排除了，点开对应任务设置检查星期勾选（以游戏服务器时间 04:00 换日）。
- **「任务链中存在多个不同的客户端类型」**：如果配置里有多个「开始唤醒」或切换任务，请确保客户端类型保持一致。
- **「检测到已开启护眼 / 夜光模式」**：护眼模式会改变画面色温导致识别率下降，建议关闭后再启动。

</details>

## 虚拟屏与画面显示问题

<details class="faq">
<summary>虚拟屏模式（自动 / Legacy / VDM）怎么选？报 VDM 创建失败怎么办？</summary>

在 **「设置 → 后台运行 → 虚拟屏模式」** 中默认保持 **「自动」** 即可（优先走 Legacy，权限受限或无法获得独立显示组时自动升级为 VDM）。

- 若手动切换了 **VDM（实验性）** 并提示「VDM 独立虚拟屏创建失败」，请改回 **「自动」** 或 **「Legacy」**。
- 切换虚拟屏模式后若上一轮虚拟屏仍在运行，请先点 **「快捷选项 → 关闭游戏」** 再重新启动。

</details>

<details class="faq" open>
<summary>MAA 顶部的游戏画面上多了一条窗口标题栏</summary>

出现下图横条，是系统开发者选项里的「桌面模式」把辅助显示屏当成了自由窗口：

![遮挡横条示例](../../../assets/faq/ts-bar-before.jpg)

进入系统「开发者选项」，找到 **「在辅助显示屏上启用可自由调整的窗口」** 并关闭。

![关闭对应开关](../../../assets/faq/ts-bar-dev.jpg)

</details>

<details class="faq">
<summary>后台模式的小窗只显示半截</summary>

进入系统「开发者选项」，找到 **「强制使用桌面模式」** 并关闭。

</details>

## 触控出问题

不同品牌手机对后台触控和 ADB 的限制不同，请先确认已完成[前置权限与设置](/faq/setup/#前置权限与设置)中的全部项目（如小米「USB 调试（安全设置）」、OPPO「禁止权限监控」）。

<details class="faq">
<summary>运行时断触、点击失效，老手机卡顿</summary>

较老的处理器（如骁龙 870、888 及骁龙 8 Gen 1 之前型号，870 尤为明显）容易出现偶发断触。轻微断触一般不影响最终完成任务，可忽略；如严重卡顿建议更换设备。调低游戏画质对断触无明显改善。

</details>

## Shizuku 问题

:::tip[先看官方视频]
在 B 站搜索 **BV1reLp6GEeF**，这是 MAA 官方的「原生安卓手机端使用教程」，包含完整的 Shizuku 配对演示。文字步骤见[安装与授权](/faq/setup/#配对-shizuku-并授权)。
:::

<details class="faq" open>
<summary>Shizuku 显示「已在后台启动」，但界面仍是「未运行」</summary>

![Shizuku 未运行但提示已在后台启动](../../../assets/faq/ts-shizuku-notrun.jpg)

绝大多数情况是点启动后，**还没等运行完成就切出了界面**（例如停在 `Waiting for service. This may take up to 1 minute...` 时就按了返回）。

解决办法：把 Shizuku 从后台划掉，重新打开再点启动，**务必停留在界面等待**直到出现 `Service started` 再切回 MaaMeow。仍不行则卸载重装后重新配对。

![启动日志前后对比](../../../assets/faq/ts-shizuku-log.jpg)

</details>

<details class="faq">
<summary>一直停在 Waiting for service 或报 TimeoutException</summary>

日志出现 `java.util.concurrent.TimeoutException: Failed to receive binder within 1 minute` 时，按顺序排查：

1. 把[前置权限与设置](/faq/setup/#前置权限与设置)重新核对一遍，杀掉 Shizuku 后台后重新配对启动。
2. 更换群文件里的其他 Shizuku 版本（天玑机型优先试专用版）。
3. 重启手机后再试。
4. 在 B 站搜索「shizuku 解决错误」对照排查，或截图向群友求助。

</details>

## 游戏没有声音

<details class="faq">
<summary>在 MAA 里关掉游戏声音后，自己打开游戏也没声音</summary>

这是系统音频静音状态残留导致的（软件内置静音依赖系统音频接口，部分机型可能无法自动恢复；**日常更稳妥的做法是直接用手机音量键把媒体音量调到 0**）。若已出现无声，有两种恢复办法：

**办法一：重装并重连 Shizuku。** 卸载 Shizuku 后重新安装、配对并启动一次，声音即可恢复。

**办法二：ADB 命令解除静音。** 在电脑 ADB 或手机 ADB 终端执行：

```bash
adb shell cmd audio set-master-mute false
```

如果提示没有 `cmd audio`，改用旧版接口：

```bash
adb shell service call audio 21 i32 0
```

仍无声音时重启系统音频服务（无需重启整机）：

```bash
adb shell killall audioserver
```

</details>

## 无法刷生息演算 / 不下基站

生息演算已迁至 **「小工具 → 牛杂 → 生息演算」**，完整入口、关卡说明与「不下基站」排查见[生息演算](/faq/reclamation/)。

## 以上都试了还是不行

请带着录屏和日志压缩包到群里求助：

1. 进入底栏 **「设置 → 日志」**，打开 **调试模式**。
2. 复现一次问题并录屏。
3. 点击 **「导出日志压缩包」**。

详见[正确的提问方式](/faq/getting-started/#关于提问的正确方式)。
