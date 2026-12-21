Given `queries` and `dictionary` with words of equal length, keep every query that can be turned into some dictionary word with at most two edits, where one edit changes a single letter. The naive-looking trap is to reach for general edit distance with insertions and deletions - but all words have the same length and the only allowed edit is substitution, so the metric is the Hamming distance: the number of positions where two words differ.

## Approach

For each query, scan the dictionary and count mismatching positions. As soon as one dictionary word differs in at most two positions, record the query and move on. The witness does not matter, only whether one exists.

```text
answer = []
for s in queries:
    for t in dictionary:
        diff = 0
        for j = 0..len(s)-1:
            if s[j] != t[j]:
                diff += 1
        if diff <= 2:
            answer.append(s)
            break
return answer
```

Turning $s$ into $t$ of the same length requires exactly one substitution per mismatching position, so the minimum number of edits is the Hamming distance. A word is therefore reachable within two edits iff some dictionary word has Hamming distance at most $2$. The inner loop stops at the first witness, so each query is appended exactly once and the output preserves the query order. With at most $100$ queries, $100$ dictionary words and length $100$, the worst case is $10^6$ character comparisons - trivial.

## Complexity

- **Time:** $O(q \cdot d \cdot L)$, where $q$ is the number of queries, $d$ the dictionary size and $L$ the word length.
- **Space:** $O(1)$ extra beyond the output.

## Edge cases

- No query matches: return an empty list.
- A query already equals a dictionary word: distance `0`, kept.
- Exactly two mismatches: kept - "maximum of two" includes two.
- Three or more mismatches everywhere: dropped.
- Duplicate queries: each copy is processed and appended independently, preserving multiplicity and order.
