Given a `0/1` flowerbed and a number `n`, decide whether `n` new flowers can be planted with no two adjacent. The trap is hand-written case analysis: a run of zeros between two flowers yields `(run - 1) / 2` plantings, but runs at the two ends behave differently, and the boundary conditions are easy to get off by one. Treating the space outside the array as empty removes all of that.

## Approach

Greedy, left to right. A plot `i` can be planted if it is empty and both neighbors are empty (positions outside the array count as empty). Plant it, decrement `n`, and continue. Return `n <= 0`.

The reference pads the bed with a zero at each end (or checks the boundaries explicitly), so every plot has a real left and right neighbor.

```text
bed = [0] + flowerbed + [0]
for i in 1 .. len(bed) - 2:
    if bed[i-1] == 0 and bed[i] == 0 and bed[i+1] == 0:
        bed[i] = 1
        n -= 1
return n <= 0
```

The greedy choice is optimal. Invariant: after scanning the first `i` plots, the greedy has planted as many flowers as possible in that prefix, and its last plot is occupied only if that does not hurt. Planting at the leftmost available plot can never block a later opportunity that a different choice would have kept: it occupies `i` and forbids `i-1` and `i+1`, but any solution that skips `i` can move its next flower to `i` without losing a count, since nothing to the left can be planted anymore and `i` is at least as far left as whatever it replaces. Hence the greedy count is the maximum, and `n <= 0` is exactly the answer. The initial constraint that no two flowers are adjacent only makes the argument cleaner; the scan works even without it.

## Complexity

- **Time:** `O(m)` for `m` plots - one pass.
- **Space:** `O(1)` extra beyond the padded copy (the Java reference mutates the input in place).

## Edge cases

- `n = 0` is always true, regardless of the bed.
- A single empty plot `[0]` accepts one flower; `[1]` accepts none.
- Empty plots at both ends are plantable, thanks to the sentinel zeros.
- `[1,0,0,0,1]` accepts one (`[1,0,1,0,1]`), not two.
- All zeros: capacity is `ceil(m / 2)`.
- Existing adjacent flowers would violate the stated constraints, but the greedy still counts correctly the plantings that avoid both.
