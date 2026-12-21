All strings have the same length and are distinct. Return `true` if two of them differ in exactly one index, otherwise `false`. The total number of characters is at most $10^5$, so comparing every pair of strings is the trap: there can be $\Theta(N^2)$ pairs, and each comparison scans a whole word.

The reference flips the problem: instead of comparing pairs, it fingerprints every word once per index. Two words that differ only at index `i` produce the same fingerprint when index `i` is masked out, and no other pair can.

## Approach

Maintain a set of masked strings. For each word, for each index `i`:

1. Build the mask: the word with character `i` replaced by `'*'`.
2. If the mask is already in the set, two words agree everywhere except `i`, so return `true`.
3. Otherwise add the mask.

Return `false` if all masks of all words are processed without a hit.

```text
seen = empty set
for word in dict:
    for i in 0 .. len(word) - 1:
        masked = word with character i replaced by '*'
        if masked in seen:
            return true
        seen.add(masked)
return false
```

The star is a safe wildcard because the input contains only lowercase letters.

If two words differ at exactly one index `i`, their masks at `i` are equal, so the set lookup succeeds. Conversely, suppose a mask from word `A` at index `i` equals a mask from word `B` at index `j`. If `i != j`, the mask has a star at different positions, so it cannot be equal. Thus `i = j`, and the two words agree at every index except `i`; because the dictionary has no duplicates, they also differ at `i`. So a collision happens exactly when the answer is `true`. A word's own masks never collide with each other, since the star sits at a different index in each.

## Complexity

Let $N$ be the number of words, $L$ their length, and $C = N \cdot L \le 10^5$ the total characters.

- **Time:** $O(C \cdot L) = O(N \cdot L^2)$ - one mask per character, and each mask is built and hashed in $O(L)$.
- **Space:** $O(C \cdot L)$ in the worst case for the stored masks, though in practice $L$ is small when $N$ is large because $C$ is bounded.

## Edge cases

- One word: no pair exists, returns `false`.
- Length 1: two distinct words always collide on the single mask `"*"`, which correctly means they differ in one character.
- Words differing in two or more positions: their masks never coincide.
- Duplicate words cannot occur, but if they did, every mask would collide immediately - the uniqueness constraint is what keeps the "exactly one" reasoning exact.
- Very long words with few of them: the work grows with $L$ per mask, the honest cost of building full masked strings rather than hashing incrementally.
