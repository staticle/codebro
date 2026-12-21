For every window of size `k` in `nums`, the beauty is the `x`-th smallest negative element, or `0` when the window has fewer than `x` negatives. With `n` up to $10^5$ but every value confined to `[-50, 50]`, the trap is reaching for a general order-statistics structure: sorting each window is $O(n k \log k)$, and a heap with lazy deletion still costs $O(nk)$ in the worst case. The bounded value range is the whole point - a 101-bucket frequency table answers each query with a fixed 50-step scan.

## Approach

Map each value `v` to bucket `v + 50`, so indices `0..49` hold the negatives in increasing order (`-50` first) and `50..100` hold zero and positives. Initialize the counts for the first window, slide by adding the entering element and removing the leaving one, and compute the beauty from the buckets: accumulate counts from index `0` upward and return `i - 50` as soon as the running total reaches `x`. If the loop finishes before that, there are fewer than `x` negatives and the answer is `0`.

```text
cnt = [0] * 101
for v in nums[0 .. k - 1]:
    cnt[v + 50] += 1

beauty():
    seen = 0
    for i in 0 .. 49:
        seen += cnt[i]
        if seen >= x:
            return i - 50
    return 0

ans = [beauty()]
for i in k .. n - 1:
    cnt[nums[i] + 50] += 1
    cnt[nums[i - k] + 50] -= 1
    ans.append(beauty())
return ans
```

The invariant is that `cnt` is exactly the multiset of the current window: it starts as the first `k` elements, and each slide adds the entering element and removes the one that falls out. Scanning bucket indices in increasing order visits the negative values from `-50` to `-1`, so the first index where the prefix count reaches `x` is precisely the `x`-th smallest negative. Stopping the scan at index `49` is what excludes zero and positives - they can never be the beauty - and an unfinished scan means fewer than `x` negatives exist, which is the `0` case.

## Complexity

- **Time:** `O(50 * (n - k + 1)) = O(n)` - the scan is over a constant number of buckets.
- **Space:** `O(101)` for the counts, plus the `O(n - k + 1)` output.

## Edge cases

- `k = n`: exactly one window.
- A window with no negatives: the scan never reaches `x`, returning `0`.
- A window with exactly `x` negatives: the last negative is returned.
- Duplicate values: counts handle multiplicity, unlike a set.
- `x = 1` returns the smallest negative; `x = k` can only be satisfied when every element is negative.
- Boundary values `-50` and `50` map to bucket `0` and `100`, both inside the array.
