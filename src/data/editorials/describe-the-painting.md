Segments `[start, end)` are painted with distinct colors, overlapping colors mix, and the mixed color at a point is the set of colors covering it - but we only report its sum. We must return the minimal list of half-open segments with a constant mix, skipping unpainted parts. The naive trap is to sweep the number line maintaining the set of active colors at every unit: that means merging sets and remembering which coordinates changed, when the answer only needs the sum. Pairwise merging of input segments loses track of which colors overlap where.

## The key observation

The sum of covering colors changes only at segment endpoints. Between two consecutive endpoints the set of covering segments is constant, hence so is its sum. The whole painting is therefore determined by a difference array over the sorted endpoints: add `color` at `start`, subtract it at `end`, and prefix-sum while sweeping. Because colors are distinct and positive, a non-zero running sum also means the region is painted.

## Approach

```text
d = {}
for (l, r, c) in segments:
    d[l] += c
    d[r] -= c

keys = sorted(d.keys())
cur = 0
for i in 0 .. len(keys) - 2:
    cur += d[keys[i]]
    if cur != 0:
        ans.append([keys[i], keys[i + 1], cur])
return ans
```

The delta at `keys[i]` is applied before emitting the segment starting there, and the delta at the next key is not - which is why the segment is `[keys[i], keys[i+1])`: a segment ending at `keys[i+1]` must not contribute to it. An unpainted gap has a zero running sum and is skipped. Adjacent pieces are never wrongly merged: a key exists only because some color starts or ends there, so the active set genuinely changes at every key, and pieces whose sums happen to be equal (different mixes can sum to the same value) must still be reported separately.

The invariant: after applying `d[keys[i]]`, `cur` is the sum of colors of all segments with `start <= keys[i] < end`, and no endpoint lies strictly between `keys[i]` and `keys[i+1]`, so the same segments cover that whole interval. Emitted pieces tile exactly the painted parts, and each has a constant mix that differs from its neighbors, which is the minimal description.

## Complexity

- **Time:** $O(m \log m)$ - sorting at most $2m$ endpoint keys dominates; the sweep is linear.
- **Space:** $O(m)$ for the delta map and the sorted keys.

## Edge cases

- A single segment produces one output piece.
- Touching segments `[1,4)` and `[4,7)` with different colors produce two pieces, not a gap.
- Unpainted gaps between segments produce nothing.
- Overlapping segments sharing a start are summed correctly by the delta map.
- Large colors make the running sum exceed 32 bits (up to $2 \cdot 10^{13}$), so use 64-bit arithmetic.
- Adjacent pieces with equal sums but different mixes stay separate, as in the third example.
