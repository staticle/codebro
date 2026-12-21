This is the same forced process as the easy version - repeatedly merge the leftmost adjacent pair with the minimum sum - but now `n` reaches `10^5`, so rescanning the array after every merge is `O(n^2)` and hopeless. We need to execute the identical sequence of merges while doing only `O(log n)` work per merge. The simulation needs three things: the minimum-sum pair, the neighbors of a merged position, and whether the array is still sorted.

## The key observation

An array is non-decreasing exactly when it has no adjacent inversion `arr[i] > arr[i+1]`, so a single counter `inv` tells us when to stop. Merging positions `i` and `j = next(i)` only changes the adjacencies `(prev(i), i)`, `(i, j)` and `(j, next(j))`; every other pair and inversion is untouched. Keeping alive indices in an ordered set, pair sums in an ordered set keyed by `(sum, left index)`, and `inv` up to date makes each merge a constant number of ordered-set operations.

## Approach

- Build the ordered index set with all positions, the pair set with `(nums[i] + nums[i+1], i)` for every adjacent pair, and count the initial adjacent inversions.
- While `inv > 0`:
  - Pop the smallest pair `(s, i)`; let `j = next(i)`, `h = prev(i)`, `k = next(j)`.
  - Remove the inversion `(i, j)` if `arr[i] > arr[j]`.
  - For `h`: remove the inversion `(h, i)` and the pair `(arr[h] + arr[i], h)`, then insert `(arr[h] + s, h)` and count `(h, i)` if `arr[h] > s`.
  - For `k`: remove the inversion `(j, k)` and the pair `(arr[j] + arr[k], j)`, then insert `(s + arr[k], i)` and count `(i, k)` if `s > arr[k]`.
  - Set `arr[i] = s`, delete `j` from the index set, and increment the answer.

```text
idx = ordered set 0..n-1
pairs = sorted set of (arr[i] + arr[i+1], i)
inv = count of i with arr[i] > arr[i+1]
ans = 0
while inv > 0:
    (s, i) = pairs.pop_min()
    j = idx.after(i); h = idx.before(i); k = idx.after(j)
    fix inversions and pair entries for (h, i) and (j, k)
    arr[i] = s; idx.remove(j); ans += 1
return ans
```

The invariants are: the index set holds exactly the alive positions in order; `arr` holds their current values; `inv` equals the number of adjacent inversions among alive positions; and the pair set contains exactly `(arr[i] + arr[j], i)` for each alive adjacent pair. Popping the minimum of the pair set therefore performs the mandated leftmost-minimum merge, and the update rules re-establish all invariants for the new adjacency structure. Since `inv > 0` is equivalent to "not non-decreasing", the loop stops exactly when the array is sorted, and the merge count is the length of the forced sequence.

## Complexity

- **Time:** `O(n log n)` - at most `n - 1` merges, each with a constant number of ordered-set insertions and removals.
- **Space:** `O(n)` for the index set, pair set, and value array.

## Edge cases

- Already sorted: `inv = 0`, returns `0`.
- Two elements: at most one pair and one merge.
- Equal values: the inversion test is strict `>`, so equal neighbors are fine.
- Very negative sums: compare pair sums as 64-bit integers.
- Ties in sum: the index in the key enforces the leftmost pair first.
