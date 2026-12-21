We may reverse any non-empty subarray of `arr` as often as we like and want to know whether `target` is reachable. The key is to notice what reversals generate: reversing a subarray of length two is exactly a swap of two adjacent elements, and adjacent swaps are enough to produce any permutation. So the reachable arrays are precisely the rearrangements of `arr`, and the question collapses to comparing multisets. The naive trap is to attempt the transformation itself, or to demand that `arr` already be a rotation or a sorted match of `target`.

## Approach

The reference solution sorts both arrays and compares them element by element:

1. Sort `target`.
2. Sort `arr`.
3. Return whether the two sorted arrays are equal.

```text
sort target
sort arr
for i = 0 .. n-1:
    if target[i] != arr[i]: return false
return true
```

If `arr` can be transformed into `target`, every reversal preserves the multiset of values, so the two arrays share a multiset - and sorting maps a multiset to one canonical order, making the sorted arrays equal. Conversely, if the sorted arrays are equal, the multisets match, and a bubble-sort style sequence of adjacent swaps (each a length-two reversal) turns `arr` into `target`. Sorting therefore decides exactly the reachability question.

## Complexity

- **Time:** $O(n \log n)$ - dominated by two sorts. With values bounded by 1000, counting sort would give $O(n + V)$.
- **Space:** $O(n)$ for the sorted copies in the reference; $O(1)$ extra in the in-place Java version, aside from the sort's own stack.

## Edge cases

- `n == 1`: true exactly when the single elements are equal.
- Duplicate values: multisets, not sets, so `[1,1,2]` and `[1,2,2]` correctly differ.
- Already equal arrays: trivially true.
- Same distinct values in a different order: always true, since any permutation is reachable.
