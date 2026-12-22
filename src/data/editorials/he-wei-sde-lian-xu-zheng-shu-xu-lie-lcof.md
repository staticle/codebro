Return every run of at least two consecutive positive integers whose sum is `target` (`<= 10^5`), each run listed in increasing order and the runs ordered by their first element. Enumerating a start and extending until the sum reaches `target` is `O(target·sqrt(target))` or worse; the reference slides a window over the positive integers and evaluates each window's sum with the arithmetic-series formula in `O(1)`.

## Approach

Keep a window `[l, r]` with `l < r` (at least two numbers), starting at `[1, 2]`. Its sum is `(l + r) * (r - l + 1) / 2`. At each step:

- Equal to `target`: record `l..r`, then move `l` right - this run is exhausted, and a longer run with the same start would be too big.
- Below `target`: extend, `r += 1` - every shorter window starting at `l` is even smaller, so only a larger right end can help.
- Above `target`: shrink, `l += 1` - every window starting at `l` with a right end `>= r` is even bigger, so `l` is useless.

```text
l, r = 1, 2
ans = []
while l < r:
    s = (l + r) * (r - l + 1) // 2
    if s == target:
        ans.append([l .. r])
        l += 1
    elif s < target:
        r += 1
    else:
        l += 1
return ans
```

Invariant: at every step, every run summing to `target` that starts before `l` has already been recorded. When the sum is below `target`, no run starting at `l` and ending at or before `r` works, and the sum only grows with `r`, so extending is safe; when above, no run starting at `l` can work at all, since all its sums are at least the current one; when equal, the run is recorded and `l` is retired. Runs are recorded in increasing order of `l`, which matches the required output order. Both pointers are bounded by `target`, so the loop terminates.

## Complexity

- **Time:** `O(target)` - each iteration increments `l` or `r`, both at most `target`.
- **Space:** `O(1)` auxiliary, aside from the output list.

## Edge cases

- `target = 1` or `2`: no run of two positive integers fits; returns `[]`.
- `target = 3`: returns `[[1, 2]]`.
- `target = 9`: returns `[[2, 3, 4], [4, 5]]`.
- `target = 15`: returns `[[1, 2, 3, 4, 5], [4, 5, 6], [7, 8]]`.
- Powers of two have no odd-length run, so they may return fewer sequences; the loop needs no special case.
- Runs are never empty: the window keeps `l < r`, so every recorded run has at least two numbers.
