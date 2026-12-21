Friends arrive at distinct times, each stays in `[arrival, leaving)`, and each sits on the smallest unoccupied chair. We must report the chair of one target friend. The naive simulation rescans chairs from 0 at every arrival: with $n$ up to $10^4$ that is $O(n^2)$, and it also tends to get the event order wrong - a chair freed at exactly the arrival time must be available to the arriving friend.

## The key observation

No friend ever needs a chair numbered $n$ or higher: $n$ friends arrive, so at most $n$ chairs are occupied at once, and the smallest-free rule never skips past a gap of used chairs. Chairs can therefore be tracked exactly as a min-heap of free numbers. A second min-heap keyed by leaving time holds the busy chairs; before seating each arrival, every chair whose occupant left at or before that time is returned to the free heap.

## Approach

1. Pair each friend's times with their index and sort all friends by arrival (arrivals are distinct).
2. Push chairs $0 \ldots n-1$ into the free min-heap.
3. For each friend in arrival order: pop busy entries with `leaving <= arrival` into the free heap; pop the smallest free chair; if this friend is the target, return it; otherwise push `(leaving, chair)` into the busy heap.

```text
events = [(arrival, leaving, i)] sorted by arrival
idle = min-heap(0 .. n-1)
busy = min-heap by leaving
for (arrival, leaving, i) in events:
    while busy not empty and busy.top.leaving <= arrival:
        idle.push(busy.pop().chair)
    chair = idle.pop()
    if i == targetFriend: return chair
    busy.push((leaving, chair))
```

At the moment a friend is seated, the busy heap releases exactly the chairs of friends who have already left, and nobody else has left yet, so the free heap contains exactly the unoccupied chairs - its minimum is the smallest unoccupied number. Because arrivals are processed in increasing order and the target's chair is fixed at his own arrival, returning early is safe: later arrivals cannot change it.

## Complexity

- **Time:** $O(n \log n)$ - sorting plus at most $n$ pushes and pops in each heap.
- **Space:** $O(n)$ - the two heaps and the event list.

## Edge cases

- A chair freed at time $t$ is reusable by a friend arriving at $t$; the comparison must be `<=`, not `<`.
- The target can arrive first (getting chair 0) or be the last event.
- Several friends may leave before the next arrival; all are released in one while-loop.
- Two friends never arrive together, so seating order is unambiguous.
- Only $n$ chairs are ever needed, even though the party has infinitely many.
