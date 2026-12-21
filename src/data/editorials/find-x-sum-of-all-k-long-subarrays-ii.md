Same x-sum as the easy version - keep the `x` most frequent values of each window, ties to the larger value - but now `n` is `10^5` and values reach `10^9`. Recounting and re-sorting every window costs `O(n k log k)`, far too slow, and the x-sum itself can exceed a 32-bit integer since a window may hold `k * 10^9`. The frequency table only changes at two positions per slide, so the ranking should be patched, not rebuilt.

## Approach

Maintain `cnt[v]` for the window and an ordered partition of the distinct values, keyed by `(freq, value)`:

- `left` - the `x` best pairs, with `total = sum(freq * value)` over them;
- `right` - everything else.

The pair order matches the definition (frequency first, value on ties), so the x-sum is just `total`. For an incoming or outgoing value, erase its current pair from its set, update `cnt`, and insert the new pair on the side that keeps the partition valid - into `left` when it is larger than `left`'s minimum, otherwise into `right` (the first pair always lands in `right` and is promoted by the fill step). After each slide, shift the maximum of `right` into `left` until `left` has `x` entries (or `right` is empty), and the minimum of `left` back into `right` while it is overfull.

```text
for i in 0..n-1:
    update(nums[i], +1)
    j = i - k + 1
    if j < 0: continue
    fill left from the maximum of right while len(left) < x
    demote the minimum of left while len(left) > x
    answer[j] = total
    update(nums[j], -1)

update(v, delta):
    if cnt[v] > 0: erase (cnt[v], v) from left or right
    cnt[v] += delta
    if cnt[v] > 0: insert (cnt[v], v) into the correct side
```

The invariant is the partition itself: every pair in `left` is at least every pair in `right`, and `left` holds exactly the `x` largest (or all pairs when fewer exist). Insertion preserves the separation by construction, and the two shifts restore the size, so `total` is always the x-sum of the current window. Every window is processed once, and each element causes a constant number of ordered-set updates.

## Complexity

- **Time:** `O(n log n)` - each slide performs a constant number of ordered-set operations.
- **Space:** `O(n)` - counts plus at most the window's distinct values in the sets.

## Edge cases

- Sums beyond 32-bit: use 64-bit accumulation (the Java signature returns `long[]`).
- Fewer than `x` distinct values: `left` takes them all and the x-sum is the window sum.
- Values up to `10^9` with heavy duplication: the pair `(freq, value)` stays unique because each value has one pair.
- `x = k` keeps every occurrence; `k = 1` makes each window a single value.
- A count that reaches zero is dropped from the sets, never kept as a zero-frequency pair.
