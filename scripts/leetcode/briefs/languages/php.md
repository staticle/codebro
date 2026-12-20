## PHP

- Shape: `<?php function name($args) { ... }` — a **plain function**, exactly as
  the starter template shows. No class, and no closing `?>`.
- The standard library is available; write no `require`/`include`.
- Never `echo` or `print`; the harness prints the result.
- Return the declared shape exactly; an associative array where a list is
  declared is a wrong answer.
- PHP arrays are ordered maps, so a list must have keys `0..n-1` with no gaps.
  Filling only the entries you happen to touch produces `{"0":…,"2":…}` or
  `null` holes and fails. Allocate first with `array_fill(0, $n, 0)` (or
  `false`, `''`) and assign into it.
- The declared return type is not enforced. A function that falls off the end
  returns `null`, which is a wrong answer wherever an int, string or array is
  declared — make every branch return.
