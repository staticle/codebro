Find the largest sum of a contiguous subarray whose length is a multiple of `k`, with up to 2 * 10^5 values of either sign. A sliding window is the classic trap: it only works cleanly for a fixed window length, and here there are `n / k` possible lengths and negative values break any greedy shrink. Enumerating all lengths and starts is O(n^2). Also, answering 0 for an all-negative array is wrong - the subarray must be non-empty and its length must be a multiple of `k`.

## The key observation

Let `s[i]` be the sum of the first `i` elements. The subarray `(j, i]` has sum `s[i] - s[j]` and its length `i - j` is divisible by `k` exactly when `i` and `j` have the same remainder modulo `k`. So for each remainder class we only ever need the smallest prefix sum seen so far in that class: the best subarray ending at `i` pairs `s[i]` with that minimum.

## Approach

The reference walks the array once, keeping a prefix sum `s` and an array `f` of size `k`. It indexes `f` by `(length - 1) mod k`: `f[r]` holds the minimum prefix sum among prefix lengths `j` with `(j - 1) mod k == r`. The empty prefix has length 0, so it lives at `f[k - 1] = 0`; the other entries start at infinity. At index `i` (0-based) the current prefix length is `i + 1`, so a prefix closing a divisible-length subarray must satisfy `j mod k == (i + 1) mod k`, which is exactly the class stored at `i mod k`. Query, then insert the current prefix into the same class.

```text
f = [inf] * k
ans = -inf
s = 0
f[k - 1] = 0
for i, x in enumerate(nums):
    s += x
    ans = max(ans, s - f[i % k])
    f[i % k] = min(f[i % k], s)
return ans
```

Invariant: after handling `i`, `f[r]` is the minimum prefix sum over prefix lengths `j <= i + 1` with `(j - 1) mod k == r`, and `ans` is the maximum sum over all divisible-length subarrays ending at or before `i`. The query at `i` considers every earlier prefix `j` with `j ≡ i + 1 (mod k)`, exactly the starts that make the length a multiple of `k`; subtracting the smallest one maximizes the sum for that end. Taking the maximum over ends covers every candidate, and the infinity entries simply make impossible classes ignored.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(k)` for the prefix-minimum table.

## Edge cases

- `k = 1`: every subarray qualifies and the algorithm reduces to Kadane's algorithm.
- All values negative: the answer is the best negative sum, never 0 - the `-inf` start matters.
- `k = n`: the only candidate is the whole array.
- A single element with `k = 1`.
- Sums beyond 32 bits: use 64-bit integers.
- Equal prefix sums in one class: keeping the minimum is at least as good as any later equal value.
