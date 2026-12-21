Given `word` and `k`, count the substrings that are complete: every character in the substring occurs exactly `k` times, and adjacent characters differ by at most 2 positions in the alphabet. `word` can be 10^5 characters, so enumerating all O(n^2) substrings and recounting each is hopeless. Two observations shrink the search: the adjacency rule splits the string into independent segments, and the "exactly k times each" rule fixes a window's length once its number of distinct characters is known.

## The key observation

"Adjacent characters differ by at most 2" is a local condition, so a substring satisfies it exactly when it lies inside a maximal segment of `word` where every consecutive pair satisfies it. Split once at each boundary where the difference exceeds 2, and solve each segment independently.

Inside a segment, a complete substring with `i` distinct characters has length exactly `i * k`, so only 26 lengths matter (`i = 1 .. 26`). For a fixed length `i*k`, slide a window and track `cnt[c]`, the occurrences of each letter, plus `freq[x]`, the number of letters currently having count `x`. The window is complete iff `freq[k] == i`: since its length is `i*k`, `i` letters with count `k` fill it completely, forcing every other letter to count 0. No separate maximum check is needed.

## Approach

```text
split word into maximal segments where adjacent letters differ by <= 2
ans = 0
for seg in segments:
    for i in 1 .. 26:
        L = i * k
        if L > len(seg): break
        cnt, freq = counts of seg[0 .. L-1]
        ans += (freq[k] == i)
        for j in L .. len(seg)-1:
            add seg[j]; remove seg[j-L]
            ans += (freq[k] == i)
return ans
```

The initial window plus one window per right endpoint checks every length-`L` window exactly once.

For a fixed `L`, `freq[k] == i` is necessary and sufficient: complete means exactly `i` letters occur `k` times and all others 0, which is precisely what `freq[k] == i` encodes given the total length `i*k`. Each complete substring has a unique distinct count `i`, lies in a unique segment, and is a unique window for that `i`, so it is counted exactly once. Incomplete windows fail on counts (`freq[k] != i`) or on adjacency (they cross a segment boundary).

## Complexity

- **Time:** `O(26 n) = O(n)` - at most 26 lengths per segment, each scanned linearly.
- **Space:** `O(1)` - 26 counters plus a frequency map over counts.

## Edge cases

- `k` larger than a segment: no window fits, contributes 0.
- `k = 1`: every single character counts; longer windows need distinct letters.
- The whole word is one segment: the split loop is a no-op.
- Every adjacent pair is far apart: segments are single letters; each contributes 1 when `k = 1`, otherwise 0.
- Counts that drop to 0 must also be tracked in `freq`, or a later `freq[k]` check can be wrong.
- Repeated letters: the `cnt`/`freq` bookkeeping handles them without special cases.
