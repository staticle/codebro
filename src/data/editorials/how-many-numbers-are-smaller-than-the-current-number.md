For each element of `nums`, count how many other elements are strictly smaller. The constraints ($n \le 500$, values $0..100$) make even the $O(n^2)$ double loop acceptable, but the reference does better with a sort, and the small value range would even allow counting sort. The trap is the treatment of duplicates: equal values must not count each other.

## The key observation

Sort a copy of the array. For a value $x$, all elements smaller than $x$ sit in a prefix of the sorted array, and the first element that is not smaller is the first occurrence of $x$. So the answer for $x$ is the lower-bound index - the first index whose value is $\ge x$ - which equals the number of strictly smaller elements. Duplicates of $x$ land at or after that boundary and are never counted.

## Approach

1. Copy and sort `nums`.
2. For each original value, binary-search for its lower bound in the sorted copy.
3. Collect the results.

Python's `bisect_left` does step 2 directly; the TypeScript reference hand-writes the same search and overwrites `nums` in place with the answers.

```text
sorted = sort(copy(nums))
ans = []
for x in nums:
    ans.push(lowerBound(sorted, x))
return ans

lowerBound(a, x):
    l = 0, r = len(a)
    while l < r:
        mid = floor((l + r) / 2)
        if a[mid] >= x: r = mid
        else: l = mid + 1
    return l
```

The sorted copy is a permutation of the original, so counts of smaller elements are unchanged. In the sorted array every element below $x$ precedes every element at least $x$; `lowerBound` returns exactly the boundary index, which is the count of elements below $x$. Since the comparison is strict, equal elements are excluded, matching the definition $j \ne i$ and $nums[j] < nums[i]$.

## Complexity

- **Time:** $O(n \log n)$ - sorting plus $n$ binary searches.
- **Space:** $O(n)$ for the sorted copy and the result.

## Edge cases

- All elements equal: every lower bound is 0.
- Duplicates of a middle value: they share one answer, computed once per occurrence.
- The minimum value: lower bound 0.
- The maximum value: lower bound is $n$ minus the multiplicity of the maximum.
- Two elements: each gets 0 or 1 depending on the comparison.
