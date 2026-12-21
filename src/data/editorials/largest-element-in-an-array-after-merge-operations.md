You may repeatedly pick `i < n - 1` with `nums[i] <= nums[i+1]`, replace `nums[i+1]` by `nums[i] + nums[i+1]` and delete `nums[i]`: value flows to the right and grows. Return the largest value ever obtainable. The array has up to `10^5` positive entries of up to `10^6`, so an element can reach `10^11` - 64-bit arithmetic is required. The naive traps are simulating merges in the wrong order or left to right. On `[5, 3, 3]`, merging left to right does nothing (`5 > 3`) and misses `3 + 3 = 6`, after which `5 <= 6` gives `11`. On `[2, 3, 7, 9, 3]` a left-to-right sweep reaches `12`, while merging from the right gives `21`.

## The key observation

A merge only ever moves value rightward, so every final element is the sum of a contiguous block of the original array, collapsed into the block's rightmost position. A block `[l..r]` is collapsible exactly when, scanning from `r - 1` down to `l`, each `nums[j]` is at most the sum of the elements already merged to its right. That calls for a single right-to-left sweep.

## Approach

Keep `t`, the value of the block currently being built, and `ans`, the best value seen.

1. Start with `t = ans = nums[n-1]`.
2. For `i = n - 2` down to `0`: if `nums[i] <= t`, merge it (`t += nums[i]`); otherwise the block cannot grow further left, so record it and start a new block (`t = nums[i]`).
3. Update `ans = max(ans, t)` after every step and return it.

```text
maxArrayValue(nums):
    t = nums[n-1]
    ans = t
    for i from n-2 down to 0:
        if nums[i] <= t:
            t = t + nums[i]
        else:
            t = nums[i]
        ans = max(ans, t)
    return ans
```

The invariant is that at the start of iteration `i`, `t` is the sum of the collapsible block ending at `i + 1` that extends furthest left, and every other collapsible block ending at `i + 1` is contained in it - hence has no larger sum, since all values are positive. If `nums[i] <= t`, extending keeps the block collapsible and strictly increases `t`, so extending never hurts: a larger block can only make further merges easier. If `nums[i] > t`, then position `i` is the only gateway to the block and cannot join it now; no block starting left of `i` is collapsible either, because its suffix sum at `i` would be at most `t < nums[i]`. So the block is final, `ans` records it, and a fresh block starts at `i`. Every achievable final element is a collapsible block, and the sweep records at least its sum, so the maximum recorded is optimal.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)` extra (the in-place variants overwrite `nums`).

## Edge cases

- One element: the loop is empty; the answer is that element.
- Strictly decreasing: no merge is possible; the answer is the first element.
- All equal: everything collapses to the total sum.
- `[5, 3, 3]`: the right pair merges first - the answer is 11, not 8.
- 64-bit overflow: `10^5 * 10^6 = 10^11` exceeds a 32-bit int; the C++, Java, C and Rust references use `long long`/`long`/`int64`.
- Values are positive by constraint; with negatives, "extend whenever possible" would no longer be safe.
