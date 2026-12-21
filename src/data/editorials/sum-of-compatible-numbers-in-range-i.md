A positive integer `x` is compatible with `n` when it lies within `k` of `n` and shares no set bit with it: `abs(n - x) <= k` and `(n & x) == 0`. The window condition pins the candidates to a narrow range, so the trap is not speed but the bounds - the range is one-sided (`x` must be at least 1 even when `n - k <= 0`) - and assuming `x = n` can ever qualify.

## Approach

Iterate `x` over `[max(1, n - k), n + k]`, test `n & x == 0`, and sum the survivors.

```text
ans = 0
for x from max(1, n - k) to n + k:
    if (n & x) == 0:
        ans += x
return ans
```

The distance condition `abs(n - x) <= k` holds exactly for `x` in `[n - k, n + k]`, and positivity clips the lower end to 1, so the loop covers every candidate exactly once. The bitwise test is the second condition verbatim: `n & x == 0` means no bit is set in both numbers. Each accepted `x` is added once, so the total is exactly the sum of compatible integers, with no candidate skipped or double-counted.

## Complexity

- **Time:** `O(k)` - one test per integer in the window, which holds `2k + 1` values.
- **Space:** `O(1)`.

## Edge cases

- `n - k <= 0`: start at 1; small positive `x` are still candidates.
- `k = 0`: the window is just `{n}`, and `n & n = n`, so the answer is 0 for `n >= 1`.
- No compatible `x` at all (e.g. `n = 5, k = 1`, where 4, 5, 6 all share a bit with 5): 0.
- `x` values above `n` with zero bits where `n` has ones qualify freely (e.g. `n = 2, k = 3` accepts 4 and 5).
- `x = n` never qualifies, since `n & n = n` for positive `n`.
