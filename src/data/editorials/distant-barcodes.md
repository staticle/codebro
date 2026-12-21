We must rearrange a row of barcodes so that no two adjacent values are equal, and we may return any valid answer; the input guarantees one exists, which means no value occurs more than $\lceil n/2 \rceil$ times. The naive trap is shuffling or filling left to right with the most frequent remaining value: with equal frequencies that strategy strands the last copies of a value next to each other. Another dead end is enumerating permutations. The frequency bound is small enough that sorting by frequency and interleaving deterministically always works.

## Approach

1. Count each barcode's frequency.
2. Sort the barcodes by frequency descending, breaking ties by value ascending. Equal values end up contiguous, with the most frequent values first.
3. Write the sorted list into the answer's even positions `0, 2, 4, ...` first, then into the odd positions `1, 3, 5, ...`.

```text
cnt = frequencies of barcodes
sort barcodes by (-cnt[x], x)
half = (n + 1) // 2
ans = array of n zeros
ans[0, 2, 4, ...] = barcodes[0 .. half-1]
ans[1, 3, 5, ...] = barcodes[half .. n-1]
return ans
```

The fill order spreads copies of the same value out: because equal values are consecutive in the sorted list, consecutive copies land in slots two apart, one parity at a time. Filling all even slots before any odd slot means the only adjacency between the two passes is at the seam, and every adjacent output pair takes its two elements from sorted indices that are `half` apart (even slot then odd slot) or `half - 1` apart (odd slot then even slot).

Could such a pair be equal? If so, the run of equal values between those indices would have length at least `half`. A run that long is a maximum-frequency run, and since the list is sorted by frequency, at least one full run of size `half` comes before it - two runs of size `half` already exceed `n` when `n` is odd, and fill the array exactly when `n` is even, which forces the second run to start at index `half`, not earlier. But the lower index of any odd-to-even pair is at most `half - 1`, and an even-to-odd pair would need a run of length `half + 1`, impossible outright. Hence no adjacent pair is equal.

## Complexity

- **Time:** `O(n log n)` - sorting dominates; counting and placement are linear.
- **Space:** `O(n)` - the frequency map and the answer array.

## Edge cases

- One barcode: returned as is.
- All values distinct: sorting is by value, and the interleaving is trivially valid.
- Maximum frequency exactly $\lceil n/2 \rceil$, e.g. `[1,1,1,2,2]`: the dominant value occupies every other slot, `[1,2,1,2,1]`.
- Many values with equal frequency: the value tie-break keeps the sorted list deterministic, and any order among equals would still be valid.
- `n` even versus odd: `half = (n+1)//2` makes the even pass one slot longer for odd `n`, matching where the extra copy of a dominant value must go.
- Large values up to 10000: they are only ever compared and counted, never used as indices.
