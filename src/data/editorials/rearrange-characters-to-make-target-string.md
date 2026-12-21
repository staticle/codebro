We want the maximum number of disjoint copies of `target` that can be assembled from the letters of `s`. Both strings are short (100 and 10), so any reasonable approach runs instantly; the interesting part is the bottleneck argument. Traps: building copies one at a time and consuming letters greedily (it works, but it is easy to get wrong), forgetting that `target` may repeat a letter, and ignoring letters of `s` that `target` does not use.

## Approach

For each distinct character `c` of `target`, let `need[c]` be its multiplicity in `target` and `have[c]` its count in `s`. Each copy consumes exactly `need[c]` of character `c`, so `k` copies are possible only if `k * need[c] <= have[c]` for every `c`, i.e. `k <= have[c] // need[c]`. The maximum is the minimum of these quotients:

1. Count characters of `s` and of `target`.
2. For each character present in `target`, compute `have // need`.
3. Return the minimum.

Characters of `s` absent from `target` never constrain anything and are ignored; characters of `target` absent from `s` give a quotient of 0, correctly forcing the answer to 0.

```text
have = counts of s
need = counts of target
ans = infinity
for c, k in need:
    ans = min(ans, have[c] // k)
return ans
```

Correctness: for any feasible number of copies `k`, each character `c` is used `k * need[c]` times, at most `have[c]`, so `k` is bounded by the minimum quotient. Conversely, taking `k` equal to that minimum, `k * need[c] <= have[c]` holds for every character, so the letters for `k` copies exist and can be partitioned into `k` copies of the multiset `target`; since all copies are identical multisets, any partition works. Hence the minimum quotient is both achievable and optimal.

## Complexity

- **Time:** `O(|s| + |target|)` - two counting passes and one pass over 26 counters.
- **Space:** `O(1)` - two 26-slot arrays.

## Edge cases

- A target character missing from `s`: answer 0.
- Repeated characters in `target`, e.g. `"aaaaa"`: the multiplicity divides the available count.
- Target of length 1: the answer is the count of that character in `s`.
- `s` containing many unused letters: they do not change the answer.
- `|s| < |target|`: some needed count exceeds the available one, so 0.
