Pick `k` indices and score `(sum of chosen nums1) * (minimum of chosen nums2)`; maximize it. With `n` up to `10^5` there are `C(n, k)` choices - the trap - but the score separates: once the minimum `nums2` value is fixed, only the `nums1` sum matters.

## The key observation

Sort the indices by `nums2` descending. Suppose the smallest `nums2` among the chosen indices is `a`; then every chosen index lies among those with `nums2 >= a`, i.e. in a prefix of the sorted order. For that `a`, the best sum is simply the `k` largest `nums1` values in the prefix. Scanning the prefix while maintaining those `k` values in a min-heap evaluates every possible `a`.

## Approach

Build pairs `(nums2[i], nums1[i])` and sort them by `nums2` descending. Keep a min-heap of selected `nums1` values and their sum `s`. For each pair `(a, b)` in order: add `b` to the heap and to `s`; when the heap holds `k` elements, `a` is the minimum `nums2` in the prefix and the heap holds the `k` largest `nums1` there, so score `s * a` and record the maximum; then pop the heap's minimum and subtract it from `s` to leave room for the next element.

```text
pairs = [(nums2[i], nums1[i]) for i], sorted by nums2 descending
heap = min-heap; s = 0; ans = 0
for (a, b) in pairs:
    s += b
    push(heap, b)
    if size(heap) == k:
        ans = max(ans, s * a)
        s -= pop(heap)
return ans
```

Every candidate `s * a` is a lower bound on a real score: the heap's `k` indices exist, their `nums1` sum is `s`, and their minimum `nums2` is at least `a` (all come from the prefix), so their true score is at least `s * a`. Hence the optimum is at least `ans`.

Conversely, take an optimal selection and let `i` be the last of its indices in sorted order; its minimum `nums2` is `a = nums2[i]`, ties included in the prefix. At iteration `i` the heap's sum is the maximum achievable with `k` elements from the prefix, so `s` is at least the selection's `nums1` sum, and the candidate `s * a` is at least the optimum. Combined, `ans` equals the optimum.

## Complexity

- **Time:** `O(n log n)` - sorting plus one heap operation per element (`O(log k)` each).
- **Space:** `O(n)` for the pairs and `O(k)` for the heap.

## Edge cases

- `k = 1`: the score is `nums1[i] * nums2[i]`, and the heap path reduces to the best single product.
- `k = n`: the only choice is everything, `sum(nums1) * min(nums2)`.
- Ties in `nums2`: any tie order works, since the prefix at the last tied index contains all of them.
- Zero entries in `nums1`: their candidates score zero; `ans` stays 0 when nothing better exists.
- Large scores: `sum(nums1)` reaches `10^{10}` and `min(nums2)` reaches `10^5`, so the product needs 64 bits - the Java signature returns `long`.
