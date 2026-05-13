import type { Hotkey } from "obsidian";

export type PathMode = "relative" | "absolute";

export interface LineRefCopierSettings {
	pathMode: PathMode;
	customHotkey: Hotkey | null;
	showCopyNotice: boolean;
}

export interface TextRange {
	startLine: number;
	endLine: number;
	startColumn: number | null;
	endColumn: number | null;
}

export interface ResolvedPath {
	path: string;
	usedFallback: boolean;
}
