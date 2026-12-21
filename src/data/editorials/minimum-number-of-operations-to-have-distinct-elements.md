An operation removes the first three elements of the array (or all remaining if fewer than three), repeated until the array is empty or contains no duplicates; count the operations for `nums` of length up to `10^5` with values up to `10^5`. The trap is simulating the removals and re-checking distinctness after every round, which is quadratic; the state after `t` operations is always a fixed suffix, so one right-to-left scan decides everything.

## The key observation

After `t` operations the array is exactly the suffix `nums[3t:]`. Scan from the right keeping a seen set: the first value already in the set is the largest index `L` whose value reappears later. Then every suffix starting at `L + 1` or beyond is duplicate-free, while every suffix starting at `L` or earlier contains the pair `(L, j)`. So the stop condition is `3t >= L + 1`, and the answer is the smallest such `t`, namely `L // 3 + 1` - or `0` if the scan never finds a duplicate.

## Approach

The reference walks indices from the end, adds each value to a set, and returns `i // 3 + 1` at the first index whose value is already in the set; if the loop completes, the array is already distinct and it returns `0`.

```text
seen = empty set
for i from n-1 down to 0:
    if nums[i] in seen:
        return i // 3 + 1
    seen.add(nums[i])
return 0
```

The invariant is that when the loop stands at `i`, `seen` holds exactly the values of `nums[i+1 .. n-1]`, so a hit means `nums[i]` repeats later and no larger index does - `L = i` is the largest index with a later equal. The suffix `nums[3t:]` is duplicate-free exactly when `3t > L` (an empty suffix is trivially distinct), and `L // 3 + 1` is the smallest `t` with `3t >= L + 1`. It never exceeds the number of operations needed to empty the array, so the empty-array stopping condition cannot fire earlier; if no duplicate exists the original array is already distinct and zero operations are required.

## Complexity

- **Time:** `O(n)` - one pass with set operations.
- **Space:** `O(n)` for the seen set (values bounded by `10^5`).

## Edge cases

- All distinct, e.g. `[4, 3, 5, 1, 2]`: answer `0`.
- `[2, 2]`: `L = 0`, answer `1` - the single operation removes everything.
- Duplicate in the last pair, e.g. `[1, 2, 3, 4, 4]`: `L = 3`, answer `2`, because after one operation the suffix `[4, 4]` is still duplicate.
- Duplicates spanning chunk boundaries are handled by the index arithmetic, e.g. `[3, 8, 3, 6, 5, 8]` has `L = 1` and answer `1`.
- `n < 3` with a duplicate: one operation removes the whole array.