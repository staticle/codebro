Given `nums` sorted in non-decreasing order and an integer `k`, decide whether the whole array can be split into one or more disjoint subsequences, each strictly increasing and of length at least `k`, using every element exactly once. The naive trap is to simulate: greedily extend sequences, backtrack when one ends too short, and drown in cases. The sorted order makes a counting argument much simpler.

## The key observation

Equal elements can never share an increasing subsequence, so if some value occurs `m` times, those copies need `m` different sequences. Each sequence has length at least `k`, so at least `m * k` elements are required: `m * k <= n` is necessary. It is also sufficient. Deal the sorted elements round-robin into `m` sequences. Within one sequence, consecutive dealt elements are `m` positions apart, and a run of equal values has length at most `m`, so they are strictly increasing. Buckets receive `floor(n/m)` or `ceil(n/m)` elements, and `n >= m*k` implies `floor(n/m) >= k`.

## Approach

- Scan `nums` once, tracking the length of the current run of equal values and the maximum run length `m`.
- Return `m * k <= n`.

The Python reference takes the maximum group length from `groupby`; the Java version counts with a hash map; the C++ and Go versions track the run inline and short-circuit as soon as `run * k > n`, since `m` can only grow.

```text
m = 1; run = 1
for i in 1 .. n-1:
    run = run + 1 if nums[i] == nums[i-1] else 1
    m = max(m, run)
return m * k <= n
```

Necessity and sufficiency were argued above, so the predicate is exact. The scan computes `m`, the maximum multiplicity of any value: a run in the sorted array is exactly all copies of one value, so the longest run is the largest multiplicity. Hence the returned expression is true exactly when a valid division exists.

## Complexity

- **Time:** `O(n)` - a single pass.
- **Space:** `O(1)` - two counters in the inline variants (the hash-map version is `O(distinct)`).

## Edge cases

- `k = 1`: always true, since every element can be its own sequence.
- All elements equal: true only when `k = 1`.
- `nums = [5,6,6,7,8], k = 3`: `m = 2` and `2*3 > 5`, so false.
- `nums = [1,2,2,3,3,4,4], k = 3`: `m = 2` and `2*3 <= 7`, so true.
- `k = n`: true only if all elements are distinct.
