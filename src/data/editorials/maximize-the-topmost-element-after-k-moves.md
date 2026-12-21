Starting from a pile whose top is `nums[0]`, make exactly `k` moves - each move either removes the top element or puts one previously removed element back on top - and maximize the value left on top, or return `-1` if the pile must end empty. `k` can be as large as 10^9 while `nums` has up to 10^5 entries, so simulation is off the table. The naive traps are assuming `k < n`, forgetting that moves must be spent exactly (parity matters when there is only one element), and thinking the answer is simply the maximum of the first `k` elements - it is an off-by-one different.

## The key observation

After exactly `k` moves the top element is of one of two kinds. It was never removed - which forces all `k` moves to be pops, leaving `nums[k]` on top, and only if `k < n`. Or it was removed earlier and re-added - and since the last move can be the re-add, any element that can be removed within the first `k - 1` moves can end on top, with leftover moves spent in add/remove pairs. Those are exactly `nums[0 .. k-2]`.

## Approach

- If `k == 0`, no move is made: return `nums[0]`.
- If `n == 1`, the only element alternates between being popped and re-added: return `-1` for odd `k`, `nums[0]` for even `k`.
- Otherwise start with `best = max(nums[0 .. k-2])` (an empty slice means `-1`): pop down past the chosen element, waste the remaining moves in pairs, and re-add it as the final move.
- If `k < n`, also consider `nums[k]`: pop exactly `k` elements and leave the rest of the pile untouched.
- Return `best`.

```text
if k == 0: return nums[0]
n = len(nums)
if n == 1: return -1 if k % 2 else nums[0]
ans = max(nums[:k-1], default = -1)
if k < n: ans = max(ans, nums[k])
return ans
```

Every returned candidate is achievable, so the answer is at least the formula's value. Conversely, take any final configuration: if the top was never removed, all `k` moves were pops and the top is `nums[k]` (only when `k < n`), which is considered; if it was re-added, it must have been popped within the first `k - 1` moves, so it lies in the prefix whose maximum is `best`. Hence nothing larger is reachable. When `k - 1 >= n` the slice covers the whole array, because after emptying the pile the remaining moves can always be paired to leave any chosen element on top.

## Complexity

- **Time:** `O(min(n, k))` to scan the prefix.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k = 0`: the original top is returned.
- `n = 1`: odd `k` empties the pile, even `k` restores the same element.
- `k = 1`: only a pop is possible, so the answer is `nums[1]` (or `-1` when `n = 1`).
- `k = n`: the bottom element `nums[n-1]` can never be on top, since exposing it consumes all moves; the prefix max over `nums[0 .. n-2]` is correct.
- `k > n`: all elements are reachable, `best` is the global maximum.
- All zeros: the answer is `0` whenever the pile can be non-empty.
