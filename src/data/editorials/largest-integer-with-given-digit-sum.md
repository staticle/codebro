You need the largest integer with at most `n` digits whose digit sum is exactly `s`, where `n <= 5` and `s <= 100`. The naive trap is searching downward from `10^n - 1` or enumerating digit combinations - both work at this size, but they obscure the structure. The digits of the answer are a greedy decision one at a time, and infeasibility is decided by a single inequality.

## Approach

1. If `s > 9 * n`, even the largest `n`-digit number (all nines) cannot reach the sum: return `-1`.
2. Otherwise fill digits from the most significant end: at each of the `n` positions, place `min(s, 9)` - the biggest digit that does not exceed the remaining sum.
3. Build the number as `ans = ans * 10 + x` and subtract `x` from `s`.

```text
if n * 9 < s: return -1
ans = 0
for _ in 1 .. n:
    x = min(s, 9)
    ans = ans * 10 + x
    s -= x
return ans
```

The correctness argument compares numbers through their zero-padded `n`-digit representations: an integer with at most `n` digits and digit sum `s` corresponds one-to-one with an `n`-length digit sequence summing to `s` (padding with leading zeros preserves both the value and the sum), and among fixed-length sequences, lexicographic order matches numeric order. Taking the largest feasible digit at each position is safe because any remaining sum `s' <= 9 * 9^(positions left)` stays representable: after placing `x = min(s, 9)`, the leftover `s - x` is at most `9 * (n - 1)` - either `s <= 9` and the leftover is `0`, or `x = 9` and `s - 9 <= 9n - 9` by the feasibility check. So a lexicographically maximal sequence exists and greedy produces it, and its leading zeros simply vanish when the result is read as an integer.

## Complexity

- **Time:** `O(n)`, at most five iterations.
- **Space:** `O(1)`.

## Edge cases

- `s > 9 * n`: infeasible, return `-1`, e.g. `n = 2, s = 19`.
- `s = 0`: the greedy places zeros throughout and the answer is `0`, not `-1` (`n = 5, s = 0`).
- `s` not a multiple of anything special: e.g. `n = 2, s = 9` gives `90` - the greedy front-loads a `9`, then zeros.
- Small `s` relative to `n`: `n = 5, s = 3` gives `30000`, correctly preferring a leading `3` over pushing the sum into trailing digits.
- `s = 9 * n`: every digit is a nine, e.g. `n = 5, s = 45` gives `99999`.