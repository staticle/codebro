A string is k-special when the frequencies of its characters differ by at most `k`. After deletions, characters that vanish no longer appear in the string, so they do not constrain anything. We may only delete characters; minimize the total deletions. `|word| <= 10^5`, so trying every target multiset is out. The naive trap is to trim only the maximum and delete only the minimum heuristically - the right final minimum frequency is not obvious, and a locally reasonable choice can be globally wrong.

## Approach

Let `nums` be the nonzero frequencies - at most 26 values. In any final string let `v` be the smallest remaining frequency; then every remaining frequency lies in `[v, v+k]`. Conversely, for a fixed `v`, deleting every character with frequency below `v` entirely and trimming every character above `v+k` down to `v+k` leaves a k-special string. Its cost is

`f(v) = sum over x: x < v -> x; x > v+k -> x - (v+k); otherwise 0`.

The reference evaluates `f(v)` for every `v` from 0 to `n` and takes the minimum; with 26 letters per candidate that is cheap.

```text
freq = nonzero character frequencies
f(v):
    cost = 0
    for x in freq:
        if x < v: cost += x
        elif x > v + k: cost += x - (v + k)
    return cost
return min(f(v) for v in 0 .. len(word))
```

Why correct: for the optimal final string with minimum frequency `v*`, its deletions are at least what `f(v*)` prescribes - everything below `v*` must go and everything above `v*+k` must shrink - so `min f(v) <= OPT`. Conversely the deletions defining `f(v)` produce a k-special string, so `OPT <= min f(v)`. The two bounds meet.

## Complexity

- **Time:** `O(26 n) = O(n)` - `n+1` candidates times at most 26 frequencies.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- `k = 0`: all remaining frequencies must be equal; the formula keeps only frequencies exactly `v`.
- Already k-special: `f(smallest frequency) = 0`.
- One distinct letter: 0 deletions for `v` equal to its frequency.
- `v = 0`: keeps only frequencies at most `k` (nothing is below 0).
- `"aaabaaa"`, `k = 2`: frequencies 6 and 1; `v = 6` deletes the 1, answer 1.
