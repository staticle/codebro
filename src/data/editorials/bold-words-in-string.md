We must wrap every occurrence of every keyword in `s` with `<b>...</b>`, using the fewest tags, where occurrences may overlap or nest. The naive trap is processing words one at a time and inserting tags per match: `"ab"` and `"bc"` in `"abc"` would produce nested or duplicated tags, while the correct output is a single `<b>abc</b>`. The real object to compute is the union of character positions covered by at least one occurrence; tags only delimit the maximal runs of that union.

## Approach

1. Insert all words into a trie.
2. For every start `i`, walk the trie along `s[j]` for `j = i, i+1, ...`; stop when the path dies. Every terminal node reached records an occurrence `[i, j]`.
3. Merge occurrences into maximal runs. They come out sorted by start: if the next start is at most one past the current run's end, extend `end = max(end, b)`; otherwise close the run and begin a new one. Adjacent occurrences merge because their bold text would be contiguous.
4. Rebuild the answer: copy plain text up to each run, then `<b>`, the run, `</b>`.

```text
trie = build(words)
pairs = []
for i in 0..n-1:
    node = trie
    for j in i..n-1:
        node = node.child(s[j])
        if node is null: break
        if node.terminal: pairs.append([i, j])
merge pairs into runs (join when start <= end + 1)
ans = ""
cursor = 0
for each run [a, b]:
    ans += s[cursor:a] + "<b>" + s[a:b+1] + "</b>"
    cursor = b + 1
ans += s[cursor:]
return ans
```

Every recorded pair is a genuine occurrence, since it ends at a terminal trie node reached by spelling `s[i..j]`; conversely every occurrence is found by the walk from its start. Merging joins exactly the pairs whose covered character sets touch or overlap, so each resulting run is one maximal contiguous bold region - one tag pair is necessary and sufficient per run, which is minimal. The rebuild copies every uncovered character verbatim and wraps each run exactly once, so the output is `s` with a valid, minimal tag set.

## Complexity

- **Time:** `O(W + n * L + P + n)` where `W` is total keyword length, `L` the longest keyword, `P` the number of occurrences - each trie walk stops at the first mismatch.
- **Space:** `O(W + P)` for the trie and the occurrence list.

## Edge cases

- No occurrence: return `s` untouched.
- Empty `words`: no trie terminals, same result.
- A word longer than `s`: the walk stops before reaching a terminal.
- Duplicate words: the trie stores them once.
- Adjacent occurrences (`[0,1]` and `[2,3]`): merged into one tag pair.
- Words that are prefixes of others (`"ab"` and `"abc"`): both terminal nodes fire; the pairs merge.
- Single-character words mark single positions.
