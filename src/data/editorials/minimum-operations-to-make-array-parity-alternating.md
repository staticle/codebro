An array is parity alternating when adjacent elements always differ in parity, so the parity of `nums[i]` is forced by `nums[0]`'s parity and the index: there are only two valid parity patterns across the whole array. Each operation moves one element by exactly 1, which flips that element's parity and nothing else. The array holds up to `10^5` elements, and the answer has two parts: the minimum number of flips, and - among arrays reachable in exactly that many operations - the minimum possible `max - min`. The trap is treating these as one optimization and greedily minimizing the range element by element.

## The key observation

Since only parities matter, every element must satisfy `parity(nums[i] - i) == k` for one of exactly two targets, `k = 0` or `k = 1`. Elements violating the target each need exactly one operation, so the operation count is fixed per target: just count the mismatches.

## Approach

Evaluate both target patterns independently. For each mismatch, the reference nudges the value toward the interior - `+1` if it equals the global minimum `mn`, `-1` if it equals the global maximum `mx` - which keeps the adjusted extremes from growing outward. Track the running min and max of the adjusted values, then compare the two candidates: fewer operations wins, and ties are broken by the smaller range. The returned range is clamped with `max(1, b - a)` because once `n >= 2`, adjacent parities differ, so adjacent values differ and the range is at least 1.

```text
makeParityAlternating(nums):
    if length(nums) == 1: return [0, 0]
    mn, mx = min(nums), max(nums)
    f(k):
        cnt = 0; a = +inf; b = -inf
        for i, x in nums:
            if ((x - i) and 1) != k:
                cnt += 1
                if x == mn: x += 1
                else if x == mx: x -= 1
            a = min(a, x); b = max(b, x)
        return [cnt, max(1, b - a)]
    r0, r1 = f(0), f(1)
    return r0 if (r0[0], r0[1]) < (r1[0], r1[1]) else r1
```

The invariant is that within a fixed pattern `k`, the set of elements needing an operation is forced - every mismatch must move by exactly 1 - so `cnt` is the unique operation count, and among the `2^cnt` sign choices, moving the minimum up and the maximum down is optimal for the range: any other assignment moves an extreme outward or leaves it in place. Values that equal both `mn` and `mx` cannot exist for `n >= 2` without collapsing to one candidate pattern, and the length-1 case is special-cased to `[0, 0]`. Comparing `(cnt, range)` lexicographically matches the problem's two-part definition: operations first, range second.

## Complexity

- **Time:** `O(n)` - two linear passes, one per target pattern.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `nums = [7]`: length 1 is parity alternating; answer `[0, 0]`.
- `nums = [0, 2, -2]`: only index 1 mismatches the `k = 0` pattern, giving `[1, 3]`.
- `nums = [-2, -3, 1, 4]`: both patterns need 2 operations; the tie is broken by range, yielding `[2, 6]`.
- A single element that is simultaneously `mn` and `mx` never reaches the flip branch.
- Negative values: parity of `x - i` must use a two's-complement-and check, which Python's `&` handles directly.
- All elements already matching a pattern: `cnt = 0` and the range is the untouched one.