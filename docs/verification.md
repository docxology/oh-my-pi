# Verification — oh-my-pi (omp)

Run these checks from a clean checkout (`v19.5.0`):

```bash
bun install --frozen-lockfile
bun run test (TypeScript/Bun) and python3 -m pytest -x sdk/python/omp-rpc/tests python/robomp/tests
python scripts/check_versioning.py --root .
python scripts/build_api_docs.py --check
python scripts/render_manuscript.py --root . --validate-only
python scripts/check_compliance.py --root .
```

| Surface | Verified by |
| --- | --- |
| Repository tests | `bun run test (TypeScript/Bun) and python3 -m pytest -x sdk/python/omp-rpc/tests python/robomp/tests` |
| CI workflows | `.github/workflows/bun-cache-warm.yml`, `.github/workflows/ci.yml`, `.github/workflows/nix.yml`, `.github/workflows/stale.yml` |
| Manuscript sources | `python scripts/render_manuscript.py --root . --validate-only` (and render/check when applicable) |
| API docs freshness | `python scripts/build_api_docs.py --check` |
| Version consistency | `python scripts/check_versioning.py --root .` |
| Standard conformance | `python scripts/check_compliance.py --root .` |

## What this proves

The checks establish that the code tests pass in the documented environment,
that `docs/manuscript/` sources are complete and have no unresolved
placeholders, that `docs/api/index.md` matches the generated source index,
that version `19.5.0` agrees across package metadata, citation, and
changelog, and that all required docxology public-repository standard surfaces
exist. They do not independently validate scientific claims or external
services; repository-specific evidence and limitations live in `docs/` and the
manuscript.
