Given an array of words, find the maximum distance `j - i + 1` between distinct indices `i` and `j` with `words[i] != words[j]`, or `0` if no such pair exists. With `n <= 100` even the quadratic scan passes, but the reference solution is a single pass, and the reason is a small structural fact: the optimal pair can always be anchored at one of the two ends of the array. The trap is trying to pair up "the first word that differs from the first" and "the last word that differs from the last" in a tangled way; instead, compare every word against `words[0]` and `words[n - 1]`.

## Approach

- Anchor at the start: if `words[i] != words[0]`, the pair `(0, i)` is valid and has distance `i + 1`.
- Anchor at the end: if `words[i] != words[n - 1]`, the pair `(i, n - 1)` is valid and has distance `n - i`.
- Scan `i` from `0` to `n - 1`, updating the answer with the best of all such distances; start at `0` for the all-equal case.

```text
ans = 0
for i in 0 .. n - 1:
    if words[i] != words[0]:
        ans = max(ans, i + 1)
    if words[i] != words[n - 1]:
        ans = max(ans, n - i)
return ans
```

The invariant is that the maximum over anchored pairs equals the maximum over all valid pairs. Take any valid pair `(i, j)` with `words[i] != words[j]`. If `words[0] != words[j]`, then `(0, j)` is also valid and its distance `j + 1` is at least `j - i + 1`, so the anchored pair at the start dominates it. Otherwise `words[0] == words[j]`, hence `words[0] != words[i]`, so `(i, n - 1)` is valid with distance `n - i >= j - i + 1`, dominated by the anchored pair at the end. Both candidates are tested at the same index `i`, and every index contributes both of its anchored distances, so nothing is missed and nothing invalid is counted.

## Complexity

- **Time:** `O(n)` string comparisons, each over words of length at most `10`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- All words equal (`["z","z","z"]`): no valid pair, answer `0`.
- `n = 1`: the single word cannot pair with anything, answer `0`.
- `words[0] == words[n - 1]` with a differing middle word: only the end-anchored and start-anchored checks fire, still correct - e.g. `["a","b","a"]` returns `2` from pair `(0, 1)`.
- Duplicate words at the ends themselves: the comparisons `words[i] != words[0]` and `words[i] != words[n - 1]` handle equality naturally without special-casing `i = 0` or `i = n - 1`.