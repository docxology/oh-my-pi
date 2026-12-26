# Architecture and build surfaces

The workspace is organized around canonical upstream manifests:
`package.json` + `bun.lock` for Bun/TypeScript workspaces (`packages/*`,
`python/robomp/web`), `Cargo.toml` + `Cargo.lock` for Rust crates
(`crates/*`), and Bazel/Nix files (`MODULE.bazel`, `flake.nix`) for additional
build and reproducibility lanes. Python components under `sdk/python/omp-rpc`
and `python/robomp` carry their own tests and can be exercised with pytest.

Root scripts include `bun run test` for the TypeScript/Bun test driver,
`bun run test:rs` / `bun run check` for Rust-backed checks, and `bun run test:py`
for the Python SDK tests. The docxology compliance workflow separately checks
metadata/version alignment, documentation links/indexes, manuscript validation,
and the public-repository standard.
