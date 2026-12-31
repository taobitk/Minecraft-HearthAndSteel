# Workspace Coding & Safety Guidelines

## Safety Rules
1. **No Unsolicited Changes**: Always propose plans and get confirmation before modifying or deleting project files.
2. **Safe Git Practices**: Never leak personal tokens or credentials in commits. Keep `.agents/`, `GEMINI.md`, `codex-antigravity/`, and `e2e_test/` out of `minecraft/` so they never enter the `client` branch.
3. **Never Mutate Live Instance in Tests**: Always run E2E checks in isolated temporary server/Prism copies and clean them up afterward.

## Coding Style
1. **Clean Code & Modularity**: Keep functions, KubeJS scripts, and Java classes focused and readable.
2. **Graceful Error Handling**: Catch expected runtime errors cleanly and log clear context tags (e.g., `[WorldAiRules]`).
