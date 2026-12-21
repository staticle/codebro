The array is binary and circular, and we must gather all the 1s into one contiguous block with the fewest swaps. Circularity is the whole twist: the optimal block may wrap around index 0, as in `[1,1,0,0,1]`. The naive trap is to solve the linear version - slide a window over the array once - which misses wrapping windows, or to simulate swaps, which is both slow and hard to reason about.

## The key observation

If there are $k$ ones, the final group occupies exactly $k$ consecutive circular positions. Inside that window, every position already holding a 1 is fine; every 0 must be swapped with a 1 from outside. Since the total number of ones equals the window size, the number of ones outside equals the number of zeros inside, so the required swaps are exactly the zeros in the window - that is, $k - (\text{ones inside})$. Minimizing swaps therefore means maximizing the number of ones in a circular window of length $k$.

## Approach

Count $k$. Slide a window of length $k$ around the circle and maintain the count of ones inside it, keeping the maximum seen. Iterate starting positions over the doubled range `[k, n + k)` and index with modulo: add the entering element `nums[i % n]`, remove the leaving element `nums[(i - k + n) % n]`. The answer is `k - maxOnes`.

```text
k = count of 1s in nums
n = len(nums)
cnt = sum(nums[0 : k])          # first window
best = cnt
for i in k .. n + k - 1:
    cnt += nums[i mod n]
    cnt -= nums[(i - k) mod n]
    best = max(best, cnt)
return k - best
```

The invariant is that `cnt` is the number of ones in the circular window of length $k$ ending just before position `i`, and `best` is the maximum over all windows examined so far. Starting at offset $k$ and advancing $n$ times visits every distinct starting position $0..n-1$ exactly once, so no circular block is missed. For the best window, the $k - best$ zeros can be swapped one-for-one with the matching ones outside, which achieves that many swaps; no window can do better because every final block is one of the windows considered. Hence `k - best` is minimal.

## Complexity

- **Time:** $O(n)$ - one count pass and one sliding pass.
- **Space:** $O(1)$ - two counters.

## Edge cases

- All ones: $k = n$, some window is all ones, answer 0.
- All zeros: $k = 0$, the window is empty, answer 0.
- Ones already contiguous, possibly across the boundary: answer 0.
- Exactly one 1: $k = 1$, every window has one 1, answer 0.
- Alternating bits: the best window holds about half ones, the rest must be swapped.
