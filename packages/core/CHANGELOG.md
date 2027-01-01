# somenflow

## 0.1.0-alpha.6

### Minor Changes

- Adds a `groups` count to the JSON output of `somen validate` for diagrams with groups. The count includes nested groups. Diagrams without groups keep the same output. ([#57](https://github.com/Yusaku01/somen/pull/57)) Thanks [@Yusaku01](https://github.com/Yusaku01)!

### Patch Changes

- Fixes `somen init --help` creating a file named `--help`. Run `init`, `validate`, or `export` with `--help` or `-h` to see usage without reading or writing a diagram. ([#56](https://github.com/Yusaku01/somen/pull/56)) Thanks [@Yusaku01](https://github.com/Yusaku01)!
