You start at position 0 of `nums`, may jump from `i` to any `j > i`, collect `nums[j]` at every visited position, and pay `x` whenever two consecutive visited values have different parity. Maximize the total. The array has up to `10^5` entries of up to `10^6`, so the answer needs 64 bits (up to `10^11`). The naive trap is a position-based DP - `best[j] = max over i < j of best[i] + nums[j] - (parity differs ? x : 0)` - which is `O(n^2)` and far too slow. A greedy that always jumps to the next positive value also fails, because a cheap parity switch now can unlock a long run later.

## The key observation

What matters about the last visited position is only the parity of its value, not which position it was: from any position you can jump to any later one. So two states are enough.

## Approach

Let `f[p]` be the best score of a visit sequence inside the prefix processed so far whose last visited value has parity `p`.

1. Initialize both states to negative infinity and set `f[nums[0] & 1] = nums[0]` - position 0 is always visited.
2. For each later value `v` with parity `p`: either stay with the same parity (no penalty) or come from the other parity (penalty `x`), then add `v`: `f[p] = max(f[p], f[p ^ 1] - x) + v`.
3. Return `max(f[0], f[1])`.

```text
maxScore(nums, x):
    f = [-infinity, -infinity]
    f[nums[0] & 1] = nums[0]
    for v in nums[1:]:
        p = v & 1
        f[p] = max(f[p], f[p xor 1] - x) + v
    return max(f[0], f[1])
```

The invariant is that after processing `nums[0..i]`, `f[p]` is the maximum score of any valid sequence using positions from that prefix whose last visited value has parity `p`. Initially only position 0 is reachable, with score `nums[0]`. When `v = nums[i]` arrives, any sequence ending at `v` is either an old best sequence of parity `p` extended for free, or an old best sequence of the other parity extended with penalty `x`, plus `v`; the recurrence takes the better. Since `v > 0`, extending an old sequence of parity `p` never lowers `f[p]`, so sequences that skip `v` are dominated and need not be kept. Every valid sequence visits positions in increasing order, so it is assembled exactly once by this left-to-right sweep, and the answer is the best over both ending parities.

## Complexity

- **Time:** `O(n)` - one constant-time transition per element.
- **Space:** `O(1)` - two states.

## Edge cases

- All values the same parity: no penalty is ever paid and the answer is their sum.
- `x` larger than any value: switching parity may still pay off for a long run of the other parity; the DP weighs both.
- Alternating parities with huge `x`: the answer may be a single element plus a run.
- `n = 2`: the transition runs once.
- Use a large negative sentinel, not a real score, and mind subtracting `x` from it - the references use values like `-(1 << 60)`, which do not overflow.
- Large answers: `10^5 * 10^6`, so use 64-bit integers.
