Given a string and a dictionary, split `s` into non-overlapping pieces that all appear in the dictionary, leaving some characters unused; minimize the number of unused characters. The constraints are small (`|s| <= 50`), but the naive trap is greedy: matching the longest dictionary word at each position can strand characters that a different split would have used, because the choice interacts across the whole string. Enumerating all partitions is exponential, so a prefix DP is the natural fix.

## Approach

Let `f[i]` be the minimum extra characters for the prefix `s[0..i)`, with `f[0] = 0`. For each `i >= 1`, either `s[i-1]` is extra, giving `f[i-1] + 1`, or the last used piece ends exactly at `i`: if `s[j..i)` is in the dictionary for some `j < i`, the prefix `j` can be segmented optimally and this piece adds no extra, giving `f[j]`. Take the minimum over all such `j`. Put the dictionary in a hash set so membership is an average $O(1)$ lookup.

```text
words = set(dictionary)
n = len(s)
f = [0] * (n + 1)
for i in 1 .. n:
    f[i] = f[i - 1] + 1
    for j in 0 .. i - 1:
        if s[j..i) in words:
            f[i] = min(f[i], f[j])
return f[n]
```

Induction on `i`: consider an optimal segmentation of `s[0..i)`. If the last character is unused, its cost is one plus a solution for the prefix, which is at least `f[i-1]`, and `f[i-1] + 1` is achievable. If the last used piece is `s[j..i)`, it must be a dictionary word and the part before it is a segmentation of `s[0..j)`, so the candidate `f[j]` is achievable by appending the word. The recurrence considers every possible last piece plus the extra-character case, so `f[i]` is both achievable and a lower bound - hence `f[n]` is optimal.

## Complexity

- **Time:** $O(n^2 \cdot L)$ character work in the worst case - $O(n^2)$ substrings, each sliced and hashed in $O(L)$ - plus building the set; with $n \le 50$ this is trivial. Restricting `j` to the longest dictionary word gives $O(n \cdot m \cdot L)$.
- **Space:** $O(n)$ for the DP table plus $O(\sum |word|)$ for the set.

## Edge cases

- Whole string in the dictionary: `f[n] = 0`.
- No word matches at all: every character is extra, `f[n] = n`.
- Single-character dictionary words: consumable one at a time.
- Overlapping words: the DP tries every end position, so overlaps are resolved optimally rather than greedily.
- `i = 1`: only the single-character prefix exists, handled by the initial `f[i-1] + 1`.
- Dictionary words longer than the prefix: the slice check simply fails.
- `f[0] = 0`: the empty prefix needs no extra characters.
