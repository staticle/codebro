An event runs from 0 to `eventTime` with `n` non-overlapping meetings; move at most `k` of them - same durations, same relative order, still non-overlapping - to maximize the longest continuous free interval. The meetings come sorted and `k <= n`. The trap is a greedy "biggest gap plus its biggest neighbour": moving several meetings merges several gaps at once, and which ones to merge is a sliding-window choice.

## The key observation

The schedule is completely described by the `n + 1` gaps: `g_0 = start[0]`, `g_i = start[i] - end[i-1]`, `g_n = eventTime - end[n-1]`. Merging `k + 1` consecutive gaps into one free block means moving the `k` meetings between them: pack those meetings against one end of the span - they fit exactly in the space they vacated, order preserved - and the block has length equal to the sum of the `k + 1` gaps. Conversely, a free block spanning `j + 1` original gaps needs the `j` meetings between them moved, so `j <= k`. The answer is therefore the maximum sum of `k + 1` consecutive gaps.

## Approach

One pass over the gaps with a sliding sum of window size `k + 1`.

```text
gaps = [start[0]]
for i in 1..n-1: gaps.append(start[i] - end[i-1])
gaps.append(eventTime - end[n-1])
ans = s = 0
for i, x in enumerate(gaps):
    s += x
    if i >= k:
        ans = max(ans, s)
        s -= gaps[i - k]
return ans
```

Every window of `k + 1` consecutive gaps is achievable, as the packing argument shows, so the answer is at least the largest window sum. Conversely, any reachable longest block spans at most `k + 1` consecutive original gaps and its length cannot exceed their sum, so the answer is at most that same maximum. The sliding sum visits each window once in O(1) amortized time.

## Complexity

- **Time:** `O(n)` - one pass over `n + 1` gaps.
- **Space:** `O(n)` for the gaps array.

## Edge cases

- `k = n`: the window is all gaps, so the answer is `eventTime` minus the total meeting duration.
- `k = 1`: the best pair of adjacent gaps.
- Zero gaps (meetings touching): harmless, and they can join a window.
- A meeting at the start or end: `g_0` or `g_n` is 0.
- Fully booked event: every gap is 0, the answer is 0.
