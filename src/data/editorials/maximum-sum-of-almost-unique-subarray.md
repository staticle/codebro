Every candidate subarray has the same length `k`, and "almost unique" only asks for at least `m` distinct values inside it. The naive trap is rebuilding a set and a sum for each window: with `n` up to `2 * 10^4` and `k` up to `n`, that is `O(nk)` work for no reason. Consecutive windows overlap in `k-1` elements, so both the sum and the distinct count can be maintained by removing one value and adding one value.

## The key observation

A window of fixed length has exactly `n - k + 1` candidates, and sliding it one position changes it by a single removal and a single insertion. A hash map from value to occurrences makes the distinct count simply the size of the map - provided entries whose count drops to zero are erased.

## Approach

Seed a frequency map with `nums[0..k-1]` and a running sum `s`. If the seed has at least `m` distinct values it is the first candidate. Then slide `i` from `k` to `n-1`: increment `nums[i]`, decrement `nums[i-k]` (erasing at zero), update the sum by `nums[i] - nums[i-k]`, and whenever the map has at least `m` entries take the maximum. Return `0` if nothing qualified.

```text
cnt = frequency map of nums[0 .. k-1]
s = sum(nums[0 .. k-1])
ans = s if size(cnt) >= m else 0
for i = k .. n-1:
    cnt[nums[i]] += 1
    cnt[nums[i-k]] -= 1
    if cnt[nums[i-k]] == 0: erase nums[i-k]
    s += nums[i] - nums[i-k]
    if size(cnt) >= m: ans = max(ans, s)
return ans
```

Before iteration `i` the map holds exactly the multiset of `nums[i-k .. i-1]` and `s` is its sum, so after the two updates it holds `nums[i-k+1 .. i]` with the correct sum. The loop visits every length-`k` window exactly once, and a window is accepted precisely when its distinct count is at least `m`, so the maximum kept is the maximum sum over almost unique windows. The initial `0` covers the case where no window qualifies.

## Complexity

- **Time:** `O(n)` expected - `O(k)` setup plus constant hash-map work per slide.
- **Space:** `O(k)` for the frequency map.

## Edge cases

- `k == n`: only the initial window exists; the loop never runs.
- `m == k`: the window must have all distinct values.
- Duplicates: zero-count entries must be erased, otherwise the map size overstates the distinct count.
- No almost-unique window: the initial `0` is returned.
- Large sums: `2 * 10^4` values up to `10^9` reach `2 * 10^13`, so the accumulator needs 64 bits (the reference uses `long long`; Python integers are unbounded).
