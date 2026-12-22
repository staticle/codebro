Count subarrays in which every element lies between `minK` and `maxK` inclusive. With `n` up to `10^5`, enumerating all subarrays is `O(n^2)` and too slow, and the usual trick for the stricter "fixed bounds" problem - remembering the last positions of `minK` and `maxK` - is unnecessary here because a loose-bound subarray does not have to contain either bound.

## The key observation

Elements outside `[minK, maxK]` are walls: no valid subarray may cross one. Valid subarrays are exactly the subarrays of maximal in-range runs. Counting online, if the current run starts at `l`, then a right endpoint `r` inside it closes exactly `r - l + 1` valid subarrays - one per possible left endpoint.

## Approach

- Keep `l = 0` (start of the current run) and `ans = 0`.
- For each index `r` with value `x`:
  - If `x < minK` or `x > maxK`, nothing crossing `r` is valid, so set `l = r + 1`.
  - Otherwise add `r - l + 1`.
- Return `ans`.

```text
ans = 0
l = 0
for r, x in nums:
    if x < minK or x > maxK:
        l = r + 1
    else:
        ans += r - l + 1
return ans
```

The invariant is that `[l, r]` is the longest in-range run ending at `r` (empty right after a wall). Every valid subarray ending at `r` must start at some index in `l..r`, giving `r - l + 1` of them, and each subarray is counted exactly once at its right endpoint. A wall resets the run because any subarray containing it violates the bounds.

## Complexity

- **Time:** `O(n)` - one pass, each index enters and leaves the run view once.
- **Space:** `O(1)` extra.

## Edge cases

- `minK == maxK`: only elements equal to that value count.
- All elements outside the range: the answer is 0.
- One long run: the answer is `n(n+1)/2`, which exceeds 32-bit range at `n = 10^5`, so accumulate in 64 bits.
- Alternating walls and valid elements: each run contributes independently.
- Single-element runs: each in-range element alone contributes 1.
