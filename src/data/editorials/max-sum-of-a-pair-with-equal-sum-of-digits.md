Choose two different indices whose numbers have the same digit sum and maximize their sum; return `-1` if no such pair exists. `n` reaches `10^5` and values reach `10^9`, so the naive trap - checking all `O(n^2)` pairs - is far too slow. What saves us is that a number's digit sum is a small key: at most `81` for values up to `10^9`.

## The key observation

For a fixed digit sum, only the largest number seen so far matters: any other partner would give a smaller sum. So one pass that keeps the best value per digit sum is enough.

## Approach

- Keep an array `best` of size 100, initialized to 0 (values are positive, so 0 is a safe "empty" sentinel).
- For each value `v`, compute its digit sum `s`.
- If `best[s] > 0`, a partner exists: update `ans = max(ans, best[s] + v)`.
- Then update `best[s] = max(best[s], v)`.

```text
best = [0] * 100
ans = -1
for v in nums:
    s = 0
    for y = v; y > 0; y //= 10:
        s += y % 10
    if best[s] > 0:
        ans = max(ans, best[s] + v)
    best[s] = max(best[s], v)
return ans
```

Invariant: after processing a prefix, `best[s]` is the largest value in that prefix with digit sum `s`. For the current `v`, the best pair ending at `v` pairs it with exactly that stored value, and the indices are distinct because the stored one is earlier in the array. The check must come before the update - updating first would allow pairing `v` with itself. Taking the maximum over all `v` considers every pair once, at the moment its later element is processed, so `ans` is the global maximum, and it stays `-1` when no digit sum repeats.

## Complexity

- **Time:** `O(n * d)` with `d <= 10` digits, i.e. `O(n)`.
- **Space:** `O(1)` - 100 buckets.

## Edge cases

- No two values share a digit sum: `-1` (e.g. `[10, 12, 19, 14]`).
- A single element: `-1`.
- Duplicate values: they share a digit sum and are paired normally.
- Digit sum `81` (`999999999`) still fits in the 100 buckets.
- `[18, 43, 36, 13, 7]`: `18 + 36 = 54`.
