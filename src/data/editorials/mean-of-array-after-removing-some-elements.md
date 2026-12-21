We must return the mean of `arr` after deleting the smallest 5% and the largest 5% of its elements. Two constraints make this simple: the length is a multiple of 20, so 5% is an exact integer $k = n/20$, and $n \le 1000$, so a full sort is cheap. The naive traps are repeatedly scanning for the current minimum and maximum, or fussing over ties at the two cutoffs; neither matters. Sorting puts the deleted elements exactly at the two ends, and equal values at a cutoff are interchangeable, so any choice among them yields the same remaining sum.

## Approach

- Sort `arr` in place.
- Compute $k = n / 20$; since $n$ is a multiple of 20 this is exact - no rounding question about "5% of 20 elements".
- Drop the first $k$ and the last $k$ elements.
- Return the sum of the remaining $n - 2k$ elements divided by $n - 2k$.
- The reference rounds the result to 5 decimal places, matching the required $10^{-5}$ tolerance.

```text
sort arr
k = len(arr) / 20
middle = arr[k : len(arr) - k]
return round(sum(middle) / len(middle), 5)
```

After sorting, the $k$ smallest elements are exactly the prefix of length $k$ and the $k$ largest are the suffix of length $k$, so the slice is precisely the multiset that remains after the required removals. If several elements tie with the cutoff value, removing one copy versus another cannot change the multiset that survives, because the copies are equal - so the result is independent of tie-breaking. The mean of that multiset is then just its sum divided by its size, and floating-point division gives the required value to within the tolerance.

## Complexity

- **Time:** $O(n \log n)$ for the sort; the averaging pass is linear. With $n \le 1000$ this is trivial.
- **Space:** $O(n)$ for the middle slice in the reference (the sort is in place); otherwise $O(1)$ auxiliary.

## Edge cases

- All elements equal: every removal removes the same value, so the mean is that value.
- `n = 20`: $k = 1$, exactly one element is removed from each end.
- Duplicate values spanning a cutoff: the surviving multiset, and hence the mean, is unchanged.
- A single dominant outlier is removed only if it lies in the top 5%; with $n = 1000$ that is the 50 largest, so a lone maximum is always trimmed.
- Non-negative values per the constraints, but the arithmetic would work for negatives too.
- Returning a float: `round` of the exact quotient satisfies the $10^{-5}$ tolerance.
