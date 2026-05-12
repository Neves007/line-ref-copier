import { Platform, type Hotkey, type Modifier, type Plugin } from "obsidian";

const MODIFIER_ORDER: Modifier[] = ["Mod", "Ctrl", "Meta", "Alt", "Shift"];
const MODIFIER_KEYS = new Set(["Alt", "Control", "Meta", "Shift"]);

interface HotkeyLike {
	modifiers: readonly unknown[];
	key: string;
}

export const DEFAULT_COPY_LINE_REFERENCE_HOTKEY: Hotkey = {
	modifiers: ["Mod", "Alt"],
	key: "c",
};

export function registerCustomHotkey(
	plugin: Plugin,
	getHotkey: () => Hotkey | null,
	onTrigger: () => Promise<void> | void,
): void {
	plugin.registerDomEvent(
		document,
		"keydown",
		(event) => {
			const hotkey = getHotkey();

			if (event.defaultPrevented || event.repeat || hotkey === null) {
				return;
			}

			if (shouldIgnoreCustomHotkeyEvent(event)) {
				return;
			}

			if (!matchesHotkey(event, hotkey)) {
				return;
			}

			event.preventDefault();
			event.stopPropagation();
			void Promise.resolve(onTrigger()).catch((error: unknown) => {
				console.error("Failed to run custom line reference shortcut", error);
			});
		},
		true,
	);
}

export function hotkeyFromKeyboardEvent(event: KeyboardEvent): Hotkey | null {
	const key = normalizeKey(event.key);

	if (key === null || MODIFIER_KEYS.has(event.key)) {
		return null;
	}

	const modifiers: Modifier[] = [];

	if (Platform.isMacOS) {
		if (event.metaKey) {
			modifiers.push("Mod");
		}
		if (event.ctrlKey) {
			modifiers.push("Ctrl");
		}
	} else {
		if (event.ctrlKey) {
			modifiers.push("Mod");
		}
		if (event.metaKey) {
			modifiers.push("Meta");
		}
	}

	if (event.altKey) {
		modifiers.push("Alt");
	}
	if (event.shiftKey) {
		modifiers.push("Shift");
	}

	return normalizeHotkey({
		modifiers,
		key,
	});
}

export function normalizeStoredHotkey(value: unknown): Hotkey | null {
	if (!isRecord(value)) {
		return null;
	}

	const { modifiers, key } = value;

	if (!Array.isArray(modifiers) || typeof key !== "string") {
		return null;
	}

	const hotkey = normalizeHotkey({
		modifiers,
		key,
	});

	if (hotkey === null || !isRecordableHotkey(hotkey)) {
		return null;
	}

	return hotkey;
}

export function isRecordableHotkey(hotkey: Hotkey): boolean {
	return hotkey.modifiers.some((modifier) => modifier !== "Shift") || isFunctionKey(hotkey.key);
}

export function formatHotkey(hotkey: Hotkey): string {
	const modifiers = normalizeModifiers(hotkey.modifiers);
	const labels = modifiers.map(formatModifier);
	labels.push(formatKey(hotkey.key));

	return labels.join(" + ");
}

function matchesHotkey(event: KeyboardEvent, hotkey: Hotkey): boolean {
	const normalizedHotkey = normalizeStoredHotkey(hotkey);
	const eventKey = normalizeKey(event.key);

	if (normalizedHotkey === null || eventKey === null) {
		return false;
	}

	if (normalizedHotkey.key !== eventKey) {
		return false;
	}

	const modifiers = new Set(normalizedHotkey.modifiers);
	const wantsCtrl = modifiers.has("Ctrl") || (modifiers.has("Mod") && !Platform.isMacOS);
	const wantsMeta = modifiers.has("Meta") || (modifiers.has("Mod") && Platform.isMacOS);
	const wantsAlt = modifiers.has("Alt");
	const wantsShift = modifiers.has("Shift");

	return (
		event.ctrlKey === wantsCtrl &&
		event.metaKey === wantsMeta &&
		event.altKey === wantsAlt &&
		event.shiftKey === wantsShift
	);
}

function shouldIgnoreCustomHotkeyEvent(event: KeyboardEvent): boolean {
	const { target } = event;

	if (!(target instanceof Element)) {
		return false;
	}

	return target.closest("input, textarea, select, .modal") !== null;
}

function normalizeHotkey(hotkey: HotkeyLike): Hotkey | null {
	const key = normalizeKey(hotkey.key);

	if (key === null) {
		return null;
	}

	return {
		modifiers: normalizeModifiers(hotkey.modifiers),
		key,
	};
}

function normalizeModifiers(modifiers: readonly unknown[]): Modifier[] {
	const seen = new Set<Modifier>();

	for (const modifier of modifiers) {
		if (isModifier(modifier)) {
			seen.add(modifier);
		}
	}

	return MODIFIER_ORDER.filter((modifier) => seen.has(modifier));
}

function normalizeKey(key: string): string | null {
	if (key === " " || key === "Spacebar") {
		return "space";
	}

	const trimmedKey = key.trim();

	if (trimmedKey.length === 0) {
		return null;
	}

	if (trimmedKey.length === 1) {
		return trimmedKey.toLowerCase();
	}

	return trimmedKey;
}

function formatModifier(modifier: Modifier): string {
	switch (modifier) {
		case "Mod":
			return Platform.isMacOS ? "Command" : "Ctrl";
		case "Meta":
			return Platform.isMacOS ? "Command" : "Meta";
		case "Alt":
			return Platform.isMacOS ? "Option" : "Alt";
		default:
			return modifier;
	}
}

function formatKey(key: string): string {
	if (key === "space") {
		return "Space";
	}

	if (key.length === 1) {
		return key.toUpperCase();
	}

	return key;
}

function isModifier(value: unknown): value is Modifier {
	return (
		value === "Mod" ||
		value === "Ctrl" ||
		value === "Meta" ||
		value === "Alt" ||
		value === "Shift"
	);
}

function isFunctionKey(key: string): boolean {
	return /^F([1-9]|1[0-9]|2[0-4])$/i.test(key);
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}
