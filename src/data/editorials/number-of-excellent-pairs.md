Count ordered pairs of numbers `(a, b)`, both present in `nums`, with `popcount(a OR b) + popcount(a AND b) >= k`. With up to `10^5` values, enumerating pairs is `10^10` operations - the naive trap - and storing the pairs themselves is impossible. The key is to simplify the score before counting anything.

## The key observation

Look at one bit. If it is set in both numbers, it contributes 1 to `a OR b` and 1 to `a AND b` - two to the score. If it is set in exactly one number, it contributes 1 (to the OR) and 0. If in neither, nothing. In every case the contribution equals the number of the two numbers that have that bit set. Summing over all bits:

`popcount(a OR b) + popcount(a AND b) = popcount(a) + popcount(b)`

So the condition is simply `popcount(a) + popcount(b) >= k`. Also, a pair is defined by values, not indices: `(1, 2)` from positions `(0, 1)` and from `(0, 3)` is the same pair, and `(a, a)` is allowed if `a` occurs at least once. Deduplicate first, then bucket values by popcount.

## Approach

- `s = set(nums)`, and `cnt[t]` = number of distinct values with `t` set bits.
- For each distinct `v` with `t = popcount(v)`, add `cnt[i]` for every bucket `i` with `t + i >= k`.
- Accumulate in a 64-bit integer.

```text
s = set(nums)
cnt = map from popcount(v) to count, filled from s
ans = 0
for v in s:
    t = popcount(v)
    for i in keys(cnt):
        if t + i >= k:
            ans += cnt[i]
return ans
```

Each ordered pair of distinct values is visited exactly once: the outer loop fixes the first component and the inner loop counts all second components with a large enough popcount. Iterating over buckets instead of values keeps the inner work at at most 31 steps (values are below `2^30`), so the total is linear in the input plus a small constant per distinct value.

## Complexity

- **Time:** `O(n + d * B)` where `d` is the number of distinct values and `B <= 31` the popcount range - effectively `O(n)`.
- **Space:** `O(d)` for the set and the buckets.

## Edge cases

- Duplicates in `nums`: removed; one occurrence of `v` is enough for `(v, v)` to count.
- `k = 1`: every ordered pair of present values qualifies, including `(v, v)`, so the answer is `d^2`.
- `k` larger than the two largest popcounts combined: answer `0`.
- A single distinct value: `1` if `2 * popcount(v) >= k`, otherwise `0`.
- The answer can reach `(10^5)^2 = 10^10`, so it must be 64-bit - the Java reference returns `long`.
