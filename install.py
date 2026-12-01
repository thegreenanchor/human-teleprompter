#!/usr/bin/env python3
"""Install the reviewed local skill folder. Does not download or execute remote code."""
import argparse, pathlib, shutil
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('agent', choices=['codex','antigravity','claude','gemini','hermes','openclaw','cursor','copilot','agents'])
p.add_argument('--workspace',type=pathlib.Path,default=pathlib.Path.cwd(),help='Project root for Cursor, Copilot and agents targets')
a=p.parse_args(); home=pathlib.Path.home()
paths={'codex':home/'.codex/skills','antigravity':home/'.gemini/config/skills','claude':home/'.claude/skills','gemini':home/'.gemini/skills','hermes':home/'.hermes/skills','openclaw':home/'.openclaw/skills','cursor':a.workspace/'.cursor/skills','copilot':a.workspace/'.github/skills','agents':a.workspace/'.agents/skills'}
source=pathlib.Path(__file__).resolve().parent/'skills/human-teleprompter'
dest=paths[a.agent]/'human-teleprompter'
if dest.exists():p.exit(1,f'Already exists: {dest}. Review changes before replacing your installed copy.\n')
shutil.copytree(source,dest)
print(f'Installed {dest}. Start a new agent session and ask it to use human-teleprompter.')
