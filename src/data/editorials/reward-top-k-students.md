Each student's report is scored word by word: `+3` for a word in `positive_feedback`, `-1` for a word in `negative_feedback`, nothing for any other word. Rank students by score descending, breaking ties by *lower* id, and return the ids of the top `k`. The two traps are membership: scanning either word list for every word is `O(report words * list size)`, and tie-breaking: sorting ascending, or preferring the higher id on equal scores, silently reverses the required order.

## The key observation

Membership is the only repeated lookup, so put both vocabularies in hash sets. Scores are then a single pass over the report words, and the ranking is a total order encoded by the sort key `(-score, id)` - the negation flips descending score, and `id` ascending handles ties exactly as specified.

## Approach

The reference:

1. Build `ps = set(positive_feedback)` and `ns = set(negative_feedback)`.
2. For each `(student_id, report)` pair, split the report and accumulate `t`: `+3` for a positive word, `-1` for a negative one.
3. Append `(t, sid)` to a list.
4. Sort the list with key `(-t, sid)`.
5. Return the ids of the first `k` entries.

```text
ps = set(positive_feedback)
ns = set(negative_feedback)
arr = []
for (sid, r) in zip(student_id, report):
    t = 0
    for w in r.split():
        if w in ps: t += 3
        elif w in ns: t -= 1
    arr.append((t, sid))
sort arr by (-score, id)
return [sid for (score, sid) in arr[:k]]
```

Each report is scored exactly once with the prescribed weights, and words in neither vocabulary contribute nothing - the `elif` is safe because the constraints guarantee no word is both positive and negative. Student ids are unique, so each student has exactly one tuple and there is no need to merge entries. The sort key orders tuples exactly as the ranking rule demands: higher score first, lower id on a tie. The first `k` tuples are therefore the top `k` students in order, and projecting to ids gives the required result. Any stable or unstable sort works, since the key is a total order over unique ids.

## Complexity

- **Time:** `O(W + n log n)` where `W` is the total number of words across all reports.
- **Space:** `O(n + |positive| + |negative|)` for the tuples and the two sets.

## Edge cases

- Neutral words are ignored, so a report can score `0`.
- A negative score still ranks, just below every positive one.
- Equal scores: the lower id comes first, never the higher one.
- `k = n` returns every student.
- Repeated occurrences of a word each count.
- An empty-ish report with only unknown words gets `0`.
- Very large ids (`10^9`) are fine in a tuple key.
