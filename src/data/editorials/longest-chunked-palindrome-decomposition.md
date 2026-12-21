We must cut `text` into the maximum number of non-empty chunks that mirror each other: the first chunk equals the last, the second equals the second-to-last, and so on, with an optional middle chunk. The length is at most 1000. The naive trap is a DP over all intervals, or believing the outer chunks should be as long as possible; in fact the opposite is optimal.

## The key observation

Suppose a decomposition has outer chunks `q` at both ends, and let `p` be the shortest non-empty prefix that is also a suffix. `p` is a border of `q`, so `q = p + u` and `q = v + p` with `|u| = |v|`. Since `q` has period `|p|`, `u = v`, hence `q = p + u = u + p`. If `u` were non-empty, `p, u, c2, ..., c_{k-1}, u, p` would still be a valid chunked palindrome - the mirror pairing is preserved and the concatenation is unchanged - but with two more chunks, contradicting optimality. So every optimal decomposition peels the shortest matching border, and greedy is safe.

## Approach

Keep two pointers `i` and `j` around the unprocessed middle. Try candidate chunk lengths `k = 1, 2, ...` while the left and right candidates do not overlap (`i + k - 1 < j - k + 1`). If `text[i..i+k)` equals `text[j-k+1..j]`, count two chunks, move `i` forward and `j` backward by `k`, and restart with `k = 1`. If no `k` matches, the remaining middle is one chunk: count it and stop. When the pointers cross (even remaining length with exact halves matched), no middle chunk is added.

```text
ans = 0; i = 0; j = n - 1
while i <= j:
    found = false
    for k = 1 while i + k - 1 < j - k + 1:
        if text[i .. i+k-1] == text[j-k+1 .. j]:
            ans += 2; i += k; j -= k; found = true; break
    if not found:
        ans += 1; break
return ans
```

Each successful peel removes a matched pair, so the running count is always a valid decomposition's chunk count. The exchange argument shows an optimal decomposition also peels the shortest border at every step, so by induction greedy's count equals the optimum. The loop guard only prevents the two candidate chunks from overlapping; a leftover middle of any length is always allowed as a single chunk.

## Complexity

- **Time:** `O(n^2)` - a peel of size `k` costs `O(k^2)` character comparisons and the peeled lengths sum to `O(n)`, while the final failed scan costs `O(n^2)` once.
- **Space:** `O(1)` beyond the input (languages that slice allocate `O(k)` per comparison).

## Edge cases

- A palindrome: each border peels a pair, giving `n` chunks (`"aba"` gives 3, `"abba"` gives 4).
- `"merchant"`: no border, returns 1.
- Two equal halves: `"abab"` gives 2.
- Single character: returns 1.
- A middle that never matches becomes one chunk: `"abxcdxab"` peels `ab`, then `x`, leaving `cd`, for 5 chunks.
