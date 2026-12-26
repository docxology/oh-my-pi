# Testing

Tests live under `tests/` and run with:

```bash
bun run test (TypeScript/Bun) and python3 -m pytest -x sdk/python/omp-rpc/tests python/robomp/tests
```

CI configuration: `.github/workflows/bun-cache-warm.yml`, `.github/workflows/ci.yml`, `.github/workflows/nix.yml`, `.github/workflows/stale.yml`. The suite is deterministic and offline; tests use real
files or temporary fixtures and avoid mocking conformance-critical behavior.
The repository-standard checks in `../verification.md` accompany the domain
test suite.
