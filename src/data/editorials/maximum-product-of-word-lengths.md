We want the largest product of lengths among two distinct words sharing no letter. With up to 1000 words of length 1000 there are about half a million pairs, and checking each pair letter by letter is up to $10^9$ character comparisons. The naive trap is exactly that nested string comparison, or building a set per pair. The constraint that saves us is the alphabet: only 26 lowercase letters, so a word's letter set fits in one 32-bit integer.

## Approach

Give each word a bitmask: bit `c - 'a'` is set for every letter it contains. Two words share no letter exactly when the AND of their masks is zero - duplicates inside a word collapse naturally, which is what we want.

Process words left to right. Build the mask of word `i`, then compare it with every earlier word `j < i`, whose mask is already known. On a zero AND, the product `len(words[i]) * len(words[j])` is a candidate; keep the maximum. Comparing against earlier words only means each unordered pair is tested once.

```text
masks = [0] * n
ans = 0
for i, w in enumerate(words):
    for c in w:
        masks[i] |= 1 << (c - 'a')
    for j in range(i):
        if masks[i] & masks[j] == 0:
            ans = max(ans, len(w) * len(words[j]))
return ans
```

The mask of a word has bit `b` set iff that word contains letter `b`, so `masks[i] & masks[j] == 0` iff no letter occurs in both - the exact disjointness condition. Every pair `i < j` is examined once, when `i` is processed, so every valid pair contributes its product and `ans` is the maximum over exactly the valid pairs.

## Complexity

- **Time:** `O(L + n^2)` where `L` is the total number of characters - building masks is linear, and there are `n(n-1)/2` constant-time mask tests. With `n = 1000` that is half a million integer operations instead of a billion character comparisons.
- **Space:** `O(n)` for the masks.

## Edge cases

- No disjoint pair, as in `["a","aa","aaa","aaaa"]`: `ans` stays `0`.
- Repeated letters inside a word: the mask is idempotent, so `"aa"` behaves like `"a"` for sharing purposes.
- Two identical words share letters and never pair (every word has at least one letter).
- Single-letter words: a one-bit mask, the product is just the other word's length.
