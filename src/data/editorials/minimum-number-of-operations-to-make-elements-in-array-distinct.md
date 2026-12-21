An operation deletes the first three elements, or everything left when fewer than three remain. We need the minimum number of operations after which the remaining array - possibly empty - has all elements distinct. With `n <= 100`, even simulating every number of operations is cheap, but the interesting part is characterizing the optimum. The naive trap is to delete while a duplicate is visible at the front: a duplicate buried later forces just as many deletions, and front-based greedy reasoning gets the boundary cases wrong.

## The key observation

After `k` operations exactly the prefix of length `min(3k, n)` is gone, so the remaining array is the suffix starting at `3k`. That suffix is distinct iff it contains no duplicate pair. Let `i` be the largest index whose value also appears somewhere to its right. Any `k` with `3k <= i` leaves both copies of that pair, so it fails; any `k` with `3k > i` removes the earlier copy of every duplicate, so it succeeds. The minimum is `i // 3 + 1`, or `0` when no duplicate exists.

## Approach

Scan from the right, remembering values in a set. The first index already in the set is the largest `i` with a later duplicate; return `i // 3 + 1` immediately. If the scan finishes, the array is already distinct.

```text
seen = empty set
for i from n - 1 down to 0:
    if nums[i] in seen:
        return i // 3 + 1
    seen.add(nums[i])
return 0
```

When index `i` is examined, the set holds exactly the values of `nums[i+1..n-1]`, so a hit identifies a position that repeats later. Scanning right to left makes the first hit the maximum such `i`. For `k = i // 3 + 1` we have `3k > i`, so every surviving index lies after `i` and no value repeats among them - the suffix is distinct. For `k = i // 3` we have `3k <= i`, so both `i` and its later copy survive - the suffix is not distinct. Feasibility is monotone in `k`, since a sub-suffix of a distinct suffix is distinct, so this is the minimum.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(n)` for the set, in practice `O(100)` because values are at most 100.

## Edge cases

- Already distinct: the scan ends and returns `0`.
- A duplicate within the first three elements: returns `1`, deleting that whole prefix.
- `[1,1,1]`: `i = 1`, answer `1` - one operation empties the array.
- Fewer than three elements with a duplicate: one operation removes everything.
- An empty array after deletions counts as distinct.
- Values are bounded by 100, so a boolean array of size 101 can replace the set.
