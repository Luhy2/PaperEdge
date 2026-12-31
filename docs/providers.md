# Set up an agent

<details name="paperedge-providers" lang="zh-CN">
<summary><strong>简体中文</strong></summary>

[纸边首页](../README.md)

**只要配好一条通道就能用。** macOS 双击项目里的 `Connect.command`，或在项目根目录运行 `python3 providers.py`。根据菜单选择一家。已有 Codex CLI 或 Antigravity CLI 的用户可直接按首页步骤安装。

## 选一个入口

| 浮窗名称 | 在本机完成配置 | 图片 |
| --- | --- | --- |
| Codex | 安装并登录 [Codex CLI](https://developers.openai.com/codex/cli/)，确认 `codex` 能启动 | 取决于模型 |
| Antigravity | 安装并登录 [官方 CLI](https://antigravity.google/docs/getting-started/?tab=cli)，确认 `agy` 能启动 | 需要模型和客户端支持 |
| DeepSeek API | `python3 providers.py key`，在终端输入自己的 [API 密钥](https://platform.deepseek.com/api_keys) | Flash 支持，Pro 仅文字 |
| DeepSeek DSH | `python3 providers.py dsh`，安装并登录 [DeepSeek Harness](https://deepseek.com/harness/) | 当前仅文字 |
| WorkBuddy 国内 | `python3 providers.py wbcn`，选择 **Chinese Site** | 取决于模型 |
| WorkBuddy 国际 | `python3 providers.py wbglobal`，选择 **International Site** | 取决于模型 |
| Qoder CN | `python3 providers.py qodercn`，在 [Qoder CN 官方 CLI](https://docs.qoder.cn/cli/authentication) 完成登录 | 取决于模型和附件支持 |

<details>
<summary><strong>配好账号后，继续安装</strong>　登记本机助手、启用扩展并打开讨论</summary>

[下载安装包](https://github.com/Luhy2/PaperEdge/releases/download/v0.7.0/PaperEdge-0.7.0.zip)并解压。找到 `install.py`，从这个目录运行以下命令。

```sh
python3 -m venv .venv
.venv/bin/python install.py install
.venv/bin/python install.py check
```

在 `chrome://extensions` 或 `edge://extensions` 打开开发者模式，点击「加载未打包的扩展程序」，选择 `extension` 子目录。确认卡片开关已打开、ID 和终端一致。刷新 Overleaf 项目编辑页，点击右下角「讨论 → 更多」选择已配置的 Agent。

</details>

已安装纸边的用户添加通道后，重新打开浮窗即可。如果移动了客户端程序，请重新运行安装命令。

**在哪里选**　点「讨论 → 更多」勾选。点滑杆 →「更多 Agent」设置模型和思考强度。模型 ID 可留空，手动填写时请使用账号实际支持的 ID。不要在模型 ID 栏、问题框或 GitHub Issue 中粘贴密钥。

## 各家登录方式

### DeepSeek

- **API** 直接请求 [DeepSeek Chat Completions](https://api-docs.deepseek.com/api/create-chat-completion/)，按自己的 API 账号计费。默认 `deepseek-flash`。可选 `deepseek-v4-pro`，支持按模型选择思考档位。[图片输入说明](https://api-docs.deepseek.com/guides/vision/)。
- 终端输入不回显。密钥以明文保存在当前用户的 `~/.config/paperedge/deepseek.key`，权限为 `0600`。浏览器和其他 Agent 不接收密钥。重新运行 `key` 可更换，手动删除该文件可移除。若助手进程本身已有 `DEEPSEEK_API_KEY`，环境变量优先。从桌面启动的浏览器可能收不到终端里的环境变量。
- **DSH** 单独运行官方 [headless 模式](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/bundle/headless/README.zh.md)。纸边使用单次配置启用 DSH 自身的凭据服务，选择只读权限，关闭文件、命令、网页和子任务工具。登录、用量和会话留存由 DSH 管理。不会从纸边的 API 密钥文件取值，也不会在失败时自动切换到另一条通道。可用 `dsh --profile headless --help` 检查版本是否支持。macOS 也会检测官方应用内的 CLI。

### WorkBuddy

国内和国际通道共用腾讯官方 [WorkBuddy Code / CodeBuddy CLI](https://www.codebuddy.cn/docs/cli/quickstart)，通过[非交互模式](https://www.workbuddy.ai/docs/cli/headless)收发内容。两个入口使用不同的 [CODEBUDDY_CONFIG_DIR](https://www.workbuddy.ai/docs/cli/env-vars)。桌面应用已登录时也需要为纸边单独登录，额度以对应 CLI 账号为准。

1. 国内版运行 `python3 providers.py wbcn`，国际版运行 `python3 providers.py wbglobal`。只配置需要的一边即可。
2. 在官方界面选择表中的站点，按提示在浏览器里登录。已有会话可用 `/login` 重新选站。确认账号和站点后用 `/exit` 退出。
3. 国内站输入 `CN`，国际站输入 `INTL` 确认。直接回车会取消启用。这个标记由本人确认，纸边无法独立核实远端账号地区。选错时重新运行对应命令。

两个配置目录分别在 `~/.config/paperedge/wbcn/profile` 和 `~/.config/paperedge/wbglobal/profile`。不要共享配置目录。客户端自行管理认证，可能使用系统凭据存储。

### Qoder CN

用 `python3 providers.py qodercn` 启动 `qodercn login`。命令行登录和桌面应用的状态可能不同。可用 `qodercn status` 检查。请使用[中国站 CLI](https://docs.qoder.cn/cli/installation)。模型和参数以[当前官方命令参考](https://docs.qoder.cn/cli/cli-reference)及账号权限为准。

### 没装 WorkBuddy Code 或 Qoder CN 命令

请先准备 Node.js 22 或更新版本和 npm。配置助手会在安装前显示包名和目录，输入 `y` 才会安装所选客户端。使用当前用户目录 `~/.local/share/paperedge/clients/`，无需全局安装。已安装的可执行文件可在运行 `.venv/bin/python install.py install` 时用 `--codebuddy`、`--qodercn` 或 `--dsh` 指定绝对路径。

## 检查和排障

```sh
python3 providers.py status
.venv/bin/python install.py check
```

- **设置显示已检测，但无法回答**　检测命令或密钥不代表账号已授权。先检查登录、余额和模型权限，清空手动模型 ID，恢复默认强度。检查命令不发起模型请求。需要验证真实连接时，只勾一位，用非敏感短句试问一次，可能计费。
- **未连接本机助手**　核对浏览器对应行显示 `Registered`，扩展 ID 正确，安装目录未移动。重载扩展，再刷新项目页。Linux 注册路径未经实机验证，当前无 Windows 安装器。
- **命令行找不到 Node.js**　确认 `node` 和 `npm` 能在安装终端中运行，再执行安装命令。升级客户端后，若报参数不支持，请检查 `--help`。请勿关闭工具限制来绕过报错。
- **含图问题未发送**　先取消 DSH 或 DeepSeek Pro。其他通道需要所选模型支持图片。仅问排版时可改贴 LaTeX 源码。图片可能临时写入本机助手的工作目录，任务结束后清理。
- **多人讨论**　每位先独答，首轮收齐后，每位再看其余人的首轮意见并回应一次。选三位共六次请求。某位首轮失败会跳过整轮互评。服务商可能另行计费或留存内容，参见[数据说明](../PRIVACY.md)。

卸载浏览器助手不会自动清除各家账号、单独安装的 CLI、API 密钥文件或登录配置。请按需要在各家官方客户端中退出登录。

</details>

<details name="paperedge-providers" lang="en" open>
<summary><strong>English</strong></summary>

[PaperEdge home](../README.md)

**One configured route is enough.** From the project folder run `python3 providers.py` or double-click `Connect.command` on macOS. The direct commands below also work. If you already use Codex CLI or Antigravity CLI, expand **Finish installation** below the table.

| Panel label | Setup on your computer | Image input |
| --- | --- | --- |
| Codex | Sign in to [Codex CLI](https://developers.openai.com/codex/cli/) and check that `codex` starts | Model dependent |
| Antigravity | Sign in to the [official CLI](https://antigravity.google/docs/getting-started/?tab=cli) and check that `agy` starts | Model and client dependent |
| DeepSeek API | `python3 providers.py key` with your [API key](https://platform.deepseek.com/api_keys) | Flash only |
| DeepSeek DSH | `python3 providers.py dsh` with [DeepSeek Harness](https://deepseek.com/harness/) installed and signed in | Text only |
| WorkBuddy 国内 | `python3 providers.py wbcn` and choose **Chinese Site** | Model dependent |
| WorkBuddy 国际 | `python3 providers.py wbglobal` and choose **International Site** | Model dependent |
| Qoder CN | `python3 providers.py qodercn` for [Qoder CN CLI sign-in](https://docs.qoder.cn/cli/authentication) | Model and attachment support required |

<details>
<summary><strong>Finish installation</strong> · Register the helper, enable the extension and start a discussion</summary>

[Download the ZIP](https://github.com/Luhy2/PaperEdge/releases/download/v0.7.0/PaperEdge-0.7.0.zip) if needed. In the extracted directory containing `install.py`, run the following commands.

```sh
python3 -m venv .venv
.venv/bin/python install.py install
.venv/bin/python install.py check
```

In `chrome://extensions` or `edge://extensions`, enable **Developer mode**, click **Load unpacked** and choose the `extension` subfolder. Check that the extension is on and its ID matches the terminal output. Refresh the Overleaf project editor and click **讨论 → 更多** at the bottom right to select your agent.

</details>

If PaperEdge is already installed, reopen the panel after adding providers. Rerun the installer after moving client binaries.

Choose **讨论 → 更多** to select agents. Use the sliders and expand **更多 Agent** to set models and reasoning effort. A blank model ID follows the client. Use IDs and effort levels actually available to your account. Keep secrets out of model fields, prompts and issue reports.

## DeepSeek

- The API route uses your own [Chat Completions](https://api-docs.deepseek.com/api/create-chat-completion/) account. The default model is `deepseek-flash`. You can select `deepseek-v4-pro` for text. See [vision support](https://api-docs.deepseek.com/guides/vision/).
- The terminal hides input and writes the key as plaintext to `~/.config/paperedge/deepseek.key` with mode `0600`. The key stays out of the browser and other agents. Rerun `key` to rotate it or remove the file to clear it. A `DEEPSEEK_API_KEY` inherited by the native host takes precedence. Desktop browsers may not inherit your shell environment.
- The DSH route uses the official [headless profile](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/bundle/headless/README.zh.md). A per-call overlay enables the client's own credential services, selects read-only access and disables file, shell, web and subagent tools. DSH controls sign-in, billing and session retention. PaperEdge does not pass its API key file to DSH or switch routes on failure. Check for `dsh --profile headless --help`. macOS also detects the CLI in the official app.

## WorkBuddy

Both options use Tencent's [WorkBuddy Code / CodeBuddy CLI](https://www.codebuddy.cn/docs/cli/quickstart) in [headless mode](https://www.workbuddy.ai/docs/cli/headless). Each gets a distinct [CODEBUDDY_CONFIG_DIR](https://www.workbuddy.ai/docs/cli/env-vars). Sign in separately for PaperEdge even if you use the desktop app. Entitlements depend on the CLI account.

1. Run `python3 providers.py wbcn` or `python3 providers.py wbglobal`. Configure only the regions you use.
2. Choose the matching site from the table in the official client. Complete sign-in in the browser. Use `/login` to change an existing choice. Verify the account and region before leaving with `/exit`.
3. Type `CN` for Chinese Site or `INTL` for International Site. Press Enter without a code to leave it disabled. This confirms your choice locally. PaperEdge cannot independently verify the remote account's region. Repeat setup if you chose the wrong site.

The profiles are under `~/.config/paperedge/wbcn/profile` and `~/.config/paperedge/wbglobal/profile`. Keep them private. The client manages authentication and may also use the operating system’s credential store.

## Qoder CN

Run `python3 providers.py qodercn` to start `qodercn login` and check `qodercn status`. CLI sign-in may differ from the desktop app. Use the [CN distribution](https://docs.qoder.cn/cli/installation). Check your account and [CLI reference](https://docs.qoder.cn/cli/cli-reference) for available models and options.

## Missing WorkBuddy or Qoder CN CLI

Install Node.js 22+ and npm first. The setup command shows the npm package and destination and waits for `y` before installing the selected CLI in `~/.local/share/paperedge/clients/`. No global install is needed. For existing binaries you can pass absolute paths to `.venv/bin/python install.py install` with `--codebuddy`, `--qodercn` or `--dsh`.

## Verify and troubleshoot

```sh
python3 providers.py status
.venv/bin/python install.py check
```

- **Detected but no answer.** A binary or key does not establish account access. Check sign-in, balance and permissions. Clear any model override and restore default effort. Status checks make no model calls. To test a real connection, select only one agent and send a non-sensitive sample. Charges may apply.
- **Native host unavailable.** Look for `Registered` beside your browser's path. Match the expected extension ID and keep the installation directory in place. Reload the extension and refresh your project. Linux paths are untested. Windows needs a separate installer.
- **Missing Node.js or unrecognized flags.** Check `node` and `npm` in the installation terminal and rerun the installer. Check the CLI's `--help` and version. Keep the tool restrictions enabled.
- **Image blocked.** Deselect DSH and DeepSeek Pro. Other models must support vision. For layout questions you can paste LaTeX source instead. The helper may stage images in a temporary working directory, which it removes when the request ends.
- **Group discussion.** Each agent answers independently. If all first answers arrive, each agent reviews everyone else's first answer once. Three agents make six requests. A missing answer skips the exchange. Provider charges and retention policies apply. See [data handling](../PRIVACY.md).

Unregistering the browser helper leaves separate client installations, keys, accounts and profiles in place. Sign out in the appropriate official clients when needed.

</details>
