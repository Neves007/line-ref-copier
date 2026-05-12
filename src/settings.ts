import { normalizeStoredHotkey } from "./hotkeys";
import type { LineRefCopierSettings, PathMode } from "./types";

export const DEFAULT_SETTINGS: LineRefCopierSettings = {
	pathMode: "relative",
	customHotkey: null,
	showCopyNotice: true,
};

export function normalizeSettings(data: unknown): LineRefCopierSettings {
	if (!isRecord(data)) {
		return { ...DEFAULT_SETTINGS };
	}

	return {
		pathMode: normalizePathMode(data.pathMode),
		customHotkey: normalizeStoredHotkey(data.customHotkey),
		showCopyNotice: normalizeBoolean(data.showCopyNotice, DEFAULT_SETTINGS.showCopyNotice),
	};
}

function normalizePathMode(value: unknown): PathMode {
	return value === "absolute" ? "absolute" : "relative";
}

function normalizeBoolean(value: unknown, fallback: boolean): boolean {
	return typeof value === "boolean" ? value : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}
