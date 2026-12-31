# Set up an agent

[简体中文](providers.zh-CN.md) · [Back to installation](../README.md#install)

**One configured route is enough.** From the project folder run `python3 providers.py` or double-click `Connect.command` on macOS. The direct commands below also work. If you already use Codex CLI or Antigravity CLI, you can go straight to the [installation instructions](../README.md#install).

| Panel label | Setup on your computer | Image input |
| --- | --- | --- |
| Codex | Sign in to [Codex CLI](https://developers.openai.com/codex/cli/) and check that `codex` starts | Model dependent |
| Antigravity | Sign in to the [official CLI](https://antigravity.google/docs/getting-started/?tab=cli) and check that `agy` starts | Model and client dependent |
| DeepSeek API | `python3 providers.py key` with your [API key](https://platform.deepseek.com/api_keys) | Flash only |
| DeepSeek DSH | `python3 providers.py dsh` with [DeepSeek Harness](https://deepseek.com/harness/) installed and signed in | Text only |
| WorkBuddy 国内 | `python3 providers.py wbcn` and choose **Chinese Site** | Model dependent |
| WorkBuddy 国际 | `python3 providers.py wbglobal` and choose **International Site** | Model dependent |
| Qoder CN | `python3 providers.py qodercn` for [Qoder CN CLI sign-in](https://docs.qoder.cn/cli/authentication) | Model and attachment support required |

After first setup, register the local helper and load the `extension` folder using the instructions on the home page. Reopen the panel after adding providers. Rerun the installer after moving client binaries.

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
