Given two non-decreasing arrays and `k`, return the `k` pairs (one element from each array) with the smallest sums. The pair count can be $10^{10}$, so materializing every pair and sorting is hopeless; even `k` is only $10^4$, which is the real budget. The naive trap is to assume a single greedy pointer walk works - taking the smallest available front pair and advancing one index can miss pairs that only become visible later. The constraint that matters is that both arrays are sorted: for a fixed `i`, the sums `nums1[i] + nums2[j]` are non-decreasing in `j`.

## The key observation

Arrange the sums as a matrix where row `i` is `nums1[i] + nums2[j]` over `j`. Every row is sorted, so the task is "extract the `k` smallest entries of a matrix with sorted rows" - a k-way merge. Also, only the first `k` rows can matter: for `i >= k`, `nums1[i] + nums2[j] >= nums1[k-1] + nums2[0]`, and the `k` pairs `(nums1[0..k-1], nums2[0])` are already no larger.

## Approach

- Seed a min-heap with the head of each relevant row: `[nums1[i] + nums2[0], i, 0]` for `i` in the first `min(k, len(nums1))` indices.
- Pop the smallest entry `(sum, i, j)`, emit `[nums1[i], nums2[j]]`, and if `j + 1 < len(nums2)` push `[nums1[i] + nums2[j+1], i, j+1]`.
- Stop after `k` pops or when the heap empties.

```text
heap = [[nums1[i] + nums2[0], i, 0] for i in range(min(k, len(nums1)))]
heapify(heap)
ans = []
while heap and k > 0:
    _, i, j = pop(heap)
    ans.append([nums1[i], nums2[j]])
    k -= 1
    if j + 1 < len(nums2):
        push(heap, [nums1[i] + nums2[j + 1], i, j + 1])
return ans
```

The heap invariant is that it holds, for each row with unemitted entries, exactly that row's smallest such entry - within a row only the successor of a popped element is ever pushed, and the row is sorted. The minimum over all remaining entries is therefore the heap minimum, so each pop emits the next smallest sum in global order. Truncating to `k` rows is safe by the argument above, and equal values still produce distinct pairs because a pair is identified by its indices, not its values.

## Complexity

- **Time:** `O(k log min(k, n1))` - `k` pops and pushes with a heap of at most `min(k, n1)` entries.
- **Space:** `O(min(k, n1))` for the heap, plus the output.

## Edge cases

- `k = 1`: only the heap head `(nums1[0], nums2[0])` is emitted.
- `k` larger than `len(nums1)`: the row cap is `len(nums1)`; rows are exhausted and the heap simply shrinks.
- Duplicates (`nums1 = [1,1,2]`, `nums2 = [1,2,3]`): `[1,1]` can be emitted twice, once per index pair - correct, the pairs need not be distinct by value.
- Negative values: sums can be negative; heap ordering is unaffected.
- One array of length 1: a single row is merged.
