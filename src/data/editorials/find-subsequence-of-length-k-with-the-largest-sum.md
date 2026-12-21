The subsequence must keep the original order, but its sum depends only on which `k` values are chosen. A naive sort of `nums` and return of the largest `k` values loses that order and is not a subsequence. A DP over prefixes and lengths would preserve order but costs `O(nk)` and is overkill for `n <= 1000`. The useful separation is: choose the best set of indices first, then restore their original order.

## Approach

Create the index list `0 .. n-1` and sort it by `nums[index]` ascending. The last `k` indices identify the `k` largest values, with ties broken arbitrarily. Sort those chosen indices ascending again and map them back to values. The result contains exactly the chosen elements in the same relative order they had in `nums`, which is precisely a subsequence.

```text
idx = [0, 1, ..., n-1]
sort idx by nums[idx] ascending
chosen = idx[n-k .. n-1]
sort chosen ascending
return [nums[i] for i in chosen]
```

The invariant is that `chosen` is a set of `k` indices whose values form a maximum-sum multiset: after the first sort, no unchosen value is larger than a chosen one. The second sort does not change the set, only its presentation, and ordering chosen indices ascending is exactly the order in which they occur in `nums`. Any other length-`k` subsequence uses some other `k` values, whose sum cannot exceed that of the `k` largest. Ties can produce a different valid answer, which the statement allows.

## Complexity

- **Time:** `O(n log n)` for the two sorts; the final mapping is `O(k)`.
- **Space:** `O(n)` for the index array and the result.

## Edge cases

- `k == n`: all indices are chosen, and sorting them restores the original array.
- `k == 1`: the result is a maximum value, at the index where the sorted index list placed it.
- Duplicate values: choosing any tied occurrence gives the same sum and a valid subsequence.
- Negative values: the `k` largest values are still the correct choice; this matters when not all elements fit.
- The output is one valid answer, not necessarily unique.
