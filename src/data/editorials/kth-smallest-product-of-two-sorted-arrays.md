Two sorted arrays, up to $5 \cdot 10^4$ elements each, define up to $2.5 \cdot 10^9$ products $nums1[i] \cdot nums2[j]$; return the $k$-th smallest, 1-based, with multiplicities. Values may be negative. Enumerating products is out, and a heap that pops $k$ pairs is out for the same reason. The real difficulty is counting how many products are at most a threshold when both arrays contain negative, zero and positive values.

## The key observation

The count "products $\le p$" is monotone non-decreasing in $p$, so the answer can be binary searched. For a fixed $p$, each row $x = nums1[i]$ is counted with one binary search in the sorted $nums2$: if $x > 0$ the products grow with $nums2$, so count values $\le p/x$; if $x < 0$ they shrink, so count the suffix from the first value $\ge p/x$; if $x = 0$ every product is zero, counted only when $p \ge 0$. A valid product range is $[-M, M]$ with $M = \max(|nums1[0]|, |nums1[-1]|) \cdot \max(|nums2[0]|, |nums2[-1]|)$, since sorted arrays put their largest magnitudes at the ends.

## Approach

The reference defines `count(p)` as above and binary searches for the smallest $p$ with `count(p) >= k` over the integer range $[-M, M]$ (Python's `bisect_left` with a key). That value is the $k$-th smallest product: at most $k-1$ products are strictly smaller, and at least $k$ are at most it.

```text
count(p):
    total = 0
    for x in nums1:
        if x > 0:  total += upper_bound(nums2, p / x)
        if x < 0:  total += len(nums2) - lower_bound(nums2, p / x)
        if x == 0: total += len(nums2) if p >= 0 else 0
    return total

M = max(|nums1[0]|, |nums1[-1]|) * max(|nums2[0]|, |nums2[-1]|)
return smallest p in [-M, M] with count(p) >= k
```

The quotients are only threshold values for binary search; with these bounds they stay far enough from the nearest integer that double precision cannot misclassify a product.

## Complexity

- **Time:** $O(n \log m \log M)$ where $n = |nums1|$ and $m = |nums2|$ - each count is $O(n \log m)$ and the search takes about $\log_2(2M+1)$ steps, at most roughly 35.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- All zeros: $M = 0$, the range is $[0,0]$, the answer is 0.
- All products negative: the range still contains them, and the `p < 0` branch counts correctly.
- Mixed signs: negatives, zeros and positives are covered by the three branches.
- $k = 1$ or $k = |nums1| \cdot |nums2|$: the extremes of the search.
- Duplicate products: counted with multiplicity, matching "different index pairs".
- One array of length 1: the row loop degenerates to a single binary search.
