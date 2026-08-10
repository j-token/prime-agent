import { beforeAll, describe, expect, it, vi } from "vitest";
import { getSettingsPath } from "../src/config.js";
import type { SettingsScope } from "../src/core/settings-manager.js";
import { InteractiveMode } from "../src/modes/interactive/interactive-mode.js";
import { initTheme } from "../src/modes/interactive/theme/theme.js";

type ErrorContext = {
	settingsManager: {
		flush: () => Promise<void>;
		drainErrors: () => Array<{ scope: SettingsScope; error: Error }>;
	};
	showError: (message: string) => void;
};

type PathContext = {
	getCurrentCwd: () => string;
};

type Prototype = {
	reportSettingsWriteErrors(this: ErrorContext): Promise<void>;
	getSettingsScopePath(this: PathContext, scope: SettingsScope): string;
};

const prototype = InteractiveMode.prototype as unknown as Prototype;

describe("InteractiveMode settings persistence", () => {
	beforeAll(() => initTheme("dark"));

	it("tells the user when a settings change was not saved", async () => {
		const context: ErrorContext = {
			settingsManager: {
				flush: vi.fn(async () => {}),
				drainErrors: vi.fn(() => [{ scope: "project" as const, error: new Error("EACCES: permission denied") }]),
			},
			showError: vi.fn(),
		};

		await prototype.reportSettingsWriteErrors.call(context);

		expect(context.settingsManager.flush).toHaveBeenCalledOnce();
		expect(context.showError).toHaveBeenCalledWith("Settings were not saved:\nproject: EACCES: permission denied");
	});

	it("stays quiet when every settings write succeeded", async () => {
		const context: ErrorContext = {
			settingsManager: {
				flush: vi.fn(async () => {}),
				drainErrors: vi.fn(() => []),
			},
			showError: vi.fn(),
		};

		await prototype.reportSettingsWriteErrors.call(context);

		expect(context.showError).not.toHaveBeenCalled();
	});

	it("resolves the settings file each scope writes to", () => {
		const context: PathContext = { getCurrentCwd: () => process.cwd() };

		expect(prototype.getSettingsScopePath.call(context, "global")).toBe(getSettingsPath());
		const projectPath = prototype.getSettingsScopePath.call(context, "project");
		expect(projectPath).not.toBe(getSettingsPath());
		expect(projectPath.endsWith("settings.json")).toBe(true);
	});
});
