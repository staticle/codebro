Chips sit at positions on a line - up to $10^9$ - and must all gather at one position. Moving a chip by 2 costs nothing; moving it by 1 costs one. The naive trap is to treat this as a distance problem and try every candidate meeting point, or to run a shortest-path search over the position range: the range is huge, and the real structure is much simpler.

## The key observation

Moves of ±2 never change a chip's parity, and they are free, so a chip can reach any position of its own parity at zero cost. Changing parity requires a ±1 move, which costs exactly 1. Once a target position is fixed, chips of its parity pay 0 and every other chip pays exactly 1 - one odd move, then free even moves. So the cost depends only on the parities of the chips, not on the distances.

## Approach

- Count chips at odd positions: `odd = sum(p % 2)`.
- The remaining chips are even: `even = len(position) - odd`.
- Return `min(odd, even)`: gathering on an even position costs `odd`, gathering on an odd position costs `even`.

```text
odd = 0
for p in position:
    odd += p % 2
return min(odd, len(position) - odd)
```

For a target `t` of parity `q`, every chip with parity `q` walks to `t` using only ±2 moves, for 0. Every chip with the other parity must change parity at least once, and only a ±1 move does that, so it costs at least 1; one ±1 move followed by ±2 moves achieves exactly 1. Thus the cost of gathering at `t` is the number of chips of the opposite parity, and minimizing over the two possible parities of `t` gives `min(odd, even)`. No solution can do better, because every gathering position has some parity.

## Complexity

- **Time:** `O(n)` - one pass over the positions.
- **Space:** `O(1)` - two counters.

## Edge cases

- All chips share a parity: everything moves for free, answer 0.
- One chip: 0.
- Two chips of opposite parity: 1.
- `[1, 1000000000]`: the parities differ, answer 1 - the huge distance is irrelevant.
- Duplicate positions: counted individually, which is right because each chip moves independently.
- Large positions: only `p % 2` is read, so there is no overflow or range issue.
