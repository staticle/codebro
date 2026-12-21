Given a sentence of space-separated words and a set of broken letter keys, count the words that can be typed completely. The requirement is per-word: a word is typable iff none of its letters is broken. Words are independent, so there is nothing clever to optimize - the only traps are treating `brokenLetters` as a substring to search for, or forgetting that a single broken letter disqualifies the whole word.

## Approach

- Turn `brokenLetters` into a lookup structure: a set in Python, a `bool[26]` in C++ and Java (`s[c - 'a'] = true`).
- Split `text` into words. The constraints guarantee single spaces with no leading or trailing space, so `text.split()` (Python), `stringstream >>` (C++) and `text.split(" ")` (Java) all agree.
- For each word, scan its characters; if any is broken, skip the word.
- Count the words that survive.

The C++ and Java references share a counting trick: increment the answer for every word and decrement it once when a broken letter is found - the `break` guarantees at most one decrement per word. The Python reference is the direct predicate: `sum(all(c not in s for c in w) for w in text.split())`.

```text
broken = set(brokenLetters)
ans = 0
for w in split(text, ' '):
    if no character of w is in broken:
        ans += 1
return ans
```

A word is fully typable exactly when every one of its characters is a working key, i.e. when its character set is disjoint from `brokenLetters`. The loop tests exactly that predicate for each word, and words are separated by single spaces so the split recovers precisely the words of the sentence. The count is therefore the number of typable words. The increment/decrement variant computes the same sum: it adds 1 per word and subtracts 1 iff the predicate fails, so each typable word contributes 1 and each untypable word contributes 0.

## Complexity

- **Time:** `O(|text| + |brokenLetters|)` - each character of the text is checked at most once, since the inner scan stops at the first broken letter.
- **Space:** `O(1)` - a 26-entry table or a set of at most 26 letters (plus the split words in Python).

## Edge cases

- `brokenLetters` empty: every word is typable.
- Every word contains a broken letter: answer 0.
- A single word with no spaces.
- `brokenLetters` is guaranteed to have distinct letters, so no double counting.
- Lowercase letters only - no case folding needed.
- A broken letter appearing in several words disqualifies each of them independently.
