Each tuple says a user visited a website at a timestamp. A pattern is an ordered triple of websites (repetitions allowed), and its score is the number of distinct users who visited those three sites in that order - not necessarily contiguously. Return the highest-scoring pattern, breaking ties lexicographically. The naive trap is to score patterns by raw visit counts instead of distinct users, or to forget that a user who visits the same triple twice still contributes once.

## Approach

- Sort all tuples by timestamp, then append each site to its user's list: each user's visits are now chronological.
- For each user with `m >= 3` sites, enumerate every `i < j < k` and insert `(sites[i], sites[j], sites[k])` into a per-user set - the set is what makes a user count once per pattern.
- Increment a global counter for every triple in the set.
- Pick the entry with maximum count, and among those the lexicographically smallest triple.

```text
sort (username, timestamp, website) tuples by timestamp
for each tuple: visits[user].append(site)

for user in visits:
    triples = set()
    for i < j < k over visits[user]:
        triples.add((visits[user][i], visits[user][j], visits[user][k]))
    for t in triples: score[t] += 1

return min over t by (score[t] descending, t ascending)
```

Sorting globally by timestamp is equivalent to sorting each user's visits, because a user's relative order only depends on their own timestamps. Enumerating index triples generates exactly the subsequences of length three, so each set holds precisely the patterns that user visited in order, with duplicates from repeated visits collapsed. The global counter therefore equals the score, and ordering by count descending then triple ascending applies the required tie-break.

## Complexity

- **Time:** `O(n^3)` worst case - sorting is `O(n log n)`, and one user with all `n` visits contributes `C(n,3)` triples.
- **Space:** `O(n^3)` for the pattern sets in the worst case, `O(n)` for the visits.

## Edge cases

- A user with fewer than three visits contributes no patterns.
- Repeated websites are allowed inside a pattern, e.g. `["luffy", "luffy", "luffy"]`.
- The same pattern from several users accumulates; from one user it does not.
- Ties are decided lexicographically over the list of strings, element by element.
- The guarantee that someone visited at least three sites means at least one pattern exists.
