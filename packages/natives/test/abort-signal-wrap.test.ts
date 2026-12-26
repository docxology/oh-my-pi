import { describe, expect, test } from "bun:test";
import * as path from "node:path";
import { spawnText } from "./helpers/tnatives1";

const PROBE_PATH = path.join(import.meta.dir, "fixtures", "abort-signal-wrap-probe.ts");

// Calibrated on Bun 1.4.5 Linux x64 (W = 2,000, N = 10,000): red growth across 10 runs was
// 2,186.6–2,294.9 KiB; green growth was 5.9–15.4 KiB. 256 KiB sits > 16x above max green and > 8x below min red.
const WARMUP = 2_000;
const COUNT = 10_000;
const MAX_GROWTH_BYTES = 256 * 1024;
const TIMEOUT_MS = 60_000;

const UNITS: Record<string, number> = { B: 1, KiB: 1024, MiB: 1024 * 1024, GiB: 1024 * 1024 * 1024 };
/** A mimalloc size column: bare `0`, or a number with an optional unit. */
const SIZE = String.raw`(0(?![.\d])(?:\s+[A-Za-z]+)?|\d+(?:\.\d+)?(?:\s+[A-Za-z]+)?)`;
const BIN_S_LINE = new RegExp(String.raw`^\s*bin\s+S\s+\d+\s*:\s*${SIZE}\s*${SIZE}\s*${SIZE}`);
/** Bun 1.5's mimalloc dump lists small bins as a size table instead of `bin S` rows. */
const SMALL_BIN_MAX = 16 * 1024;
function sizeBytes(value: string): number {
	const match = /^(\d+(?:\.\d+)?)(?:\s+(B|KiB|MiB|GiB))?$/.exec(value.trim());
	if (!match) throw new Error(`unsupported mimalloc size value "${value}"`);
	return Math.round(Number(match[1]) * (match[2] ? UNITS[match[2]]! : 1));
}

/**
 * Sums the `current` column (the third size) of a mimalloc dump's `bin S` lines. Any unknown format throws, so
 * a changed Bun dump format fails the test rather than silently passing.
 */
function smallBinBytes(dump: string): number {
	const lines = dump.split(/\r?\n/);
	let total = 0;
	let bins = 0;
	for (const line of lines) {
		if (!/^\s*bin\s+S\s+\d+\s*:/.test(line)) continue;
		const current = BIN_S_LINE.exec(line)?.[3];
		if (current === undefined) throw new Error(`malformed mimalloc bin S line: ${line}`);
		bins++;
		if (current === "0") continue;
		total += sizeBytes(current);
	}
	if (bins > 0) return total;
	// Bun 1.5 prints `blocks of size peak total current` rows whose numeric sizes up to 16 KiB
	// are the small bins (the old `bin S` format was replaced).
	const header = lines.findIndex(line => /^\s*blocks of size\s+peak\s+total\s+current\s*$/.test(line));
	if (header >= 0) {
		for (const line of lines.slice(header + 1)) {
			if (!line.trim()) break;
			const match = /^\s*(\d+)\s+\S+\s+\S+\s+(\S+)\s*$/.exec(line);
			if (!match) continue;
			const size = Number(match[1]!);
			if (size > SMALL_BIN_MAX) continue;
			bins++;
			total += sizeBytes(match[2]!);
		}
	}
	if (bins === 0) throw new Error("mimalloc dump contained no small-bin rows");
	return total;
}

describe.skipIf(process.platform !== "linux")("AbortSignal napi_wrap native memory", () => {
	// Needs this PR's rust; PR CI loads main's newest or the published natives build.
	test.skipIf(process.env.GITHUB_EVENT_NAME === "pull_request")(
		"frees the native memory that a native call keeps for each new AbortSignal once the signal is collected",
		async () => {
			const { stdout, stderr, exitCode } = await spawnText([process.execPath, PROBE_PATH], {
				env: { ...process.env, PROBE_WARMUP: String(WARMUP), PROBE_COUNT: String(COUNT) },
				killAfterMs: TIMEOUT_MS - 5_000,
			});
			if (exitCode !== 0) throw new Error(`probe exited with ${exitCode}\nstdout:\n${stdout}\nstderr:\n${stderr}`);
			const dumps = [...stderr.matchAll(/^MIDUMP-BEGIN\r?\n([\s\S]*?)^MIDUMP-END$/gm)].map(match => match[1]);
			expect(dumps.length).toBe(2);
			// Live small-bin bytes across COUNT fresh AbortSignal calls.
			expect(smallBinBytes(dumps[1]) - smallBinBytes(dumps[0])).toBeLessThan(MAX_GROWTH_BYTES);
		},
		TIMEOUT_MS,
	);
});
