The task is to rank `features` by how many `responses` mention each one, breaking ties by the feature's position in the original array. Two details carry the whole problem: a response mentioning a feature several times still counts once, and the tie-break is the original index, not alphabetical order. The naive trap is to count raw word occurrences and then sort by name on ties - both give wrong orders on the second example, where repeated `"a"`s must not inflate its popularity and `"aa"` must stay ahead of `"b"`.

## Approach

Keep a hash map from word to count. For each response, split it on spaces, deduplicate the words (the reference uses `set(s.split())`), and increment the count of each distinct word. Words that are not features can be counted too - they are simply never looked up - or filtered out; the feature counts are the same either way.

Then sort `features` with the key `-count[word]`. Python's sort is stable, so features with equal counts keep their input order, which is exactly the required tie-break; in a language without a stable sort, sort by the pair `(-count, original index)`.

```text
cnt = {}
for response in responses:
    for word in set(response.split()):
        cnt[word] += 1
return stable_sort(features, key = word -> -cnt[word])
```

After the counting pass, `cnt[w]` equals the number of responses whose word set contains `w`, because each response increments `w` exactly once regardless of how many times `w` appears in it. That is precisely the definition of popularity. A stable sort by the negated count orders features by non-increasing popularity and, among equal keys, by original index - both criteria are exactly the specified ones, so the result is the required order.

## Complexity

- **Time:** `O(T + F log F)`, where `T` is the total number of words across all responses and `F = features.length`; splitting and deduplicating is linear in the input text, and the sort dominates the feature side.
- **Space:** `O(U + F)` for the counter over `U` distinct words and the output list.

## Edge cases

- A feature no response mentions: count 0, so it sorts after every mentioned feature, with original order kept among the zero-count ones.
- The same feature repeated inside one response: counted once thanks to the set.
- All features equally popular: the output is exactly the input order.
- A response word that is not a feature: harmless; it never participates in the sort.
- Features that are substrings of each other (`"a"` vs `"aa"`): matching is by whole word, not substring, so they stay distinct.
