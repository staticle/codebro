Choose as many runes as possible so that they can be rearranged with every pair of adjacent values differing by at most 1. The input order is irrelevant because the chosen runes may be rearranged, so the trap is treating this as a subsequence problem like LIS: the values, not their positions, decide the answer. Equal values differ by 0 and are always compatible, and a jump of 2 or more can never be bridged by rearranging.

## The key observation

Sort the array. A chosen multiset can be arranged as required if and only if every pair of consecutive values in sorted order differs by at most 1. If some sorted gap between `v` and `w` is larger than 1, no chosen value lies between them, so in any arrangement a value at most `v` is adjacent to a value at least `w` at some point - a difference above 1. Conversely, if all consecutive differences are at most 1, the sorted order itself is a valid arrangement. So the answer is the length of the longest run of the sorted array whose consecutive differences are at most 1.

## Approach

Sort, then sweep with a run start `i`: when `runes[j] - runes[j-1] > 1` the run breaks and `i` becomes `j`; otherwise the run `[i, j]` is valid and its length updates the answer.

```text
sort(runes)
ans = 0
i = 0
for j = 0 .. len(runes) - 1:
    if j > 0 and runes[j] - runes[j - 1] > 1:
        i = j
    else:
        ans = max(ans, j - i + 1)
return ans
```

The invariant is that `[i, j]` is always the current maximal valid run ending at `j`: either it extends the previous run, or a gap resets it to the single element `j`. Every valid chosen multiset lies inside one such run, and each run is itself arrangeable, so the maximum run length is exactly the answer.

## Complexity

- **Time:** $O(n \log n)$ - dominated by the sort; the sweep is linear.
- **Space:** $O(1)$ extra beyond the sort (or $O(n)$ if the sort is not in place).

## Edge cases

- A single rune: returns 1.
- All values equal: one run of length $n$.
- A gap right at the start: the first run restarts at index 1.
- Values `0` and `1`: difference 1, same run.
- Values `0` and `2` with no `1` in between: different runs.
- Duplicates never break a run since the difference is 0.
