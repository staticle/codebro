Count ordered index triples `(i, j, k)` - repetitions allowed - with `nums[i] & nums[j] & nums[k] == 0`. With `n` up to 1000, the `O(n^3)` enumeration of roughly `10^9` triples is the naive trap. The values are below `2^16`, which suggests grouping by value instead of by index.

## The key observation

AND is associative, so collapse the pair first: `xy = nums[i] & nums[j]`. A triple is valid exactly when `xy & nums[k] == 0`. It therefore suffices to count how often each pairwise AND occurs, then test each distinct `xy` against the values.

## Approach

1. Build a frequency map `cnt[xy]` over all `n^2` ordered pairs.
2. For each distinct `xy` with count `v` and each `z` in `nums`: if `xy & z == 0`, add `v`.
3. Return the total.

```text
cnt = map()
for x in nums:
    for y in nums:
        cnt[x & y] += 1
ans = 0
for xy, v in cnt:
    for z in nums:
        if xy & z == 0:
            ans += v
return ans
```

Every ordered pair `(i, j)` contributes to `cnt[nums[i] & nums[j]]`, so `cnt[xy]` is the number of pairs whose AND is `xy`. For a fixed `xy`, each `z` with `xy & z == 0` turns all of those pairs into valid triples, contributing `cnt[xy]` - and invalid `z` contribute nothing. Each triple is produced exactly once by its `(pair, k)` decomposition, so the total is exact. A refinement: index values with a frequency array over `2^16` and sum frequencies over submasks of the complement of `xy` with a subset-sum (SOS) DP, giving `O(16 * 2^16)` instead of `O(D * n)`.

## Complexity

- **Time:** `O(n^2 + D * n)`, where `D` is the number of distinct AND values, at most `min(n^2, 2^16)` - with `n = 1000` that caps around `6.6 * 10^7` cheap operations.
- **Space:** `O(D)` for the frequency map.

## Edge cases

- Zeros present: `0 & z == 0` for every `z`, so a zero pair matches everything - `[0, 0, 0]` gives `27 = 3^3`.
- All values equal and non-zero: `0` valid triples.
- Duplicates: counted per index, not per distinct value.
- Values up to `2^16 - 1`: the map keys stay within 16 bits.
- No valid triple: `0`.
