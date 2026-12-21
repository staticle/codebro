Each transaction is `"name,time,amount,city"`. It is possibly invalid if its amount exceeds 1000, or if another transaction with the same name happens within 60 minutes (inclusive) in a different city. Return all possibly invalid transactions, in any order. The naive traps are marking only the later transaction of a suspicious pair - both are invalid - and comparing transactions that merely happen to be adjacent after sorting, since the time window must be checked per name.

## Approach

- Parse each transaction into name, time, amount, city, keeping its original index.
- Group the parsed records by name.
- Maintain a set of invalid indices.
- For each transaction in input order: if `amount > 1000`, mark it; then compare it against every earlier transaction of the same name: if the cities differ and `|time difference| <= 60`, mark both indices.
- Rebuild the answer from the marked indices in the original list.

```text
groups = {}; bad = set()
for i, t in enumerate(transactions):
    name, time, amount, city = parse(t)
    if amount > 1000: bad.add(i)
    for (time2, city2, j) in groups[name]:
        if city != city2 and abs(time - time2) <= 60:
            bad.add(i); bad.add(j)
    groups[name].append((time, city, i))
return [transactions[i] for i in bad]
```

Each index is marked exactly when one of the two defining conditions holds: the amount condition is checked directly, and the cross-city time condition is checked for every unordered pair of same-name transactions exactly once - when the later one is processed - marking both sides so the result is symmetric. Working with original indices preserves duplicates and ordering per occurrence, and the final rebuild returns exactly the flagged transactions.

## Complexity

- **Time:** $O(N^2)$ in the worst case when all transactions share a name ($N \le 1000$, so $10^6$ comparisons); $O(N)$ for typical inputs.
- **Space:** $O(N)$ for the parsed groups and the invalid set.

## Edge cases

- Amount exactly 1000 is valid; only `> 1000` is invalid.
- A time difference of exactly 60 is invalid (the window is inclusive).
- Same name, same city, within 60 minutes is valid.
- Different names never invalidate each other.
- A transaction exceeding 1000 is invalid regardless of city or time.
- Duplicate identical strings are separate entries, and each occurrence is returned if invalid.
