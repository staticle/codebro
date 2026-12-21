For each index `i`, count indices `j > i` with `nums[j] < nums[i]` and parity opposite to `nums[i]`. With `n` up to `10^5` and values up to `10^9`, the naive per-index scan over the suffix is $O(n^2)$ and too slow. Sorting inside each query is also too slow; what is needed is a structure that answers "how many values strictly smaller than `x` have I already seen" while filtering by parity.

## The key observation

Scan right to left. When processing `nums[i]`, every element already inserted is exactly a `j > i`. So the score is a prefix-count query over values less than `nums[i]`, restricted to the opposite parity. Values are up to $10^9$, so first coordinate-compress: sort and deduplicate, and binary-search each value to its rank. Keep one Fenwick tree per parity, so a query on the opposite tree filters by parity automatically - a single mixed tree would count smaller elements of the same parity as well.

## Approach

- Sort a copy of `nums` and compact it in place to the `m` distinct values.
- Build two Fenwick trees of size `m`, indexed `0` and `1` by parity.
- Sweep `i` from `n - 1` down to `0`:
  - `x = rank of nums[i]` (1-based, via `bisect_left` on the distinct array).
  - `ans[i] = query(rank - 1)` on the tree of parity `nums[i] & 1 ^ 1`.
  - Insert `nums[i]` into the tree of its own parity at `rank`.

```text
sorted_nums = dedup(sorted(nums)), m distinct values
bit[0], bit[1] = two Fenwick trees of size m
for i from n-1 downto 0:
    r = rank(nums[i])          # 1-based index in sorted_nums
    p = nums[i] & 1
    ans[i] = bit[p ^ 1].query(r - 1)
    bit[p].update(r, 1)
return ans
```

The invariant is that before processing `i`, each tree holds exactly the multiset of elements to the right of `i`, split by parity, counted at their compressed ranks. Since all equal values share one rank and the query stops at `r - 1`, counted elements are strictly smaller than `nums[i]`, and the query reads only the opposite-parity tree, so both conditions of the score are exactly the prefix sum returned. Inserting into the own-parity tree afterwards keeps the invariant as the sweep moves left, and querying before inserting never counts the current element or equal values.

## Complexity

- **Time:** $O(n \log n)$ - one sort plus two Fenwick operations per element.
- **Space:** $O(n + m)$ for the sorted copy, two trees and the answer.

## Edge cases

- Single element: no `j` exists, answer `[0]`.
- All elements share one parity: every query reads an empty tree, all zeros.
- Duplicates: equal values are never counted (strict `<`), and they share a rank, so no double counting.
- Values up to $10^9$: compression makes the tree size depend only on `m`, not the value range.
- `[5, 2, 4, 1, 3]`: answers `[2, 1, 2, 0, 0]`, each matchable by hand.