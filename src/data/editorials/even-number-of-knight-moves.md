A knight must travel from `start` to `target` on a standard 8x8 board, and you must decide whether an even number of moves suffices. The naive trap is BFS over the 64 squares to find the parity of the shortest path - it works, but it computes more than needed, and the real structure is an invariant of a single move rather than a search.

## The key observation

Every knight move is `(±1, ±2)` or `(±2, ±1)` in some order, so it changes `x + y` by an odd amount - each move flips the parity of the coordinate sum, i.e. the square's color. An even number of moves therefore preserves the color parity, making `parity(start) == parity(target)` necessary. On an 8x8 board it is also sufficient: the knight graph restricted to one color class is connected, and any odd-length route between two same-color squares can be padded with a there-and-back pair of moves - two moves, zero net displacement - to make its length even without changing the endpoint.

## Approach

Compare the parities of the two coordinate sums and nothing else.

```text
return (start[0] + start[1]) % 2 == (target[0] + target[1]) % 2
```

The invariant is that the parity of `x + y` is a monovariant under knight moves up to sign: it flips on every move, so after an even number of moves it equals its initial value, forcing the target to share the parity; conversely, same parity means some route exists, and the there-and-back padding argument converts its length to even while keeping both endpoints fixed. Neither direction needs any board-specific case analysis, because the 8x8 knight graph has no isolated squares within a color class.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `start == target`: zero moves is even, and the parities match, so the answer is `true`.
- `[4, 5]` to `[6, 6]`: sums `9` and `12` have different parities, so `false` even though the squares are close.
- Adjacent-color squares are always `false`, no matter how geometrically near they look.
- Same-color squares are always `true` on this fixed 8x8 board; a smaller board could break sufficiency, but the board size is part of the problem statement.