Given `s1` and `s2`, decide whether some permutation of `s1` occurs as a contiguous substring of `s2`. With lengths up to $10^4$, generating permutations is hopeless, and re-sorting every window of `s2` costs $O(|s2| \cdot |s1| \log |s1|)$. The constraint that matters is the alphabet: both strings consist of lowercase English letters, so a window is fully summarized by 26 counts.

## Approach

Fix the window length at $m = |s1|$. A window of `s2` contains a permutation of `s1` exactly when the two have the same letter multiset. The reference maintains `cnt[c]` = count of `c` in `s1` minus count of `c` in the window, plus a scalar `need`, the number of letters whose count is nonzero.

Initialize `cnt` from `s1`, and `need` with the number of distinct letters in `s1`. Then sweep `i` over `s2`:

1. Add `s2[i]`: decrement `cnt[s2[i]]`; if it becomes `0`, decrement `need`.
2. Once the window is longer than `m` (`i >= m`), remove `s2[i - m]`: increment its count; if it becomes `1`, increment `need`.
3. If `need == 0`, every count is zero, so the current length-`m` window is a permutation of `s1`: return `true`.

If the sweep ends, return `false`.

```text
cnt = counts of s1, need = number of distinct letters in s1
m = len(s1)
for i, c in enumerate(s2):
    cnt[c] -= 1
    if cnt[c] == 0: need -= 1
    if i >= m:
        old = s2[i - m]
        cnt[old] += 1
        if cnt[old] == 1: need += 1
    if need == 0: return true
return false
```

The invariant is that after processing index `i`, `cnt` is the difference between `s1`'s counts and the counts of the window `s2[max(0, i-m+1) .. i]`, and `need` is the number of letters with a nonzero difference. So `need == 0` means every letter occurs equally often in `s1` and the window, which is precisely "the window is a permutation of `s1`". Conversely, whenever a window is a permutation, all differences are zero at that index, so `need == 0` and the algorithm reports `true`. Short windows cannot cause a false positive: for a window shorter than `m` the differences sum to $m - (i+1) > 0$, so not all of them can be zero.

## Complexity

- **Time:** $O(|s2|)$ - each character enters and leaves the window once, and every update is $O(1)$.
- **Space:** $O(1)$ - a 26-entry count array and a few scalars.

## Edge cases

- `|s1| > |s2|`: no length-`m` window ever exists and `need` cannot reach zero, so `false`.
- `s1 == s2`: the first window matches immediately.
- Repeated letters in `s1`: `need` counts distinct letters, not occurrences, so duplicates are handled.
- A match at the very end of `s2`: the final iteration still checks `need`.
- Single-character strings: `m = 1`, and the sweep reduces to a membership test.
