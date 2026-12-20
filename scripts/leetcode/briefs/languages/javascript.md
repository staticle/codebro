## JavaScript

- Shape: `var name = function(args) { ... };` — a function expression, exactly as
  the starter template shows, not a declaration. No `main`.
- No `console.log`, and never read input.
- Numbers are doubles: keep integers under 2^53, and use `BigInt` only if the
  reference does.
- Return the declared shape exactly; the harness serialises the return value.
