<p align="center"><img src="extension/icons/128.png" width="64" alt="纸边的折页对话图标"></p>

<h1 align="center">纸边 · PaperEdge</h1>

<p align="center"><a href="README.md" lang="en">English</a> · <strong>简体中文</strong></p>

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

3. 打开 `chrome://extensions` 或 `edge://extensions`，开启**开发者模式**，点击**加载已解压的扩展程序**，选中项目里的 **extension** 子目录。核对扩展 ID 与终端显示的一致。
4. 刷新 Overleaf 项目页。点击右下角「讨论 → 更多」，先勾选一位，用一小段非敏感文字试用。

**PDF 功能可选。** 需要从 PDF 提取文字或按图号裁图时，在同一目录运行 `.venv/bin/python -m pip install -r requirements.txt`。只处理文字、粘贴图片或预览公式时可跳过。

</details>

[下载离线演示](https://github.com/Luhy2/PaperEdge/releases/download/v0.7.0/PaperEdge-demo.html) · [详细使用说明](docs/zh.md) · [数据与权限](PRIVACY.md) · [许可证](LICENSE)

![在论文旁讨论高斯曲线，悬停查看峰值公式，复制中文图注](docs/preview-zh.png)

*上图在 Chrome 中用中文示例论文和预设回复演示公式预览。另有一张[扩展收到 Codex 实际回复的截图](docs/preview.png)。*

## 先试一段话

在 Overleaf 里选中文字，右键选择「用纸边讨论所选文字」，核对选段再提问。编辑器接管右键菜单时可以直接粘贴。回答中的 LaTeX 可逐段复制，由你决定贴回哪几段。纸边不会自动修改原稿。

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
