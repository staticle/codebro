For every window of `k` consecutive days, sum the calories and adjust a score: subtract one point if the sum is below `lower`, add one if it is above `upper`, otherwise leave it unchanged. Return the final score, which may be negative. The window count is `n - k + 1`; with `n` up to `10^5`, the naive trap is summing each window from scratch, which is `O(nk)` and degenerates to `10^10` operations when `k` is large.

## The key observation

Consecutive window sums differ by one element in and one element out, and any window sum can be read from a prefix-sum array in constant time: `sum(calories[i..i+k-1]) = s[i+k] - s[i]`. Build the prefix array once, then each window costs two lookups.

## Approach

The reference solution (Java) is:

- Allocate `s` of length `n + 1` with `s[0] = 0`, then fill `s[i + 1] = s[i] + calories[i]`.
- For `i` from `0` to `n - k`, compute `t = s[i + k] - s[i]`.
- If `t < lower`, decrement the answer; else if `t > upper`, increment it.
- Return the answer.

```text
s[0] = 0
for i in 0..n-1:
    s[i + 1] = s[i] + calories[i]

ans = 0
for i in 0..n-k:
    t = s[i + k] - s[i]
    if t < lower: ans -= 1
    else if t > upper: ans += 1
return ans
```

Using `elif` matters: `lower <= upper` is guaranteed, so a sum can never be both below `lower` and above `upper`, but writing two independent `if`s would still be harmless - the `elif` simply mirrors the three-way description of the scoring. An equivalent solution slides a running sum, adding `calories[i + k - 1]` and removing `calories[i - 1]`; the prefix array trades the same `O(n)` work for clearer indexing.

By induction on `i`, `s[i]` equals the sum of the first `i` calories, so `s[i + k] - s[i]` is exactly the total for the `k` days starting at `i`. The loop visits every start index `0 <= i <= n - k`, i.e. every length-`k` window exactly once, and applies the scoring rule to each. The score is a sum of independent `-1/0/+1` contributions, so the final value is the total points, and the order of accumulation is irrelevant.

## Complexity

- **Time:** `O(n)` - one pass to build the prefix array and one pass over the windows.
- **Space:** `O(n)` for the prefix array (`O(1)` extra if a sliding sum is used instead).

## Edge cases

- `k = n` - exactly one window, so the answer is `-1`, `0` or `1`.
- `k = 1` - each day is scored on its own.
- `lower = upper` - a window equal to that value is neutral; only strict comparisons score.
- All-zero calories with `lower = 0` - nothing scores, since `0` is not below `lower`.
- Negative totals are expected; the answer is not clamped at zero.
