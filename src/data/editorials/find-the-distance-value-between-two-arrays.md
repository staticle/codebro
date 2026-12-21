Given integer arrays `arr1` and `arr2` and an integer `d`, an element `arr1[i]` is far when no element of `arr2` lies within distance `d` of it. Return the number of far elements.

The naive check tests every pair, $O(|arr1| \cdot |arr2|)$, which passes at the given sizes but ignores the fact that only the nearest `arr2` element matters. The reference sorts `arr2` and binary-searches instead.

## Approach

1. Sort `arr2`.
2. For each `x` in `arr1`, find the first index `i` with `arr2[i] >= x - d` (a lower bound).
3. `x` is far exactly when `i` is past the end or `arr2[i] > x + d`; count it.
4. Return the count.

```text
sort arr2
ans = 0
for x in arr1:
    i = first index with arr2[i] >= x - d
    if i == len(arr2) or arr2[i] > x + d:
        ans += 1
return ans
```

An element `arr2[j]` is within distance `d` of `x` exactly when $x-d \le arr2[j] \le x+d$. Every element before `i` is smaller than $x-d$, so none of them qualifies; from `i` onward the array is sorted, so `arr2[i]` is the smallest remaining candidate. If it already exceeds $x+d$, everything later does too and `x` is far; otherwise `arr2[i]` itself is in the interval and `x` is not far. The test is therefore exact.

The Java reference uses `Arrays.binarySearch` and converts a negative result `i` into the insertion point `-i - 1`, which is the same lower bound.

## Complexity

- **Time:** $O(m \log m + n \log m)$ where $n = |arr1|$ and $m = |arr2|$ - one sort and one binary search per element.
- **Space:** $O(1)$ beyond the input (the sort may use $O(\log m)$ stack).

## Edge cases

- `d = 0`: an exact match in `arr2` disqualifies `x`.
- Duplicates in `arr2`: the lower bound lands on the first copy, which is enough.
- Negative values: the interval arithmetic handles them symmetrically.
- `x` below every `arr2` element: `i = 0`, far iff `arr2[0] > x + d`.
- `x` above every `arr2` element: `i = m`, always far.
- Everything or nothing far: the count is `arr1.length` or `0`.
