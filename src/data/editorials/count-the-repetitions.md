We are given `str1 = [s1, n1]` and `str2 = [s2, n2]` - each string repeated that many times - and must return the largest `m` such that `[str2, m]` (that is, `s2` repeated `m * n2` times) is a subsequence of `str1`. With `n1, n2` up to `10^6` and lengths up to 100, `str1` can be `10^8` characters, so materializing it is already expensive and scanning it character by character is too slow.

The naive trap is to build `str1` and greedily count complete copies of `s2`. The count itself is right, but the per-character work is `O(n1 * |s1|)`, and the built string can be a hundred million characters. Re-deriving the scan for every copy of `s1` repeats identical work.

## The key observation

Between copies of `s1`, the scanner's entire state is the index `j` inside `s2` (the next character to match) - `0 <= j < |s2| <= 100`. Processing one full copy of `s1` from state `j` consumes some number `c` of complete `s2` copies and ends at a new state `j'`. That transition depends only on `j`, so all `|s2|` transitions can be precomputed, after which applying them `n1` times is `O(n1)`.

Greedy matching is optimal: matching each character of `s2` at its earliest possible position can only leave more of `str1` for the rest, so it maximizes the number of complete copies. Since `[str2, m]` needs `m * n2` complete copies of `s2`, the answer is `floor(total / n2)`.

## Approach

- For every starting index `j0` in `s2`: scan all of `s1` once, advancing `j` on a match and resetting `j` to `0` (incrementing `cnt`) whenever `j` reaches `|s2|`. Store `(cnt, j)` in a table.
- Simulate: start at `j = 0` with `total = 0`; repeat `n1` times, looking up the table entry for `j`, adding its count and moving to its end state.
- Return `total // n2`.

```text
n = len(s2)
for j0 in 0..n-1:
    j = j0, cnt = 0
    for ch in s1:
        if ch == s2[j]: j += 1
        if j == n: cnt += 1, j = 0
    table[j0] = (cnt, j)

total = 0, j = 0
repeat n1 times:
    (cnt, j) = table[j]
    total += cnt
return total // n2
```

After `k` copies of `s1` have been processed, `j` is the position in `s2` of the next character the greedy scan would match and `total` is the number of complete `s2` copies matched so far; the table implements exactly one such step, so the invariant holds by induction. Greedy matching maximizes complete copies by the exchange argument above, so `total` is the maximum number of `s2` copies obtainable from `str1`. A subsequence `[str2, m]` is exactly `m * n2` of those copies, hence the maximum is `total // n2`.

## Complexity

- **Time:** `O(|s1| * |s2| + n1)` - the table is built by `|s2|` scans of `s1`, then one lookup per copy of `s1`.
- **Space:** `O(|s2|)` for the table.

## Edge cases

- `s2` longer than all of `str1`: `total = 0`, answer `0`.
- `n2` larger than `total`: answer `0`.
- Repeated characters in `s1`/`s2`: the greedy pointer handles them; the table may consume several copies per `s1`.
- `s2` with no matching characters in `s1`: every table entry is `(0, j0)`, answer `0`.
- Example: `s1 = "acb", n1 = 1, s2 = "acb", n2 = 1` → one copy, answer `1`.
