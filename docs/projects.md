# Manuscripts, attachments and backups

These are three separate actions. Reading a project requires no Git account if you already have the source files. Backing up a project makes no model requests.

| Goal | Control | Duration |
| --- | --- | --- |
| Give each selected agent the manuscript | **材料** → choose a source → inspect the preview → **关联全文** | Current discussion in this tab, until detached, switched or reloaded |
| Add supporting material | **＋** → select files → check previews → **返回** | The next question and its exchange only |
| Keep a local project archive | Run **Backup.command** on macOS or **backup.py** in a terminal | One fetch, or while the optional watch command stays open |

## Read a manuscript

In Overleaf use [Download as source](https://docs.overleaf.com/managing-projects-and-files/downloading-a-project). Choose the resulting ZIP under **材料**, or select an unpacked folder or a single UTF-8 TeX file. You can use a local folder already synchronized by another tool.

Inspect the chosen main file and the list of source files. Check the assembled text before linking. The helper reads TeX in memory. It never compiles your document or extracts the ZIP onto disk. It expands common literal paths in input, include, subfile, import and subimport commands. Unreferenced drafts, bibliography databases, templates and image binaries are not automatically inserted. The manuscript can still contain author details, file paths, captions, code, disabled sections and inline bibliography text. This is a static text reader, not a TeX engine. In particular it cannot evaluate macros, conditionals or generated files reliably. Review any missing-input warnings. Select a different root or supply a section separately if appropriate.

Every question with **全文 ✓** enabled sends the manuscript to the selected providers, including both phases of a paired discussion. It can substantially increase usage. The panel rechecks the source before sending and pauses if the text or inclusion list changes. Inspect the new version, then send again. Browser file handles can see local edits. A static browser file selection may need to be reselected after changes. A downloaded ZIP has no live connection to Overleaf.

Use **全文 ✓ → 移除** to detach. New and restored discussions require reattaching sources. The browser does not persist a full manuscript in the history. Directly pasted questions and model replies can contain text from it.

## Attach files

Use **＋** to attach up to six files. A ZIP opens the project preview and needs explicit linking. For a one-off TeX excerpt use **＋**, for a persistent manuscript use **材料**.

- PDFs and DOCX files contribute extracted text. No OCR, embedded images or rich formatting. Use a screenshot when visual detail matters.
- Attach plain UTF-8 TXT, Markdown, TeX, BibTeX, CSV or log files, or JPEG, PNG and WebP images.
- **材料 → 按图号查 PDF** keeps a local PDF available for a specific figure request. If no reference PDF is selected, a single attached PDF can supply the crop. An attached PDF also sends its extracted text. To send just a crop, use the reference control instead of attaching the PDF.
- Click the attachment name in the panel to remove it. Once sent, files are detached even if the provider returns an error. Follow-ups can still contain material quoted in previous questions or answers.

Local limits per request include 22 MB per ZIP or PDF, 8 MB and 400 TeX files in a source tree, 180,000 characters of assembled source, 90,000 extracted characters per text attachment and 210,000 total manuscript plus attachment characters. Use a folder for larger archives. Up to four images including a crop or pasted image are supported, each at most 5 MB. The model's own limits can be lower.

## One-way backups

[Overleaf Git integration](https://docs.overleaf.com/integrations-and-add-ons/git-integration-and-github-synchronization/git-integration) requires access to the Git feature. Use the official HTTPS **clone URL** under Integrations → Git. Do not paste a project web link, an access token, cookies or a password into PaperEdge. For self-hosted installations, use this only if the administrator has enabled the integration and the URL ends with the 24-character project ID. Only contact a trusted Git host.

Run from the package directory with Git and Python 3.9+ installed on macOS or Linux. Replace the sample URL with yours. The first command takes a snapshot. The second checks every 30 minutes until you press Ctrl+C or close the terminal.

```sh
python3 backup.py 'https://git.overleaf.com/0123456789abcdef01234567'
python3 backup.py 'https://git.overleaf.com/0123456789abcdef01234567' --watch 30
```

Git handles authentication. Use [Overleaf's Git authentication instructions](https://docs.overleaf.com/integrations-and-add-ons/git-integration-and-github-synchronization/git-integration/git-integration-authentication-tokens). Subsequent fetches cannot prompt interactively. Use a system credential helper if needed. The minimum interval is 15 minutes, a local design choice to reduce polling. Stop on rate limits and resume less often.

Each project gets a dedicated directory inside **~/PaperEdge Backups**. Pass `--out /path/to/parent` for a different location. A bare repository, date-stamped source ZIPs under **versions/** and **latest.zip** are created. Snapshots contain all regular files tracked by Git, including images, bibliographies and drafts. This does not back up project chats, comments, access rights, full Overleaf editing history or untracked compilation products. Links and submodules are rejected. Changes between checks can be missed.

The utility never pushes, checks out files or starts automatically. An unchanged revision produces no extra ZIP. The latest archive is a read-only hard link to its snapshot. Use a local filesystem supporting hard links. Never edit the archive in place. To recover a project, extract a snapshot into a new folder. Old versions are kept until you remove them, so monitor disk usage. Keep sensitive backups outside public repositories and use separate storage for disaster recovery.

To use a backup in a conversation, link **latest.zip** under **材料**. Checking Git does not send anything to agents. Conversely, pressing Send does not perform a Git fetch.
