import { Plugin } from "obsidian";
import { copyLineReferenceFromActiveEditor, registerCommands } from "./commands";
import { registerCustomHotkey } from "./hotkeys";
import { LineRefCopierSettingTab } from "./settings-tab";
import { DEFAULT_SETTINGS, normalizeSettings } from "./settings";
import type { LineRefCopierSettings } from "./types";

export default class LineRefCopierPlugin extends Plugin {
	settings: LineRefCopierSettings = { ...DEFAULT_SETTINGS };

	async onload(): Promise<void> {
		await this.loadSettings();

		registerCommands(this);
		registerCustomHotkey(this, () => this.settings.customHotkey, () =>
			copyLineReferenceFromActiveEditor(this),
		);
		this.addSettingTab(new LineRefCopierSettingTab(this.app, this));
	}

	async loadSettings(): Promise<void> {
		this.settings = normalizeSettings(await this.loadData());
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}
}
