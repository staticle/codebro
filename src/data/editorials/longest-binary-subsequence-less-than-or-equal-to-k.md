Pick a subsequence of a binary string whose numeric value is at most `k`, maximizing its length; leading zeros count, so they are pure profit. A DP over values is hopeless (`k` can be around $10^9$), and greedily taking ones from the left is wrong because early ones are the most significant. Scanning from the right fixes that: the rightmost bits are the cheapest.

## The key observation

Every zero can be kept. Take an optimal subsequence with the most zeros and suppose it misses a zero `z`. Insert `z`: every 1 to its left doubles, so the value may exceed `k`. If it does not, we have a longer subsequence - contradiction. If it does, drop the leftmost 1: the remaining value is smaller than the dropped bit and at most the old value (which was valid), giving the same length with more zeros - again a contradiction.

With all zeros kept, the position of each 1 is fixed: scanning right to left, the next 1 would sit at bit `ans`, the number of kept characters to its right, and these positions only grow. To maximize how many ones fit under `k`, take them from the cheapest bit up: if the bit fits, keeping it is never worse than saving the budget for a later, more expensive one.

## Approach

One right-to-left pass tracks `ans` (kept characters) and `v` (their value). A `0` is always kept. A `1` is kept when `v + 2^ans <= k`; the code tests `v | (1 << ans)` since bit `ans` is unset. The guard `ans < 30` avoids shifting past the 32-bit range: with `k` within 32-bit bounds, `2^30` already exceeds `k`.

```text
ans = 0
v = 0
for c in s reversed:
    if c == '0':
        ans += 1
    else if ans < 30 and (v | (1 << ans)) <= k:
        v |= 1 << ans
        ans += 1
return ans
```

Invariant: after processing a suffix, `ans` is the number of characters kept from it and `v` is their value. For a `0`, prepending it as a leading zero changes nothing. For a `1`, compare the greedy with an optimal solution that agrees on everything to the right: if the optimum skipped this 1, it either has another 1 further left to swap in (same count, no larger value, since this bit is less significant) or it has no more ones, so the greedy's fitting choice is strictly longer - impossible. If the optimum kept the 1 while the greedy skipped it, the optimum's value already exceeds `k`, since it contains the same cheaper bits plus this one. So some optimum agrees with every greedy decision.

## Complexity

- **Time:** $O(n)$ - one pass.
- **Space:** $O(1)$.

## Edge cases

- All zeros: every zero is kept, answer `n` (value 0).
- `k = 0`: only zeros fit; any 1 is skipped.
- `k` at least the value of the whole string: everything is kept.
- Leading zeros in the subsequence are allowed and free, which is why zeros are always taken.
- More than 30 kept characters: the guard stops trying ones, since `2^30` already exceeds any 32-bit `k`.
- Subsequence, not substring: deletions are free, so only order matters, and the right-to-left scan respects it.
