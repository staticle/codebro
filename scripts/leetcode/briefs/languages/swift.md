## Swift

- Shape: `class Solution { func name(params) -> RET { ... } }` — exactly as the
  starter template shows. No `main`.
- The standard library is available; import only what you need.
- Force-unwrapping nil (`!`) and out-of-range array indexing both trap and kill
  every case. Use `guard let` / `if let` and bound your loops.
- Use `Int64` where the reference relies on 64-bit arithmetic.
