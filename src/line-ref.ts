import type { Editor, EditorPosition } from "obsidian";
import type { LineRange } from "./types";

export function buildLineReference(editor: Editor, filePath: string): string {
	return formatLineReference(filePath, getSelectedLineRange(editor));
}

export function getSelectedLineRange(editor: Editor): LineRange {
	if (!editor.somethingSelected()) {
		const lineNumber = editor.getCursor().line + 1;
		return {
			startLine: lineNumber,
			endLine: lineNumber,
		};
	}

	const from = editor.getCursor("from");
	const to = editor.getCursor("to");
	const { start, end } = normalizeSelectionBounds(from, to);
	let endLine = end.line;

	if (end.ch === 0 && end.line > start.line) {
		endLine -= 1;
	}

	if (endLine < start.line) {
		endLine = start.line;
	}

	return {
		startLine: start.line + 1,
		endLine: endLine + 1,
	};
}

export function formatLineReference(filePath: string, range: LineRange): string {
	if (range.startLine === range.endLine) {
		return `${filePath}:${range.startLine}`;
	}

	return `${filePath}:${range.startLine}-${range.endLine}`;
}

function normalizeSelectionBounds(
	first: EditorPosition,
	second: EditorPosition,
): { start: EditorPosition; end: EditorPosition } {
	if (comparePositions(first, second) <= 0) {
		return {
			start: first,
			end: second,
		};
	}

	return {
		start: second,
		end: first,
	};
}

function comparePositions(first: EditorPosition, second: EditorPosition): number {
	if (first.line !== second.line) {
		return first.line - second.line;
	}

	return first.ch - second.ch;
}
