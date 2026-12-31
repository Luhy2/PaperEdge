# 纸边 · 配置 Agent

[English](providers.md) · [返回安装](../README.zh-CN.md#安装)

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

**首次安装**　选好通道后，按[首页安装步骤](../README.zh-CN.md#安装)注册本机助手，加载 `extension` 文件夹。添加通道后重新打开浮窗。已安装的客户端如果换了路径，请重新执行安装命令。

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
