<p align="center"><img src="extension/icons/128.png" width="64" alt="PaperEdge folded page and speech bubble"></p>

<h1 align="center">PaperEdge</h1>

<p align="center"><strong>English</strong> · <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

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

3. Open `chrome://extensions` or `edge://extensions`. Enable **Developer mode**, choose **Load unpacked** and select the **extension** subfolder. Check that its ID matches the one printed by the installer.
4. Reload your Overleaf project tab and click **讨论** in the bottom right. **更多** reveals the additional agents. Start with one agent and a non-sensitive sample.

**Optional PDF support.** To extract PDF text or crop figures, run `.venv/bin/python -m pip install -r requirements.txt` in the same directory. Prose, pasted images and math previews work without these packages.

</details>

[Try the offline demo](https://github.com/Luhy2/PaperEdge/releases/download/v0.7.0/PaperEdge-demo.html) · [Privacy](PRIVACY.md) · [License](LICENSE)

![PaperEdge showing the peak of a Gaussian density as a typeset hover preview and a copyable English caption](docs/preview-en.png)

*This example was rendered in Chrome with English labels for the illustration. The installed interface is in Chinese and supports English replies. [See a live Codex reply in the extension](docs/preview.png).*

## Try one paragraph

Select text in Overleaf, right-click **用纸边讨论所选文字**, then ask a question in the floating panel. If the editor takes over the menu, paste your text. Copy the LaTeX snippets you like back into the editor. PaperEdge leaves your draft untouched.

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
