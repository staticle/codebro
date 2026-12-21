Same constraint as the easy version, but now `n` and the number of queries are up to `10^5`: for each query `[l, r]` count the good substrings inside `s[l..r]`. Re-running the sliding window per query is `O(nq)`, and enumerating substrings per query is even worse. Queries must be answered in `O(1)` each after a single `O(n)` preprocessing pass - the whole difficulty is packaging the window information into prefix sums.

## The key observation

For a fixed start `l`, goodness is monotone in the end: once `[l, j]` is bad, every longer window is bad too. So each `l` has a threshold `d[l]`, the first end making the window invalid (`n` if none), and `d` is non-decreasing in `l`. During the two-pointer scan we can record `d[i] = j` when start `i` is dropped at end `j`, and at the same time fill `pre[j+1] = pre[j] + (j - i + 1)` - the number of good substrings ending at `j`, prefix-summed.

## Approach

Run the two-pointer scan once. For a query `[l, r]` set `p = min(r + 1, d[l])`:

- Substrings ending before `p` and starting at or after `l` are all good and all inside the query; there are `1 + 2 + ... + (p - l) = (p-l)(p-l+1)/2` of them.
- Substrings ending at `e` in `[p, r]` are counted by `pre[r+1] - pre[p]`; none of them starts before `l`, by monotonicity of `d`.

Return the sum.

```text
cnt = [0, 0]
i = 0
d = [n] * n
pre = [0] * (n + 1)
for j in 0..n-1:
    cnt[s[j]] += 1
    while cnt[0] > k and cnt[1] > k:
        d[i] = j
        cnt[s[i]] -= 1
        i += 1
    pre[j + 1] = pre[j] + (j - i + 1)
for [l, r] in queries:
    p = min(r + 1, d[l])
    answer.push((p - l) * (p - l + 1) / 2 + pre[r + 1] - pre[p])
```

`d[l]` is exactly the first end with `[l..end]` bad: the window is invalid only when both counts exceed `k`, and `i` advances only while that happens, so the maximal good window starting at `i` ends at `d[i] - 1`. `d` is non-decreasing because a later start is a suffix of the earlier window. For a query, ends below `p` admit every start from `l` (monotonicity again), so the triangular count is exact. For ends `e >= p`, `pre` counts exactly the good substrings ending at `e`, whose starts run from `i_e` to `e`; and `i_e > l`, because if `i_e <= l` then `[l, e]` would be good, contradicting `e >= d[l]` (when `p = r + 1` this range is empty). The two end ranges partition the query's substrings, so the formula is exact.

## Complexity

- **Time:** `O(n + q)` - one scan, then constant work per query.
- **Space:** `O(n)` for `d` and `pre`.

## Edge cases

- `k >= n`: `d[l] = n` for all `l`, and each query returns all of its substrings, `(r-l+1)(r-l+2)/2`.
- Single-character query: returns 1.
- `d[l] = n` with `r = n-1`: `p = n` and the second term is 0.
- Answers can exceed 32 bits: `n = 10^5` allows about `5 * 10^9` substrings, so the Java reference returns `long[]`.
- Queries are distinct in the input, but the algorithm never relies on that.
- A start with no invalid end simply keeps `d[l] = n`.
- When the query ends before the threshold, `p = r + 1` and only the triangular term contributes.
