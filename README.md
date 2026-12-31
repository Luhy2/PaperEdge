<p align="center"><img src="extension/icons/128.png" width="64" alt="PaperEdge folded page and speech bubble"></p>

<h1 align="center">PaperEdge · 纸边</h1>

**A lightweight writing companion for Overleaf.** Polish a paragraph, question a claim, or fix the layout of an equation or figure, right beside your draft.

**Ask one agent, or let two compare notes.** Select Codex or Antigravity for a single answer. Select both for two independent answers, followed by one round of feedback on each other's reasoning.

[中文使用说明](docs/zh.md) · [Download offline demo](https://github.com/Luhy2/PaperEdge/releases/download/v0.6.1/PaperEdge-demo.html) · [Install](#install-the-preview) · [Privacy](PRIVACY.md) · [License](LICENSE)

![PaperEdge showing the peak of a Gaussian density as a typeset hover preview and a copyable English caption](docs/preview.png)

*Actual extension and Codex reply in an isolated Chrome for Testing profile, beside a typeset sample PDF. The test page stands in for the editor. No private manuscript is shown.*

## Try one paragraph

Select text in Overleaf, right-click **用纸边讨论所选文字**, then ask a question in the floating panel. If the editor takes over the menu, paste your text. Copy the LaTeX snippets you like back into the editor. PaperEdge leaves your draft untouched.

| While writing | Ask |
| --- | --- |
| Tighten the prose | “Make these two sentences one. Keep the numbers and citation keys.” |
| Check the argument | “Does agreement between two models justify *therefore* in this sentence about experimental accuracy?” |
| Fit an equation | “Break this equation across two lines with a single number. Keep its label.” |
| Adjust a figure | “Make this figure 85% of the column width. Leave the caption and label alone.” |

**Try it offline.** Open the downloaded demo or the repository’s [index.html](index.html) in your browser. The sample shows both agents discussing *therefore*. Uncheck one and ask about `Fig. 3`. The replies are scripted. No installation, sign-in or model calls are needed.

A single question to one agent makes one call. A complete two-agent discussion makes four. If either first answer is missing, the exchange is skipped. In a paired discussion, both services receive your question and selected material. Each sees the other’s first reply during the exchange. Check [what is sent and saved](PRIVACY.md) before sharing private work.

## Install the preview

1. Use a current Chrome or Edge browser and Python 3.9 or newer. Use macOS for the tested setup. Linux registration paths are included but untested. Windows needs a separate native host installer.
2. Install and sign into at least one official client, [Codex CLI](https://developers.openai.com/codex/cli/) or [Antigravity CLI](https://antigravity.google/docs/getting-started/?tab=cli). Bring your own account. No CLI binary or credentials are distributed here.
3. Keep the project in a stable directory. From that directory run

```sh
python3 -m venv .venv
.venv/bin/python install.py install
.venv/bin/python install.py check
```

If the installer cannot find a client, pass an absolute path with `--codex /path/to/codex` or `--agy /path/to/agy`. No administrator privileges are required.

4. Open `chrome://extensions` or `edge://extensions`. Enable developer mode, choose **Load unpacked**, and select the **extension** directory. The extension ID should match the one printed by the installer.
5. Reload your regular Overleaf project tab. Click **讨论** at the bottom right. Test with a short non-sensitive sample first.

**Optional PDF support.** For PDF text extraction and figure crops, run `.venv/bin/python -m pip install -r requirements.txt`. Prose, pasted images and math previews work without those packages.

If a model is missing, check your CLI installation and sign-in, then refresh the model list in settings. A model appearing in a catalog does not guarantee access. Re-run the installer after changing CLI paths. Before moving or deleting the project, run `.venv/bin/python install.py uninstall` and remove the extension in the browser. You can then remove the local project directory.

## In the floating panel

- **Math and LaTeX.** Hover over a highlighted expression or focus it with Tab. Escape closes the local preview. Copying keeps the original TeX. Custom macros may show only the source.
- **Figures.** Use **材料 → 按图号查 PDF** to choose a compiled PDF and ask about `Fig. 3`. Check the crop first, or paste a screenshot.
- **Settings and history.** Drag the header or the collapsed button to move the panel. Use the sliders to set model, reasoning effort, language, length and timeout. The interface is in Chinese. Replies can be in English. The clock opens local history, which keeps up to 50 completed questions per project by default. You can turn off saving and delete conversations separately.
- **Optional context.** Attach files with **＋** for one question. Under **材料**, add a local TeX file for nearby context or link a manuscript from TeX, a folder or a project ZIP. **全文 ✓** indicates that each question includes the linked manuscript. An optional standalone Git utility saves one-way snapshots. [Details and limits](docs/projects.md)

**Updating an unpacked installation.** Keep the same extension directory and ID. Reload PaperEdge in the browser's extension manager, then refresh the project tab.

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
