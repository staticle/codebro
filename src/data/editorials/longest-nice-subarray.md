A subarray is nice when every pair of elements at different positions has bitwise AND equal to 0. Equivalently, no bit position is set in two different elements of the subarray. With `n` up to `10^5`, checking every subarray and every pair is far too slow; the pairwise condition is what makes a linear sliding window possible.

## The key observation

If every bit belongs to at most one element, the OR of the window records exactly which bits are taken. A new value `x` can join the window iff `mask & x == 0`. When it cannot, the conflict is with some element already inside, so the left end must advance. And because no bit is shared inside a valid window, removing `nums[l]` is exact with XOR: `mask ^= nums[l]` clears precisely the bits that element owned.

## Approach

Maintain a window `[l, r]` and its OR `mask`, which is always nice between iterations.

- For each `r`, while `mask & x != 0`, remove `nums[l]` with `mask ^= nums[l]` and increment `l`.
- Then `mask |= x` and update the answer with `r - l + 1`.

```text
ans = mask = l = 0
for r, x in enumerate(nums):
    while mask & x:
        mask ^= nums[l]
        l += 1
    mask |= x
    ans = max(ans, r - l + 1)
return ans
```

The invariant is that before adding `x`, `[l, r-1]` is nice and `mask` is its OR. The while loop stops only when no bit of `x` is present, at which point `[l, r]` is nice again. It removes as few elements as possible: for every index `l' < l` that was removed, `mask & x` was nonzero at removal time, meaning some element of `[l', r-1]` shared a bit with `x`; any window starting at `l'` and ending at `r` contains that element and is therefore not nice. So `[l, r]` is the longest nice window ending at `r`, and the maximum over `r` is the global answer. Each index enters and leaves the window at most once.

## Complexity

- **Time:** `O(n)` - the right end advances `n` times and the left end at most `n` times total.
- **Space:** `O(1)` - one integer mask and two pointers.

## Edge cases

- A single element is always nice, so the answer is at least 1 for non-empty input.
- Repeated values, e.g. `[1, 1]`: the second `1` forces the first out, leaving a window of length 1.
- `0` shares no bits with anything and always fits (the inputs are positive, but the logic covers it).
- Values up to `10^9` use bits 0 through 29, well within a 32-bit mask.
- The window may shrink to empty before `x` is added (when `x` conflicts with every element), but after `mask |= x` it always has length at least 1.
