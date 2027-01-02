# English Studio · 英语工作台

在 DSH 左侧打开 **英语工作台**。它直接与千问原生实时语音模型交换音频，不是「转文字 → 聊天模型 → 朗读」的组合。无需百炼密钥也能先试用示例划词。

## 第一次使用

1. 点击示例中的英文单词，或拖选 `figure out` 等短语，查看本地释义；可以收藏到生词本。本地包含精简的 ECDICT 英汉词库和精选双语练习例句；未收录的词可按需在线查询。
2. 进入工作台设置，填写与地域相符的阿里云百炼 API Key。默认北京、`qwen3.5-omni-flash-realtime`、音色 `Tina`；音色和模型名必须是当前百炼账号在所选地域可用的组合。插件读取自己保存的凭据，也可以使用宿主可解析的 `DASHSCOPE_API_KEY`。不要把密钥发在 DSH 聊天里。
3. 回到练习页，选择话题，开始通话并允许麦克风。说一句 “What should we practice today?”。字幕分别显示你的话和外教的回复。外教说话时可以插话，同一轮练习也能输入文字。建议戴耳机。
4. 结束后，在历史里查看文字记录。学习档案开启共享时，在普通 DSH 聊天里说「帮我用英语工作台里的生词设计下一次练习」，或「把下次的目标改成练习做英文自我介绍」。工具名为 `english_studio_memory`。

「设置 → 语音连接」的「断句等待」可在 0.5–3.0 秒之间调节，默认 1.3 秒。调长后更不容易把句中的停顿当成说完，但模型接话也会稍慢。保存后从下一次练习生效，实时字幕仍会边说边显示。

同一页面的「音色」下拉框会读取[百炼官方系统音色列表](https://help.aliyun.com/zh/model-studio/omni-voice-list)，按已选模型和地域显示适用音色。获取目录不使用 API Key；联网失败时用最近一次获取的列表或内置备份。更改音色后需保存，下次练习生效。

### 可选：腾讯云 TokenHub · 混元 Hy Realtime

「设置 → 语音连接」顶部可以在 **百炼 · 通义千问**（默认）与 **腾讯云 · 混元** 之间切换。两家密钥分开保存在本机凭据库，互不覆盖；百炼 Key 也可继续使用环境变量 `DASHSCOPE_API_KEY`，混元 Key 对应环境变量 `TOKENHUB_API_KEY`。

1. 在 [腾讯云 TokenHub 开通管理](https://console.cloud.tencent.com/tokenhub/open-management?modelType=SPEECH) 为 `hy-realtime` 开启按量计费（该模型暂不支持预付费包，按 Token 后付费、按小时结算）。
2. 在英语工作台选择 **腾讯云 · 混元**，填入 Token API Key 保存。工作台直连 `wss://tokenhub.tencentmaas.com/v1/tenlai/ws/realtimeproxy/hy/realtime_dialogue`（协议见[官方 Hy 语音通话文档](https://cloud.tencent.com/document/product/1823/143066)），不经 TRTC 房间，使用 `Authorization: Bearer` 请求头鉴权（Key 不放进 URL 的 `api_key` 参数——那个位置只接受临时票据，填长期 Key 会报 `invalid_ticket` 401）。
3. 默认选项为省钱调校：音色 `f1`（当前 B 端唯一开放音色）、`server_duplex_vad` 语义双工断句、**停顿预推理关闭**（官方默认开启时，说话停顿触发的撤销推理也计费）、托管联网搜索关闭。字幕栏右上角会显示本次练习按 TokenHub 单价折算的估算费用（仅供参考，以账单为准）。
4. 限制说明：混元当前仅开放音色 `f1`；语音自动断句模式下纯打字不会自动触发回复，请直接开口；若使用腾讯云后付费抵扣代金券，需保证账户不处于欠费状态。

「设置 → AI 释义模型」可以跟随 DSH 默认文本模型，或手动指定 provider、模型和推理强度。它只影响划词 AI 语境释义，不影响语音连接，也不会更改 DSH 默认模型；练习中也可保存。跟随默认时，DSH 默认模型切换后自动生效。

## 通话悬浮窗

练习中切换到同一个 DSH 窗口的其他页面，通话不会重连；右下角自动显示双方最近的字幕。可以收起字幕但保留麦克风状态，也可以直接静音、暂停、继续或结束保存。返回英语工作台后悬浮窗自动收起，完整字幕仍在练习页。关闭或刷新 DSH 页面会结束通话，不会在页面之外继续收音。

拖动悬浮窗左上角的斜线手柄可调整宽高。也可用 Tab 聚焦手柄，再按方向键调整、按 Enter 恢复默认尺寸。窗口会记住展开时的大小；「回到英语工作台」在标题栏右上角。

## 在口语练习中联网

支持搜索的千问 3.5 / 3.8 Omni Realtime 型号默认允许按需联网，普通口语练习不强制搜索。你可以说 “Search the web for two AI announcements from today.” 只有百炼确认本轮实际搜索过，字幕才标记「已搜索」；收到结构化来源时才显示链接，这些标记也会随练习存档。要关掉，请在「设置 → 语音连接」取消「联网搜索」并保存，下次练习生效。搜索可能额外计费，详见[百炼联网搜索计费](https://help.aliyun.com/zh/model-studio/web-search#92ce83df3a599)。

## 哪些数据会离开本机？

- **通话**：开始练习后，麦克风音频、在通话中发送的文字和当前话题发给所选百炼地域。供应商可能按其账户规则计费。插件不在本机写原始录音。
- **共享记忆**：双方字幕、生词、练习计划和学习偏好保存在本机 DSH。开启共享时，实时模型会收到有限的学习摘要，而不是全部历史聊天。普通 DSH 聊天可按需调用同一份学习档案。关闭共享后从下一次练习起不带这份摘要，普通聊天也不能通过学习工具读写档案。
- **其他 DSH 聊天**：不会后台导入全部聊天。只有主动搜索并选择的摘录才随当前练习发送，连接成功后即清空本次选择，下次练习需重新选择。已经发送给模型的内容不能通过关闭共享撤回。
- **词典**：本地释义不需要网络。主动查询在线释义时会向 Free Dictionary API 发送选词，请求 AI 语境解释时将选词和原句发给设置中选定的文本模型（默认跟随 DSH）。例句并非每个词条都有。

## 排查

| 现象 | 检查 |
|---|---|
| 认证失败、模型无权限 | 在同一地域的百炼控制台确认密钥、模型名和服务开通情况；深度求索的 API Key 不能代替百炼的。 |
| 没有声音或字幕 | 确认麦克风权限、输入设备、工作台是否静音、系统输出音量；确认当前连接已就绪再说话。 |
| 提示音频超出缓冲 | 不需要重开练习。已缓冲的语音会继续播放，没播出的部分可看字幕；也可以插话或点「打断回复」跳过待播音频。 |
| 返回工作台时已断线 | 在 DSH 内切换页面不会断线；关闭或刷新整个页面、网络断开或上游超时会结束通话。之前已保存的字幕在历史中。 |
| AI 释义失败 | 在「设置 → AI 释义模型」确认 Provider、模型和推理强度；若手动指定的模型已下线，切回「跟随 DSH 默认模型」或重新选择。 |
| 普通 DSH 聊天没有学习档案 | 检查共享开关。若当前 Agent 预设限制工具，换到允许使用 `english_studio_memory` 的普通会话。 |

## 开发及安装

插件目录包含宿主源码、客户端源码、构建产物和离线测试。在插件目录执行：

```sh
npm ci --ignore-scripts
npm run build
npm test
```

在 DSH 的终端中还可执行 `node test-runtime/acceptance.cjs`：在临时目录加载实际打包产物，用本机发行版的网关、存储与工具服务验证，不读取个人学习档案或真实密钥。

在 DSH「插件」中添加该本地目录即可安装。保留目录，不要移动已链接的本地插件。禁用插件会停止工作台，不会主动清除学习记录。

从 GitHub 安装时，先克隆仓库，再在插件目录执行 `npm ci --ignore-scripts && npm run build`，然后把该目录加到 DSH 插件列表：

```sh
git clone https://github.com/jiaweitian-max/dsh-english-studio.git
cd dsh-english-studio
npm ci --ignore-scripts
npm run build
```

## 在手机端 DSH Go（Android）安装与使用

插件同时兼容桌面端 DSH `0.4.x` 与 DSH Go 本机引擎 `0.3.0-rc.2`，并针对手机触屏做了专项优化：

- **手机端界面优化**：自动启用 `data-dsh-adapt="off"` 防止正文单词被撑大，同时为所有按钮、表单和导航保留 ≥ 44px 触控区域；通话中自动进入**手机通话专注模式**（顶栏状态 + 全高实时字幕 + 吸底拇指控制栏 + 软键盘高度适配）；点选单词弹出**底部查词抽屉**，支持单指点按 `← +前词` / `+后词 →` 一键扩成短语，无需在手机上艰难框选。
- **DSH Go 原生入口（`dshGo`）**：安装后在 DSH Go 原生聊天页长按或选词可直接触发「查词释义」「AI 语境释义」；在「全部功能」「对话详情 › 插件」或输入框「+」面板可打开轻量原生「英语工作台」抽屉，直接查词、管理生词本、查看练习历史和编辑学习档案，与完整网页版和 `english_studio_memory` 实时同步。
- **Android 实时语音与无麦模式**：
  - DSH Go Android 内置 WebView 出于安全策略会拒绝网页直接申请麦克风。如果在 App 内置网页打开英语工作台，可以直接点击 **「无麦文字练习」**——外教照常实时语音回复，你可以打字或用手机输入法的语音输入回复。
  - 如需在 Android 上进行**开麦全双工实时语音通话**，用手机 **Chrome** 打开本机 DSH 网页地址（`http://127.0.0.1:<端口>/?token=<令牌>`），可获得与桌面端完全一致的实时语音、插话打断与同步字幕体验（建议佩戴耳机减少外放回声，也可将页面「添加到主屏幕」）。

在 Android DSH Go 的本机「终端」中安装：

```sh
mkdir -p /root/.dsh/dsh-go/plugins
cd /root/.dsh/dsh-go/plugins
git clone https://github.com/jiaweitian-max/dsh-english-studio.git
cd dsh-english-studio
npm ci --ignore-scripts
npm run build
dsh plugin --profile web add /root/.dsh/dsh-go/plugins/dsh-english-studio
```

安装完成后，在 DSH Go「设置 › 插件 › 已安装 › 英语工作台」点击 **「重启内核以重载」**（或在引擎页重启本机引擎）即可生效。

接入参考：[获取百炼 API Key](https://help.aliyun.com/zh/model-studio/get-api-key) · [千问原生实时语音 WebSocket](https://help.aliyun.com/zh/model-studio/omni-realtime-websocket-access) · [Free Dictionary API](https://dictionaryapi.dev/)。
