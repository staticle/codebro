Remove exactly one prefix - possibly empty - from `nums` so the remaining suffix is strictly increasing, with the smallest possible removed length. With `n` up to 10^5, validating every candidate prefix is quadratic, and binary searching the answer would need an `O(n)` check per step; the problem is actually local.

## The key observation

A strictly increasing suffix contains no adjacent violation `nums[i - 1] >= nums[i]`. Conversely, everything after the last violation is automatically strictly increasing. So the answer is exactly the position of the last violation.

## Approach

Scan from the right. The first adjacent pair `nums[i - 1] >= nums[i]` found gives the answer `i`; if the scan completes without a hit, the whole array is already strictly increasing and the answer is 0.

```text
for i from len(nums) - 1 down to 1:
    if nums[i - 1] >= nums[i]:
        return i
return 0
```

Let `p` be the largest index with `nums[p - 1] >= nums[p]`. The scan verified every pair to the right of `p`, so `nums[p..]` is strictly increasing and removing `p` elements works. And `p` is a lower bound: any shorter removal keeps both `nums[p - 1]` and `nums[p]`, and that single violating pair makes the suffix not strictly increasing. Hence `p` is exactly the minimum; with no violation anywhere, `0` is trivially optimal because the empty prefix leaves the already-increasing array untouched.

## Complexity

- **Time:** `O(n)` - one right-to-left pass.
- **Space:** `O(1)`.

## Edge cases

- Already strictly increasing: answer 0.
- Violation at the last position: answer `n - 1`, leaving a single element.
- Equal adjacent values are violations - the test is `>=`, not `>`.
- An all-equal array of length `n`: the answer is `n - 1`, leaving one element.
- Negative values and the full `[-10^9, 10^9]` range: only comparisons are used, no arithmetic.
- `n = 1`: the loop never runs, answer 0.
