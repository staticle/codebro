A subarray of length `k` has power equal to its maximum only when it is sorted ascending and consecutive - that is, when it reads `x, x+1, ..., x+k-1` - and `-1` otherwise. We must report the power of all `n-k+1` windows, with `n` up to `10^5`. The naive trap is checking every window from scratch: verifying `k` elements per window costs `O(nk)`, and with `k` close to `n` that is `10^10` comparisons. The useful structure is local: the condition depends only on adjacent pairs, and neighbouring windows share almost all their elements.

## The key observation

For each position `i` let `f[i]` be the length of the longest run of consecutive increasing values ending at `i`: `f[i] = f[i-1] + 1` when `nums[i] == nums[i-1] + 1`, else `1`. A window of size `k` ending at `i` is exactly `x, x+1, ..., x+k-1` - hence sorted and consecutive - exactly when `f[i] >= k`. Since it is ascending, its maximum is its last element, `nums[i]`.

## Approach

One left-to-right pass computes `f`. A second pass over the window ends `i = k-1 ... n-1` emits `nums[i]` when `f[i] >= k` and `-1` otherwise. Each window is decided in `O(1)`, and no window is ever inspected element by element.

```text
f[0] = 1
for i in 1..n-1:
    f[i] = f[i-1] + 1 if nums[i] == nums[i-1] + 1 else 1
ans = []
for i in k-1..n-1:
    ans.push(f[i] >= k ? nums[i] : -1)
return ans
```

Invariant: after the first pass, `f[i]` is the length of the maximal ascending consecutive run ending at `i` - by induction, either `nums[i]` extends the run ending at `i-1` or a new run of length 1 starts. For the window `[i-k+1, i]`: if `f[i] >= k`, the last `k` elements are consecutive increasing, so the window is sorted ascending and consecutive, with maximum `nums[i]`. If the window is sorted ascending and consecutive, every adjacent difference inside it is 1, so the run ending at `i` has length at least `k`, i.e. `f[i] >= k`. The emitted value is therefore exactly the power.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(n)` for `f`; the second pass can be merged into the first to use `O(1)` extra space.

## Edge cases

- `k = 1`: every single element is trivially consecutive, `f[i] >= 1` always holds, so the answer is `nums` itself.
- `k = n`: exactly one window; the answer is `nums[n-1]` if the whole array is consecutive increasing, else `-1`.
- Duplicates break the run: `[2,2,2,2,2]` with `k = 4` gives all `-1`.
- A window that is consecutive but descending such as `[4,3,2]` is rejected, because the run test only follows `+1` steps.
- Elements are positive, so `-1` is an unambiguous sentinel.
- Indices before `k-1` are never window ends and are never emitted.
