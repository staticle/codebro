A square streak is a subsequence that, once sorted, reads `x, x^2, x^4, ...` with at least two elements; return the length of the longest one in `nums`, or `-1`. The definition is about the sorted subsequence, so order in the original array is irrelevant - this is really a question about the set of values. The naive trap is an $O(n^2)$ DP that checks every pair, or generating chains only from values that are perfect squares, which misses the start of every chain.

## The key observation

The relation "next element is the square of the previous" forms chains in the value set. If `x` is present, its successor can only be `x * x`, and that is either present or not - no choice is involved. So a hash set of the values is enough to walk any chain: start at `x`, repeatedly replace `x` by `x * x` while it is in the set, and count the steps.

## Approach

Put every value in a set. For each value `x` in `nums`, walk the chain and record its length `t`; keep the best `t` that is at least 2. The reference does exactly this (the Java and C++ versions use 64-bit sets since squaring can exceed 32 bits).

```text
s = set(nums)
ans = -1
for x in nums:
    t = 0
    while x in s:
        x = x * x
        t += 1
    if t > 1:
        ans = max(ans, t)
return ans
```

For a given start `x`, the loop enumerates `x, x^2, x^4, ...` and stops at the first missing value, so `t` is exactly the length of the longest square streak whose smallest element is `x`. Every square streak, sorted, is such a chain from its smallest element, so the maximum over all starts is the longest streak. Starting from a value that is itself a square merely counts a suffix of a chain; that can only underestimate, never overestimate, so the maximum stays correct. Duplicates in `nums` cause repeated walks but do not change the result.

## Complexity

- **Time:** $O(n)$ expected - set construction plus chain walks; since values are at most $10^5$, a chain has at most 5 elements ($2, 4, 16, 256, 65536$), so the walks are constant length.
- **Space:** $O(n)$ - the set of values.

## Edge cases

- No streak (e.g. `[2,3,5,6,7]`): returns `-1`.
- A two-element streak `[2,4]`: returns 2, the minimum allowed length.
- Duplicates: the set collapses them and the answer is unchanged.
- Value 1: excluded by the constraints; if it were present, $1^2 = 1$ would loop forever, so the `nums[i] >= 2` guarantee is what makes the walk terminate.
- Large squares: $65536^2 \approx 4.3 \cdot 10^9$ overflows 32-bit, so typed languages must use 64-bit integers for the running value (the set lookup simply fails for values above the input range).
- Chains of length 1 (a value whose square is absent): ignored because `t > 1` is required.
