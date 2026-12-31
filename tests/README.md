# Tests

Run from the repository root. The commands below do not submit prompts to real model providers. Use a Python virtual environment with the packages from requirements.txt. The browser checks use temporary profiles. No Overleaf account is involved.

| Command | Coverage |
| --- | --- |
| `python3 tests/providers_test.py` | Mock API, error handling, images, isolated CLI arguments and cross-provider privacy |
| `python3 tests/onboarding.py` | First install with each alternative provider alone in a clean temporary home |
| `node tests/sites.mjs` | Project routes, rejection of unrelated sites and context menu delivery |
| `node tests/history.mjs` | Retention, isolation by project, restoring history and stopping future saves |
| `.venv/bin/python tests/project.py` | Multi-file TeX, ZIP exclusions, native PDF and DOCX, paired payloads and simulated Git snapshot changes |
| `node tests/caption.mjs` | Matching one local figure environment and rejecting ambiguity |
| `.venv/bin/python tests/installation.py` | Native host registration, execution and removal in a temporary home |
| `.venv/bin/python tests/local.py` | Synthetic PDF, CLI construction, stream filtering, timeout and native framing |
| `.venv/bin/python tests/browser.py` | Math hover, grouped history, clearing and disabling saves in Chrome and Edge on macOS, including a narrow viewport |
| `.venv/bin/python tests/rounds.py` | Simulated selection, independent answers, exchange, settings, failure and cancellation in macOS Chrome |
| `node tests/drag.mjs "Google Chrome"` | All eight resize handles, viewport bounds, text wrapping, drag, collapse, size and position restore, legacy settings and mocked clipboard, Node 22+ on macOS |
| `node tests/drag.mjs "Microsoft Edge"` | Same checks on macOS Edge |
| `.venv/bin/python tests/tex.py` | Compile example snippets with an existing offline Tectonic cache |

For manual integration checks, use a test project with public sample text. Verify the preview and provider choice before submitting. Confirm the editor contents are unchanged. A successful local fixture run does not establish compatibility with every live editor or CLI version.
