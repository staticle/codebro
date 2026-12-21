Build a dictionary from a word list, then answer many queries: the largest index of a word having both a given prefix and a given suffix, or `-1`. Words are at most 7 characters, there can be `10^4` of them, and up to `10^4` queries arrive. The naive trap is scanning every word per query - `10^8` checks with string comparisons - or indexing only prefixes and filtering by suffix afterwards. The small word length is the key resource: every prefix/suffix pair can be enumerated once at build time.

## The key observation

For a word `w` of length `L`, any query `(pref, suff)` that `w` can answer corresponds to `pref = w[:i]` and `suff = w[j:]` for some `i, j`. There are only `(L+1)^2` such pairs - at most 64. Key each pair by `pref + "." + suff` (the dot is not a lowercase letter, so keys are unambiguous) and store the word's index. Processing words in order and overwriting makes the stored value the largest index for that pair.

## Approach

- For each word index `k` and word `w`, loop `i` and `j` over `0..L` and set `map[w[:i] + "." + w[j:]] = k`.
- Query `f(pref, suff)` looks up `pref + "." + suff` and returns the stored index, or `-1`.

The reference C solution does exactly this with an open-addressing hash table: `wf_put` overwrites on a duplicate key and `wf_get` reports a miss as `-1`.

```text
build(words):
    map = {}
    for k, w in enumerate(words):
        for i in 0 .. len(w):
            for j in 0 .. len(w):
                map[w[0:i] + "." + w[j:]] = k

f(pref, suff):
    return map.get(pref + "." + suff, -1)
```

A word `w` has prefix `pref` and suffix `suff` if and only if some `i, j` satisfy `w[:i] = pref` and `w[j:] = suff`; the build enumerates exactly those pairs for every word, so a key is present if and only if some word matches. Because words are inserted in increasing index order and later inserts overwrite earlier ones, the value is the maximum matching index. The separator cannot appear in words or queries, so distinct pairs never collapse into one key.

## Complexity

- **Time:** `O(Σ L^3)` to build in the worst case (`L <= 7`): at most 64 keys per word, each up to 15 characters long - roughly 640k keys for `10^4` words. Each query costs `O(|pref| + |suff|)`.
- **Space:** `O(W · L^2)` map entries for `W` words.

## Edge cases

- No matching word: returns `-1`.
- Duplicate words: the later index wins, which is exactly what the problem requires.
- Query prefix or suffix longer than every word: simply no key.
- `pref` and `suff` both equal the whole word: built at `i = L, j = 0`.
- Empty prefix or suffix (outside the constraints but supported): keys exist at `i = 0` or `j = L`.
- Many words sharing a prefix: keys stay distinct per suffix, so nothing is lost.
