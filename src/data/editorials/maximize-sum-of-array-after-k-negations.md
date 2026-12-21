We are allowed exactly `k` sign flips, the same index may be flipped repeatedly, and we want the largest possible final sum. The constraint that shapes the solution is the tiny value range: `-100 <= nums[i] <= 100` while `n` and `k` both reach `10^4`. The naive trap is to re-sort after every single flip, or to flip the `k` most negative entries and forget that unused flips must still be spent - an odd leftover forces one more flip, and spending it on a zero or on the smallest absolute value is very different from spending it on a large positive.

## Approach

Count occurrences in a bucket array over `[-100, 100]` instead of sorting. Then:

1. Walk `x` from `-100` to `-1`. If `cnt[x] > 0`, flip `m = min(cnt[x], k)` copies: `cnt[x] -= m`, `cnt[-x] += m`, `k -= m`. Stop when `k` is exhausted. Flipping the most negative values first is optimal because each flip of `x < 0` adds `-2x` to the sum, the largest gain available.
2. After all negatives are gone, if `k` is odd and `cnt[0] == 0`, one flip of the smallest positive value remains. Scan `x` from `1` to `100`, and on the first non-empty bucket move one copy from `x` to `-x`.
3. Return the sum of `x * cnt[x]` over all buckets.

If `cnt[0] > 0`, leftover flips are free: flip zero back and forth. If `k` is even, flip any element twice.

```text
largestSumAfterKNegations(nums, k):
    cnt = Counter(nums)
    for x = -100 .. -1:
        if cnt[x] > 0:
            m = min(cnt[x], k)
            cnt[x] -= m
            cnt[-x] += m
            k -= m
            if k == 0: break
    if k is odd and cnt[0] == 0:
        for x = 1 .. 100:
            if cnt[x] > 0:
                cnt[x] -= 1
                cnt[-x] += 1
                break
    return sum(x * cnt[x])
```

Correctness: while a negative value exists and flips remain, flipping it strictly increases the sum and is the best single flip (the gain $-2x$ is maximal for the most negative $x$); after that no flip can increase the sum. With no negatives left, an even number of leftover flips cancels in pairs; an odd number changes exactly one value's sign, so we pick the smallest absolute value - zero, if present, costs nothing. The bucket scan implements exactly these choices, and the final sum is the array's sum by construction.

## Complexity

- **Time:** `O(n + 201)` - counting is linear, the bucket scans run over a fixed range; effectively `O(n)`.
- **Space:** `O(201)` = `O(1)` for the bucket array.

## Edge cases

- `k` larger than the count of negatives: the remainder is spent as described.
- A zero in the array absorbs any leftover flips.
- All elements negative and `k >= n`: everything becomes positive.
- Duplicate values are handled by the bucket counts.
- Odd `k` with no zero: the smallest positive value is flipped, even if it is large.
