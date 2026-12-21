You may reverse the whole array or rotate left by one, and the target is `[0, 1, ..., n-1]` with `n` up to $10^5$. Any state-space search or swap-based reasoning is hopeless at that size, and the trap is treating the two operations as unrelated shuffles instead of seeing what they do to the circular order of the elements.

## The key observation

Rotation shifts where the circular sequence starts; reversal mirrors it. So the reachable arrays are exactly the rotations of `nums` and the rotations of its reverse. The sorted array is in that orbit only if reading the cycle starting from the position of `0` yields $0, 1, 2, \dots, n-1$ in one of the two directions - and since `nums` is a permutation, a monotone cyclic read starting at `0` must hit every value in order. Anchor everything at `zero = index of 0`.

## Approach

- `check(step)` walks the cycle from `zero` with stride `step` ($+1$ or $-1$) and rejects the first drop: `nums[prev] > nums[curr]`. A passing walk means the array is a rotation of sorted (`step = 1`) or of reverse-sorted (`step = -1`).
- For `check(1)`: rotate left `zero` times (cost `zero`), or achieve the same net rotation as reverse, rotate left `n - zero` times, reverse - a net rotate-right by `n - zero` costs `n - zero + 2` because reversing on both sides is the only way to buy rotation direction.
- For `check(-1)`: rotate left `zero + 1` times then reverse (cost `zero + 2`), or reverse then rotate left `n - 1 - zero` times (cost `n - zero`).
- Return the minimum over passing orientations, or -1.

```text
zero = index of 0 in nums
check(step):
    for i in 1 .. n-1:
        prev = (zero + (i-1)*step + n) % n
        curr = (zero + i*step + n) % n
        if nums[prev] > nums[curr]: return false
    return true
ans = infinity
if check(1):  ans = min(ans, zero, n - zero + 2)
if check(-1): ans = min(ans, zero + 2, n - zero)
return (ans == infinity) ? -1 : ans
```

Every word in the two operations reduces to a rotation possibly followed by a reversal, so a sorting sequence exists only within the two orientations `check` recognizes. Within an orientation there are exactly two economical words: pure rotations cost `k`, while a net rotation the "wrong" way costs `s + 2` via reverse-rotate-reverse (which equals a rotate by `-s`). The four candidate costs are precisely those two plans per orientation, so the minimum is the true optimum; if neither orientation is monotone, sorted is unreachable.

## Complexity

- **Time:** `O(n)` - two `O(n)` checks and a handful of comparisons.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: already sorted, `zero = 0`, `check(1)` passes with cost 0.
- Already sorted or reverse-sorted: the corresponding check passes and one candidate is 0 or 1.
- Neither cyclic read is monotone (e.g. `[2, 0, 1, 3]`): return -1.
- `zero = 0` with `check(1)`: cost 0 immediately; `zero = n - 1` makes the rotate-right plan cost 2.
- Both checks can pass (sorted and reverse-sorted arrays for small `n`): the minimum covers it.
