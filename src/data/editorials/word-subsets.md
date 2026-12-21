Given `words1` and `words2`, return every word `a` in `words1` such that each `b` in `words2` is a sub-multiset of `a` (letters with multiplicity). The naive solution compares every pair, costing `O(|words1| * |words2| * L)`, and the classic bug is checking letters as a *set*: `"wrr"` is not a subset of `"world"` even though both `w` and `r` appear. Multiplicity is the whole point.

## The key observation

For a letter `c`, the requirement over all of `words2` is not the sum of counts but the maximum: `a` must contain at least `count_b[c]` copies for every single `b`, so the binding number is `req[c] = max over b of count_b[c]`. Once that one 26-slot vector is built, each `a` is judged by a single comparison.

## Approach

Build `req` by counting each `b` into a temporary array and taking the element-wise maximum. Then count each `a` into its own array and keep it when `count_a[c] >= req[c]` for all 26 letters.

```text
req[26] = 0
for b in words2:
    t = letter counts of b
    for c in 0 .. 25: req[c] = max(req[c], t[c])
ans = []
for a in words1:
    t = letter counts of a
    if t[c] >= req[c] for all c: append a to ans
return ans
```

Both directions of the equivalence hold: if `a` is universal then for each `b`, `count_a[c] >= count_b[c]` for every `c`, so `count_a[c] >= req[c]`; if `a` meets `req`, then for each `b` and each `c`, `count_b[c] <= req[c] <= count_a[c]`, so `b` is a sub-multiset of `a`. The answer is therefore exactly the universal words.

## Complexity

- **Time:** `O(L2 + L1 + 26 * |words1|)` where `L1`, `L2` are the total characters of the two lists - linear in the input, since the 26 factor is constant.
- **Space:** `O(26)` auxiliary, plus the output.

## Edge cases

- `words2 = ["cc"]`: `req['c'] = 2`, so one `c` is not enough.
- `words2 = ["e", "o"]`: a word must contain both letters (e.g. `"facebook"` qualifies).
- A word from `words2` longer than every `words1` entry: the answer is empty.
- Repeated letters in `words1` count once per occurrence, as required.
- `words1` entries are unique, but `words2` may repeat letters or words - the maximum makes repeats harmless.
