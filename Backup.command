#!/bin/zsh
set -eu
cd "${0:A:h}"
echo 'PaperEdge · 单向项目备份'
echo '只粘贴项目 Git 集成面板提供的 HTTPS 克隆地址。不要粘贴令牌或网页地址。'
read -r 'remote?Git URL > '
read -r 'minutes?检查间隔（分钟，至少 15，直接回车只备份一次） > '
if [[ -n "$minutes" ]]; then
  exec /usr/bin/python3 -B backup.py --watch "$minutes" -- "$remote"
fi
exec /usr/bin/python3 -B backup.py -- "$remote"
