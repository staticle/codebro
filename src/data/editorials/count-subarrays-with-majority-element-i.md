Count subarrays in which `target` appears strictly more than half the time. The `n <= 1000` constraint is the whole story: about half a million subarrays is well within a quadratic scan, and the reference solution simply does that scan.

## The key observation

Majority is a property of the window itself, not of the array's global prefix sums - a subarray of length `k` is good exactly when its count of `target` exceeds `k / 2`. So there is nothing to precompute: fix the left end and extend the right end while maintaining the count of `target`, checking the condition at every step in constant time.

## Approach

1. For each start `i`, walk `j` from `i` to the end.
2. Maintain `cnt`, the number of `target` occurrences in `nums[i..j]`.
3. Whenever `2 * cnt > j - i + 1`, the window has a strict majority of `target`: increment the answer.

```text
ans = 0
for i = 0 .. n-1:
    cnt = 0
    for j = i .. n-1:
        cnt += (nums[j] == target ? 1 : 0)
        if 2 * cnt > j - i + 1:
            ans += 1
return ans
```

The invariant is that when the inner loop is at `j`, `cnt` equals the number of `target` values in the window `[i, j]`. Every subarray is therefore examined exactly once, in the iteration whose outer loop is its left end, and `2 * cnt > length` is precisely the strict-majority test - so each good subarray contributes exactly one to the answer and no bad one contributes.

## Complexity

- **Time:** $O(n^2)$, at most about $5 \times 10^5$ window checks for `n = 1000`.
- **Space:** $O(1)$.

## Edge cases

- `target` absent from `nums`: the count never rises and the answer is 0.
- All elements equal `target`: every one of the `n(n+1)/2` subarrays is good.
- Single-element windows: good exactly when that element equals `target`.
- Values up to `10^9`: only equality against `target` is tested, never compared numerically.
- The strict inequality matters - an exactly-even count is not a majority.