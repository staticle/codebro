Find the longest subarray whose union of distinct prime factors has size at most `k`. The naive route recomputes the union for every subarray, `O(n^2)` windows times the factors per element, which is far too slow at `n = 10^5`. Two details are easy to get wrong: the set is of *distinct* primes (`4 = 2 * 2` contributes only `2`), and it is the *union over the window*, so a prime counts once no matter how many elements are divisible by it.

## The key observation

The property "at most `k` distinct primes" is monotone under shrinking: if a window violates it, every window containing that window violates it too. So a sliding window works. Maintain, for the current window, a map `cnt` where `cnt[p]` is the number of window elements divisible by `p`; then the number of distinct primes in the union is exactly `len(cnt)`, because a prime is in the union iff its count is positive.

## Approach

- Sieve the distinct prime factors of every value up to the maximum possible value: for each `i` from 2, if `i` is prime, append `i` to all multiples of `i`. This costs `O(M log log M)` and every list stays small (at most 6 factors below `10^5`).
- Slide `r` over `nums`, adding each prime factor of `nums[r]` to `cnt`.
- While `len(cnt) > k`, remove the factors of `nums[l]`, deleting entries that drop to zero, and increment `l`.
- Update the answer with `r - l + 1`.

```text
factors[x] = distinct prime factors of x, for every x   # sieve

cnt = {}
ans = 0
l = 0
for r, x in enumerate(nums):
    for p in factors[x]: cnt[p] += 1
    while len(cnt) > k:
        for p in factors[nums[l]]:
            cnt[p] -= 1
            if cnt[p] == 0: remove p
        l += 1
    ans = max(ans, r - l + 1)
return ans
```

After the `while` loop, `[l, r]` is valid and `l` is the smallest start that keeps it valid: each earlier start was discarded at an earlier `r' <= r` where the window already had more than `k` primes, and by monotonicity those windows stay invalid as `r` grows. Hence `r - l + 1` is the longest valid window ending at `r`, and maximizing over `r` covers every valid subarray (each has some right end). Counts - not a set - are what make removal correct: a prime leaves the union only when its last occurrence leaves the window, which is exactly when its count reaches zero.

## Complexity

- **Time:** `O(M log log M)` for the sieve with `M = max(nums)`, plus `O(n * w)` for the window, where `w <= 6` is the maximum number of distinct prime factors of a value below `10^5`.
- **Space:** `O(M + P)` for the factor lists and the map of primes currently in the window.

## Edge cases

- `k` at least the total number of distinct primes in `nums`: the whole array is valid, answer `n`.
- `k = 1` with elements having two primes, e.g. `[6, 10, 15]`: answer `1`.
- Powers of one prime (`[2, 4, 8]`, `k = 1`): all elements share `2`, answer `3`.
- A single element: it has some number of distinct primes, so the answer is `1` when that number is at most `k`, and `0` (the window is emptied) otherwise.
- Elements equal to each other: counts grow, the union does not.
- Since `nums[i] >= 2`, the factor list is never empty.
