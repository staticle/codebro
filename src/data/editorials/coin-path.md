`coins` is 1-indexed, you start at index 1, must finish at index `n`, may jump at most `maxJump` forward, cannot land on a `-1`, and pay `coins[i]` whenever you land on `i`. Return the cheapest sequence of visited indices, the lexicographically smallest one among equal costs, or `[]` if the end is unreachable. The constraint that matters is `n <= 1000` and `maxJump <= 100`: an `O(n * maxJump)` dynamic program is comfortably fast, while enumerating paths is exponential and a greedy walk by cheapest next coin is wrong on ties and dead ends. The extra twist is the tie-break: cost alone is not enough, the answer is a path.

## Approach

- `f[i]` is the minimum cost from `i` to `n`, including the coin paid at `i`. Set `f[n-1] = coins[n-1]` and everything else to infinity.
- Sweep `i` from `n-2` down to `0`. Skip `-1` cells. For each `j` in `(i, i + maxJump]` that is in range, relax `f[i] = min(f[i], coins[i] + f[j])`.
- If `f[0]` is still infinity, return `[]`.
- Reconstruct left to right: keep `remaining = f[0]`; for `i = 0 .. n-1`, if `f[i] == remaining`, append `i + 1` and subtract `coins[i]` from `remaining`.

```text
if coins[n-1] == -1: return []
f = array of infinity, length n
f[n-1] = coins[n-1]
for i from n-2 down to 0:
    if coins[i] == -1: continue
    for j from i+1 to min(n-1, i + maxJump):
        f[i] = min(f[i], coins[i] + f[j])
if f[0] == infinity: return []
ans = []
remaining = f[0]
for i from 0 to n-1:
    if f[i] == remaining:
        ans.append(i + 1)
        remaining -= coins[i]
return ans
```

`f[i]` is correct by backward induction: a path from `i` pays `coins[i]` and then continues from some `j` at most `maxJump` ahead, and taking the best `f[j]` over exactly that window is the best continuation. During reconstruction, every optimal path's indices satisfy `f[i] == remaining` at each step, because the cost left after visiting `i` is `f[i] - coins[i]` and the next index must realize that minimum. Scanning left to right picks the smallest such index, so the produced prefix is lexicographically no larger than any other optimal path's prefix, inductively over the whole path. It is also a legal path: after choosing `i`, `remaining` equals the minimum of `f` over `(i, i + maxJump]`, so the first later index holding that value lies inside the window. A finite `f[i]` implies `coins[i] != -1`, so no forbidden cell is visited, and the scan ends by taking `n-1`.

## Complexity

- **Time:** `O(n * maxJump)` for the DP plus `O(n)` for the reconstruction.
- **Space:** `O(n)` for `f` and the answer.

## Edge cases

- `coins[n-1] == -1`: the end is unreachable, return `[]`.
- A `-1` gap wider than `maxJump`: `f[0]` stays infinite, return `[]`.
- `n == 1`: the single cell is both start and end, answer `[1]`.
- `maxJump >= n`: every reachable index is a direct candidate.
- Zero-cost coins: many paths tie, and the leftmost scan still returns the lexicographically smallest.
- Negative coin values cannot occur - `-1` is the only negative and it marks an obstacle - so there are no negative cycles to worry about.
