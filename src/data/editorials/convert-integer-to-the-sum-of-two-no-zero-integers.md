Split `n` into `a + b` where neither decimal representation contains the digit `0`. Since `n ≤ 10^4` and a valid split is guaranteed, the simplest correct strategy is to search: try `a = 1, 2, 3, ...` and test `b = n - a`. The trap is to construct the digits of `a` and `b` directly from the digits of `n`, handling carries and borrowing around zeros - correct, but full of special cases for a problem this small. The reference avoids all of that with enumeration.

## Approach

1. Iterate `a` over the positive integers. Python's `count(1)` is an unbounded counter; C++ and Java use `for (int a = 1;; ++a)`.
2. Compute `b = n - a`.
3. Render both numbers as decimal strings, concatenate them, and look for the character `'0'`.
4. If no zero appears, both are no-zero integers and `a + b = n` by construction, so return `[a, b]`.
5. Otherwise continue with the next `a`.

Concatenating is safe: a zero in either number appears in the concatenation, and no zero can be created at the boundary.

```text
for a = 1, 2, 3, ...:
    b = n - a
    if '0' not in decimal(a) + decimal(b):
        return [a, b]
```

The test cases guarantee at least one valid pair, say $(a^*, b^*)$ with $a^* + b^* = n$ and $a^* \ge 1$. The loop enumerates every positive integer in increasing order, so it reaches $a^*$ no later than the $a^*$-th iteration. Every returned pair satisfies both requirements: the zero check passed and `b = n - a`. Hence the loop terminates with a valid answer, and the first pair it finds is as good as any other because the problem accepts any valid split.

## Complexity

- **Time:** `O(n log n)` worst case - at most `n-1` candidates, each checked in `O(log n)` digits; with `n ≤ 10^4` this is trivial.
- **Space:** `O(log n)` for the two decimal strings.

In practice the first valid `a` appears within a handful of iterations.

## Edge cases

- `n = 2` returns `[1,1]`.
- `n = 11` returns `[2,9]`.
- `n = 10` returns `[1,9]`.
- `b` stays positive: the loop never reaches `a = n` before finding a valid pair, because `b = 0` contains a zero.
- A candidate `a` containing zero is rejected even if `b` is clean, e.g. `a = 10`.
- Digits `1..9` are all fine; only `'0'` is forbidden.
