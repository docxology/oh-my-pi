# Repository surfaces and verification

`docs/cli-reference.md` documents the `omp` command-line surface. The generated
[API index](../api/index.md) enumerates workspace packages, Rust crates, and
Python components with their declared names and versions. Verification is
source-bound to the upstream CI workflows under `.github/workflows/` (Bun/TS
tests, Rust tests/clippy/rustfmt, Bazel/Nix checks) plus the standard-compliance
workflow added by this mirror. No benchmark or coverage figures are restated in
this snapshot.
