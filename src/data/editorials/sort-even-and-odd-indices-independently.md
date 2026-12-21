Given an array, sort the values at even indices ascending and the values at odd indices non-increasing, then return the array. The length is at most 100, so almost anything passes - and that is the trap: it invites sorting the whole array or repeatedly swapping arbitrary pairs, which mixes the two index classes and produces wrong results. The even-position values and the odd-position values are two disjoint multisets, and neither rule mentions the other class.

## Approach

- Extract `even = nums[0], nums[2], ...` and `odd = nums[1], nums[3], ...`.
- Sort `even` ascending and `odd` descending.
- Write them back into their own positions: `even[j]` to index `2j`, `odd[j]` to index `2j + 1`.
- The Java reference sorts both helper arrays ascending and then writes `odd` from the back, which is the same as sorting it descending.

```text
even = [nums[i] for i even]
odd  = [nums[i] for i odd]
sort even ascending
sort odd descending
for j = 0 .. len(even)-1: nums[2j] = even[j]
for j = 0 .. len(odd)-1:  nums[2j+1] = odd[j]
return nums
```

The even positions receive exactly the original even-position multiset in ascending order, which is what the first rule demands, and the odd positions receive the odd multiset in non-increasing order, which is the second rule. The two index sets are disjoint, so the assignments do not interfere and every position is written exactly once. The result therefore satisfies both rules; since the rules fully determine the order within each parity, there is nothing left to optimize.

## Complexity

- **Time:** `O(n log n)` for the two sorts.
- **Space:** `O(n)` for the two subsequences (the sorts themselves are in place in the Java version's output array).

## Edge cases

- `n = 1`: only an even index exists; the odd subsequence is empty and the array is unchanged.
- `n = 2`: one element per class, so sorting changes nothing.
- Duplicates: equal values may sit in either class; the multiset argument still holds.
- Already alternating: the result equals the input.
- All elements equal: no visible change.
- Odd `n`: the even class has one more element than the odd class; the Java split sizes `(n + 1) / 2` and `n / 2` handle it.
