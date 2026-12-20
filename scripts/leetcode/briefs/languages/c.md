## C

- Shape: a **plain function**, not a method — exactly as the starter template
  shows. No `main`.
- The harness includes the usual headers (`stdlib.h`, `string.h`, `stdbool.h`,
  ...). Include nothing.
- LeetCode's out-parameter convention is part of the signature: an array
  parameter arrives with its size (`int* nums, int numsSize`), an array return
  sets `int* returnSize`, and a matrix return also sets `int** returnColumnSizes`
  with one entry per row. Follow the template exactly.
- Allocate returned arrays with `malloc`. Never return a pointer to a local.
- An empty result still needs `*returnSize = 0`; `NULL` is only valid for a
  pointer or a zero-length array.
- Watch for overflow: use `long long` for sums.
