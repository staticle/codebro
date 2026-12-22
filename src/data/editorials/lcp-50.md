A list of heroes holds `gem[i]` energy gems, and each gift `[x, y]` moves half of hero `x`'s gems - rounded down - to hero `y`. The gifts happen strictly in order, so every later gift sees the result of every earlier one. With at most $10^4$ gifts, direct simulation is cheap; the traps are the rounding and the ordering. Halving with `>> 1` (or `// 2` on a non-negative count) is floor division, exactly what the statement asks, while rounding up would drift. Updating from a snapshot of the array is also wrong: after `[x, y]`, the next gift may read either endpoint again.

## Approach

- Keep one mutable array and process `operations` left to right.
- For each `[x, y]`, take `v = gem[x] >> 1`, the floor of half.
- Subtract `v` from `gem[x]` and add it to `gem[y]`.
- When done, return `max(gem) - min(gem)`.

```text
for (x, y) in operations:
    v = gem[x] >> 1
    gem[x] -= v
    gem[y] += v
return max(gem) - min(gem)
```

The invariant is that before gift `j`, `gem` equals the gem counts after the first `j` gifts of the statement. A gift moves exactly `floor(gem[x] / 2)` gems from `x` to `y`; the reference computes that once and applies both sides of the transfer, so the total is conserved and no later gift reads a stale value. After the loop the invariant covers all gifts, and the answer is by definition the spread between the largest and smallest counts.

## Complexity

- **Time:** `O(len(gem) + len(operations))` - one pass over the gifts plus a pass for the minimum and maximum.
- **Space:** `O(1)` beyond the input array.

## Edge cases

- `x == y`: the hero gives half to themselves; subtracting and adding the same value is a no-op.
- `gem[x]` is `0` or `1`: the half is `0`, so nothing moves.
- No operations: the answer is the spread of the initial array.
- All counts equal: the answer is `0`.
- A hero can give away gems received earlier in the same operation list; in-place order handles it.
