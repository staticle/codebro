Implement a movie rental system over `n` shops and up to $10^5$ copies, each described by `[shop, movie, price]` and unique per `(shop, movie)`. `search(movie)` returns up to five cheapest shops holding an unrented copy, ties by shop; `report()` returns up to five cheapest rented copies as `[shop, movie]` pairs, ties by price, then shop, then movie; `rent` and `drop` toggle a copy's status. The traps are scanning all $n$ shops (most are empty), forgetting a tie-breaker, and assuming report's five entries have distinct movies - the same movie rented from different shops may appear twice.

## Approach

The C reference stores every copy exactly once in a flat array of records `(shop, movie, price, rented)`. Initialization copies the entries. `search` filters records by movie and unrented status, sorts by `(price, shop)` and returns the shops of the first five. `rent` and `drop` linearly find the matching record and flip its flag - the problem guarantees both calls are valid. `report` filters rented records, sorts by `(price, shop, movie)` and returns the first five `[shop, movie]` pairs. The original design keeps three ordered structures instead - a per-movie set of `(price, shop)` for available copies, a `(shop, movie) -> price` map, and a global set of `(price, shop, movie)` for rented copies - and the C port materializes those ordered sets by sorting on demand, since C has no ordered set.

```text
init(entries):
    recs = [(shop, movie, price, rented=false) for each entry]

search(m):
    cand = [r for r in recs if r.movie == m and not r.rented]
    sort cand by (price, shop)
    return [r.shop for r in first 5 of cand]

rent(shop, m):
    r = record with (shop, m) and rented == false
    r.rented = true

drop(shop, m):
    r = record with (shop, m) and rented == true
    r.rented = false

report():
    cand = [r for r in recs if r.rented]
    sort cand by (price, shop, movie)
    return [[r.shop, r.movie] for r in first 5 of cand]
```

Each record models one physical copy and its flag is the single source of truth for availability, so toggling it is exactly renting or returning that copy. The filters select precisely the copies in the required state, the comparators implement the specified ranking (the final tie-breaker is irrelevant for `search`, where `(price, shop)` already identifies a copy), and truncating to five implements the "at most five" rule.

## Complexity

- **Time:** $O(E \log E)$ per `search` and `report` (filter plus sort of at most $E$ records), $O(E)$ per `rent`/`drop`. With the intended ordered sets every operation is $O(\log E)$.
- **Space:** $O(E)$ - one record per copy, plus a temporary array of at most $E$ during reads.

## Edge cases

- `search` for an unstocked movie: empty list.
- Fewer than five matches: all of them, sorted.
- All copies of a movie rented: empty list.
- `report` with nothing rented: empty list.
- Equal prices: shop breaks the tie in `search`; shop then movie in `report`.
- The same movie rented from two shops: both appear in `report` (and in `search` before renting, sorted by price then shop).
- `rent`/`drop` are guaranteed valid, so no error handling is required.
- `n` may be far larger than the number of stocked shops; the reference never iterates over shops.
