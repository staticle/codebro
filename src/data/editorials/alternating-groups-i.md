Tiles on a circle are red (`0`) or blue (`1`). A group is any three contiguous tiles whose middle tile differs from both neighbors; because the tiles form a circle, a group may start at the last tile and continue at the front. With $n \le 100$ almost anything passes, so the trap is not speed but the wrap-around: indexing a triple with `(i + 1) % n` and `(i + 2) % n` is easy to get wrong, and it is easy to count a group twice or to forget that the first and last tiles are adjacent. The reference solution sidesteps both by walking two copies of the array and tracking the length of the current alternating run.

## Approach

- Read the circle as the doubled sequence `colors[i % n]` for `i` from 0 to `2n - 1`.
- Keep `cnt`, the length of the alternating run ending at `i`. If the color at `i` equals the color at `i - 1`, the run breaks and `cnt = 1`; otherwise `cnt` grows by one.
- A length-3 window ending at `i` alternates exactly when `cnt >= 3`, so add one to the answer in that case, but only when `i >= n`.
- The `i >= n` guard avoids duplicates: every cyclic group has exactly one end position in `[n, 2n)`.

```text
n = len(colors)
ans = cnt = 0
for i in 0 .. 2n - 1:
    if i > 0 and colors[i % n] == colors[(i - 1) % n]:
        cnt = 1
    else:
        cnt += 1
    if i >= n and cnt >= 3:
        ans += 1
return ans
```

The invariant is that after iteration `i`, `cnt` is the length of the longest alternating suffix of the doubled sequence ending at `i`. It holds at `i = 0` (`cnt = 1`) and at each step: if the two last colors match, no suffix longer than one alternates; otherwise every alternating suffix can be extended by the new tile, so the longest one grows by exactly one. A three-tile window is alternating precisely when both of its adjacent pairs differ, which is the same as saying it lies inside an alternating suffix, i.e. `cnt >= 3` at its end. Since every window has one end in `[n, 2n)` and every end there corresponds to a distinct starting position, each group is counted once.

## Complexity

- **Time:** `O(n)` - two passes over the array, `O(1)` per index.
- **Space:** `O(1)` beyond the input.

## Edge cases

- All tiles the same color: `cnt` never passes 1, answer 0.
- Perfectly alternating circle: every one of the `n` windows qualifies.
- `n = 3`: the three possible windows are exactly the three starting positions.
- A break exactly at index `n` (the seam): handled because the comparison at `i = n` compares `colors[0]` with `colors[n - 1]`.
- `n` even and alternating: still `n` groups, not `n / 2` - the guard is about end positions, not symmetry.
