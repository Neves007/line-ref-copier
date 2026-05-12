import { FileSystemAdapter, type App, type TFile } from "obsidian";
import type { PathMode, ResolvedPath } from "./types";

export function resolveFilePath(app: App, file: TFile, pathMode: PathMode): ResolvedPath {
	if (pathMode === "relative") {
		return {
			path: file.path,
			usedFallback: false,
		};
	}

	const adapter = app.vault.adapter;
	if (adapter instanceof FileSystemAdapter) {
		return {
			path: adapter.getFullPath(file.path),
			usedFallback: false,
		};
	}

	return {
		path: file.path,
		usedFallback: true,
	};
}
