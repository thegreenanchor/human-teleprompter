# Install Human Teleprompter

Checked December 1, 2026. Paths, menus, account eligibility, and agent capabilities can change. This repository uses the portable Agent Skills format. Installation gives the agent instructions and a local builder; it does not give it hosting access or connect an AI account.

## Get the package

With Git and Python 3.10+ installed:

```sh
git clone https://github.com/thegreenanchor/human-teleprompter.git
cd human-teleprompter
```

Review `SKILL.md`, `install.py`, and the bundled scripts before running them. `install.py` copies this local package and refuses to overwrite an existing skill. It does not install agent software. All `install.py` commands below run from the repository root.

## Codex

```sh
python3 install.py codex
```

This uses `~/.codex/skills/human-teleprompter`. Start a new conversation and say:

> Use $human-teleprompter. Interview me about my brand, voice, and audience. Then build my presentation and iPad speaking guide.

If you use a custom `CODEX_HOME`, copy the skill to its `skills` folder instead. Codex can also use shared `.agents/skills` locations. [Official skill guide](https://developers.openai.com/codex/skills).

## Claude Code

```sh
python3 install.py claude
```

Installs to `~/.claude/skills/human-teleprompter`. In a new session, use `/human-teleprompter` or ask by name. [Claude Code documentation](https://code.claude.com/docs/en/skills).

## Claude web, Desktop and Cowork

Download `human-teleprompter.zip` from this repo's GitHub Releases. In Claude, open **Customize → Skills → + Create skill → Upload a skill**, upload the ZIP and enable it. Availability depends on the account and settings. The ZIP contains one top-level `human-teleprompter/` folder, including `SKILL.md`, scripts and assets. Ask Claude to use it. A local Claude Code install does not by itself install into web/Cowork. [Official upload instructions](https://support.claude.com/en/articles/12512180-use-skills-in-claude).

## ChatGPT

On eligible accounts, open **Plugins → Skills → Add → Upload from your computer**, upload the release ZIP, and complete the platform's review/install flow. Workspace settings may restrict uploads. Ask ChatGPT to use **human-teleprompter**. [Official ChatGPT Skills guide](https://help.openai.com/en/articles/20001066-skills-in-chatgpt).

If your account has no Skills page, attach `SKILL.md` and the package as task reference material and ask the assistant to follow it for that chat. That is a conversation reference, not a persistent skill install. File creation or code execution is needed to run the builder; otherwise ask it for a script you can run locally. There is no terminal command that universally installs a skill into every ChatGPT account.

## Google Antigravity

```sh
python3 install.py antigravity
```

Installs globally to `~/.gemini/config/skills/human-teleprompter`. For a project instead:

```sh
python3 install.py agents --workspace /path/to/project
```

Start a new session and ask it to use **human-teleprompter**. Project scope uses `.agents/skills/`; older installations may use legacy paths. [Official Antigravity locations](https://antigravity.google/docs/skills).

## Gemini CLI

```sh
gemini skills install ./skills/human-teleprompter
gemini skills list --all
```

Or copy locally with `python3 install.py gemini`. New-session discovery depends on the CLI version and configured skill paths. Use the native install command when available. [Official Gemini CLI Skills guide](https://geminicli.com/docs/cli/skills/).

## Gemini app

Use its Skills creation/import controls when available, giving it `SKILL.md` and supporting files. If only text creation is available, paste the skill instructions and attach the assets as references; that does not guarantee bundled script execution. Ask for downloadable HTML or run the builder locally. This is distinct from Antigravity and Gemini CLI installation. Google publishes a [Skills creation guide](https://services.google.com/fh/files/misc/gemini_skills_guide.pdf). Use the current in-product controls rather than assuming CLI commands install into the web app.

## Hermes Agent

```sh
python3 install.py hermes
hermes skills list
```

This installs the full folder under `~/.hermes/skills`. In a new session, invoke `/human-teleprompter` or ask by name. If using another Hermes profile, install into that profile's configured skills directory. [Official Hermes guide](https://hermes-agent.nousresearch.com/docs/guides/work-with-skills).

## OpenClaw

```sh
openclaw skills install ./skills/human-teleprompter --global
```

For a local copy without the CLI, use `python3 install.py openclaw`. That targets shared `~/.openclaw/skills`; use the configured state directory if customized. Start a new session and ask to use it. This repository is not claiming a ClawHub listing. [Official OpenClaw guide](https://docs.openclaw.ai/tools/skills).

## Cursor

```sh
python3 install.py cursor --workspace /path/to/project
```

This creates `.cursor/skills/human-teleprompter`. Open that project and ask the agent to use the skill. [Official Cursor skills guide](https://cursor.com/help/customization/skills).

## GitHub Copilot

```sh
python3 install.py copilot --workspace /path/to/project
```

Creates `.github/skills/human-teleprompter`. Use a supported Copilot agent surface in that project and request the skill. [Official Copilot skill instructions](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills).

## Other assistants

For agents implementing the open [Agent Skills standard](https://agentskills.io), copy `skills/human-teleprompter` to the skill directory documented by that product. For assistants without native skills (or without file/code tools), provide `SKILL.md` as reference and ask them to draft the content; build the pages locally. Do not assume a model name implies filesystem, browser, hosting, or skill-install support.

## Build without any agent

```sh
python3 skills/human-teleprompter/scripts/build.py \
  --config skills/human-teleprompter/assets/example.json \
  --out output
```

Open `output/index.html` and `output/guide.html`. To use an iPad, put the output on your authorized stable host. Do not share the guide tab. The generated guide is separate from the client page but has no login protection by itself. Keep sensitive guides behind access control.
