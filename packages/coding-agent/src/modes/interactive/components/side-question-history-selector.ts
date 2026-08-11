import { type Component, Container, getKeybindings, Spacer, Text, truncateToWidth } from "@earendil-works/pi-tui";
import { theme } from "../theme/theme.js";
import { DynamicBorder } from "./dynamic-border.js";
import { keyText } from "./keybinding-hints.js";

export interface SideQuestionHistoryItem {
	id: string;
	question: string;
	answer?: string;
	turnCount: number;
}

class SideQuestionHistoryList implements Component {
	private selectedIndex: number;
	private readonly maxVisible = 10;

	constructor(
		private readonly items: readonly SideQuestionHistoryItem[],
		private readonly onSelect: (id: string) => void,
		private readonly onClear: () => void,
		private readonly onCancel: () => void,
	) {
		this.selectedIndex = Math.max(0, items.length - 1);
	}

	invalidate(): void {}

	render(width: number): string[] {
		if (this.items.length === 0) {
			return [theme.fg("muted", "  No previous side questions")];
		}

		const startIndex = Math.max(
			0,
			Math.min(this.selectedIndex - Math.floor(this.maxVisible / 2), this.items.length - this.maxVisible),
		);
		const endIndex = Math.min(startIndex + this.maxVisible, this.items.length);
		const lines: string[] = [];
		for (let index = startIndex; index < endIndex; index++) {
			const item = this.items[index];
			if (!item) continue;
			const selected = index === this.selectedIndex;
			const cursor = selected ? theme.fg("accent", "› ") : "  ";
			const question = truncateToWidth(item.question.replace(/\s+/g, " ").trim(), Math.max(1, width - 2));
			lines.push(cursor + (selected ? theme.bold(question) : question));

			const turnLabel = `${item.turnCount} question${item.turnCount === 1 ? "" : "s"}`;
			const answer = item.answer?.replace(/\s+/g, " ").trim();
			const metadata = answer ? `${turnLabel} · ${answer}` : turnLabel;
			lines.push(theme.fg("muted", `  ${truncateToWidth(metadata, Math.max(1, width - 2))}`), "");
		}
		if (startIndex > 0 || endIndex < this.items.length) {
			lines.push(theme.fg("muted", `  (${this.selectedIndex + 1}/${this.items.length})`));
		}
		return lines;
	}

	handleInput(data: string): void {
		const keybindings = getKeybindings();
		if (keybindings.matches(data, "app.sideQuestions.clearHistory")) {
			this.onClear();
			return;
		}
		if (keybindings.matches(data, "tui.select.cancel")) {
			this.onCancel();
			return;
		}
		if (this.items.length === 0) return;
		if (keybindings.matches(data, "tui.select.up")) {
			this.selectedIndex = this.selectedIndex === 0 ? this.items.length - 1 : this.selectedIndex - 1;
			return;
		}
		if (keybindings.matches(data, "tui.select.down")) {
			this.selectedIndex = this.selectedIndex === this.items.length - 1 ? 0 : this.selectedIndex + 1;
			return;
		}
		if (keybindings.matches(data, "tui.select.confirm")) {
			const item = this.items[this.selectedIndex];
			if (item) this.onSelect(item.id);
		}
	}
}

export class SideQuestionHistorySelectorComponent extends Container {
	private readonly list: SideQuestionHistoryList;

	constructor(
		items: readonly SideQuestionHistoryItem[],
		onSelect: (id: string) => void,
		onClear: () => void,
		onCancel: () => void,
	) {
		super();
		this.addChild(new Spacer(1));
		this.addChild(new Text(theme.bold("Side-question history"), 1, 0));
		this.addChild(new Text(theme.fg("muted", "Select a previous thread to reopen it."), 1, 0));
		this.addChild(new Spacer(1));
		this.addChild(new DynamicBorder());
		this.addChild(new Spacer(1));

		this.list = new SideQuestionHistoryList(items, onSelect, onClear, onCancel);
		this.addChild(this.list);
		this.addChild(new Spacer(1));
		this.addChild(
			new Text(
				theme.fg(
					"dim",
					`  ${keyText("tui.select.confirm")} open · ${keyText("app.sideQuestions.clearHistory")} clear all · ${keyText("tui.select.cancel")} close`,
				),
				0,
				0,
			),
		);
		this.addChild(new DynamicBorder());
	}

	getList(): SideQuestionHistoryList {
		return this.list;
	}
}
