We must find the longest subarray whose distinct values occur either `f` or `2f` times for some positive `f`, with both frequencies actually present — or that contains a single distinct value, which is balanced by definition. With `n <= 1000`, quadratic time is the intended budget; the trap is a sliding window, because balance is not preserved under extension: adding one element can turn counts `{f, 2f}` into three distinct counts or break the ratio, so neither growing nor shrinking a window is monotone.

## Approach

Fix the left endpoint `l` and sweep `r` rightward, maintaining two hash maps over the window `[l..r]`: `cnt` maps each value to its occurrence count, and `freq` maps each occurrence count to how many values have that count. When `x`'s count goes from `c` to `c + 1`, first remove `c` from `freq` (deleting the key when it hits zero), then add `c + 1`. A window is balanced exactly when `cnt` has a single key, or `freq` has exactly two keys and one is twice the other. Since the just-updated count `cur = c + 1` is always a `freq` key, checking whether `2 * cur` or `cur / 2` (when `cur` is even) is the other key covers both orders of the pair.

```text
ans = 1
for l in 0..n-1:
    cnt = empty map
    freq = empty map
    for r in l..n-1:
        c = cnt[nums[r]] or 0
        if freq[c] exists: decrement it, delete the key when it hits 0
        cnt[nums[r]] = c + 1
        freq[c + 1] += 1
        cur = c + 1
        if cnt.size == 1 or (freq.size == 2 and (freq[2*cur] > 0 or (cur even and freq[cur/2] > 0))):
            ans = max(ans, r - l + 1)
return ans
```

Correctness: every subarray is `[l..r]` for exactly one pair of endpoints, so scanning all pairs considers every window; the two maps are updated incrementally and always describe the window's count multiset exactly, since each step changes one value's count and `freq` is repaired before being extended; and the balance test is a direct transcription of the definition — a single distinct value is always balanced, otherwise the distinct counts must be exactly `{f, 2f}`, which `freq.size == 2` plus the partner check on `cur` decides precisely. `ans` takes the maximum length over all balanced windows, so it is the answer.

## Complexity

- **Time:** `O(n^2)` — `n` left endpoints times up to `n` extensions, `O(1)` amortized per step with hashing.
- **Space:** `O(n)`; the maps are bounded by the window size, and values up to `10^9` force hashing over array indexing.

## Edge cases

- `n = 1`: the single element is balanced; the answer is 1.
- All elements equal: `cnt.size == 1`, so the whole array qualifies.
- Counts like `{2, 3}`: `freq.size == 2` but no factor-of-2 partner exists, so the window is rejected.
- `cur` odd: only the `freq[2*cur]` branch can apply.
- `[1, 2, 3, 4]`: every window of length at least 2 has counts `{1, 1}` — one `freq` key — so the answer is 1.
- A single-distinct-value window is balanced by definition regardless of any `f` structure.
