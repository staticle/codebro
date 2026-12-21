You are given two permutations of `0..n-1` and must count value triples `(x, y, z)` that appear in increasing order in both arrays. With `n` up to `10^5`, cubic enumeration is hopeless and even the quadratic "fix the middle value" version is too slow. What makes it tractable is that one array can be reduced to positions in the other: for a fixed middle value `y`, the number of triplets with that middle is (choices of `x`) times (choices of `z`), and each choice is just a count of positions on one side.

## The key observation

Let `pos[v]` be the index of value `v` in `nums2`. Scan `nums1` from left to right. When `y` arrives, the values already scanned are exactly those before `y` in `nums1`; among them, those with `pos < pos[y]` are valid `x`, and the rest are not. The values not yet scanned are exactly those after `y` in `nums1`; among them, those with `pos > pos[y]` are valid `z`. So the contribution of `y` is `left * right`, where `left` and `right` are dynamic prefix and suffix counts over `pos` - the classic job for a Fenwick tree.

## Approach

Build `pos` (1-based), then sweep `nums1` with a BIT over the `n` positions of `nums2`:

- `left = bit.query(p)` - inserted values with position `<= p` (none is at `p` yet, so `< p`).
- `seen = bit.query(n)` - all values before `y` in `nums1`.
- `right = (n - p) - (seen - left)` - positions after `p` in `nums2` that have not been inserted, i.e. values after `y` in `nums1` and after `y` in `nums2`.
- Add `left * right`, then `bit.update(p, 1)`.

```text
pos[v] = 1-based index of v in nums2
bit = Fenwick tree over 1..n
ans = 0
for v in nums1:
    p = pos[v]
    left = bit.query(p)
    seen = bit.query(n)
    right = (n - p) - (seen - left)
    ans += left * right
    bit.update(p, 1)
return ans
```

The invariant is that when `y` is processed, the tree holds exactly the values before `y` in `nums1`. Hence `left` counts `x` before `y` in both arrays, and `right` counts `z` after `y` in both. Every pair of such `x` and `z` forms exactly one good triplet whose `nums1`-middle is `y`, and every good triplet has exactly one `nums1`-middle, so summing the products counts each triplet exactly once.

## Complexity

- **Time:** `O(n log n)` - `n` iterations with two prefix queries and one update each.
- **Space:** `O(n)` for the tree and the position map.

## Edge cases

- `n = 3` with identical permutations: one triplet.
- Reversed order: every triplet is decreasing in the second array, returns 0.
- The answer can be `C(n, 3) ~ 1.7 * 10^14` for `n = 10^5`, which fits a 64-bit integer (and is below `2^53` in JavaScript) - do not accumulate in 32 bits.
- Both inputs are full permutations, so there are no duplicates; the position map covers every value.
