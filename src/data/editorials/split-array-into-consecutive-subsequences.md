The input is sorted, and we must decide whether it can be partitioned into subsequences, each strictly consecutive by value (`v, v+1, v+2, ...`) and each of length at least three. The constraint that matters is that every element must be used; since the array is sorted, any consecutive-by-value group can be realized as a subsequence, so the order itself stops being a problem. The naive trap is forming triples greedily: `[1,2,3,3,4,4,5,5]` becomes `[1,2,3]`, `[3,4,5]`, and a stranded `[4,5]`, yet the answer is true (`[1,2,3,4,5]` plus `[3,4,5]`). Extending existing sequences before starting new ones is what makes it work, and among the extendable ones the shortest must go first.

## Approach

- Keep a map from value to a min-heap of the lengths of subsequences currently ending at that value.
- Process each `v` in order:
  - If `v - 1` has a non-empty heap, pop its smallest length `q`, push `q + 1` into `v`'s heap, and delete the `v - 1` entry if it became empty.
  - Otherwise push `1` into `v`'s heap - a new subsequence starts here.
- After the sweep, if any heap's minimum is below `3`, return false; otherwise true.

```text
heaps = empty map value -> min-heap
for v in nums:
    if heaps[v - 1] is non-empty:
        q = heaps[v - 1].pop()
        heaps[v].push(q + 1)
        if heaps[v - 1] is empty: delete heaps[v - 1]
    else:
        heaps[v].push(1)
for heap in heaps.values:
    if heap.min() < 3: return false
return true
```

Invariant: after a prefix is processed, each heap holds exactly the lengths of a set of consecutive subsequences ending at that value, and together they cover every processed element. Extending length `q` by `v` keeps a sequence consecutive, and starting `1` is the only option when nothing ends at `v - 1`. Extending the shortest first is the standard exchange: a sequence below length three is a debt that only future values can pay, so paying the smallest debt first cannot leave a worse state - swapping an extension from a longer to a shorter sequence never lowers the minimum length, and a longer sequence can afford to wait. At the end no future values arrive, so every sequence must already be valid, which is exactly `min >= 3` for each ending value.

## Complexity

- **Time:** `O(n log n)` - one heap operation per element, each `O(log n)`.
- **Space:** `O(n)` - the heaps hold one length per sequence, and there are at most `n`.

## Edge cases

- Fewer than three elements: false.
- `[1,2,3]`: true, a single sequence.
- `[1,2]`: false - sequences of length below three remain at the end.
- `[1,2,3,3,4,5]`: true, two triples.
- `[1,2,3,4,4,5]`: false - a 4 starts a length-1 sequence that only reaches 2.
- `[1,2,3,3,4,4,5,5]`: true - the greedy must extend, not start a triple.
- Negative values: ordinary map keys, e.g. `[-1,0,1]` is true.
- Long runs: `[1,2,3,4,5]` is one valid sequence.
