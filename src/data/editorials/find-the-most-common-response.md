Each day contributes a list of survey responses, but repeats within a day must be removed before counting - a word said five times on one day still counts once. Then return the most frequent response overall, breaking ties by lexicographic order. With up to 1000 days of 1000 short strings each, the total size is the thing to keep linear. Two traps: counting raw occurrences without per-day deduplication, and tracking the best answer by first appearance so ties resolve incorrectly.

## Approach

- Maintain a global frequency map.
- For each day, iterate over the set of its responses and increment each word once.
- Scan the map, keeping the best entry: replace when the count is larger, or when counts tie and the candidate word is lexicographically smaller.

```text
count = empty map
for day in responses:
    for word in set(day):
        count[word] += 1

best = responses[0][0]
for word, freq in count:
    if count[best] < freq or (count[best] == freq and word < best):
        best = word
return best
```

Using a set per day is exactly the required preprocessing: each day can contribute at most one to a word's total, so the map value equals the number of days on which the word appeared. The scan maintains the invariant that `best` is the maximum under the total order "higher count first, then smaller word": a candidate replaces it only when it wins on count or ties and is lexicographically smaller, and equal words do nothing. At the end no entry beats `best`, so it is the most common response with the tie broken correctly. Initializing from `responses[0][0]` is safe because that word is guaranteed to be in the map.

## Complexity

- **Time:** `O(N)` expected, where `N` is the total number of strings - one hash-set pass and one hash-map pass, with `O(1)` expected per string (string comparison for ties is over at most 10 characters).
- **Space:** `O(D)` for the map and sets, where `D` is the number of distinct responses, at most `N`.

## Edge cases

- One day, one response: that response is returned.
- A word repeated many times in one day: counted once for that day.
- Tie between `"bad"`, `"good"`, `"ok"`: returns `"bad"`, the lexicographically smallest.
- A word appearing on every day: its count is the number of days and it usually wins.
- All responses equal: returns that word.
- Different casing is impossible - the input is lowercase only - so plain string comparison is the correct lexicographic order.
- Duplicate words across days are counted per day, which is exactly the intended "after removing duplicates within each list".
