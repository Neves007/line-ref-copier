import { Notice } from "obsidian";

export async function copyToClipboard(text: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch (error) {
		console.error("Failed to copy line reference", error);
		new Notice("Failed to copy line reference");
		return false;
	}
}
