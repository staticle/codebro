Every five minutes a bag of 12 candies is handed out: 8 to the children's queue and 4 to the adults' queue, with unused shares transferred to the other queue. Bob is the last child, behind `numChildren` others, and we want the time he receives his candy. Simulating the queues works for the given sizes but is easy to get wrong around transfers; the rates give a one-line formula instead.

## The key observation

Bob is last in the children's queue, so he is served exactly in the round when the children's queue empties. While people remain, each round hands out 12 candies. Children are always guaranteed at least 8 per round, and once adults are exhausted they receive all 12. So the number of rounds is the smaller of two ceilings: `ceil((numChildren + 1) / 8)`, when the children's queue is the bottleneck at its guaranteed rate, and `ceil((numAdults + numChildren + 1) / 12)`, when the whole crowd drains at the full-bag rate.

## Approach

Both ceilings are integer divisions, and time starts at 0, so the answer is `5 * min(...) - 5`.

```text
roundsByChildren = (numChildren + 8) // 8      # ceil((numChildren + 1) / 8)
roundsByTotal    = (numAdults + numChildren + 12) // 12  # ceil(total / 12)
return 5 * min(roundsByChildren, roundsByTotal) - 5
```

Before Bob's round either adults are still waiting, in which case the children get exactly their 8 per round and the first ceiling is exact, or adults have run out, in which case every remaining candy goes to children and 12 people leave per round, making the second ceiling exact. Whichever limit is reached first determines the round, hence the minimum. The final round may hand out fewer than 12 candies, but it is the round that empties the children's queue either way.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `numAdults = 0, numChildren = 0`: Bob is the only child, served at time 0; `min(1, 1) * 5 - 5 = 0`.
- `numAdults = 0`: children get all 12 per round, so the total ceiling wins.
- Many adults: children get 8 per round, so the children ceiling wins.
- `numChildren = 0`: Bob is first in line, served in round 0.
- Exact multiples: the `+ divisor - 1` form implements the ceiling without floating point.
- Transfer only happens when one queue has fewer people than its share; the formula already accounts for both directions.
