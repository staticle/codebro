You are given an integer array `nums`. You may delete any number of elements (but not all of them), then pick a subarray of what remains whose elements are all unique, and you want the largest possible sum. With `n <= 100` and values in `[-100, 100]`, the tempting move is a sliding-window scan for the longest unique window, but that solves a different problem: deletion is allowed, so the kept elements only need to appear in order, not contiguously in the original array. A window-based solution misses cases like `[1, 2, -1, -2, 1, 0, -1]`, where the best choice scatters values across the array.

## The key observation

Deleting everything between two kept indices makes them adjacent, so any subsequence with distinct values can become a subarray. The problem is really "pick a non-empty subset of indices with pairwise distinct values and maximize the sum". Every distinct non-negative value can be taken at once, since order is preserved by deletion, and a negative value only lowers the sum, so it is never worth taking while something non-negative is available. Zero is free to include. If every element is negative, the best selection is the single largest one.

## Approach

The reference solution implements exactly this:

- Compute `mx = max(nums)`. If `mx <= 0`, return `mx` - the best selection is one element.
- Otherwise walk left to right with a set `seen`. Skip any `x < 0` and any `x` already in `seen`; otherwise add `x` to the running sum and to `seen`.
- Return the sum.

```text
mx = max(nums)
if mx <= 0:
    return mx
ans = 0
seen = empty set
for x in nums:
    if x < 0 or x in seen:
        continue
    ans += x
    seen.add(x)
return ans
```

The invariant is that after each iteration `seen` holds exactly the distinct non-negative values in the processed prefix and `ans` is their sum. Adding `x` only when it is non-negative and new preserves distinctness and the set-sum relationship; duplicates and negatives are skipped without changing either. At the end `ans` is the sum of all distinct non-negative values, and no feasible selection can beat it: values must be distinct, positives can appear once each, zero adds nothing, and a negative can only reduce the total. When `mx <= 0`, every non-empty selection sums to at most `mx`, and keeping only the maximum element attains it - including the all-zero case, where `mx = 0`.

## Complexity

- **Time:** `O(n)` - one pass over `nums`, with `O(1)` average set operations.
- **Space:** `O(n)` for the set, which holds at most the distinct values.

## Edge cases

- All elements negative: returns the maximum (least negative) element.
- A single element: returned directly, positive or negative.
- All zeros: `mx = 0`, returns 0.
- Mixed positives and zeros: zero is added once but contributes nothing.
- Duplicate positives: counted once.
- `[-2, -1]`: returns `-1`, not `-3`.
