Split `sentence` into words and find the **1-indexed** position of the first word that starts with `searchWord`, or `-1` if none does. With at most 100 characters and a search word of at most 10, any reasonable scan is fast; the traps are logical, not performance ones. Searching for a substring anywhere is wrong - `"burg"` occurs inside `"hamburger"` but is not a prefix of it. Returning a 0-based index is wrong, and continuing past the first match is wrong when the minimum index is required.

## Approach

- Split the sentence on spaces.
- Walk the words with a 1-based counter.
- Return the counter of the first word satisfying `startswith(searchWord)`.
- If the loop ends, return `-1`.

```text
for i, word in enumerate(split(sentence), start=1):
    if word starts with searchWord:
        return i
return -1
```

The loop visits words in sentence order together with their true 1-based positions, so the first value returned is the minimum index whose word has `searchWord` as a prefix; returning immediately also makes later occurrences irrelevant. If no word qualifies, the fallback `-1` is returned. `startswith` tests exactly the prefix relation - the whole `searchWord` at the beginning of the word - which is why it is the right predicate rather than a containment test. Building the split list could be avoided by scanning the string and counting word boundaries, but with these constraints the split is the clearest option.

## Complexity

- **Time:** $O(L)$ for total sentence length $L$ in the worst case - each word costs at most `searchWord.length` for its prefix test.
- **Space:** $O(W)$ for the split words (or $O(1)$ extra with a manual index scan).

## Edge cases

- `searchWord` longer than every word: no match, returns `-1`.
- `searchWord` equal to an entire word: that is a prefix, so it matches.
- Multiple matching words: the first one wins.
- A one-word sentence: either 1 or -1.
- Case matters in general, but the constraints restrict everything to lowercase, so no normalization is needed.
- Single spaces are guaranteed, so `split()` and `split(" ")` agree.
