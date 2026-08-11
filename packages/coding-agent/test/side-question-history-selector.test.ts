import { setKeybindings } from "@earendil-works/pi-tui";
import stripAnsi from "strip-ansi";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { KEYBINDINGS, KeybindingsManager } from "../src/core/keybindings.js";
import { SideQuestionHistorySelectorComponent } from "../src/modes/interactive/components/side-question-history-selector.js";
import { initTheme } from "../src/modes/interactive/theme/theme.js";

describe("SideQuestionHistorySelectorComponent", () => {
	beforeAll(() => {
		initTheme("dark");
		setKeybindings(new KeybindingsManager());
	});

	afterEach(() => {
		setKeybindings(new KeybindingsManager());
	});

	it("lists previous questions and reopens the selected thread", () => {
		const onSelect = vi.fn();
		const component = new SideQuestionHistorySelectorComponent(
			[
				{ id: "first", question: "What changed?", answer: "The parser changed.", turnCount: 1 },
				{ id: "second", question: "Why?", answer: "To fix the bug.", turnCount: 2 },
			],
			onSelect,
			vi.fn(),
			vi.fn(),
		);

		const output = stripAnsi(component.render(100).join("\n"));
		expect(output).toContain("What changed?");
		expect(output).toContain("Why?");
		expect(output).toContain("X clear all");

		component.getList().handleInput("\r");
		expect(onSelect).toHaveBeenCalledWith("second");
	});

	it("clears the complete history through the configurable x binding", () => {
		const onClear = vi.fn();
		const component = new SideQuestionHistorySelectorComponent(
			[{ id: "first", question: "What changed?", turnCount: 1 }],
			vi.fn(),
			onClear,
			vi.fn(),
		);

		expect(KEYBINDINGS["app.sideQuestions.clearHistory"].defaultKeys).toBe("x");
		component.getList().handleInput("x");
		expect(onClear).toHaveBeenCalledOnce();
	});

	it("honors a remapped clear-history binding", () => {
		setKeybindings(new KeybindingsManager({ "app.sideQuestions.clearHistory": "ctrl+x" }));
		const onClear = vi.fn();
		const component = new SideQuestionHistorySelectorComponent(
			[{ id: "first", question: "What changed?", turnCount: 1 }],
			vi.fn(),
			onClear,
			vi.fn(),
		);

		component.getList().handleInput("x");
		expect(onClear).not.toHaveBeenCalled();
		component.getList().handleInput("\x18");
		expect(onClear).toHaveBeenCalledOnce();
	});

	it("shows an empty history instead of asking for a question", () => {
		const component = new SideQuestionHistorySelectorComponent([], vi.fn(), vi.fn(), vi.fn());
		expect(stripAnsi(component.render(80).join("\n"))).toContain("No previous side questions");
	});
});
