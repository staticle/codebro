Given pairs `[h, k]` meaning "height `h`, and exactly `k` people at least as tall in front", rebuild the queue. The naive trap is placing people front to back by `k`, which breaks because shorter people added later don't change anyone's count but do shift positions. Turn it around: place the tallest people first, where `k` is directly an insertion index.

## The key observation

Process people in decreasing height, breaking ties by increasing `k`. When a person is inserted, everyone already placed is at least as tall, so the number of placed people before them is exactly the number that will ever count toward their `k`. Shorter people inserted later don't count, no matter where they land.

## Approach

1. Sort by `(-height, k)`.
2. Walk the sorted list and insert each person into the result list at index `k`.

```text
people.sort by (-height, k)
queue = []
for person in people:
    queue.insert(person.k, person)
return queue
```

Induct on the number inserted: after each step every inserted person `p` has exactly `p.k` inserted people of height at least `p.h` before them. When `p` is inserted at index `p.k`, all existing members are at least as tall, so exactly `p.k` of them precede `p`. Later insertions are no taller: a shorter person doesn't count toward `p.k`, and an equal-height person has `k` at least `p.k` and is processed within the same height group before any shorter person can shift indices, so they are inserted after `p`. Insertions of shorter people may shift `p` right, but never change the count of at-least-as-tall predecessors. The base case is the empty queue, so the final queue satisfies every pair - and the problem guarantees the answer is unique.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n^2)` for the list insertions, since each insert may shift `O(n)` elements. A Fenwick tree over free slots would reduce placement to `O(n log n)`, but `n <= 2000` makes the reference's simple insert fast enough.
- **Space:** `O(n)` for the result queue.

## Edge cases

- `n = 1`: the single person is inserted at their `k`, which must be 0.
- All heights equal: sorting by `k` and inserting at `k` reproduces the identity order.
- `k = 0` people end up at the front, ordered by decreasing height.
- Already-sorted input works unchanged - the sort normalizes it.
- The guaranteed-valid input rules out contradictory duplicate pairs, so insertion never lands out of range.
