Wrap every occurrence of every word from `words` inside `s` with `<b>...</b>`. Occurrences may overlap, one word may be a substring of another, and the same word may appear many times. `s` has length up to 1000 and there are up to 100 words of up to 1000 characters, so an `O(|s|^2)` match scan is affordable. The naive trap is rewriting the string word by word: overlapping matches get nested or doubled tags, a match that starts inside an already wrapped region is missed or corrupted, and adjacent matches end up with separate tags where the expected output merges them into one bold run.

## Approach

Separate *finding* matches from *rendering* them:

- Build a trie of all words.
- For every start index `i` in `s`, walk the trie along `s[i], s[i+1], ...`. Stop as soon as the current character has no child. Whenever the reached node ends a word, record the interval `[i, j]`.
- Collect all intervals. If there are none, return `s` unchanged.
- Merge intervals: keep a current `[st, ed]`; if the next interval starts at most one past `ed` (`a <= ed + 1`), extend `ed = max(ed, b)`; otherwise flush the current one and start a new one. Adjacent intervals merge too, which is what makes `ab` followed by `bc` a single bold run.
- Rebuild the string: copy plain characters, and for each merged interval emit `<b>`, the substring, `</b>`.

```text
trie = build(words)
matches = []
for i in 0 .. |s|-1:
    node = trie.root
    for j in i .. |s|-1:
        node = node.child[s[j]]
        if node is null: break
        if node.isEnd: matches.append([i, j])
merged = merge(matches)   # join when next.start <= current.end + 1
return s with each merged interval wrapped in <b></b>
```

The trie walk from `i` reports exactly the words that are prefixes of `s[i:]`, so `matches` is exactly the set of all occurrences - no more, no less. Merging overlapping or touching intervals yields maximal unions, and wrapping a union is equivalent to wrapping each match inside it, because every character of the union is covered by at least one match and no character outside it is covered. Consequently no tag is duplicated or nested and no matched character is left plain. Intervals arrive sorted by start (and by end within a start), so the single merge pass is sufficient.

## Complexity

- **Time:** `O(|s| * L + total word length + #matches + |s|)` where `L` is the longest word - each trie walk is bounded by the longest matching prefix. Worst case `O(|s|^2)`.
- **Space:** `O(total word length)` for the trie, plus `O(#matches)` intervals and the output string.

## Edge cases

- `words` empty: the trie has no words, no matches are recorded, returns `s`.
- No word occurs: returns `s` unchanged.
- A word longer than `s`: the walk breaks before reaching its end node, so it never matches.
- Overlapping words such as `["aa"]` in `"aaa"`: intervals `[0,1]` and `[1,2]` merge into `[0,2]`.
- Adjacent matches: `["ab", "cd"]` in `"abcd"` merge into one `<b>abcd</b>`.
- One word contained in another: the trie records both end nodes, and merging removes the nesting.
- Repeated occurrences of a single-letter word: each occurrence is its own interval, then all are merged as appropriate.
- Digits in `s`: the trie is built over the same alphabet, so they are handled like letters.
