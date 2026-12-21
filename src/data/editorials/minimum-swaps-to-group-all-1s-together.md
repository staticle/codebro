We may swap any two positions of a binary array, and want all `1`s contiguous, minimizing swaps. The length can reach `10^5`. The naive trap is to pick a destination and simulate moving each `1`, or to try subsets of positions; swaps are exchanges, so the right way to think is in terms of a target window.

## The key observation

Let `k` be the total number of ones. The final block has exactly `k` ones, so it occupies some window of `k` consecutive positions. Fix a window: its `t` ones can stay, and each of its `k - t` zeros must be swapped with one of the `k - t` ones outside the window. So the window costs exactly `k - t` swaps, and every window is achievable. Minimizing swaps means maximizing `t`, the number of ones in a window of size `k` - a fixed-size sliding window maximum.

## Approach

- Count `k`, the number of ones.
- Sum the first window `data[0..k)` and record it as the best.
- Slide: add the entering element, subtract the leaving one, update the best.
- Return `k - best`.

```text
k = count of 1s in data
t = sum(data[0..k)); best = t
for i = k .. n-1:
    t += data[i] - data[i-k]
    best = max(best, t)
return k - best
```

The sliding sum is exactly the count of ones in each window, updated in constant time, so the maximum over all windows is correct. Each window is realizable: its `k - t` zeros are matched one-to-one with the `k - t` ones outside, and swapping each pair turns the window into all ones without disturbing the rest. Conversely, whatever arrangement results, the final block occupies some window and needs at least `k - t` swaps for that window, so the minimum is exact.

## Complexity

- **Time:** `O(n)` - one pass to count, one pass to slide.
- **Space:** `O(1)`.

## Edge cases

- All zeros (`k = 0`): the window is empty, returns 0.
- All ones (`k = n`): returns 0.
- A single one: any window containing it has `t = 1`, returns 0.
- Alternating values: `[1,0,1,0,1]` has `k = 3`, the best window holds 2 ones, answer 1.
- Ones already together: every window is not full but the densest one has `t = k`, answer 0.
