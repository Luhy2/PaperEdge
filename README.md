<p align="center"><img src="extension/icons/128.png" width="64" alt="PaperEdge folded page and speech bubble"></p>

<h1 align="center">PaperEdge · 纸边</h1>

A floating LaTeX review panel for Overleaf project pages. Ask one CLI agent or compare two independent reviews, then copy only the edits you want.

[中文使用说明](docs/zh.md) · [Privacy and permissions](PRIVACY.md) · [License](LICENSE)

![PaperEdge showing the peak of a Gaussian density as a typeset hover preview and a copyable English caption](docs/preview.png)

*Actual extension and Codex reply in an isolated Chrome for Testing profile, beside a typeset sample PDF. The test page stands in for the editor. No private manuscript is shown.*

**Try it offline.** Download and open `index.html`. It uses an illustrative manuscript and scripted responses. No sign-in, model call or installation is needed for the demo.

## New in 0.6

**全文** links a main TeX file, multi-file folder or exported project ZIP. Preview the resolved chapters before sending. **＋** attaches supporting documents and images for one question. A separate optional Git utility keeps one-way, versioned source backups. [Setup, limits and data flow](docs/projects.md) · [中文使用说明](docs/zh.md)

## Discussions and math

- **Preview math in replies.** Hover over a highlighted expression or tab to it. Press Escape to close. Inline and display math use local KaTeX and browser MathML. Copy buttons preserve the original TeX. Custom macros and unsupported commands may show only the source.
- **Continue a discussion.** The clock opens history for this project. Start a new thread, reopen an earlier one, delete a thread, clear the project or switch off local saving. Up to 50 questions and their responses are saved per project in this browser by default. See [what is stored](PRIVACY.md) before discussing private material.
- **Updating an unpacked installation.** Keep the same extension directory and ID. Reload PaperEdge in the extensions manager, then refresh the project tab. Earlier versions did not store discussions, so history begins on upgrade.

## What it does

- Select text and choose **用纸边讨论所选文字** in the browser context menu. Review the excerpt, type a question and send it. If the editor replaces the browser menu, paste text directly.
- Choose **one** agent for a single reply. Choose **two** for independent replies followed by one exchange. A complete two-agent discussion uses four model calls. A missing first reply skips the exchange.
- Choose a compiled PDF with **全文 → 按图号查 PDF** and ask about `Fig. 3`. Preview the crop before sending. You can also paste an image. A local TeX file can supply matching figure environments or context for a selection.
- Copy individual LaTeX snippets for figures, captions, equations, references and prose. You decide what to paste. PaperEdge has no write-back command.
- Drag the header or the collapsed bubble. Use the sliders button to set model, reasoning effort, language, answer length and timeout. The interface is in Chinese. Answers can be in English.

## Install the preview

1. Use a current Chrome or Edge browser and Python 3.9 or newer. Use macOS for the tested setup. Linux registration paths are included but untested. Windows needs a separate native host installer.
2. Install and sign into at least one official client, [Codex CLI](https://developers.openai.com/codex/cli/) or [Antigravity CLI](https://antigravity.google/docs/getting-started/?tab=cli). Bring your own account. No CLI binary or credentials are distributed here.
3. Keep the project in a stable directory. From that directory run

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python install.py install
.venv/bin/python install.py check
```

If the installer cannot find a client, pass an absolute path with `--codex /path/to/codex` or `--agy /path/to/agy`. The Python packages are needed only for PDF text and figure extraction. Plain text and pasted images work without them. No administrator privileges are required.

4. Open `chrome://extensions` or `edge://extensions`. Enable developer mode, choose **Load unpacked**, and select the **extension** directory. The extension ID should match the one printed by the installer.
5. Reload your regular Overleaf project tab. Click **讨论** at the bottom right. Test with a short non-sensitive sample first.

If a model is missing, check your CLI installation and sign-in, then refresh the model list in settings. A model appearing in a catalog does not guarantee access. Re-run the installer after changing CLI paths. Before moving or deleting the project, run `.venv/bin/python install.py uninstall` and remove the extension in the browser. You can then remove the local project directory.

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
