# Where your text goes

PaperEdge has no hosted backend, usage analytics or built-in account. The local helper runs once per request. The agent clients use their own online services and accounts.

| Action | Data path |
| --- | --- |
| Open a project page | The browser inserts a collapsed panel into a matching top-level tab. The panel does not scrape the editor. |
| Open the panel | The helper detects local commands, an API key file or environment variable, and user-confirmed WorkBuddy profiles. Only availability flags reach the panel. |
| Select the context menu | The browser supplies the selected text, up to 8,000 characters, to that tab. The question is not sent automatically. |
| Link a manuscript | The local helper receives the chosen ZIP or TeX files to assemble the manuscript. The selected agents receive the assembled source with every linked question and its exchange. |
| Attach a file | Text, the extracted body of PDF or DOCX, or images go to the selected providers for this request. PDF and DOCX extraction happens in the local helper. |
| Back up via Git | The separate opt-in script fetches from the Git host you supply. It writes potentially confidential source snapshots to disk and has no connection to model providers. |
| Choose TeX | The file is read in the tab. A unique selection can be expanded with local context. The settings panel can disable this. |
| Type a figure number | A user-selected PDF goes to the local Python helper for cropping. The original PDF binary is not sent to the agent. Attaching a PDF with **＋** also sends extracted text. The resulting preview may include adjacent text. |
| Send | Each chosen CLI receives the question, applicable selection, excerpt, caption, image, and up to two recent questions with its own first-round answers. A matching figure environment may be included when enabled. The project URL is removed before native transport. |
| Use multiple agents | Every selected service gets the review material. Each second-round request includes all other participants’ first replies. Providers may retain their respective inputs. |
| Refresh models | Reads a local Codex model catalog and invokes the official Antigravity model list if configured. Client services may be contacted. |

**Starting with version 0.5, history is saved locally by default.** The clock menu controls saving separately for each project. Up to 50 completed questions per project are kept in the extension's local browser storage, with their replies, model labels, timings, time stamps, grouping and status. The key includes the project origin and path, without query parameters. The most recent saved thread reopens when you open the panel. Follow-up questions in that thread include the limited context described above. Choose a new conversation for a fresh context.

Attachments, file handles and separately supplied selections are not stored as history. Pasted question text and any material quoted in a reply **are** stored. Formula previews run locally and make no separate network requests. The offline demo keeps its discussions only in memory.

**To remove local records**, use the clock menu and confirm deletion of a conversation or of all project history. Turning off automatic saving prevents new records but does not erase existing ones. Close or refresh other tabs with this project to remove their in-memory state. These controls do not remove logs kept by a client or service. The browser also stores preferences, the model catalog, and the panel’s size and position locally.

Installation stores CLI paths in the private local configuration directory and registers an origin-restricted browser native host. A public extension key stabilizes the unpacked extension ID. It is not an account secret.

Only click Send when you have permission to disclose the material. Review the visible preview. Treat AI suggestions as untrusted text and inspect LaTeX before compiling it. Do not post real project links, logs containing prompts, credentials or paper drafts in public issues.

CLI prompts go through standard input with a temporary working directory. Some clients, including DSH, can retain session data independently. The WorkBuddy profiles are separate local configurations, identified by the region you confirm during sign-in. PaperEdge cannot verify the actual remote account region. Qoder CN uses its own CLI sign-in. Model access, charges, telemetry and provider-side storage follow the selected services. Closing the panel does not erase their history.

**DeepSeek API.** The native helper posts your selected material and any supported images to `https://api.deepseek.com/chat/completions` over HTTPS. It reads `DEEPSEEK_API_KEY` or the owner-only plaintext file `~/.config/paperedge/deepseek.key`. The browser receives the answer, never the key or the API reasoning field. No other route automatically falls back to the API. The API key file, vendor sign-in data and CLI installations survive uninstall. See [provider setup](docs/providers.md).

- [Overleaf terms](https://www.overleaf.com/legal)
- [Codex and ChatGPT plans](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)
- [Google Antigravity terms](https://antigravity.google/terms/)
