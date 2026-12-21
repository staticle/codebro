All words have the same length `k`, and we need every starting index where a substring of length `n*k` is exactly some permutation of `words` concatenated - each word used as many times as it appears in `words`. The naive scan cuts every window into `n` chunks and compares multisets: `O(m * n * k)`, too slow for `m = 10^4` and thousands of words. The structure to exploit is alignment: every chunk of a valid window starts at a position congruent to the window start modulo `k`.

## The key observation

There are only `k` possible alignments. For a fixed residue `r`, look at the string as a sequence of chunks `s[r:r+k], s[r+k:r+2k], ...`. A valid window is a run of consecutive chunks whose multiset equals the multiset of `words`. This is a sliding-window problem over the chunk sequence: grow a window one chunk at a time and repair it when a count exceeds what `words` allows.

## Approach

Build the required counter `cnt` from `words`. For each offset `r` in `[0, k)`, keep a window of chunks `[l, p)` in characters with counts `cnt1`:

- Read the next chunk `t`. If `t` is not a word at all, no window can cross it: clear `cnt1` and set `l` past it.
- Otherwise count it. If `cnt1[t] > cnt[t]`, shrink from the left, dropping whole chunks, until the excess is gone - the window must never hold more copies of a word than exist.
- If the window holds exactly `n` chunks, its multiset equals `cnt`, so it is a valid concatenation: record `l`.

```text
cnt = Counter(words)
m = len(s); n = len(words); k = len(words[0])
ans = []
for r in range(k):
    l = r
    cnt1 = Counter()
    for each chunk start p = r, r+k, r+2k, ... while p + k <= m:
        t = s[p : p+k]
        if t not in cnt:
            cnt1.clear()
            l = p + k
            continue
        cnt1[t] += 1
        while cnt1[t] > cnt[t]:
            cnt1[s[l : l+k]] -= 1
            l += k
        if p + k - l == n * k:
            ans.append(l)
return ans
```

Invariant: `[l, p+k)` is the longest chunk-aligned, count-valid window ending at `p+k`; every chunk in it is a word and no count exceeds `cnt`. A window of length `n*k` then has `n` chunks with `cnt1[w] <= cnt[w]` for all `w`, and the totals both equal `n`, forcing `cnt1 == cnt`. Conversely, when a valid window starting at `l*` ends, no chunk in it is unknown and no count can exceed `cnt`, so the repair step never moves `l` past `l*`; the window cannot exceed `n` chunks, so `l == l*` exactly then and the start is recorded.

## Complexity

- **Time:** `O(m * k)` - each offset scans `m/k` chunks, and each chunk costs `O(k)` to slice and compare; resets and shrinks are amortized `O(1)` per chunk.
- **Space:** `O(n)` for the counters and the window.

## Edge cases

- `n * k > m`: no window fits.
- Repeated words, e.g. `["good", "good"]`: multiplicities are enforced by the counters.
- A word that is a prefix of another: chunks have fixed length, so this is harmless.
- `k == 1`: one offset and single-character chunks.
- Overlapping valid starts (for example `s = "aaaa"`, `words = ["aa", "aa"]`) are all found because the left pointer only advances to repair.
- `s` shorter than one word: the inner scan never runs.
