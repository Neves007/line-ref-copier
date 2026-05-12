import { MarkdownView, Notice, type Editor, type MarkdownFileInfo, type TFile } from "obsidian";
import { copyToClipboard } from "./clipboard";
import { DEFAULT_COPY_LINE_REFERENCE_HOTKEY } from "./hotkeys";
import { buildLineReference } from "./line-ref";
import { resolveFilePath } from "./path-resolver";
import type LineRefCopierPlugin from "./main";

export const COPY_LINE_REFERENCE_COMMAND_ID = "copy-line-reference";

export function registerCommands(plugin: LineRefCopierPlugin): void {
	plugin.addCommand({
		id: COPY_LINE_REFERENCE_COMMAND_ID,
		name: "Copy line reference",
		// The product requirement explicitly asks for Mod + Alt + C as the default shortcut.
		// eslint-disable-next-line obsidianmd/commands/no-default-hotkeys
		hotkeys: [DEFAULT_COPY_LINE_REFERENCE_HOTKEY],
		editorCallback: (editor: Editor, context: MarkdownView | MarkdownFileInfo) => {
			return copyLineReference(plugin, editor, context.file);
		},
	});
}

export async function copyLineReferenceFromActiveEditor(plugin: LineRefCopierPlugin): Promise<void> {
	const markdownView = plugin.app.workspace.getActiveViewOfType(MarkdownView);

	if (markdownView === null || markdownView.file === null) {
		new Notice("No active Markdown file");
		return;
	}

	await copyLineReference(plugin, markdownView.editor, markdownView.file);
}

async function copyLineReference(
	plugin: LineRefCopierPlugin,
	editor: Editor,
	file: TFile | null,
): Promise<void> {
	if (file === null || file.extension !== "md") {
		new Notice("No active Markdown file");
		return;
	}

	const resolvedPath = resolveFilePath(plugin.app, file, plugin.settings.pathMode);

	if (resolvedPath.usedFallback) {
		new Notice("Absolute path is unavailable in this environment");
	}

	const lineReference = buildLineReference(editor, resolvedPath.path);
	const copied = await copyToClipboard(lineReference);

	if (copied && plugin.settings.showCopyNotice) {
		new Notice(`LineRef Copier: copied ${lineReference}`);
	}
}
