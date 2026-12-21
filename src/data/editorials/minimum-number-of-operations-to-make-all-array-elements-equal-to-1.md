You are given an array of positive integers, and one operation replaces either of two adjacent elements with their gcd. The task is to make every element `1` with as few operations as possible, or report `-1`. With `n <= 50` a search over operation sequences is hopeless - the state space explodes - and even greedy gcd-taking needs an argument about which elements should be merged first. The useful structure is that a gcd operation only ever merges information from a contiguous block of the original array.

## The key observation

The first `1` must be produced by collapsing some contiguous subarray whose gcd is `1`: a value formed at a position is the gcd of a contiguous set of original elements, and collapsing a block of length `L` into one value takes at least `L - 1` operations, since each operation merges one adjacent pair. Once a single `1` exists, every other element becomes `1` with exactly one more operation by taking its gcd with a neighboring `1`. So the total for a block of length `L` is `(L - 1) + (n - 1)`.

If a `1` is already present, the answer is simply `n - count(1)`. Otherwise the problem reduces to finding the shortest subarray with gcd `1`.

## Approach

The reference solution scans every left endpoint `i` and extends `j` to the right while maintaining the running gcd `g = gcd(nums[i..j])`. A subarray's gcd is non-increasing as the subarray grows, so the first `j` where `g == 1` is the shortest gcd-`1` block starting at `i`; every later `j` is longer and useless. It records the minimum length over all `i` and returns `n + best - 2`, or `-1` when no subarray ever reaches gcd `1` - which happens exactly when the gcd of the whole array exceeds `1`.

```text
cnt = count of 1s in nums
if cnt > 0: return n - cnt
best = n + 1
for i from 0 to n-1:
    g = 0
    for j from i to n-1:
        g = gcd(g, nums[j])
        if g == 1: best = min(best, j - i + 1)
if best > n: return -1
return (best - 1) + (n - 1)
```

The lower bound matches the construction: producing the first `1` from `L` originals costs at least `L - 1` merges, and afterwards each of the other `n - 1` elements needs at least one operation, since a single operation can turn at most one element into `1`. The scan finds the smallest such `L`, and that block can be collapsed and the `1` spread outward one neighbor at a time, so the bound is attained.

## Complexity

- **Time:** `O(n^2 log V)` - `O(n^2)` subarray extensions, each gcd costing `O(log V)` for values up to `10^6`.
- **Space:** `O(1)` extra.

## Edge cases

- Already contains a `1` (or several): answer `n - count(1)`, no merging needed.
- All elements already `1`: `0`.
- No subarray has gcd `1` (for example `[2,10,6,14]`): `-1`.
- `n = 2`: either the pair's gcd is `1` (one merge plus one spread) or impossible.
- A subarray of length `n` with gcd `1` still costs `2n - 2` by the formula.
