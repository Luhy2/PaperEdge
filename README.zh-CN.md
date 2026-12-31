<p align="center"><img src="extension/icons/128.png" width="64" alt="纸边的折页对话图标"></p>

<h1 align="center">纸边 · PaperEdge</h1>

<details name="paperedge-language" lang="en">
<summary><strong>English</strong></summary>

**A lightweight writing companion for Overleaf.** Polish a paragraph, question a claim, or fix the layout of an equation or figure, right beside your draft.

**Ask one agent or bring several into the discussion.** Choose Codex, Antigravity, DeepSeek (API or DSH), WorkBuddy (China or International), or Qoder CN. Each selected agent answers independently before a single exchange.

## Install

Use Chrome or Edge, Python 3.9+ and **one** configured agent. Tested on macOS. Linux registration is untested. Windows installation is not yet supported.

**[Set up your provider](docs/providers.md)** · Already signed in to Codex CLI or Antigravity CLI? Continue below. For DeepSeek, WorkBuddy or Qoder CN, run `python3 providers.py` from the extracted folder or open `Connect.command` on macOS. No Codex or Antigravity account is required.

<details>
<summary><strong>Install with an agent</strong> — copy this prompt into a local coding agent</summary>

```text
Install PaperEdge v0.7.0 on this computer.
Use https://github.com/Luhy2/PaperEdge
Check for macOS or Linux, Chrome or Edge and Python 3.9+.
Use the v0.7.0 tag in a stable user-owned folder such as ~/PaperEdge.
Inspect the README, docs/providers.md, providers.py and install.py first. Preserve existing files.
Use my preferred provider. If I have not chosen one, ask which one I want.
Codex CLI, Antigravity CLI, DeepSeek API or DSH, WorkBuddy CN or International
and Qoder CN are supported. One is enough. Guide me through only the selected setup.
Let me run python3 providers.py for interactive sign-in or key entry on my own terminal.
Never request or display credentials. Ask me before installing extra client software.
From the project root run these commands, stopping on errors.
python3 -m venv .venv
.venv/bin/python install.py install
.venv/bin/python install.py check

Use --codex, --agy, --dsh, --codebuddy or --qodercn for custom CLI paths as needed.
Skip optional PDF packages unless requested. Leave logins and credentials to me.
Verify the output says Registered for my browser. Report missing prerequisites or conflicts.
Give me the expected extension ID and the absolute path to the extension subfolder.
Walk me through Load unpacked in the browser, checking the ID and refreshing Overleaf.
Do not send my manuscript or run a paid model request to test the installation.
```

The installer registers the local helper. Finish in the browser by enabling developer mode and loading the `extension` folder.

</details>

<details>
<summary><strong>Install manually</strong> — download the ZIP and run three commands</summary>

1. [Download PaperEdge 0.7.0](https://github.com/Luhy2/PaperEdge/releases/download/v0.7.0/PaperEdge-0.7.0.zip). Unzip it into a stable folder and open a terminal in the directory containing `install.py`.
2. [Configure one agent](docs/providers.md) if needed. Run `python3 providers.py status` to inspect the optional routes. Register and check the local helper without administrator privileges.

   ```sh
   python3 -m venv .venv
   .venv/bin/python install.py install
   .venv/bin/python install.py check
   ```

   If needed, append the executable path with `--codex`, `--agy`, `--dsh`, `--codebuddy` or `--qodercn` to the install command. Rerun the check and look for `Registered` next to your browser’s path.

**Optional PDF support.** To extract PDF text or crop figures, run `.venv/bin/python -m pip install -r requirements.txt` in the same directory. Prose, pasted images and math previews work without these packages.

</details>

## After installation

1. **Enable PaperEdge in Chrome.** Open `chrome://extensions`, turn on **Developer mode** at the top right and click **Load unpacked** at the top left. Select the extracted **`PaperEdge-0.7.0/extension`** folder. Check that the **PaperEdge · 纸边** card is enabled and its ID matches the installer output. In Edge, start at `edge://extensions`.
2. **Open your project.** Open an editable project on [Overleaf](https://www.overleaf.com/). Refresh the tab if it was already open. Look for **讨论** (Discuss) at the bottom right and click it to open the panel.
3. **Ask your first question.** Select a short, non-sensitive passage. Right-click and choose **用纸边讨论所选文字**. If the editor replaces the menu, paste the text and question into the panel. Check **选区** (selection), choose one configured agent and use **更多** (More) to find other agents. Try “Combine these sentences and keep all the numbers.” Press Enter or click ↑ to send.
4. **Apply an edit.** Hover over a formula to preview it. Click **复制** (Copy) beside a snippet and paste it into your draft. PaperEdge leaves the original text untouched.

<details>
<summary><strong>View screenshots</strong> · Chrome settings → Discuss button → First question</summary>

**① Enable developer mode and load the extension.** Look at the top-right switch and top-left button. After an update, use the circular reload arrow on the extension card, then refresh the project tab.

![Chrome Extensions showing Developer mode on, Load unpacked and the enabled PaperEdge card](docs/start/chrome-en.png)

**② Refresh the project page.** The **讨论** button starts at the bottom right. If you moved it earlier, look in its last position.

![The PaperEdge Discuss button at the bottom right of a sample project](docs/start/open-en.png)

**③ Check the excerpt before sending.** The panel shows the selected passage, a single agent and a question ready to send. Shift + Enter adds a line break.

![The selected text, active Codex checkbox, More control and question beside the Send arrow](docs/start/ask-en.png)

*The first screenshot shows Chrome's extension manager. The next two show the installed panel on a local sample page. The Chinese button labels match the extension.*

</details>

**No Discuss button?** The public build matches `/project/…` editor pages on `overleaf.com` and `www.overleaf.com`. Check that you are in the editor, verify the extension is enabled and refresh the tab. If the panel opens but an agent cannot reply, see [sign-in and troubleshooting](docs/providers.md#verify-and-troubleshoot).

[Try the offline demo](https://github.com/Luhy2/PaperEdge/releases/download/v0.7.0/PaperEdge-demo.html) · [Privacy](PRIVACY.md) · [License](LICENSE)

![PaperEdge showing the peak of a Gaussian density as a typeset hover preview and a copyable English caption](docs/preview-en.png)

*This example was rendered in Chrome with English labels for the illustration. The installed interface is in Chinese and supports English replies. [See a live Codex reply in the extension](docs/preview.png).*

## More questions to try

| While writing | Ask |
| --- | --- |
| Tighten the prose | “Make these two sentences one. Keep the numbers and citation keys.” |
| Check the argument | “Does agreement between two models justify *therefore* in this sentence about experimental accuracy?” |
| Fit an equation | “Break this equation across two lines with a single number. Keep its label.” |
| Adjust a figure | “Make this figure 85% of the column width. Leave the caption and label alone.” |

**Try it offline.** Open the downloaded demo or the repository’s [index.html](index.html) in your browser. The sample shows both agents discussing *therefore*. Uncheck one and ask about `Fig. 3`. The replies are scripted. No installation, sign-in or model calls are needed.

A single agent makes one request. A complete group discussion makes two requests per agent, so three agents make six. If any first answer is missing, the exchange is skipped. Each selected service receives your question and materials. During the exchange it also sees every other first answer. Check [what is sent and saved](PRIVACY.md) before sharing private work.

## In the floating panel

- **Math and LaTeX.** Hover over a highlighted expression or focus it with Tab. Escape closes the local preview. Copying keeps the original TeX. Custom macros may show only the source.
- **Figures.** Use **材料 → 按图号查 PDF** to choose a compiled PDF and ask about `Fig. 3`. Check the crop first, or paste a screenshot.
- **Agents.** Open **更多** and select the participants. The sliders open **更多 Agent** for optional models and reasoning levels. See [accounts, images and troubleshooting](docs/providers.md).
- **Move and resize.** Drag the header or collapsed button to move the panel. Drag an edge or corner to resize it. The browser remembers your preferred size and position.
- **Settings and history.** Use the sliders to set model, reasoning effort, language, length and timeout. The clock opens local history, which keeps up to 50 completed questions per project by default. You can turn off saving and delete conversations separately.
- **Optional context.** Attach files with **＋** for one question. Under **材料**, add a local TeX file for nearby context or link a manuscript from TeX, a folder or a project ZIP. **全文 ✓** indicates that each question includes the linked manuscript. An optional standalone Git utility saves one-way snapshots. [Details and limits](docs/projects.md)

**Updating an unpacked installation.** Keep the same extension directory and ID. Reload PaperEdge in the browser's extension manager, then refresh the project tab.

**Client setup and removal.** [Check login and model access](docs/providers.md#verify-and-troubleshoot) and rerun installation after changing CLI paths. Before moving or deleting the project directory, run `.venv/bin/python install.py uninstall` and remove the extension in the browser. Separate credentials and client installations remain in your user directory.

## Scope and limits

This preview targets HTTPS project pages at `www.overleaf.com` and `overleaf.com` with a 24-character hexadecimal project ID. It does not target dashboards, read links, or institutional domains. It uses the browser selection menu, pasted material and files you choose. It does not crawl the editor, fetch documents from project endpoints, read cookies, or automatically synchronize cloud changes. Use material you are authorized to share and follow [Overleaf's terms](https://www.overleaf.com/legal) and your institution's rules.

A local TeX attachment works best with a synchronized local file. A matching selection can be expanded when the text occurs only once. When the browser supplies a file handle, focusing the composer can detect the first changed paragraph since the last read. With a static file selection, reattach after edits. The local preview may differ from the cloud version.

PDF support assumes a selectable caption below the figure, with a prefix such as `Fig. 3:` or `Figure 3.`. It is a best-effort crop, not object recognition. It may include surrounding text. Multi-column layouts, scanned or rotated pages, duplicate numbers and unusual captions may require a pasted screenshot. Limits are 22 MB and 300 pages per PDF, 2 MB per TeX file and 5 MB per pasted image. Ask about one figure at a time.

The preview has been checked with offline Chrome and Edge interaction tests, simulated project routing, local PDFs and native registration. The loaded extension also received a live Codex reply on an isolated test page. **An authenticated Overleaf Cloud session has not been tested.** Browser and client updates can change behavior. This is an independent project, without affiliation with Overleaf, OpenAI or Google.

## Development

The repository contains the unpacked extension and a standalone demo. Edit the sources, then run `python3 build.py` to rebuild `extension/panel.js` and `index.html`. Reload the extension and the project tab. The native helper communicates through browser native messaging and does not open a network listener.

```sh
node tests/sites.mjs
node tests/history.mjs
.venv/bin/python tests/project.py
node tests/caption.mjs
.venv/bin/python tests/installation.py
.venv/bin/python tests/local.py
```

Additional tests on macOS with Chrome, Edge, Node 22+ and a populated offline Tectonic cache are described in [the test guide](tests/README.md). Use synthetic samples for issues. Do not attach credentials, manuscripts or private project URLs.

## License

Source available under [MIT + NO CLAUDE, MITNC-1.0](LICENSE), identified as `LicenseRef-MITNC-1.0`. This license contains an exclusion and is distinct from standard MIT. See the [versioned license source](https://github.com/the-shop/mitnc/blob/main/versions/MITNC-1.0/LICENSE).

PDF support uses [pypdfium2](https://github.com/pypdfium2-team/pypdfium2) and [Pillow](https://github.com/python-pillow/Pillow). Dependencies and separately installed clients retain their own licenses and terms. The client executables and PDF binaries are installed separately. Math previews bundle [KaTeX](https://katex.org/) 0.19.6 from the npm package (dist/katex.min.js), under its [MIT license](extension/vendor/KaTeX-LICENSE.txt).

</details>

<details name="paperedge-language" lang="zh-CN" open>
<summary><strong>简体中文</strong></summary>

**写到哪，讨论到哪。** 在 Overleaf 旁边打开一个轻量浮窗，润色一段话，推敲一句结论，或调整公式和插图的排版。

**勾一位单独问，多选一起讨论。** 支持 Codex、Antigravity、DeepSeek（API 或 DSH）、WorkBuddy（国内或国际）和 Qoder CN。多选时先各自回答，再互看首轮意见，各回应一次。

## 安装

准备 Chrome 或 Edge、Python 3.9 及以上版本，**只需配置一家服务**。已在 macOS 上测试，Linux 注册流程尚未实测，暂不支持 Windows 安装。

**[各家配置与登录指南](docs/providers.zh-CN.md)**　已经登录 Codex CLI 或 Antigravity CLI 的用户可直接安装。使用 DeepSeek、WorkBuddy 或 Qoder CN 时，在解压后的目录运行 `python3 providers.py`，macOS 也可以双击 `Connect.command`。无需另外注册 Codex 或 Antigravity。

<details>
<summary><strong>让 Agent 帮忙安装</strong>　展开后复制提示词，发给能操作本机的编程助手</summary>

```text
请帮我在这台电脑上安装纸边 PaperEdge v0.7.0。
仓库地址是 https://github.com/Luhy2/PaperEdge
确认本机是 macOS 或 Linux，装有 Chrome 或 Edge、Python 3.9+。
只配置我选择的服务。若我尚未指定，请先问我想使用哪一家。
支持 Codex CLI、Antigravity CLI、DeepSeek API 或 DSH、WorkBuddy 国内或国际、Qoder CN。
使用仓库的 v0.7.0 标签，安装在稳定的用户目录（例如 ~/PaperEdge）。先检查 README、docs/providers.zh-CN.md、providers.py 和 install.py。
如需登录或输入密钥，引导我在自己的终端运行 python3 providers.py。不要索取或展示凭据。
安装额外客户端前先告诉我包名和安装位置，并征求我的同意。
保留已有安装和本地修改。在项目根目录依次执行以下命令，出错时停下来排查。
python3 -m venv .venv
.venv/bin/python install.py install
.venv/bin/python install.py check

需要指定客户端绝对路径时，使用 --codex、--agy、--dsh、--codebuddy 或 --qodercn。
除非我要求读 PDF，否则跳过可选依赖。登录由我自己完成，请勿读取或索取账号凭据。
核对检查结果中我的浏览器对应路径前有 Registered，如有缺失或冲突请说明。
给我预期的扩展 ID 和 extension 子目录的绝对路径，带我在浏览器里加载已解压的扩展、核对 ID、刷新 Overleaf。
验证时不要发送我的论文，也不要发起收费的模型请求。
```

安装脚本负责登记本机助手。最后一步需要在浏览器里打开开发者模式，加载 `extension` 文件夹。

</details>

<details>
<summary><strong>手动安装</strong>　展开查看下载地址和三条命令</summary>

1. [下载纸边 0.7.0](https://github.com/Luhy2/PaperEdge/releases/download/v0.7.0/PaperEdge-0.7.0.zip)，解压到平时不会移动的位置。在包含 `install.py` 的目录打开终端。
2. 按[配置指南](docs/providers.zh-CN.md)选好一条通道，运行 `python3 providers.py status` 可查看新增通道的状态。然后执行以下三条命令，无需管理员权限。

   ```sh
   python3 -m venv .venv
   .venv/bin/python install.py install
   .venv/bin/python install.py check
   ```

   若找不到客户端，在安装命令后用 `--codex`、`--agy`、`--dsh`、`--codebuddy` 或 `--qodercn` 指定可执行文件绝对路径，再运行检查命令。确认对应浏览器的路径前显示 `Registered`。

**PDF 功能可选。** 需要从 PDF 提取文字或按图号裁图时，在同一目录运行 `.venv/bin/python -m pip install -r requirements.txt`。只处理文字、粘贴图片或预览公式时可跳过。

</details>

## 安装后怎么用

1. **在 Chrome 启用纸边**　打开 `chrome://extensions`，开启右上角的「开发者模式」，点左上角「加载未打包的扩展程序」。选择解压后的 **`PaperEdge-0.7.0/extension`** 文件夹。确认「PaperEdge · 纸边」卡片的开关已打开，ID 和安装命令打印的一致。Edge 用户从 `edge://extensions` 进入。
2. **回到 Overleaf**　打开 [Overleaf](https://www.overleaf.com/) 中的一个可编辑项目。如果安装前已经打开了项目，请刷新一次。右下角出现「讨论」按钮就说明扩展已加载。点它展开浮窗。
3. **问第一句**　选中一两句非敏感文字，右键点「用纸边讨论所选文字」。如果看不到这个选项，直接把原文和问题粘贴到浮窗。核对「选区」，勾选一位已配置的 Agent，其他通道在「更多」里。输入“把这两句合成一句，保留所有数值”，按 Enter 或点击 ↑ 发送。
4. **把修改贴回去**　鼠标移到回复中的公式上预览。点所需片段旁的「复制」，再粘贴到编辑器。纸边不会自动改动原稿。

<details>
<summary><strong>看图操作</strong>　Chrome 开关 →「讨论」入口 → 选文和发送</summary>

**① 打开开发者模式并加载扩展。** 先看右上角的开关，再看左上角的加载按钮。以后更新文件时，点扩展卡片下方的圆形刷新箭头，再刷新项目页。

![Chrome 扩展程序页，右上角已开启开发者模式，左上角是加载未打包的扩展程序，纸边卡片已启用](docs/start/chrome-zh.png)

**② 刷新项目页。** 首次使用时，「讨论」在右下角。如果之前拖动过它，请查看上次停放的位置。

![示例项目页右下角的纸边讨论按钮](docs/start/open-zh.png)

**③ 核对原文，再发送。** 下图已选中一段测试文字和一位 Agent，点输入框右侧的箭头即可提问。Shift + Enter 可以换行。

![选文、已勾选的 Codex、右侧更多入口和待发送的示例问题](docs/start/ask-zh.png)

*第一张是 Chrome 扩展管理页。后两张用本地示例页展示实际安装的纸边浮窗，方便看清操作位置。*

</details>

**没有出现「讨论」？** 公开版匹配 `overleaf.com` 和 `www.overleaf.com` 的 `/project/…` 编辑页。先确认打开的是项目编辑页，再检查扩展开关并刷新页面。浮窗已出现但无法回答时，请查看[配置与登录检查](docs/providers.zh-CN.md#检查和排障)。

[下载离线演示](https://github.com/Luhy2/PaperEdge/releases/download/v0.7.0/PaperEdge-demo.html) · [详细使用说明](docs/zh.md) · [数据与权限](PRIVACY.md) · [许可证](LICENSE)

![在论文旁讨论高斯曲线，悬停查看峰值公式，复制中文图注](docs/preview-zh.png)

*上图在 Chrome 中用中文示例论文和预设回复演示公式预览。另有一张[扩展收到 Codex 实际回复的截图](docs/preview.png)。*

## 还可以这样问

| 想做的事 | 可以这样问 |
| --- | --- |
| 精简文字 | 把这两句合成一句，保留所有数值和引用键。 |
| 推敲论证 | 两个模型的结果吻合，能用 therefore 推出其中一个更接近实验吗？ |
| 公式排版 | 把这个公式拆成两行，只留一个编号，保留原标签。 |
| 插图排版 | 把图宽调到栏宽的 85%，图注和标签不动。 |

**离线试用**　用浏览器打开下载的演示文件，或仓库里的 [index.html](index.html)。先看两位 Agent 怎么讨论 *therefore*，再只勾一位问问 `Fig. 3`。演示使用预设回复，无需安装或登录，不调用模型。

单问发出一次请求。多人讨论每位共两次请求，三位合计六次。某位首轮失败时会保留已有回答并跳过互评。每位都会收到本题材料，互评时还会收到其他参与者的首轮回答。未公开稿件请先核对[数据说明](PRIVACY.md)。

## 浮窗怎么用

- **选择 Agent**　点「更多」勾选，点滑杆 →「更多 Agent」设置模型和思考强度。[登录、图片支持与排障](docs/providers.zh-CN.md)
- **移动和缩放**　拖动标题栏或收起后的按钮移动浮窗。拖动任意边缘或四角调整尺寸。浏览器会记住位置和展开尺寸。
- **公式与源码**　鼠标移到回复里带底色的公式上，或按 Tab 聚焦，即可预览。按 Esc 关闭。复制时保留原始 LaTeX。自定义宏可能只显示源码。
- **按图号讨论**　点击「材料 → 按图号查 PDF」，选择编译后的 PDF，再问 `Fig. 3`。发送前请核对裁剪范围，也可直接粘贴截图。
- **设置和历史**　点击滑杆选择模型、思考强度、回复语言、长度和超时。时钟按钮打开项目历史。默认每个项目在当前浏览器保存最近 50 条已完成的问题和回答，可以关闭保存或删除已有记录。
- **补充材料**　用「＋」为本题添加附件。在「材料」里可选择本地选段，也可以关联 TeX 文件、文件夹或项目 ZIP。出现「全文 ✓」时，每次提问都会附带已关联的正文。另有可选的单向 Git 备份工具。详见[使用说明](docs/zh.md#需要更多材料时)。

**更新**　保留原来的扩展目录和 ID，更新文件后在扩展管理页重新加载，再刷新项目页。

**排查与移除**　[检查登录和模型权限](docs/providers.zh-CN.md#检查和排障)。客户端路径变化后重新运行安装命令。移动或删除项目目录前，先运行 `.venv/bin/python install.py uninstall`，再移除扩展。该命令会保留另行安装的客户端和账号配置。

## 适用范围

本仓库的公开版匹配 `www.overleaf.com` 和 `overleaf.com` 上使用 24 位十六进制项目 ID 的 HTTPS 项目页。仪表板、分享阅读链接和独立部署的校内域名不在匹配范围内。公开版读取你选中、粘贴或主动提供的材料，不抓取网页全文、读取登录凭据或自动同步云端改动。请遵守 [Overleaf 使用条款](https://www.overleaf.com/legal) 和所在机构的要求。

在本地 TeX 中唯一匹配的选段可以补齐上下文。浏览器提供文件句柄时，输入框重新获得焦点可检测本地首次变化所在的段落。只获得静态副本时，请在编辑后重新选择。请核对本地和云端的版本。

按图号裁图需要图下方有可选中的图注，如 `Fig. 3:` 或 `Figure 3.`。一次只问一张图。双栏、扫描件、旋转页、重复编号或特殊图注可能需要手动截图。每份 PDF 上限为 22 MB、300 页，每个 TeX 文件上限为 2 MB，每张粘贴图片上限为 5 MB。

已在 Chrome 和 Edge 中用模拟项目页测试交互、项目识别、本地 PDF 和本机助手注册，也在隔离测试页收到了真实 Codex 答复。尚未用登录后的 Overleaf 云端项目做端到端验证。本项目由个人独立开发，与 Overleaf、OpenAI 或 Google 无隶属关系。

## 开发

修改源文件后运行 `python3 build.py`，重新生成 `extension/panel.js` 和 `index.html`，再重载扩展并刷新项目页。本机助手通过浏览器原生消息通信，不监听网络端口。

[测试指南](tests/README.md)涵盖项目识别、浏览器交互、历史、附件、LaTeX 片段编译和安装。反馈问题时请使用示例材料，避免上传稿件、凭据或私人项目地址。

## 许可

本项目以 [MIT + NO CLAUDE（MITNC-1.0）](LICENSE) 公开源码，标识为 `LicenseRef-MITNC-1.0`，包含特定排除条款，与标准 MIT 有区别。详见[原版许可证](https://github.com/the-shop/mitnc/blob/main/versions/MITNC-1.0/LICENSE)。

PDF 功能使用 [pypdfium2](https://github.com/pypdfium2-team/pypdfium2) 和 [Pillow](https://github.com/python-pillow/Pillow)。公式预览包含按 [MIT 许可证](extension/vendor/KaTeX-LICENSE.txt) 分发的 [KaTeX](https://katex.org/) 0.19.6。各依赖和另行安装的客户端保留各自的许可与条款。

</details>
