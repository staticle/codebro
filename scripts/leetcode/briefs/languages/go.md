## Go

- Shape: a **plain function**, exactly as the starter template shows. No `main`
  and no `package` line.
- **Write no `import` block.** The harness adds the imports its driver needs, and
  adds `bytes`, `container/heap`, `container/list`, `container/ring`, `math`,
  `math/bits`, `slices`, `sort`, `strconv`, `strings`, `unicode`, `unicode/utf8`
  only when your code mentions them. Use those packages freely.
- Return the declared type exactly, including pointer versus value for node
  types.
- A panic — nil map write, out-of-range index, nil dereference — kills every
  case. Check before you index.
