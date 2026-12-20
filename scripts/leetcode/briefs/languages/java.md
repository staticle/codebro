## Java

- Shape: `class Solution { public RET name(params) { ... } }` — no `package`,
  no `main`, and no `public` on the class itself.
- The harness adds `import java.io.*;` and `import java.util.*;`. Write no
  `import` at all.
- Return the declared type. The template stubs `Object`; `signatures` gives the
  real one and the harness casts the result, so a `long` where an `int` is
  declared is a wrong answer.
- Deep recursion overflows the stack and takes every case down with it. Convert
  to an explicit stack when the input can be long.
- Prefer `long` for running sums that can exceed `int`.
