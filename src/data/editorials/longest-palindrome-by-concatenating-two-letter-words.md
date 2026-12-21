Every word has exactly two lowercase letters, and we may concatenate any selection of them in any order. The longest palindrome is therefore made of two-character blocks arranged symmetrically: if a block `"ab"` sits near the front, a block `"ba"` must sit at the mirrored position near the back. The naive trap is to build candidate strings and test them for palindromicity - the number of subsets is exponential - or to forget that a palindrome may have a single center block.

## The key observation

Only the multiset of two-letter words matters, so count each word. Two kinds of blocks behave differently:

- A word with distinct letters `"ab"` can only be mirrored by `"ba"`. Each matched pair of words contributes 4 characters.
- A double-letter word `"aa"` mirrors itself. Pairs of it contribute 4 characters, and at most one leftover copy can sit in the exact center, contributing 2.

## Approach

Build a frequency map of the words. Then:

- For a double-letter key `k` with count `v`: add `(v // 2) * 4` to the answer and remember whether any copy is left over (`v % 2`).
- For a distinct-letter key `k` with count `v`: add `min(v, cnt[reverse(k)]) * 2`. Iterating over both `k` and its reverse counts each matched pair from both sides, for 4 total, which is correct.

Finally, if any double-letter word had an odd count, add 2 for the center.

```text
cnt = frequency of words
ans = 0
odd = 0
for k, v in cnt:
    if k[0] == k[1]:
        odd += v mod 2
        ans += (v // 2) * 4
    else:
        ans += min(v, cnt[reverse(k)]) * 2
if odd > 0:
    ans += 2
return ans
```

Any palindrome over these blocks decomposes into symmetric outer pairs plus at most one center block. A distinct-letter block can appear in a pair only if its reverse is available, so the number of usable pairs is bounded by the smaller count - exactly what `min` adds. Double-letter blocks are symmetric, so they are limited only by their own count, in pairs, with one leftover eligible for the center. Each term is an upper bound that the construction attains by placing pairs inward from both ends, so the sum is the maximum.

## Complexity

- **Time:** $O(n)$ - one pass to count, one pass over the distinct words.
- **Space:** $O(n)$ for the map (at most $26^2$ distinct keys).

## Edge cases

- No word has its reverse present: only a possible center contributes, otherwise 0.
- A single odd double-letter word: answer 2.
- Several odd double-letter words: still only one center, so 2 is added once.
- All words are distinct-letter and unmatched: answer 0.
- Words like `"ab"` and `"ba"` with unequal counts: the extra copies are simply unused.
