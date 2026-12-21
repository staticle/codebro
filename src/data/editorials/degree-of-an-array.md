The degree of an array is the highest frequency of any element, and the task is the length of the shortest contiguous subarray that still has that same degree. The constraint that matters is size: up to 50,000 elements, so quadratic enumeration of subarrays is out. The naive trap is checking all subarrays for their degree, or forgetting that any subarray achieving the degree must contain all occurrences of some maximally frequent element - and hence can never be shorter than that element's first-to-last span.

## Approach

The reference solution gathers the statistics in one pass and then scans the distinct values.

1. For each index `i` and value `v`, increment `count[v]`, record `first[v]` the first time `v` appears, and overwrite `last[v] = i` every time.
2. Track `degree = max(degree, count[v])` during the same pass.
3. For every value with `count[v] == degree`, compute its span `last[v] - first[v] + 1` and keep the minimum.

```text
count = {}; first = {}; last = {}
degree = 0
for i, v in nums:
    count[v] += 1
    if v not in first: first[v] = i
    last[v] = i
    degree = max(degree, count[v])

ans = infinity
for v in distinct values:
    if count[v] == degree:
        ans = min(ans, last[v] - first[v] + 1)
return ans
```

Any subarray whose degree is `d` must contain some element `v` with `d` occurrences, so it contains at least all occurrences of `v` between the first and last - its length is at least `span(v)`. Hence the answer is at least the minimum span among degree-`d` elements. Conversely, each such span contains `v` exactly `d` times and cannot have degree greater than `d`, since `d` is the global maximum, so every span is itself a valid candidate. The minimum span is therefore exactly the shortest subarray with the array's degree.

## Complexity

- **Time:** $O(n)$ - one pass for counts and positions, one over the distinct values.
- **Space:** $O(u)$ for the three maps, where `u` is the number of distinct values.

## Edge cases

- All elements distinct: degree `1`, every span is `1`, answer `1`.
- A single element: answer `1`.
- Several values sharing the maximum frequency: the shortest span among them wins.
- The most frequent value appears at both ends: its span is the whole array.
- Duplicate values interleaved with others: only the first and last positions of that value matter.
