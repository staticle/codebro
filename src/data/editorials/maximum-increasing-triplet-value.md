We want the largest `nums[i] - nums[j] + nums[k]` over `i < j < k` with `nums[i] < nums[j] < nums[k]`. At `n = 10^5`, enumerating triples is hopeless and even the `O(n^2)` double scan is too slow. The naive trap is treating the three choices as coupled: for a fixed middle index `j`, the best `i` and the best `k` are independent, so the problem reduces to a prefix predecessor query plus a suffix maximum.

## The key observation

For a given `j`, `i` should be the largest value smaller than `nums[j]` on its left - any smaller choice lowers the value with no compensating benefit - and `k` should be the largest value on its right, provided that maximum exceeds `nums[j]` so the triplet is increasing. Keeping the left values in a sorted ordered set makes the predecessor lookup logarithmic.

## Approach

First build `right`, where `right[i]` is the maximum of `nums[i..n-1]`, with one backward pass. Then sweep `j` from `1` to `n-2`, maintaining an ordered set `ts` of the values seen strictly left of `j`, seeded with `nums[0]`. When `right[j+1] > nums[j]`, find the predecessor of `nums[j]` in `ts`; if it exists, `pred - nums[j] + right[j+1]` is the best triplet with middle `j`. Insert `nums[j]` afterward so `i < j` stays strict.

```text
right[n-1] = nums[n-1]
for i in n-2..0:
    right[i] = max(nums[i], right[i+1])
ts = ordered set containing nums[0]
ans = 0
for j in 1..n-2:
    if right[j+1] > nums[j]:
        v = largest element of ts strictly less than nums[j]
        if v exists:
            ans = max(ans, v - nums[j] + right[j+1])
    ts.insert(nums[j])
return ans
```

At the start of iteration `j`, `ts` contains exactly `nums[0..j-1]`, so the predecessor is the maximum valid `nums[i]` with `i < j` and `nums[i] < nums[j]`. The condition `right[j+1] > nums[j]` guarantees some `k > j` attains that suffix maximum and forms an increasing triplet. Maximizing `i` and `k` independently maximizes `nums[i] - nums[j] + nums[k]` for this `j`, and every triplet has some middle index that the loop visits, so the overall maximum is correct. The value is always positive for a valid triplet, which is why `0` is a safe initial answer.

## Complexity

- **Time:** `O(n log n)` with an ordered set; the Python version's sorted list pays `O(n)` per insertion for shifting, while the `TreeSet` editions are truly `O(n log n)`.
- **Space:** `O(n)` for `right` and the set.

## Edge cases

- Strictly increasing input: only the whole array qualifies, and the predecessor chain finds it.
- Duplicates: `bisect_left`/`lower` enforce strict `<`, so equal values are never paired as `i` and `j`.
- The problem guarantees at least one valid triplet, so `ans` is updated at least once.
- `j = n-2` is the last iteration, where `right[j+1]` is just `nums[n-1]`.
