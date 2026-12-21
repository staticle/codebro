Repeatedly smash the two heaviest stones: equal weights annihilate, unequal weights leave their difference. Return what remains, or 0. The trap is re-sorting after every smash, which is $O(n^2 \log n)$, or reaching for a min-heap and comparing the lightest stones.

## The key observation

The rule always asks for the two largest weights, and a heap returns the maximum in $O(\log n)$. Python's `heapq` is a min-heap, so store negated weights - the smallest negative is the heaviest stone - and negate back when reading.

## Approach

- Build a heap of `-w` for every stone.
- While at least two remain, pop `y` then `x` (both negated, so `y >= x` is the heaviest pair) and restore their positive values.
- If `x != y`, push `-(y - x)`; equal stones simply disappear.
- Return the negated remaining element, or 0 if the heap is empty.

```text
h = [-w for w in stones]
heapify(h)
while len(h) > 1:
    y = -pop(h)
    x = -pop(h)
    if x != y:
        push(h, -(y - x))
return 0 if h is empty else -h[0]
```

The heap holds exactly the multiset of current stone weights, maintained by the negation. Each iteration removes the two largest, which is precisely the game's move, and reinserts their difference unless it is zero. The stone count drops by one (two removed, at most one added), so the loop terminates with zero or one stone, which is the game's result. Ties are harmless: when the two heaviest are equal, both are destroyed regardless of which is which.

## Complexity

- **Time:** `O(n log n)` - at most `n-1` rounds, each with a constant number of heap operations.
- **Space:** `O(n)` for the heap.

## Edge cases

- One stone: returned unchanged.
- Two equal stones: the heap empties and the answer is 0.
- All weights equal: an even count leaves 0, an odd count leaves one stone.
- Odd count in general: exactly one stone remains at the end.
- A difference of 0 is never pushed, matching the rule that equal stones destroy each other.
