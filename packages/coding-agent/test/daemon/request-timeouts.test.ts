import { expect, it } from "bun:test";
import { daemonRequestTimeoutMs } from "../../src/daemon/client";

const logsOp = (follow: boolean) =>
	({
		op: "logs",
		unit: "unit-1",
		lines: 10,
		head: false,
		follow,
		timeoutMs: 1_000,
	}) as const;

it("bounds one-shot daemon log requests by the caller's timeout", () => {
	expect(daemonRequestTimeoutMs(logsOp(false))).toBe(daemonRequestTimeoutMs(logsOp(true)));
	expect(daemonRequestTimeoutMs(logsOp(false))).toBeLessThan(30_000);
});

it("bounds prompt daemon metadata requests", () => {
	expect(daemonRequestTimeoutMs({ op: "list" })).toBeLessThan(30_000);
	expect(daemonRequestTimeoutMs({ op: "describe", unit: "unit-1" })).toBeLessThan(30_000);
	expect(daemonRequestTimeoutMs({ op: "ping" })).toBeLessThan(30_000);
});
