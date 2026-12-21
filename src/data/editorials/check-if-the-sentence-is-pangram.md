A pangram is a sentence that uses every one of the 26 English letters at least once. Given `sentence`, which contains only lowercase letters and is at most 1000 characters long, decide whether it is a pangram.

The naive trap is to scan the whole string once per letter, or to sort it and look for 26 distinct neighbours. Both do more work than needed, and the second is easy to get wrong on duplicates. The constraint that matters is the alphabet size: only 26 things need to be tracked, no matter how long the sentence is.

## Approach

The reference solutions record the presence of each letter in one pass, then check the record. Python keeps a `set` of characters and compares its size with 26; the typed solutions use a 26-slot boolean table indexed by `c - 'a'` and verify every slot at the end. Either way, each character is visited exactly once.

1. Create an empty presence record: a set, or 26 booleans.
2. For each character, mark its slot.
3. Return whether all 26 letters are marked - set size 26, or every boolean true.

```text
seen = 26 booleans, all false
for c in sentence:
    seen[c - 'a'] = true
return all(seen)
```

Because the input is guaranteed to contain only lowercase letters, `c - 'a'` is always a valid index and no other characters can inflate the set. A slot is true exactly when that letter occurred somewhere in the sentence, so `all(seen)` is true exactly when every letter occurred, which is the definition of a pangram. The set formulation is the same argument: the set contains exactly the distinct letters present, and it has size 26 only if all 26 are present.

## Complexity

- **Time:** $O(n)$ - one pass over the sentence, plus a constant 26 checks.
- **Space:** $O(1)$ - 26 booleans, or a set of at most 26 characters.

## Edge cases

- A sentence shorter than 26 characters cannot be a pangram; the check fails on missing letters.
- All 26 letters with many duplicates: true; duplicates do not matter.
- Exactly 26 characters, all distinct: true.
- `"leetcode"`: false, several letters are missing.
- Only lowercase letters are possible, so no case folding or punctuation handling is needed.
