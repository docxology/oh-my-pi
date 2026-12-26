import { expect, it } from "bun:test";
import { installLegacyPiSpecifierShim } from "@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat";

installLegacyPiSpecifierShim();

// Dynamic import is the boundary under test: the shim must apply only to modules loaded after installation.
it("keeps canonical host imports on the real pi-ai root after installing the legacy shim", async () => {
	const piAi = await import("@oh-my-pi/pi-ai");
	expect(typeof piAi.streamSimple).toBe("function");
});
