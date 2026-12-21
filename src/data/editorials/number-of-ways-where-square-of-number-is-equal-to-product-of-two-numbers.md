Count triples where the square of one array's element equals the product of two elements of the other array, using distinct indices for the pair, in both directions. Both arrays have up to 1000 elements, so checking every triple is about $10^9$ operations - too slow. The observation that saves us: the same pairwise products of `nums2` are queried by every element of `nums1`, so compute them once and count multiplicities in a hash map.

## Approach

- For `nums1`, count every product `nums1[j] * nums1[k]` with `j < k` in a map keyed by the product. Do the same for `nums2`.
- For each `x` in `nums1`, add `productCount2[x * x]` - these are the type-1 triples.
- For each `x` in `nums2`, add `productCount1[x * x]` - these are the type-2 triples.
- Return the sum of both contributions.

```text
count(nums):
    cnt = empty map
    for j in 0..len(nums)-1:
        for k in j+1..len(nums)-1:
            cnt[nums[j] * nums[k]] += 1
    return cnt

cnt1 = count(nums1)
cnt2 = count(nums2)
ans = 0
for x in nums1: ans += cnt2[x * x]
for x in nums2: ans += cnt1[x * x]
return ans
```

A type-1 triple is exactly a choice of `i` together with an unordered pair `{j, k}` from `nums2` whose product is `nums1[i]^2`. The counter stores how many such pairs exist for each product, so summing over `i` counts every triple once: `i` identifies the triple's first component, and `j < k` is exactly the unordered pair convention. The argument for type 2 is identical with the roles swapped. The two types use different index sets - `nums1[i]` versus `nums2[i]` - so their counts are disjoint and adding them is correct. Duplicate values cause no trouble because the map aggregates multiplicities rather than treating values as unique.

## Complexity

- **Time:** `O(n^2 + m^2)` - building the two product maps plus one lookup per element.
- **Space:** `O(n^2 + m^2)` for the maps, at most about a million entries each at the limits.

## Edge cases

- An array of length 1 has no pairs, so it contributes no map entries and no triples.
- Duplicated values: each index pair is counted separately through the multiplicities.
- All-equal arrays maximize the count, e.g. `[1,1]` and `[1,1,1]` give 9.
- Squared values and products reach $10^{10}$, so use 64-bit integers in typed languages.
- Values are positive, so no product is zero and no accidental matches arise from zeros.
