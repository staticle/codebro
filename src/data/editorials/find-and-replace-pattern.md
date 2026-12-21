Filter words that match a pattern under a permutation of letters: the mapping from pattern letters to word letters must be one-to-one and onto the letters actually used. Word and pattern lengths agree and are at most 20, with at most 50 words, so the work is tiny - the trap is checking only one direction. A map from pattern letter to word letter accepts `ccc` for `abb`, because `a` and `b` both map to `c`; the definition requires a bijection, so two letters of the pattern may never collapse into one.

## The key observation

A word matches iff the equality structure of its letters is identical to the pattern's: two positions hold the same word letter exactly when they hold the same pattern letter. Enforcing this needs consistency in both directions, which two arrays indexed by character provide: one tracks the last position seen for a word letter, the other the last position seen for a pattern letter.

## Approach

- For each word, compare it to the pattern position by position.
- Keep `m1` and `m2`, each of size 128, initialized to 0.
- At position `i` (1-based), let `a` be the word letter and `b` the pattern letter.
- If `m1[a] != m2[b]`, reject: one letter has been seen before at a position where the other has not, or they were paired differently earlier.
- Otherwise set `m1[a] = m2[b] = i`.
- Keep the word if the whole scan passes.

```text
match(word, pattern):
    m1 = [0] * 128
    m2 = [0] * 128
    for i, (a, b) in enumerate(zip(word, pattern), start=1):
        if m1[a] != m2[b]: return false
        m1[a] = i
        m2[b] = i
    return true
return [word for word in words if match(word, pattern)]
```

After each position, `m1[x]` is the last index where word letter `x` appeared (0 if never) and `m2[y]` the same for pattern letter `y`. Equality at every step means the two letters have appeared at exactly the same positions so far, so the partial correspondence is a bijection. A new word letter paired with a used pattern letter fails (`0 != i`), as does a used word letter paired with a different pattern letter. By induction over the prefix, a word passes iff the full correspondence is a bijection - exactly the definition of matching.

## Complexity

- **Time:** `O(W * L)` - every character of every word is examined once.
- **Space:** `O(1)` extra per comparison (two fixed 128-entry arrays), plus the output list.

## Edge cases

- Pattern `a`, words `a`, `b`, `c`: all match, since any single letter is a valid permutation image.
- `ccc` against `abb`: rejected because `a` and `b` would both map to `c`.
- `mee` and `aqq` against `abb`: accepted, with `a -> m, b -> e` and `a -> a, b -> q`.
- Words that differ in length are excluded by the constraints.
- Repeated letters in both word and pattern are handled by the last-seen positions.
- A word equal to the pattern always matches (identity permutation).
