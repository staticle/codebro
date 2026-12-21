This is the h-index again - the largest `h` such that at least `h` papers have at least `h` citations - but now `citations` is sorted ascending and `n` can reach `10^5`, with an explicit requirement of logarithmic time. The sorted order is the constraint that matters: the `h` largest counts are the suffix `citations[n-h..n-1]`. The naive trap is scanning that suffix from the end, which is linear and ignores the order that was handed to us; sorting descending first is equally wasteful and changes the input.

## The key observation

For a candidate `h`, the weakest of the `h` most-cited papers is `citations[n - h]`, so `h` is achievable exactly when `citations[n - h] >= h`. Feasibility is monotone: if `h` works, every smaller `h'` works too, because `citations[n - h'] >= citations[n - h] >= h >= h'`. A monotone predicate over `0..n` is exactly what binary search needs.

## Approach

Keep a window `[left, right]` of still-possible answers, starting at `left = 0`, `right = n`; `h = 0` is always feasible and `n` is the ceiling. While `left < right`, take the upper midpoint `mid = (left + right + 1) >> 1`. If `citations[n - mid] >= mid`, then `mid` is feasible and the answer is at least `mid`, so set `left = mid`. Otherwise set `right = mid - 1`. Return `left` when the window collapses.

```text
left, right = 0, n
while left < right:
    mid = (left + right + 1) >> 1
    if citations[n - mid] >= mid:
        left = mid
    else:
        right = mid - 1
return left
```

The upper midpoint is deliberate: with `mid = (left + right) >> 1`, a feasible `mid` equal to `left` would leave the window unchanged and loop forever. The index `n - mid` is valid because `mid >= 1` whenever the loop runs (`n >= 1`), and `mid <= n`.

The invariant is that the answer lies in `[left, right]`. It holds initially. A feasible `mid` means every value up to `mid` is feasible by monotonicity, so discarding `[left, mid-1]` is safe; an infeasible `mid` means every value from `mid` up is infeasible, so discarding `[mid, right]` is safe. When `left == right`, the only remaining candidate is the answer.

## Complexity

- **Time:** `O(log n)` - the window halves each iteration, at most about 17 rounds for `n = 10^5`.
- **Space:** `O(1)` - two indices, no copies of the array.

## Edge cases

- All citations zero: every `mid >= 1` fails, returns 0.
- `citations = [1, 2, 100]`: returns 2; the 100 alone cannot raise `h` past the paper count.
- Single paper `[0]`: returns 0; `[1]` returns 1.
- Duplicate values: fine, the predicate only reads one position.
- `h` never exceeds `n`, enforced by the initial `right`.
- A count of 0 can never support `h >= 1`, since the comparison is `>=`.
