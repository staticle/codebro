A trade turns one `1`-block surrounded by zeros into zeros, then turns one zero block surrounded by ones into ones. The answer counts active positions in the whole string afterwards: the total number of ones plus the net gain. With up to `10^5` queries, simulating each is hopeless; the reference precomputes zero runs and answers each query with a constant number of cases plus a range maximum.

## The key observation

Only a `1`-block with zeros on both sides can be traded. After the two conversions the gain is exactly the number of zero cells that become ones - the zero run left of the block plus the zero run right of it - because the traded `1`-block disappears but was already counted. Hence `answer = total_ones + best_gain`, with runs clipped to the query; the augmented `1`s let a boundary zero run count as surrounded.

## Approach

- Record the zero runs `(start, len)` and `idx[i]`: the run containing `i`, or the last run before `i` when `s[i] = '1'`.
- For each gap between consecutive runs, store `G[j] = runs[j].len + runs[j+1].len` in a sparse table for range maximum.
- For a query `[L, R]`, the gain depends on which of the chosen block's zero runs are clipped:
  - Neither clipped: `j` ranges over fully interior gaps, answered by the sparse table.
  - Both clipped: only possible when `L` and `R` lie in adjacent runs; gain `cntL + cntR`.
  - Only the left clipped: gain `cntL + runs[iL+1].len`.
  - Only the right clipped: gain `cntR + runs[iR-1].len`.
- Take the best gain (or none) and add `total_ones`.

```text
runs = zero runs; idx[i] = containing or previous run
G[j] = runs[j].len + runs[j+1].len; sparse = range max over G
for (L, R) in queries:
    iL = idx[L]; iR = idx[R]
    cntL = s[L]=='0' ? runs[iL].len - (L - runs[iL].start) : -1
    cntR = s[R]=='0' ? R - runs[iR].start + 1 : -1
    best = total_ones
    lo = iL + 1; hi = iR - (s[R]=='0')
    if lo < hi: best = max(best, total_ones + sparse.max(lo, hi-1))
    if s[L]=='0' and s[R]=='0' and iL+1 == iR:
        best = max(best, total_ones + cntL + cntR)
    if s[L]=='0' and iL+1 < iR + (s[R]=='1'):
        best = max(best, total_ones + cntL + runs[iL+1].len)
    if s[R]=='0' and iL < iR-1:
        best = max(best, total_ones + cntR + runs[iR-1].len)
    append best
```

For any trade inside the query, the block lies between two zero runs. If both runs are fully inside, its gain appears in `G` and the sparse table maximizes over all such blocks. If a run is clipped at `L` or `R`, exactly one of the four boundary cases applies, using the clipped length and the full length on the other side. These cases exhaust the possibilities, so `best` is the maximum gain over all legal trades; adding the unchanged `total_ones` gives the final count.

## Complexity

- **Time:** `O(n + z log z + q)` with `z` zero runs and `q` queries - one sparse-table query per query.
- **Space:** `O(z log z)` for the sparse table plus `O(n)` for `idx`.

## Edge cases

- No zeros in `s`: every query returns `n`.
- All zeros: there is no `1`-block to trade, so every answer is `0`.
- Single-character queries: no block fits, answer is the total ones.
- Query endpoints inside long zero runs: `cntL` and `cntR` handle the clipping.
- Starting or ending inside a `1`-block: `idx` points at the previous zero run; the `-1` sentinels are only read by branches guarded on a zero endpoint.
