Two strings of the same length, where `s` has no repeated character and `t` is a permutation of `s`, must be compared by summing, for every character, the absolute difference of its index in `s` and its index in `t`. The length is at most 26, so any correct method runs instantly; the only real trap is an unnecessary quadratic scan - searching `s` for each character of `t` - when a position map does the same work in linear time. Because both strings contain each character exactly once, the pairing between the occurrences is forced; the only thing being measured is how far each character moved.

## Approach

- Build a map from character to index by enumerating `s`.
- Enumerate `t`; for each character `c` at index `i`, add `abs(pos[c] - i)`.
- Return the sum.

```text
pos = empty map
for i, c in enumerate(s):
    pos[c] = i

ans = 0
for i, c in enumerate(t):
    ans += abs(pos[c] - i)
return ans
```

Since `t` is a permutation of `s`, every character of `t` appears exactly once in `s`, so `pos[c]` is always defined and the loop visits every character exactly once, adding exactly the term that the definition of permutation difference assigns to it. The sum is therefore exactly the required quantity - there is no ordering or overflow subtlety.

## Complexity

- **Time:** `O(n)` - two passes over strings of length at most 26.
- **Space:** `O(1)` - the map holds at most 26 entries.

## Edge cases

- `s == t`: every index matches, answer `0`.
- `n = 1`: the only permutation is itself, answer `0`.
- Reversed strings, e.g. `"abc"` and `"cba"`: `2 + 0 + 2 = 4`.
- `"abcde"` and `"edbac"`: `4 + 2 + 1 + 3 + 2 = 12`.
- Characters are unique in both strings, so no tie-breaking is ever needed.
