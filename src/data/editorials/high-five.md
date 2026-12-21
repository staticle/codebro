Each item is a `[studentID, score]` pair, and every student has at least five scores. For each student, average their five highest scores using integer division, and return `[ID, average]` pairs sorted by ID. The traps are averaging all scores instead of the best five, rounding instead of truncating, and forgetting the sort. Scores are non-negative, so integer division is plain truncation.

## Approach

Group scores by ID, keep only the five largest per group, and average:

1. Bucket every score by its ID.
2. For each ID, compute the sum of its five largest scores. The Python reference uses `nlargest(5, xs)`; the Java reference maintains a min-heap per ID capped at five entries, polling whenever it grows past five - the heap then holds exactly the top five.
3. `average = sum // 5`.
4. Iterate IDs in increasing order and emit `[id, average]` for IDs that have scores.

```text
scores = map from ID to list
for [id, score] in items:
    scores[id].append(score)

ans = []
for id in sorted keys of scores:
    top5 = five largest values of scores[id]
    ans.append([id, sum(top5) // 5])
return ans
```

The top five scores maximize the sum over any choice of five, so the computed average is exactly the required one. Integer division of a non-negative sum by five truncates, matching the specification (for example `88.6` becomes `88`). Since at least five scores exist per ID, the selection always has five elements and the average is well defined; sorting the IDs at the end gives the required order.

## Complexity

- **Time:** `O(N)` where `N = len(items)` - bucketing is linear, and keeping the top five costs `O(log 5)` per score with a heap (or `O(k log 5)` with `nlargest`), i.e. constant per item; sorting the at most `N` IDs adds `O(N log N)` in the general formulation.
- **Space:** `O(N)` for the buckets (the heap variant stores at most five scores per ID).

## Edge cases

- Exactly five scores: all are used.
- More than five: only the largest five count.
- Multiple IDs interleaved in the input: grouping handles it, and the output is sorted by ID.
- Non-contiguous IDs: the Python reference scans `1..maxID` and skips empty buckets, so gaps are fine.
- All scores equal: the average is that score.
- Score `0`: included normally.
