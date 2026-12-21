Same circle of red/blue tiles, but now an alternating group is any `k` contiguous tiles that alternate, with `k` given. `n` reaches $10^5$ and `k` can be almost as large, so checking each of the `n` windows tile by tile is $O(nk)$ - the naive trap. The circle also means a window may wrap from the end to the front, so materializing the array twice or working modulo `n` is necessary.

## Approach

The run-length sweep from the easy version generalizes unchanged: walk two copies of `colors`, maintain the length of the alternating run ending at the current position, and count a window whenever the run is at least `k` long, but only for end positions in the second copy.

- At index `i`, compare `colors[i % n]` with `colors[(i - 1) % n]`. Equal colors reset the run to 1; different colors extend it.
- When `i >= n` and the run length is at least `k`, the `k` tiles ending at `i` alternate, so increment the answer.
- Iterating `2n` positions is enough because `k <= n`: any window of length `k` ending in `[n, 2n)` starts in `[0, 2n)`, and its start modulo `n` is unique per cyclic window.

```text
n = len(colors)
ans = cnt = 0
for i in 0 .. 2n - 1:
    if i > 0 and colors[i % n] == colors[(i - 1) % n]:
        cnt = 1
    else:
        cnt += 1
    if i >= n and cnt >= k:
        ans += 1
return ans
```

The invariant is that `cnt` is the length of the longest alternating suffix ending at `i`. It is preserved because a matching pair prevents any longer suffix, while a differing pair lets every alternating suffix be extended. A window of length `k` is alternating exactly when all of its adjacent pairs differ, i.e. when it is contained in an alternating suffix, which is exactly `cnt >= k` at its right end. The guard `i >= n` gives a bijection between counted end positions and cyclic starting positions, so each group contributes exactly one.

## Complexity

- **Time:** `O(n)` - exactly `2n` iterations, regardless of `k`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k = n`: each of the `n` starting positions describes the whole circle; the answer is `n` if the circle is perfectly alternating and 0 otherwise.
- One equal adjacent pair: no window crossing it can alternate, so the answer can drop to 0.
- `k = 3`, `n = 3`: identical to Alternating Groups I.
- `n = 10^5`, fully alternating: still `O(n)`, no window is ever inspected tile by tile.
- Short alternating runs near the seam: the doubled walk naturally covers windows that wrap around.
