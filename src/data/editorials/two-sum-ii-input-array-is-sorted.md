The array is sorted in non-decreasing order and 1-indexed, exactly one pair sums to `target`, and the answer must be found using constant extra space. Brute force checks all pairs in `O(n^2)`; the hash-map version of Two Sum is `O(n)` but spends `O(n)` memory, which the space rule forbids. The sorted order is the resource: for each possible first index, the complement can be located by binary search in the suffix.

## Approach

For each `i` from `0` to `n - 2`, let `x = target - numbers[i]`. Search for `x` in `numbers[i + 1 .. n - 1]` with a lower-bound binary search, which finds the first index `l` whose value is at least `x`. If `numbers[l] == x`, the pair is `(i, l)` and the 1-indexed answer is `[i + 1, l + 1]`. Searching only the suffix also guarantees the two indices are distinct. The guarantee of exactly one solution means the loop always returns; the Java version expresses that with an unbounded `for (;;)`.

```text
n = len(numbers)
for i in 0 .. n-2:
    x = target - numbers[i]
    l, r = i + 1, n - 1
    while l < r:
        mid = (l + r) // 2
        if numbers[mid] >= x: r = mid
        else: l = mid + 1
    if numbers[l] == x: return [i + 1, l + 1]
```

(A two-pointer sweep from both ends also exploits the sorted order and runs in `O(n)`; the reference solution above is the binary-search variant.)

For a fixed `i`, the binary search maintains that the first index holding a value `>= x` lies in `[l, r]`: if `numbers[mid] >= x` the answer is `mid` or left of it, otherwise it is strictly right of `mid`. At `l == r` that index is `l`, so `numbers[l] == x` is exactly the test for `x` being present. The unique valid pair `(p, q)` with `p < q` is considered when `i = p`, and the check is exact, so no earlier `i` can return a wrong pair. Hence the returned indices are correct.

## Complexity

- **Time:** `O(n log n)` - up to `n - 1` searches of `O(log n)` each.
- **Space:** `O(1)` - only indices and the complement.

## Edge cases

- Two elements: the range is a single index, the loop is skipped, and the values are compared directly.
- Negative values and negative target: ordering still holds, so the search is unchanged.
- Duplicates: lower bound lands on the first copy; the suffix restriction keeps the indices distinct.
- The pair includes the last element: `r` starts at `n - 1`, so it is reachable.
