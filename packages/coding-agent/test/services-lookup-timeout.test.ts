import { afterEach, expect, it, vi } from "bun:test";
import { Settings } from "../src/config/settings";
import * as daemonClient from "../src/daemon/client";
import type { DaemonClient } from "../src/daemon/protocol";
import { findService, listServicesTolerant } from "../src/launch/services";
import type { ToolSession } from "../src/tools";

function session(): ToolSession {
	return { cwd: "/tmp", settings: Settings.isolated() } as ToolSession;
}

afterEach(() => {
	vi.restoreAllMocks();
});

it("returns the local fallback promptly when a tolerant daemon lookup stalls", async () => {
	const pending = Promise.withResolvers<DaemonClient>();
	vi.spyOn(daemonClient, "daemonClient").mockReturnValue(pending.promise);
	const started = performance.now();
	const result = await listServicesTolerant(session(), undefined, 25);
	const elapsed = performance.now() - started;
	expect(result.services).toEqual([]);
	expect(result.error).toBeDefined();
	expect(elapsed).toBeLessThan(500);
});

it("bounds an explicit service lookup used by local cancellation", async () => {
	const pending = Promise.withResolvers<DaemonClient>();
	vi.spyOn(daemonClient, "daemonClient").mockReturnValue(pending.promise);
	const started = performance.now();
	await expect(findService(session(), "stuck", undefined, 25)).rejects.toThrow();
	expect(performance.now() - started).toBeLessThan(500);
});
