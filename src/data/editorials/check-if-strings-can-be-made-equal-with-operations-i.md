Both strings have length 4, and the only allowed move is swapping two characters whose indices differ by exactly 2 - that is, positions `(0, 2)` or `(1, 3)`. Can the two strings be made equal? With only four characters one could brute force every reachable string, but the trap is to compare the strings globally: equal character counts are not enough, because a character can never leave its parity class.

## The key observation

A distance-2 swap only exchanges indices of the same parity, so the even positions `{0, 2}` can only ever trade among themselves, and likewise `{1, 3}`. Each class has exactly two slots, and the single swap available there is a transposition, which generates every permutation of the class. So a string can be turned into any other string that has the same multiset of characters on even positions and the same multiset on odd positions - and nothing more.

## Approach

Compare the two parity classes as multisets:

- Even class: the characters `s1[0], s1[2]` must equal `s2[0], s2[2]` as a multiset.
- Odd class: `s1[1], s1[3]` must equal `s2[1], s2[3]`.

The reference implements this with `Counter(s1[::2]) == Counter(s2[::2])` and the same test on the `1::2` slices; sorting the two-character slices and comparing would be equivalent.

```text
for p in {0, 1}:
    if multiset(s1[p::2]) != multiset(s2[p::2]):
        return false
return true
```

Necessity: every operation swaps two indices of the same parity, so it permutes each class and preserves both multisets - equal strings would have equal classes. Sufficiency: if the even multisets match, one swap on `s1` either fixes the even positions or they already match (for two slots, the matching permutation is the identity or a single transposition), and the same holds independently for the odd class. Since the classes are disjoint, applying both fixes gives `s1 == s2`. No sequence of swaps can mix parities, so these conditions are also the strongest possible.

## Complexity

- **Time:** `O(1)` - four characters compared, `O(n)` for the general-length version.
- **Space:** `O(1)`.

## Edge cases

- `s1 == s2`: true with no operations.
- `"abcd"` versus `"cdab"`: true - swap `(0,2)` and `(1,3)`.
- `"abcd"` versus `"dacb"`: false - the even class `{a, c}` cannot match `{d, b}`.
- `"abcd"` versus `"badc"`: false despite identical global counts, because both classes differ.
- Repeated characters such as `"abab"`: multiset comparison handles duplicates naturally.
- Case matters: only lowercase letters, compared exactly.
