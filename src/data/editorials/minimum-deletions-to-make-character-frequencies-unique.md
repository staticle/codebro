A string is good when no two characters remaining in it share a frequency. You may delete characters - each deletion lowers one frequency by one - and must return the minimum number of deletions. The string can be 10^5 long, but only 26 letters exist, so the input collapses to at most 26 counts. The naive trap is to repeatedly find a duplicate frequency and shave one character at a time, re-checking collisions: that simulation is quadratic in the counts. Another trap is greedily keeping every frequency and fixing only the first duplicate seen, ignoring that lowering one count can collide with a third.

## The key observation

Only the multiset of frequencies matters. Sorted descending, we must assign each character a distinct target frequency no larger than its current one, where target 0 means the character is deleted. To keep as many characters as possible, assign targets greedily from the largest frequency down: each character takes the largest free value below the previous target.

## Approach

Count the letters, sort the counts descending, and track `pre`, the largest frequency still available to the next character (initially infinity). For each count `v`:

- If `pre == 0`, every positive frequency is taken, so all remaining characters must go: add `v` to the answer.
- If `v >= pre`, shrink `v` to `pre - 1`, costing `v - pre + 1` deletions, and lower `pre` by one.
- Otherwise `v < pre`: keep `v` untouched and set `pre = v`.

```text
cnt = frequencies of s
ans = 0
pre = infinity
for v in sorted(cnt.values(), descending):
    if pre == 0:
        ans += v
    else if v >= pre:
        ans += v - pre + 1
        pre -= 1
    else:
        pre = v
return ans
```

Any solution assigns distinct targets to the sorted counts; by an exchange argument the targets can be assumed to decrease with the counts, because swapping an out-of-order pair keeps both feasible. Given that, character `i` can take at most `min(v_i, t_{i-1} - 1)`, and the greedy takes exactly that maximum. Taking a larger target only widens the range left for later characters - their targets must lie below it - so lowering a target further than necessary can never help. Induction on the sorted position shows the greedy's target is at least any feasible solution's, hence it keeps at least as many characters and deletes at least as few. When `pre` hits 0, no positive target remains, which is why every remaining count is deleted entirely.

## Complexity

- **Time:** `O(n + 26 log 26)`, i.e. `O(n)` - one counting pass over the string and a constant-size sort.
- **Space:** `O(1)` auxiliary - 26 counters (a hash map of the string is bounded by 26 entries too).

## Edge cases

- Frequencies already distinct, e.g. `"aab"`: `0`.
- Ties, e.g. `"aaabbbcc"` with counts `3, 3, 2`: `2`.
- `pre` reaches 0: all remaining characters are deleted, down to frequency 0.
- Letters with frequency 0 are ignored - only letters present in `s` are counted.
- A single character: `0`, its frequency is unique.
- Deleting to 0 is allowed and is exactly "removing that letter from the string".
- Up to 26 distinct letters means at most 26 deletions of whole letters are ever forced.
