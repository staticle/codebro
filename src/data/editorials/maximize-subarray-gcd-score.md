A subarray's score is its length times its GCD, and before choosing the subarray you may double at most `k` elements, each element at most once. The trap is deciding per subarray which elements to double: there are `2^len` choices. What matters is much narrower - doubling changes only the power of two dividing a number.

## The key observation

Write every element as `2^v * odd`. The GCD of a subarray is `2^c * g`, where `c` is the minimum `v` in the subarray and `g` is the GCD of the odd parts. Doubling one element raises its `v` by exactly one and leaves its odd part alone, so the odd part of the GCD never changes. The exponent `c` can rise by at most one, and only if every element attaining the minimum `v` is doubled - if `t` elements share that minimum, that costs `t` operations. Hence the best GCD available for the subarray is `2g` when `t <= k`, and `g` otherwise.

## Approach

Enumerate the left end `l` and extend the right end `r`. Maintain the running GCD `g`, the minimum `v` seen (`mi`) and how many elements attain it (`t`). Extending by `nums[r]`: update `g = gcd(g, nums[r])`; if the new element's `v` is below `mi`, reset `mi` and `t = 1`; if equal, increment `t`. The candidate score is `(r - l + 1) * (2g if t <= k else g)`, maximized over all windows. A precomputed count of factors of two per element makes each extension `O(1)` apart from the GCD.

```text
for each i: cnt[i] = number of factors of 2 in nums[i]
ans = 0
for l = 0 .. n-1:
    g = 0, mi = infinity, t = 0
    for r = l .. n-1:
        g = gcd(g, nums[r])
        if cnt[r] < mi: mi = cnt[r]; t = 1
        else if cnt[r] == mi: t += 1
        ans = max(ans, (r - l + 1) * (t <= k ? 2 * g : g))
return ans
```

For each window the bookkeeping is exact by induction on `r`: `g` is the window GCD, `mi` the minimum `v`, and `t` the number of elements with `v = mi`. The observation shows no assignment of at most `k` doublings can push the GCD above `2g` - the exponent rises at most one - nor above `g` when `t > k`, since the minimum cannot be raised. Both bounds are attainable: double the `t` minima, or do nothing. So the candidate is the best score for that window, and the maximum over all windows is the answer.

## Complexity

- **Time:** `O(n^2 log V)` - `O(n^2)` windows, each GCD step `O(log V)` for values up to `V`.
- **Space:** `O(n)` for the factor-of-two counts.

## Edge cases

- `k = 0`: the score reduces to the plain maximum of length times GCD.
- All elements odd: every `v` is 0, so `t` equals the window length and doubling the GCD needs that many operations.
- A single element: its score is the value, doubled when `k >= 1`.
- Doubling an element that is not at the minimum `v` never changes the GCD, so it is never needed.
- Large `k`: every window's GCD can double.
- The odd part is unaffected by doubling, so only the power of two is ever at stake.
