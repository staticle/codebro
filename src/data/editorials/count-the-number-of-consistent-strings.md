Count how many words in `words` use only characters from `allowed`, where `allowed` contains distinct lowercase letters. The naive traps are rescanning `allowed` for every character of every word, which multiplies the work by its length, and trying to precompute all $2^{26}$ possible allowed sets - the alphabet is small but the set space is not. With up to $10^4$ words of length 10, the total input is only $10^5$ characters, so a single linear pass is all that is needed.

## Approach

1. Put the characters of `allowed` into a set, so membership is a constant-time lookup.
2. For each word, check every character against the set.
3. Count the word if all its characters pass.

```text
allowed_set = set(allowed)
count = 0
for w in words:
    if every c in w is in allowed_set:
        count += 1
return count
```

A word is consistent exactly when each of its characters appears in `allowed`, and the check tests precisely that condition for every character. Since `allowed` has distinct characters, the set contains exactly the permitted alphabet, so membership is both necessary and sufficient. The count therefore increments for exactly the consistent words. The reference writes the loop as a generator inside `sum`, but the logic is the same.

Because `allowed` is distinct, an equivalent alternative is a 26-bit mask with `mask >> (c - 'a') & 1` tests, which avoids hashing; the reference's set is the simpler form and has the same asymptotic cost.

## Complexity

- **Time:** `O(|allowed| + total characters in words)` - one pass to build the set, then one membership test per character.
- **Space:** `O(1)` - the set holds at most 26 characters.

## Edge cases

- `allowed` contains all 26 letters: every word is consistent.
- A word with a single disallowed character is excluded, even if the rest are allowed.
- Repeated characters in a word: each occurrence is checked, and repetition never changes the verdict.
- Single-letter words: consistent iff that letter is allowed.
- Duplicate words in the array: counted separately, as the problem counts array entries.
