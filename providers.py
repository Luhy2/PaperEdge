"""Optional, local PaperEdge providers. No accounts or API keys in the extension."""
import argparse
import getpass
import http.client
import json
import os
from pathlib import Path
import re
import shutil
import stat
import sys
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = Path.home()/'.config/paperedge'
INSTALL_ROOT = Path.home()/'.local/share/paperedge/clients'
CLIENTS = INSTALL_ROOT/'node_modules/.bin'
PACKAGES = {'codebuddy':'@tencent-ai/codebuddy-code@2.192.0','qodercn':'@qodercn-ai/qoderclicn@1.2.8'}
DSH_MAC = Path('/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh')
REGIONS = {'wbcn': ('CN', '中国站'), 'wbglobal': ('INTL', 'International Site')}
COMMANDS = {'wbcn': 'codebuddy', 'wbglobal': 'codebuddy', 'qodercn': 'qodercn', 'dsh': 'dsh'}
IDS = frozenset(COMMANDS) | {'deepseek'}
DS_MODELS = ('deepseek-flash', 'deepseek-v4-pro')
DS_EFFORTS = ('none', 'low', 'high', 'max')
WB_EFFORTS = ('minimal', 'low', 'medium', 'high', 'xhigh', 'max')
QO_EFFORTS = ('low', 'medium', 'high')

class ProviderError(Exception):
    """Only user-facing diagnostics may be returned to the browser."""


def executable(name, explicit=None):
    if explicit:
        items = [Path(explicit).expanduser().absolute()]
    else:
        found = shutil.which(name)
        items = [INSTALL_ROOT/name/'node_modules/.bin'/name, CLIENTS/name, Path.home()/'.local/bin'/name, Path('/opt/homebrew/bin')/name,
                 Path('/usr/local/bin')/name, Path('/usr/bin')/name]
        if name == 'dsh':
            items.append(DSH_MAC)
        if found and os.path.isabs(found):
            items.append(Path(found))
    return next((str(p) for p in items if p.is_file() and os.access(p, os.X_OK)), '')


def paths():
    local = HERE/'.local/tools.json'
    config = json.loads(local.read_text()) if local.exists() else {}
    return {name: executable(name, config.get(name)) for name in set(COMMANDS.values())}


def key_available():
    if os.environ.get('DEEPSEEK_API_KEY', '').strip():
        return True
    try:
        mode = (ROOT/'deepseek.key').lstat()
        return stat.S_ISREG(mode.st_mode) and mode.st_uid == os.getuid() and not mode.st_mode & 0o077 and 0 < mode.st_size <= 1024
    except OSError:
        return False


def available():
    clients = paths()
    result = {k: bool(clients[v]) for k, v in COMMANDS.items()}
    for agent in REGIONS:
        flag = ROOT/agent/'confirmed'
        try:
            result[agent] = result[agent] and flag.is_file() and flag.read_text().strip()==REGIONS[agent][0]
        except (OSError, UnicodeError):
            result[agent] = False
    result['deepseek'] = key_available()
    return result


def deepseek_key():
    if not key_available():
        raise ProviderError('请在纸边目录运行 python3 providers.py key 配置 DeepSeek API。')
    token = os.environ.get('DEEPSEEK_API_KEY', '').strip() or (ROOT/'deepseek.key').read_text().strip()
    if not re.fullmatch(r'[!-~]{1,1024}', token):
        raise ProviderError('DeepSeek 密钥格式无效，请重新配置。')
    return token


def chat(prompt, images, model, effort, timeout):
    model = model or DS_MODELS[0]
    if model not in DS_MODELS or (effort and effort not in DS_EFFORTS):
        raise ProviderError('请重新选择 DeepSeek 模型和思考强度。')
    if images and model != 'deepseek-flash':
        raise ProviderError('读图请选择 DeepSeek Flash。')
    content = prompt
    if images:
        content = [{'type':'text','text':prompt}] + [
            {'type':'image_url','image_url':{'url':data}} for data in images]
    payload = {'model':model, 'messages':[{'role':'user','content':content}], 'stream':False}
    if effort:
        payload['thinking'] = {'type':'disabled' if effort=='none' else 'enabled'}
        if effort != 'none':
            payload['reasoning_effort'] = effort
    # Fixed HTTPS origin, no redirects or fallback to another service.
    headers = {'Authorization':'Bearer '+deepseek_key(), 'Content-Type':'application/json'}
    conn = http.client.HTTPSConnection('api.deepseek.com', timeout=timeout)
    try:
        conn.request('POST', '/chat/completions', json.dumps(payload, ensure_ascii=False).encode(), headers)
        response = conn.getresponse()
        if response.status != 200:
            hint = {401:'请检查 API 密钥', 402:'余额不足', 403:'账号没有权限',
                    429:'请求过于频繁', 400:'请检查模型、图片和正文长度',
                    422:'请求格式或模型参数不适用'}.get(response.status,'请求未完成')
            raise ProviderError('DeepSeek API (%d) · %s。'%(response.status, hint))
        choice = json.loads(response.read(8*1024**2))['choices'][0]
        if choice.get('finish_reason') != 'stop':
            raise ProviderError('DeepSeek 未返回完整答复，已停止本轮。')
        text = choice['message']['content']
        if not isinstance(text, str):
            raise ValueError()
        return text
    except TimeoutError:
        raise ProviderError('DeepSeek API 等待超时。') from None
    except (http.client.HTTPException, OSError, ValueError, KeyError, IndexError, TypeError):
        raise ProviderError('DeepSeek API 连接失败或返回格式异常。') from None
    finally:
        conn.close()


def client_env(agent, base):
    # Do not forward provider credentials, endpoints or overrides between clients.
    env = {k:v for k,v in base.items() if k in {
        'HOME','USER','LOGNAME','LANG','LC_ALL','LC_CTYPE','PATH','TMPDIR','TERM','COLORTERM',
        'SHELL','TZ','HTTPS_PROXY','HTTP_PROXY','NO_PROXY','https_proxy','http_proxy','no_proxy',
        'SSL_CERT_FILE','SSL_CERT_DIR','NODE_EXTRA_CA_CERTS','XDG_RUNTIME_DIR','DISPLAY','WAYLAND_DISPLAY'}}
    if agent in REGIONS:
        env['CODEBUDDY_CONFIG_DIR'] = str(ROOT/agent/'profile')
        env['CODEBUDDY_CODE_DISABLE_BACKGROUND_TASKS'] = '1'
    return env


def dsh_patch(folder, model):
    # Use only official, per-command profile overlays. Never edit the user's profile.
    if model and model not in DS_MODELS:
        raise ProviderError('不支持该 DSH 模型。')
    disabled = ('tool-bash','tool-pwsh','tool-jobs','tool-fs','tool-fs-search','tool-skill',
                'tool-agent-team','tool-subagent-control','tool-subagent','tool-subagent-fork',
                'tool-workflow','tool-todo','tool-goal','tool-web','web-search-deepseek',
                'web-fetch-http','session-title-llm','agent-instructions','skill-filesystem',
                'tool-plugin-manager','mcp-resources','remote-access','typert-gateway','ptc-runtime','workflow-ptc')
    rows = [{'id':name,'disabled':True} for name in disabled]
    rows.extend({'id':name,'disabled':False} for name in ('credentials','authorization','deepseek-account'))
    if model:
        rows.append({'id':'agent-default-model','config':{'provider':'deepseek-official','model':model}})
    path = Path(folder)/'paperedge.patch.yml'
    path.write_text(json.dumps(rows))
    return str(path)


def image_event(prompt, images):
    parts = [{'type':'text','text':prompt}]
    for data in images:
        header, encoded = data.split(',',1)
        parts.append({'type':'image','source':{'type':'base64','media_type':header[5:].split(';')[0],'data':encoded}})
    return (json.dumps({'type':'user','message':{'role':'user','content':parts}},ensure_ascii=False)+'\n').encode()


def result_text(output):
    for line in reversed(output.splitlines()):
        try:
            event = json.loads(line)
        except ValueError:
            continue
        if not isinstance(event,dict) or event.get('type')!='result':
            continue
        if event.get('is_error') or event.get('subtype','success')!='success':
            break
        text = event.get('result') or event.get('response')
        if isinstance(text,str):
            return text
    raise ProviderError('WorkBuddy 未返回完整图像答复，请核对模型是否支持图片。')


def run(agent, prompt, model, effort, timeout, folder, launch, env, images=(), files=()):
    if agent not in COMMANDS or not available()[agent]:
        raise ProviderError('该通道尚未配置，请查看设置中的接入说明。')
    cmd = [paths()[COMMANDS[agent]]]
    stdin = prompt.encode()
    if agent == 'dsh':
        if images:
            raise ProviderError('DSH 通道仅支持文字。')
        if effort:
            raise ProviderError('DSH 强度由客户端控制。')
        cmd += ['--profile','headless','--patch',dsh_patch(folder,model),
                '--permission-mode','read-only','--approval-policy','never','-']
    else:
        cmd += ['--tools','','--print','--strict-mcp-config','--no-session-persistence',
                '--setting-sources','project']
        if images and agent in REGIONS:
            cmd += ['--input-format','stream-json','--output-format','stream-json','--verbose']
            stdin = image_event(prompt, images)
        else:
            cmd += ['--output-format','text']
        if model:
            cmd += ['--model',model]
        if agent in REGIONS:
            cmd += ['--max-turns','1','--permission-mode','dontAsk']
            if effort and effort not in WB_EFFORTS:
                raise ProviderError('当前 WorkBuddy 不支持此档位。')
            if effort:
                cmd += ['--effort',effort]
        else:
            for image in files:
                cmd += ['--attachment',str(image)]
            cmd += ['--permission-mode','dont_ask','--max-model-request-retries','0']
            if effort and effort not in QO_EFFORTS:
                raise ProviderError('请重新选择 Qoder CN 思考强度。')
            if effort:
                cmd += ['--reasoning-effort',effort]
    output = launch(cmd, folder, stdin, timeout=timeout, env=client_env(agent, env))
    return result_text(output) if images and agent in REGIONS else output


def save_key():
    if not sys.stdin.isatty():
        raise SystemExit('请在本机交互式终端中配置密钥。')
    key = getpass.getpass('DeepSeek API Key（仅保存在本机，输入不回显） ').strip()
    if not re.fullmatch(r'[!-~]{1,1023}',key):
        raise SystemExit('密钥格式无效，未保存。')
    ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w',dir=ROOT,delete=False) as f:
        f.write(key+'\n')
    os.replace(f.name, ROOT/'deepseek.key')
    print('已保存到', ROOT/'deepseek.key', '请重新打开浮窗。')


def report():
    clients, linked = paths(), available()
    print('PaperEdge · 本机配置 / Configuration')
    print('DeepSeek API', '已找到密钥 / key present' if linked['deepseek'] else '未配置 / python3 providers.py key')
    print('DeepSeek Harness', '已找到 DSH，登录由客户端管理 / CLI found' if linked['dsh'] else '找不到 dsh / install DeepSeek Harness')
    for agent,(code,site) in REGIONS.items():
        if linked[agent]:
            state = '已由用户确认站点，未验证登录 / profile confirmed'
        else:
            state = ('尚未配置 / ' if clients['codebuddy'] else '未安装 CLI / ')+'python3 providers.py '+agent
        print('WorkBuddy '+code, state)
    status = '找不到 qodercn / python3 providers.py qodercn'
    if clients['qodercn']:
        status = '未能确认登录 / check qodercn status'
        try:
            with tempfile.TemporaryDirectory(prefix='paperedge-check-') as td:
                out = subprocess.run([clients['qodercn'],'status','--output','json'],cwd=td,
                                     env=client_env('qodercn',os.environ),stdin=subprocess.DEVNULL,
                                     stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=10)
                logged_in = json.loads(out.stdout)['logged_in']
                if isinstance(logged_in,bool):
                    status = '已登录 / signed in' if logged_in else '未登录 / python3 providers.py qodercn'
        except (OSError,subprocess.TimeoutExpired,ValueError,KeyError,TypeError):
            pass
    print('Qoder CN',status)
    print('未发起模型请求 / No model calls.')


def prepare_client(name):
    binary = paths()[name]
    if binary:
        return binary
    pkg = PACKAGES[name]
    if not shutil.which('npm') or not shutil.which('node'):
        raise SystemExit('请先安装 Node.js 22+ 和 npm，再重新运行。 / Install Node.js 22+ and npm first.')
    dest = INSTALL_ROOT/name
    print('将从 npm 安装官方客户端 / Install official CLI from npm',pkg)
    print('仅供当前用户使用 / User directory',dest)
    if input('输入 y 安装，直接回车取消 / Install? [y/N] ').strip().lower()!='y':
        raise SystemExit('已取消 / Cancelled')
    dest.mkdir(mode=0o700,parents=True,exist_ok=True)
    cmd = ['npm','install','--prefix',str(dest),'--no-audit','--no-fund','--ignore-scripts','--save-exact',pkg]
    if subprocess.call(cmd,cwd=dest):
        raise SystemExit('安装失败，请检查 npm 和网络。 / Check npm and network access.')
    binary = executable(name)
    if not binary:
        raise SystemExit('未找到命令 / Missing CLI: '+name)
    return binary


def configure():
    parser = argparse.ArgumentParser(description='PaperEdge · 官方客户端和 DeepSeek API')
    parser.add_argument('action',nargs='?',choices=['status','key','wbcn','wbglobal','qodercn','dsh'])
    agent = parser.parse_args().action
    if not agent:
        print('纸边 · 接入 Agent\n')
        print('1  DeepSeek API  · 在终端输入密钥，明文保存在 ~/.config/paperedge/deepseek.key，仅当前用户可读')
        print('2  DeepSeek Harness  · 打开官方桌面应用登录')
        print('3  WorkBuddy 国内  · Chinese Site')
        print('4  WorkBuddy 国际  · International Site')
        print('5  Qoder CN  · 登录官方 CLI')
        print('6  查看本机配置状态 / Check status')
        agent = dict(zip('123456',('key','dsh','wbcn','wbglobal','qodercn','status'))).get(input('输入编号，直接回车退出 / Choose or press Enter to exit  ').strip())
        if not agent:
            return
    if agent=='dsh':
        if not paths()['dsh']:
            raise SystemExit('请安装 DeepSeek Harness / Install DeepSeek Harness · https://deepseek.com/harness/')
        if sys.platform=='darwin' and DSH_MAC.exists():
            subprocess.run(['/usr/bin/open','-a','DeepSeek Harness'],check=True)
        print('请在 DeepSeek Harness 官方客户端登录，使用支持 headless 的 DSH 版本。')
        return
    if agent=='status':
        report()
        return
    if agent=='key':
        save_key()
        return
    binary = prepare_client(COMMANDS[agent])
    env = client_env(agent, os.environ)
    with tempfile.TemporaryDirectory(prefix='paperedge-login-') as tmp:
        if agent=='qodercn':
            raise SystemExit(subprocess.call([binary,'login'],cwd=tmp,env=env))
        code, site = REGIONS[agent]
        directory = ROOT/agent
        (directory/'profile').mkdir(parents=True,mode=0o700,exist_ok=True)
        flag = directory/'confirmed'
        flag.unlink(missing_ok=True)
        print('Select / 请选择 '+site+' 登录。核对站点后用 /exit 退出。Use /exit after sign-in.',flush=True)
        if subprocess.call([binary], cwd=tmp, env=env):
            raise SystemExit('客户端未正常退出，未启用此通道。')
        if input('确认已在 '+site+' 登录，输入 '+code+' 启用，否则回车取消 / Type '+code+' to confirm ').strip()==code:
            flag.write_text(code)
            print('已启用，请重新打开浮窗。')


if __name__ == '__main__':
    os.umask(0o077)
    configure()
