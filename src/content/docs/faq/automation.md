---
title: 外部自动化：通过 MacroDroid / Tasker Intent 触发 MaaMeow
description: 使用 MacroDroid、Tasker 等外部自动化工具，通过 Android Intent 与 Root 权限 am start 命令，按定时、充电、NFC 等条件触发 MaaMeow 指定配置：获取 Profile ID、强制启动参数说明、宏配置示例与 Webhook 回调联动。
sidebar:
  label: 外部自动化集成
  order: 12
---

MaaMeow 已内置[定时任务](/faq/schedule/)与锁屏自动解锁，能满足大多数日常挂机场景。如果你需要更灵活的联动，可以通过 Intent / `am` 命令从 MacroDroid、Tasker 等外部工具触发 MaaMeow 执行指定配置：

- 配合自定义解锁 / 锁屏或充电触发，形成完整的无人值守流程
- 将 MaaMeow 与其他自动化任务（如定时打卡）时分复用同一台设备
- 通过第三方调度系统精确控制任务启动时机与事件联动

典型流程：

```text
外部触发 → 解锁屏幕 → am start 启动指定配置 → MaaMeow 执行任务 → 外部通知（Webhook）回调 → 锁定屏幕
```

## 前提条件

| 条件 | 说明 |
| --- | --- |
| 运行模式 | 必须切换为**后台模式**（**首页 → 运行模式**），前台模式不支持外部触发。 |
| 应用状态 | MaaMeow 须在后台保持运行，且 Shizuku / Root 提权服务已连接（详见[后台保活](/faq/keepalive/)）。 |
| 执行权限 | `am` 命令需要 Root 权限，MacroDroid / Tasker 的 Shell 动作须勾选 Root 执行。 |

## 第一步：获取 Profile ID

每个任务配置（Profile）都有一个唯一的 UUID，外部触发时通过它指定目标配置：

1. 打开 MaaMeow，进入底部 **「任务」** 页。
2. 点击左侧任务栏顶部的 **「编辑配置」** 进入配置管理面板。
3. 找到目标配置，点击 **编辑（铅笔）图标** 展开编辑区。
4. 在展开区底部即可看到该配置的 ID，点击右侧复制图标复制完整 ID。

Profile ID 形如 `3f4a1b2c-xxxx-xxxx-xxxx-xxxxxxxxxxxx`。

## 第二步：构造 `am` 命令

**基本用法**

```bash
am start \
  -a com.aliothmoon.maameow.action.LAUNCH_PROFILE \
  -n com.aliothmoon.maameow/.MainActivity \
  --es extra_profile_id "你的Profile-ID"
```

**强制启动**（中断当前正在运行的任务，立即切换并启动）

```bash
am start \
  -a com.aliothmoon.maameow.action.LAUNCH_PROFILE \
  -n com.aliothmoon.maameow/.MainActivity \
  --es extra_profile_id "你的Profile-ID" \
  --ez extra_force_start true
```

### 参数说明

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `extra_profile_id` | 是 | 目标配置的 UUID |
| `extra_force_start` | 否 | `true` 表示强制中断当前任务后再启动，默认 `false` |

:::note[调试构建包名]
以上命令面向正式版包名 `com.aliothmoon.maameow`。如果使用的是自行编译的 debug 测试版，请将 action 前缀和组件包名替换为 `com.aliothmoon.maameow.dev`。
:::

## MacroDroid 配置示例

1. 新建宏，添加所需触发器（如定时、充电状态、NFC、Webhook 等）。
2. 添加动作 → **Shell 脚本**，输入：

   ```bash
   am start -a com.aliothmoon.maameow.action.LAUNCH_PROFILE -n com.aliothmoon.maameow/.MainActivity --es extra_profile_id "你的Profile-ID"
   ```

3. 勾选 **Root 执行**。
4. 如需任务完成后自动锁屏或衔接下一个宏，可在 MaaMeow **「设置 → 通知 → 通知设置 → 外部通知」** 中添加自定义 Webhook（详见[外部通知](/faq/settings-and-notifications/#外部通知12-种推送渠道)），由 MacroDroid 监听该回调后继续执行。

## Tasker 配置示例

1. 新建任务，添加动作 → **代码** → **运行 Shell**。
2. 命令填入：

   ```bash
   am start -a com.aliothmoon.maameow.action.LAUNCH_PROFILE -n com.aliothmoon.maameow/.MainActivity --es extra_profile_id "你的Profile-ID"
   ```

3. 勾选 **使用 Root**。

## 注意事项

- 触发后默认会有 **30 秒倒计时**，期间可在应用内点击「立即执行」跳过等待，或点击「取消」中止。
- 若当前为前台模式，触发会被拒绝并提示，不会自动切换到后台模式。
- 若已有任务正在运行且未传入 `--ez extra_force_start true`，新触发会被跳过并提示「系统繁忙」。
- 建议在解锁屏幕后稍等 1～2 秒再执行 `am` 命令，确保设备与服务已恢复就绪。
