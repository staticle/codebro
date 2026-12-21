Count the distinct value sequences that form a contiguous subarray of a non-descending array and have a sum divisible by `k`. With `n <= 10^5`, enumerating all `O(n^2)` subarrays is too slow, and sorting the candidates afterwards to deduplicate would be worse. The trap is stopping at the classic prefix-mod count: it counts subarrays by position, but `[1,1,1]` has three positions for `[1]` while the problem wants one. Sortedness is the lever that makes deduplication linear.

## The key observation

In a sorted array, equal values form contiguous runs. Two subarrays at different positions carry identical value sequences only when both lie inside a single run: a run of `m` copies of `v` yields the constant sequence of length `h` exactly `m - h + 1` times, overcounted by `m - h`. Any subarray crossing a run boundary contains two distinct values and its sequence pins its position, so it is never duplicated.

## Approach

The reference solution counts first, then subtracts the overcounting:

1. Sweep prefix sums mod `k`, seeded with `cnt[0] = 1`; each element adds `cnt[s]` to the answer and records its own residue. This counts every position-based subarray with sum divisible by `k`.
2. Walk the array in runs of equal value. For a run of length `m` and value `v`, test each length `h` from `1` to `m`: if `h * v` is divisible by `k`, subtract `m - h` - the duplicated copies of that good constant subarray.
3. Return the corrected total.

```text
cnt = {0: 1}
s = ans = 0
for x in nums:
    s = (s + x) % k
    ans += cnt.get(s, 0)
    cnt[s] += 1
for each run of m copies of value v:
    for h in 1..m:
        if (h * v) % k == 0:
            ans -= m - h
return ans
```

Correctness: the prefix pass is the standard subarray-sum-divisible count - a subarray `(j..i]` has sum `s_i - s_j`, so it is good exactly when `s_j == s_i`, and every good subarray is counted once per position pair. The subtraction removes precisely the duplicates: within a run, the length-`h` constant subarray is good exactly when `h * v % k == 0`, and its `m - h` extra copies are the only double counts in the whole array. The `h` loop costs `O(m)` per run and the run lengths sum to `n`, so the correction phase stays linear overall.

## Complexity

- **Time:** `O(n)` expected - the prefix pass plus `O(sum of run lengths) = O(n)` for the runs.
- **Space:** `O(n)` for the residue map, at most one entry per prefix.

## Edge cases

- `k = 1`: every subarray is good; the answer is the number of distinct subarrays.
- One giant run, e.g. `[2,2,2,2,2,2]` with `k = 6`: length-3 and length-6 sums qualify; duplicates collapse the count to `2`.
- All values distinct: every run has length `1`, nothing is subtracted.
- The raw count can reach about `5 * 10^9`; accumulate in 64-bit integers.
- Reduce mod `k` at every step; raw sums reach `10^14`.
