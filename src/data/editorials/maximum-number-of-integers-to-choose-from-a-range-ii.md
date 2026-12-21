Choose as many distinct integers from `[1, n]` as possible, avoiding `banned`, with total at most `maxSum`. Here `n` can be `10^9` and `maxSum` up to `10^15`, so iterating the range is impossible; only the `10^5` banned values break the range into pieces, and each piece must be summarized arithmetically.

## The key observation

The allowed numbers form maximal gaps between consecutive banned values (with sentinels `0` and `n+1`). Inside a gap `(a, b)` the available values are `a+1, ..., b-1`, and if you take `t` of them, the cheapest choice is the smallest `t`, with sum `(a+1 + a+t) * t / 2`. Moreover, taking the globally smallest available numbers is optimal: if a solution uses a larger number while a smaller allowed one is free, swapping them keeps the count and cannot increase the sum. So process gaps left to right, spend the remaining budget greedily, and binary search how many fit in each gap.

## Approach

- Build `ban = sorted(set(banned + [0, n+1]))`.
- For each consecutive pair `(a, b)`, the gap holds `b - a - 1` candidates.
- Binary search the largest `t` in `[0, b-a-1]` whose arithmetic-series sum fits the remaining `maxSum`.
- Add `t` to the answer, subtract the sum, and stop early once the budget is exhausted.

```text
ban = sorted(unique(banned + [0, n + 1]))
ans = 0
for (a, b) in consecutive pairs of ban:
    lo = 0
    hi = b - a - 1
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if (a + 1 + a + mid) * mid // 2 <= maxSum:
            lo = mid
        else:
            hi = mid - 1
    ans += lo
    maxSum -= (a + 1 + a + lo) * lo // 2
    if maxSum <= 0:
        break
return ans
```

The exchange argument shows that some optimal solution consists of a prefix of the allowed numbers in increasing order, so the count is determined by how far down that list the budget reaches. Within one gap the sum of the `t` smallest values strictly increases with `t`, so the binary search finds exactly the largest affordable `t`; taking fewer would waste budget, taking more would exceed it. Subtracting the exact sum leaves the true remainder for later gaps, and because gaps are processed in increasing value order, no later gap contains a value cheaper than one already skipped. Hence the accumulated count is maximal.

## Complexity

- **Time:** `O(b log b + b log n)` for sorting and one binary search per gap, where `b = banned.length`.
- **Space:** `O(b)` for the sorted set.

## Edge cases

- Every value banned: all gaps are empty, answer `0`.
- `maxSum` too small for the smallest allowed value: binary search returns `0` in each gap, answer `0`.
- `maxSum` large enough for everything: answer is `n` minus the distinct banned values in `[1, n]`.
- Duplicate banned values: the set removes them before gaps are formed.
- `banned` already containing `0` or `n+1`: deduplication keeps each sentinel once.
- Sums exceed 32 bits (`maxSum` up to `10^15`): use 64-bit arithmetic, and multiply before dividing by 2.
