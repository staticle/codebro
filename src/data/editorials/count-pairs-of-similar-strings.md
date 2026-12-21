Given an array of lowercase words, count the pairs `(i, j)` with `i < j` such that the two words are *similar*: they consist of exactly the same set of characters. With `n <= 100` a pairwise comparison would pass, but it invites a subtle bug: comparing sorted strings or character multisets is wrong. `"aba"` and `"aabb"` are similar even though their multisets differ, while `"ab"` and `"abb"` are similar too - only the *set* of distinct letters matters, never how often each appears.

## The key observation

A word's similarity class is fully determined by its set of distinct letters. Since the alphabet is the 26 lowercase letters, that set is a 26-bit mask, and two words are similar exactly when their masks are equal. Counting pairs then reduces to counting equal masks.

## Approach

The reference builds the mask for each word, and uses a `Counter` of masks seen so far:

1. Start with `ans = 0` and an empty counter.
2. For each word, OR together `1 << (c - 'a')` for every character.
3. Add the number of earlier words with the same mask to `ans`.
4. Increment the counter for this mask.

```text
cnt = {}
ans = 0
for s in words:
    mask = 0
    for ch in s:
        mask |= 1 << (ord(ch) - ord('a'))
    ans += cnt.get(mask, 0)
    cnt[mask] = cnt.get(mask, 0) + 1
return ans
```

Bit `c` of a mask is set exactly when character `c` occurs in the word, so two masks are equal exactly when the two words have the same character set - the definition of similar. When a word is processed, `cnt[mask]` holds the number of earlier words in its class, so adding it counts each similar pair exactly once, at the moment its later member is seen. Summing over all words therefore gives the total number of similar pairs, with no double counting and no pair missed. The algorithm never looks at character frequencies, so `"aba"` and `"aabb"` correctly share a class.

## Complexity

- **Time:** `O(L + n)` where `L` is the total number of characters - each character is folded into a mask once.
- **Space:** `O(min(n, 2^26))` for the mask counter, effectively `O(n)`.

## Edge cases

- A single word: no pairs, returns `0`.
- All words identical: every pair counts, giving `n * (n - 1) / 2` (4950 at `n = 100`).
- `"aba"` vs `"aabb"`: similar, both mask to `{a, b}`.
- Words with no letters in common have different masks.
- Repeated letters inside a word do not change its mask.
- Letter order is irrelevant - the mask is order-free.
- All 26 letters present saturates the mask, and any two such words match.
