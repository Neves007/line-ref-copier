# LineRef Copier

LineRef Copier is a local Obsidian plugin for copying a Markdown note reference as `file path + line number`.

Its main purpose is to help you interact with AI agents more precisely. Instead of describing "the paragraph near the middle of this note", you can copy an exact index like `Projects/Research/idea.md:25` or `Projects/Research/idea.md:25-27` and paste it into an AI conversation, task, issue, or prompt. This gives the agent a concrete location to inspect or discuss.

## Features

- Copy the current cursor line as an AI-friendly location index, such as `path/to/file.md:25`.
- Copy a single selected line with the same single-line format.
- Copy a multi-line selection as `path/to/file.md:25-27`.
- Choose between relative vault paths and absolute local file paths.
- Use the default shortcut or record a custom shortcut in the plugin settings.
- Optionally show a notification after copying, including the copied reference.

## Usage

Open a Markdown note, place the cursor on a line or select one or more lines, then run **Copy line reference** from the command palette.

Paste the copied reference into your AI agent chat when you want the agent to locate a specific note position.

You can also use the default shortcut:

- macOS: `Command + Option + C`
- Windows/Linux: `Ctrl + Alt + C`
- Obsidian hotkey notation: `Mod + Alt + C`

When **Copy notice** is enabled, Obsidian shows a notice like:

```text
LineRef Copier: copied Projects/Research/idea.md:25-27
```

## Output Format

Single line:

```text
filePath:lineNumber
```

Example:

```text
Projects/Research/idea.md:25
```

Multiple lines:

```text
filePath:startLine-endLine
```

Example:

```text
Projects/Research/idea.md:25-27
```

Line numbers are 1-based, matching what people usually expect when discussing files.

## Settings

Open **Settings -> Community plugins -> LineRef Copier**.

- **Path mode** controls whether copied references use a relative vault path or an absolute local file path.
- **Copy notice** controls whether successful copies show a notice with the copied reference.
- **Custom shortcut** records a plugin-level shortcut. Select **Clear** to remove it and use the default command shortcut again.

If absolute paths are unavailable in the current Obsidian environment, the plugin falls back to the relative path and shows a notice.

## Development

Install dependencies:

```bash
npm install
```

Build the plugin:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

During local testing, reload the plugin in Obsidian after rebuilding so the latest `main.js` is loaded.

## Release with GitHub Actions

This repository includes a release workflow at `.github/workflows/release.yml`.

It runs when you push a Git tag, builds the plugin, then creates a draft GitHub Release and uploads:

- `main.js`
- `manifest.json`
- `styles.css`

Recommended release steps:

1. Make sure `manifest.json` version and `versions.json` are updated (for example `1.0.1`).
2. Commit your changes.
3. Create a tag that exactly matches the plugin version (no `v` prefix), such as `1.0.1`.
4. Push commit and tag to GitHub.
5. Open GitHub Releases, review the generated draft release, then publish it.

## Privacy

LineRef Copier works locally. It does not make network requests, collect analytics, upload vault content, or send file paths outside Obsidian.
