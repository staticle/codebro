The wraparound string `base` is the infinite repetition of `"abcdefghijklmnopqrstuvwxyz"`, so `z` is followed by `a`. We must count how many **distinct** non-empty substrings of `s` appear in `base`. The string can be `10^5` characters long.

The naive trap is to enumerate every substring of `s` - there are `O(n^2)` of them - and insert each into a set after checking it against `base`. For `n = 10^5` that is both too much time and too much memory, and most substrings are rejected anyway.

## The key observation

A substring appears in `base` exactly when each character advances the previous one by one in the alphabet, modulo 26 (with `z → a`). So valid substrings are exactly the pieces of maximal "wraparound runs", where every adjacent pair satisfies `(s[i] - s[i-1]) mod 26 == 1`.

Let `k_i` be the length of the longest valid run ending at position `i`, and let `f[c]` be the maximum `k_i` over positions whose character is `c`. A valid substring ending at `i` has any length from `1` to `k_i`. Moreover, a valid substring is uniquely determined by its last character `c` and its length `L`: its content is forced to be `c, c-1, c-2, ...` modulo 26. Therefore the distinct valid substrings ending in `c` are exactly the lengths `1..f[c]`, and the answer is `sum(f)`.

## Approach

- Keep a running `k`: `1` at the start or when the wraparound condition fails, otherwise `k + 1`.
- Update `f[c] = max(f[c], k)` for the current character.
- Sum `f` at the end.

```text
f = [0] * 26
k = 0
for i, c in s:
    if i > 0 and (c - s[i - 1]) mod 26 == 1:
        k += 1
    else:
        k = 1
    f[c] = max(f[c], k)
return sum(f)
```

Every valid substring lies inside a maximal run, ends at some position `i`, and has length at most `k_i <= f[s[i]]`, so the sum is an upper bound on the distinct count. Conversely, for any character `c` and length `L <= f[c]`, some run ends at a `c` with length at least `L`, so the length-`L` suffix of that run is a valid substring ending in `c`; hence the sum is also a lower bound. Uniqueness by `(c, L)` ensures nothing is counted twice: two substrings with the same last character and length consist of the same forced sequence.

## Complexity

- **Time:** `O(n)` - one pass with constant work per character.
- **Space:** `O(1)` - 26 counters, independent of `n`.

## Edge cases

- `"a"`: one valid substring → `1`.
- `"cac"`: runs are single characters → `f[a] = f[c] = 1` → `2`.
- `"zab"`: one run `z, a, b` of length 3 → `f[z] = 1, f[a] = 2, f[b] = 3` → `6`.
- `"aaa"`: no adjacent pair advances → only `"a"` is valid → `1`.
- `"za"`: valid (wrap), but `"az"` would not be.
