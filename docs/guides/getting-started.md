# Getting started

oh-my-pi (omp) is a multi-language coding-agent workspace with TypeScript/Bun packages, a Rust core, Python SDK components, Bazel/Nix build support, and extensive provider/tool/extension documentation.

## Setup and checks

```bash
bun install --frozen-lockfile
bun run test (TypeScript/Bun) and python3 -m pytest -x sdk/python/omp-rpc/tests python/robomp/tests
```

- Documentation map: [../README.md](../README.md)
- Verification commands: [../verification.md](../verification.md)
- Standard contract: [../repository-standard.md](../repository-standard.md)
- Manuscript: [../manuscript/README.md](../manuscript/README.md)
