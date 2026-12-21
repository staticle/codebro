Splitting `nums` into `k` contiguous parts costs the first element of each part, so the total is `nums[0]` plus the values at the `k-1` chosen cut positions. The cuts are ordered, and the extra constraint - the start of the k-th part minus the start of the second part is at most `dist` - rules out a simple "take the k-1 smallest values anywhere" greed. With `n` up to $10^5$, enumerating cut positions is hopeless.

## The key observation

If the second part starts at $i_1$ and the k-th at $i_{k-1}$, the constraint $i_{k-1} - i_1 \le dist$ says all $k-1$ cut positions lie inside a window of `dist + 1` consecutive indices. Conversely, any `k-1` indices inside one such window are a legal choice. So the answer is `nums[0]` plus the minimum over windows $[L, L+dist]$ with $L \ge 1$ of the sum of the `k-1` smallest values in that window. For a fixed window the best choice is clearly its smallest values, and only that sum has to be maintained while the window slides.

## Approach

Set `k = k - 1`, the number of cuts. Start with the window `nums[1..dist+1]` split into two multisets: `low` holding the `k` smallest values (tracking `sumLow`) and `high` the rest. The cost of this window is `nums[0] + sumLow`. Then slide one position at a time: erase the value leaving on the left, insert the value entering on the right, and rebalance so `low` again holds exactly `k` elements.

```text
k = k - 1
low = multiset of the k smallest of nums[1 .. dist+1]
high = the remaining values of nums[1 .. dist+1]
sumLow = sum(low)
best = nums[0] + sumLow
for i = dist+2 to n-1:
    remove nums[i-dist-1] from low or high
    insert nums[i] into low if nums[i] < max(low) else high
    while |low| < k: move min(high) into low, sumLow += it
    while |low| > k: move max(low) into high, sumLow -= it
    best = min(best, nums[0] + sumLow)
return best
```

Any ordered multiset works for `low` and `high`: the Java reference uses counted `TreeMap`s, while the Python one uses heaps and searches the heap for the erased value, since a plain heap cannot delete an arbitrary element.

The invariant is that `low` contains exactly the `k` smallest values of the current window, so `nums[0] + sumLow` is the cheapest split whose cuts all lie in that window. The slide loop visits every window that can contain a legal set of cuts - the first cut is at least index 1 and the last at most `n-1` - and for each window the cheapest legal split uses its `k` smallest values. Hence the minimum over all windows is exactly the answer.

## Complexity

- **Time:** $O(n \log n)$ - each slide performs a constant number of multiset operations on a window of at most `dist + 1` elements.
- **Space:** $O(dist)$ for the two multisets.

## Edge cases

- `dist = k - 2`: the window holds exactly `k` values, so each slide has a single possible choice.
- Duplicate values: the outgoing value must be removed once, not all equal copies; counted maps or lazy deletion handle that.
- Large values: the sum can reach $k \cdot 10^9$, so 64-bit arithmetic is required.
- `dist = n - 2`: the window is the whole suffix and the slide loop never runs.
