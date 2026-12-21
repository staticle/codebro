Repeatedly remove the minimum and the maximum, average the pair, and count how many distinct averages appear. The array has even length at most 100. The naive trap is comparing floating-point averages - `(a + b) / 2` is exact enough here, but half-integers invite precision habits that break at scale - and simulating removals from a list costs `O(n^2)` for no reason. The clean view is pairing after sorting.

## The key observation

After sorting, the minimum is the leftmost element and the maximum is the rightmost. Each round removes exactly those two, so round `i` pairs `nums[i]` with `nums[n - 1 - i]`. Averages are distinct exactly when the pair sums are distinct, since dividing by 2 is injective - integers can be compared instead of fractions.

## Approach

Sort the array, then collect `nums[i] + nums[n - 1 - i]` for `i < n / 2` into a set and return its size. Ties at the minimum or maximum do not matter: equal values are interchangeable, so any choice produces the same multiset of sums.

```text
sort(nums)
sums = empty set
for i in 0..n/2-1:
    sums.add(nums[i] + nums[n - 1 - i])
return len(sums)
```

By induction, after `i` rounds the remaining elements are exactly `nums[i..n-1-i]`, because the sorted array's minimum is `nums[i]` and its maximum is `nums[n-1-i]`. Round `i` therefore computes the average of that pair, and the process ends after `n/2` rounds. Since `x / 2 = y / 2` iff `x = y`, the set of sums has exactly as many elements as the set of averages, so the returned size is the number of distinct averages.

## Complexity

- **Time:** `O(n log n)` - sorting dominates; the pairing is one linear pass.
- **Space:** `O(n)` - the set holds at most `n/2` sums.

## Edge cases

- `n = 2`: one average, the answer is `1`.
- All elements equal: every average is the same, the answer is `1`.
- Different pairs with the same sum: counted once.
- Odd sums (`2.5`, `3.5`, ...): comparing sums handles half-integers exactly.
- Ties for minimum or maximum: any removal order yields the same set of sums.
