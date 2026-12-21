Given up to 12 integers, count the permutations in which every adjacent pair sums to a perfect square. The small `n` is the whole hint: `12!` is about 479 million permutations, too many to enumerate, but `2^12` subsets are tiny. The naive trap is a DFS over unused indices with no memoization - it revisits the same (used set, last element) state exponentially often - or counting index permutations and forgetting that equal values make many of them identical.

## Approach

1. View indices as vertices of a graph: `j` and `k` are compatible when `nums[j] + nums[k]` is a perfect square. A squareful permutation is a path that visits every vertex once.
2. Define `f[mask][j]` as the number of squareful orderings of exactly the indices in `mask` that end at `j`.
3. Base case: `f[1 << j][j] = 1` for every `j`, a one-element ordering.
4. Transition: to end at `j` after using `mask`, remove `j`; the previous last index `k` is any other index in `mask` compatible with `j`, so `f[mask][j] += f[mask ^ (1 << j)][k]`. The smaller mask is computed first when masks are visited in increasing numeric order.
5. Sum `f[full][j]` over all endings: this counts permutations of indices.
6. Equal values are indistinguishable. If value `v` occurs `c` times, the `c!` orders of its indices produce the same value sequence, so divide the total by `c!` for every distinct value.

```text
numSquarefulPerms(nums):
    n = length(nums)
    f = table of n columns and 1 << n rows, all zeros
    for j in 0..n-1: f[1 << j][j] = 1
    for mask in 0..(1 << n)-1:
        for j in mask:
            for k in mask, k != j:
                if isSquare(nums[j] + nums[k]):
                    f[mask][j] += f[mask ^ (1 << j)][k]
    ans = sum(f[(1 << n) - 1][j] for j in 0..n-1)
    for each distinct value with count c:
        ans /= factorial(c)
    return ans
```

By induction on the popcount of `mask`, `f[mask][j]` counts squareful sequences that use exactly `mask` and end at `j`: the base is the single element, and every longer sequence has a unique predecessor `k` of `j`, whose removal leaves a sequence counted by `f[mask ^ (1 << j)][k]`. The compatibility test keeps exactly the squareful extensions. Every index permutation is such a sequence, so the final sum counts all squareful index permutations. Swapping equal values yields the same permutation of `nums`, and each distinct value permutation is produced by exactly the product of the factorials of the value counts, so dividing corrects the overcount.

`isSquare` uses an integer test: take `t = floor(sqrt(s))` and accept when `t * t == s`, which avoids floating-point mistakes near large values.

## Complexity

- **Time:** `O(2^n * n^2)` - every mask, ending and predecessor is considered once.
- **Space:** `O(2^n * n)` for the DP table; with `n = 12` that is about 49,000 entries.

## Edge cases

- `n = 1`: `1`, since there is no adjacent pair to violate.
- All values equal, e.g. `[2,2,2]`: the factorial division leaves `1`.
- Zeros: `0 + 0 = 0` is a perfect square, so repeated zeros are compatible.
- Duplicates that are not pairwise compatible: `0`.
- Values near `10^9`: their sum approaches `2 * 10^9`, so the integer square test matters.
