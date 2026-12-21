We may permute `nums` freely; each request `[l, r]` contributes the sum of the chosen permutation over that range, and we want the permutation maximizing the total over all requests, modulo $10^9+7$.

The naive trap is to try permutations or to re-sum every request for each candidate. The total is $\sum_i nums_{perm(i)} \cdot cover_i$, where `cover_i` is the number of requests containing index `i`. Once written that way, only the pairing between values and cover counts matters, and the rearrangement inequality says: pair the largest value with the largest count.

## Approach

- Build a difference array `d` of length `n`.
- For each request `[l, r]`: `d[l] += 1`, and `d[r+1] -= 1` if `r+1 < n`.
- Prefix-sum `d`: `d[i] += d[i-1]`, so `d[i]` becomes the exact number of requests covering index `i`.
- Sort `nums` ascending and `d` ascending.
- Return $\sum_i nums_i \cdot d_i \bmod (10^9+7)$.

```text
d = [0] * n
for (l, r) in requests:
    d[l] += 1
    if r + 1 < n: d[r + 1] -= 1
for i in 1 .. n-1:
    d[i] += d[i-1]
sort(nums); sort(d)
ans = 0
for i in 0 .. n-1:
    ans = (ans + nums[i] * d[i]) mod (10^9 + 7)
return ans
```

For any permutation the total is $\sum_i nums_{\pi(i)} \cdot d_i$: each request sums the elements in its range, so index `i` appears in exactly `d[i]` of those sums, and swapping the order of summation gives the identity. The prefix sum of the difference array is exactly the coverage count - each `+1` starts a request interval and each `-1` ends it. Finally, for two values $a \ge a'$ and two counts $b \ge b'$, $(a - a')(b - b') \ge 0$ rearranges to $ab + a'b' \ge ab' + a'b$, so swapping any inverted pair never decreases the total. Repeated swaps sort the pairing, hence the sorted dot product is maximal; it is also achievable, since `nums` may be permuted arbitrarily.

## Complexity

- **Time:** $O(n \log n + m)$ - sorting dominates, where $m$ is the number of requests; the difference array is linear.
- **Space:** $O(n)$ for the coverage array.

## Edge cases

- A single request covering the whole array: coverage is all ones, and the answer is just the array sum.
- Overlapping requests: coverage counts multiply the same index several times.
- Repeated values or repeated coverage counts: sorting pairs them arbitrarily, but the dot product is unchanged.
- One element: the only request must be `[0, 0]`.
- The un-modded dot product can reach about $10^{15}$, so the reference uses 64-bit arithmetic and reduces at each addition.
