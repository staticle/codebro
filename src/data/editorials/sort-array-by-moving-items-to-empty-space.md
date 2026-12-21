The array is a permutation of `0` to `n - 1` where `0` is the empty slot, and one operation moves any item into it. It is sorted when the items `1` to `n - 1` are ascending and the slot is at either end - target `[0, 1, ..., n - 1]` or `[1, ..., n - 1, 0]`. With `n` up to 10^5, searching arrangements or simulating moves is the trap: the state space is factorial.

## The key observation

A move swaps the slot with an item, so the array is a permutation with a hole. For a fixed target, decompose the permutation into cycles by following `i -> arr[i]` from each position. A cycle of length `L` without the slot needs `L + 1` moves - one to bring the slot in, then one per item to rotate them home. A cycle already containing the slot needs only `L - 1`, because the slot is the free working space.

## Approach

The reference solves both targets with `f(arr, hole)`: it walks every unvisited misplaced position, adding `1` for the cycle entry and `1` per item, so each nontrivial cycle of length `L` contributes `L + 1`. When `arr[hole] != hole` the slot lies on such a cycle, so it subtracts `2`, leaving `L - 1`; fixed points are skipped.

The first target is the identity, so `f(nums, 0)` applies directly. The second is reduced to the first by rotating every value down by one modulo `n`: `arr[i] = (nums[i] - 1 + n) % n` maps `[1, ..., n - 1, 0]` to `[0, ..., n - 1]` and puts the slot at index `n - 1`. The answer is the smaller call.

```text
f(arr, hole):
    vis = [false] * n
    cost = 0
    for i in 0..n-1:
        if arr[i] == i or vis[i]:
            continue
        cost += 1                       # bring the empty slot into the cycle
        j = i
        while not vis[j]:
            vis[j] = true
            cost += 1                   # one move per item
            j = arr[j]
    return cost - 2 * (arr[hole] != hole)   # slot cycle needs no entry move

return min(f(nums, 0), f([(v - 1 + n) % n for v in nums], n - 1))
```

For a fixed target, cycles are independent and each move places at most one item. A cycle of length `L` without the slot needs at least `L + 1` moves: all `L` items move and the slot must enter it at some point. A cycle of length `L` containing the slot needs at least `L - 1`: each move places at most one item, and after `L - 1` moves the last item falls into place automatically. `f` computes exactly the first sum, and the `-2` adjustment converts the slot's cycle to the second case; a fixed slot was never counted. The rotation preserves move counts, so both targets are covered and the minimum is optimal.

## Complexity

- **Time:** `O(n)` - two passes.
- **Space:** `O(n)` - the visited array and the rotated copy.

## Edge cases

- Already sorted in either accepted form: `0`.
- `[1, 0]`: one move - the rotation turns it into `[0, 1]`.
- Slot at the target end but other items cycled: each cycle costs `L + 1`.
- One big cycle containing the slot: `n - 1` moves, not `n + 1`.
- `[0, 2, 1]`: the fixed slot makes the swap cycle cost `3`; the other target needs `1`.
