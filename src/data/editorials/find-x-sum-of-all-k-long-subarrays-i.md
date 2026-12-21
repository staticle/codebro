For every window of `k` consecutive elements, the x-sum keeps the occurrences of the `x` most frequent values - ties go to the larger value - and adds them up. With `n <= 50` a fresh recount per window already passes, but the reference solution is built like the hard version: never rebuild the ranking, just patch the two values that changed.

## Approach

Track `cnt[v]`, the occurrences of `v` in the current window, and split the distinct values into two ordered sets keyed by the pair `(freq, value)`: `left` holds the top `x` pairs, `right` holds the rest. Lexicographic order on the pair is exactly the problem's ranking - more frequent first, larger value on ties. `total` is the sum of `freq * value` over `left`, which is the current x-sum.

When a value's count changes, delete its old pair from whichever set contains it, update `cnt`, then insert the new pair: into `left` if it beats `left`'s minimum, otherwise into `right`. Once the window is full, rebalance - move the largest pair of `right` into `left` while `left` has fewer than `x` entries, and the smallest pair of `left` into `right` while it has more - then record `total`. Drop the element that just left the window and continue.

```text
for i in 0..n-1:
    remove_pair(nums[i])          # delete the old (freq, value) key
    cnt[nums[i]] += 1
    add_pair(nums[i])             # insert the new key
    j = i - k + 1
    if j < 0: continue
    while len(left) < x and right:
        p = max(right); move p to left; total += p.freq * p.value
    while len(left) > x:
        p = min(left); move p to right; total -= p.freq * p.value
    answer[j] = total
    remove_pair(nums[j])
    cnt[nums[j]] -= 1
    add_pair(nums[j])
```

The invariant is that `left` always holds the `x` largest pairs and every key in `left` is at least every key in `right`; `total` then equals the x-sum by definition. Inserting on the correct side preserves the separation, and the two rebalance loops restore the size exactly. Because a pair is removed before its count changes and reinserted after, the sets always describe the current window, so each recorded `total` is correct.

## Complexity

- **Time:** `O(n log n)` - a constant number of ordered-set operations per element.
- **Space:** `O(n)` for the counts and the two sets.

## Edge cases

- Fewer than `x` distinct values: `right` empties, all pairs end up in `left`, and the x-sum is the whole window sum.
- `x = k`: every occurrence is kept.
- Ties in frequency: the value breaks them, exactly as `(freq, value)` ordering does.
- A value whose count drops to zero is never reinserted.
- The first `k - 1` positions only grow the window; no answer is recorded yet.
