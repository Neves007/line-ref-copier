import { App, Notice, PluginSettingTab, Setting } from "obsidian";
import {
	DEFAULT_COPY_LINE_REFERENCE_HOTKEY,
	formatHotkey,
	hotkeyFromKeyboardEvent,
	isRecordableHotkey,
} from "./hotkeys";
import type LineRefCopierPlugin from "./main";
import type { PathMode } from "./types";

export class LineRefCopierSettingTab extends PluginSettingTab {
	private isRecordingHotkey = false;
	private stopHotkeyCapture: (() => void) | null = null;

	constructor(app: App, private readonly plugin: LineRefCopierPlugin) {
		super(app, plugin);
	}

	display(): void {
		this.stopCapturingHotkey();

		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Path mode")
			.setDesc("Choose which file path format to copy.")
			.addDropdown((dropdown) => {
				dropdown
					.addOption("relative", "Relative path")
					.addOption("absolute", "Absolute path")
					.setValue(this.plugin.settings.pathMode)
					.onChange(async (value) => {
						this.plugin.settings.pathMode = value as PathMode;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Copy notice")
			.setDesc("Show a notice with the copied line reference.")
			.addToggle((toggle) => {
				toggle.setValue(this.plugin.settings.showCopyNotice).onChange(async (value) => {
					this.plugin.settings.showCopyNotice = value;
					await this.plugin.saveSettings();
				});
			});

		this.renderHotkeySetting(containerEl);
	}

	hide(): void {
		this.isRecordingHotkey = false;
		this.stopCapturingHotkey();
		super.hide();
	}

	private renderHotkeySetting(containerEl: HTMLElement): void {
		const activeHotkey = this.plugin.settings.customHotkey;
		const hotkeyLabel =
			activeHotkey === null
				? `Default: ${formatHotkey(DEFAULT_COPY_LINE_REFERENCE_HOTKEY)}`
				: `Custom: ${formatHotkey(activeHotkey)}`;

		new Setting(containerEl)
			.setName("Custom shortcut")
			.setDesc(hotkeyLabel)
			.addButton((button) => {
				button
					.setButtonText(this.isRecordingHotkey ? "Press shortcut..." : "Record shortcut")
					.setCta()
					.onClick(() => {
						this.isRecordingHotkey = true;
						this.renderSettings();
					});
			})
			.addButton((button) => {
				button
					.setButtonText("Clear")
					.setDisabled(activeHotkey === null)
					.onClick(async () => {
						this.plugin.settings.customHotkey = null;
						this.isRecordingHotkey = false;
						await this.plugin.saveSettings();
						this.renderSettings();
					});
			});

		if (this.isRecordingHotkey) {
			this.registerHotkeyCapture(containerEl);
		}
	}

	private registerHotkeyCapture(containerEl: HTMLElement): void {
		const captureHotkey = async (event: KeyboardEvent): Promise<void> => {
			event.preventDefault();
			event.stopPropagation();

			if (event.key === "Escape") {
				this.isRecordingHotkey = false;
				this.renderSettings();
				return;
			}

			const hotkey = hotkeyFromKeyboardEvent(event);

			if (hotkey === null) {
				new Notice("Press a shortcut key");
				return;
			}

			if (!isRecordableHotkey(hotkey)) {
				new Notice("Use at least one modifier");
				return;
			}

			this.plugin.settings.customHotkey = hotkey;
			this.isRecordingHotkey = false;
			await this.plugin.saveSettings();
			this.renderSettings();
		};
		const onKeyDown = (event: KeyboardEvent): void => {
			void captureHotkey(event);
		};

		document.addEventListener("keydown", onKeyDown, true);
		this.stopHotkeyCapture = () => {
			document.removeEventListener("keydown", onKeyDown, true);
		};

		containerEl.createEl("p", {
			text: "Press a shortcut now. Press escape to cancel.",
			cls: "setting-item-description",
		});
	}

	private renderSettings(): void {
		this.display();
	}

	private stopCapturingHotkey(): void {
		if (this.stopHotkeyCapture === null) {
			return;
		}

		this.stopHotkeyCapture();
		this.stopHotkeyCapture = null;
	}
}
