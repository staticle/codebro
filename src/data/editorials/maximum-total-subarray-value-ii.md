Now the `k` subarrays must be *distinct* (same `[l, r]` cannot repeat), with `n` up to $5 \times 10^4$ and `k` up to $\min(10^5, n(n+1)/2)$. Part I's trick dies immediately: you cannot pick the best subarray twice. Enumerating all $\Theta(n^2)$ subarray values is still too slow, and sorting candidates on the fly per pick would re-scan everything.

## The key observation

For a fixed left end `l`, the value of `nums[l..r]` is non-decreasing in `r`: extending right can only raise the max and lower the min. So each left end has a simple candidate structure - its best *unchosen* subarray is always the one with the largest `r` not yet taken, and after picking `[l, r]` the next candidate for that left end is `[l, r-1]`. One live candidate per left end is enough.

## Approach

Build a sparse table for O(1) range max and min, so any subarray value is a constant-time query. Initialize a max-heap with the `n` candidates `[l, n-1]`, one per left end. Then perform `k` pops: each pop takes the globally best current candidate, adds its value, and - if `r > l` - pushes the shrunk candidate `[l, r-1]` for the same left end.

```text
st = sparse table over nums for max and min
pq = max-heap of (-value(l, n-1), l, n-1) for every l
ans = 0
repeat k times:
    (val, l, r) = pq.pop()
    ans += -val
    if r > l:
        pq.push((-value(l, r-1), l, r-1))
return ans
```

Correctness is the monotonicity invariant plus the standard greedy-top-k argument. For each left end, the heap holds the best subarray with that left end among all not-yet-picked ones (all smaller-`r` candidates have value at most the held one). The heap top is therefore the maximum value over every unpicked subarray: any better one would belong to some left end and beat that end's held candidate, contradicting the invariant. Picking it and pushing `[l, r-1]` restores the invariant for that left end, and singleton candidates (`r == l`, value 0) are never pushed since they can never beat anything. Thus `k` pops select exactly the `k` largest distinct subarray values, which is the maximum total.

## Complexity

- **Time:** $O(n \log n)$ to build the table, then $O((n + k) \log n)$ for the heap operations.
- **Space:** $O(n \log n)$ for the table.
- Values reach $10^9$ and `k` reaches $10^5$: accumulate in 64-bit arithmetic.

## Edge cases

- All elements equal: every value is 0, answer 0.
- `k = 1`: the single best subarray, same as Part I.
- `k` at the maximum $n(n+1)/2$: every subarray is used, including zero-valued singletons.
- `n = 1`: only the singleton, value 0.
- Shrinking stops at `r == l`; the guard keeps zero-value singletons out of the heap.