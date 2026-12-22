`nums` is a permutation, `locked` marks frozen positions, and a swap is allowed only between two adjacent unlocked positions. You may unlock at most `k` positions, permanently, and want the minimum total operations (swaps plus unlocks) that sorts the array, or -1. With `n` up to 2000, trying unlock subsets is exponential. The useful structure is that the permutation splits into independent blocks that are closed under their values.

## The key observation

Two costs are independent and additive.

First, every adjacent swap removes at most one inversion, so at least `inv` swaps are needed, where `inv` is the inversion count; bubble sort attains it once the needed positions are unlocked.

Second, call `[j..i]` a block when the prefix through `i` contains exactly the values `1..i+1` (equivalently the running maximum equals `i+1`). Nothing can cross a locked index, so if a locked index sits inside a block of length greater than one, the block's values would have to be split across an immovable wall - impossible, because the block has no proper closed prefix. Every locked index in such a block must therefore be unlocked. Conversely, unlocking exactly them makes each block fully movable, and bubble sort finishes in `inv` swaps.

## Approach

Count inversions with a Fenwick tree over values. Then scan once, maintaining the running maximum and the start `j` of the current block; when the maximum equals `i+1`, add the number of locked positions in `[j..i]` (when `i > j`) and move `j` to `i+1`. If the locked total exceeds `k`, return -1; otherwise return locked total plus inversions.

```text
inv = inversion count of nums
cnt = 0; start = 0; mx = 0
for i in 0 .. n-1:
    mx = max(mx, nums[i])
    if mx == i+1:
        if i > start: cnt += sum(locked[start..i])
        start = i+1
if cnt > k: return -1
return cnt + inv
```

The blocks partition the array and are value-closed, so sorting each independently sorts everything. The lower bound `inv + cnt` is met exactly by unlocking those `cnt` positions and running adjacent swaps, so the result is minimal.

## Complexity

- **Time:** `O(n log n)` for the Fenwick inversion count, `O(n)` for the block scan.
- **Space:** `O(n)` for the tree and arrays.

## Edge cases

- Already sorted: no inversions and only singleton blocks, so the answer is 0.
- `k = 0` with a locked index inside a mixed block: -1.
- `n = 1`: one singleton block, answer 0.
- Several blocks: their locked counts add up, and the total must fit in `k`.
