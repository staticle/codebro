For every index `i` we consider all indices `j` with `nums1[j] < nums1[i]`, choose at most `k` of their `nums2[j]` values, and maximize the sum. With `n` up to 10^5, the naive trap is to filter and sort the smaller elements separately for each `i`, which is `O(n^2 log n)`. A second trap is a two-pointer over sorted values that includes equal `nums1` values - the comparison is strict, so ties must be excluded.

## The key observation

Process the indices in increasing order of `nums1`. When index `i` is reached, every index with a strictly smaller value has already been seen. Keeping the seen `nums2` values in a min-heap capped at `k` leaves exactly the `k` largest of them, and a running sum gives their total in `O(1)`.

## Approach

- Build `arr = [(nums1[i], i)]` for every index and sort it.
- Keep a pointer `j`, an empty min-heap, and a running sum `s`.
- Walk `h` over `arr` in order, with `(x, i) = arr[h]`.
- While `j < h` and `arr[j].value < x`: push `nums2[arr[j].index]`, add it to `s`, and if the heap now holds more than `k` values pop the smallest and subtract it. Then advance `j`.
- Set `ans[i] = s`.

The strict `<` in the while condition is what excludes ties: equal values are adjacent in sorted order, so the loop stops at the first one. The `j < h` guard keeps the pointer from running into the current element.

```text
arr = sorted((nums1[i], i) for i in 0..n-1)
pq = min-heap
s = 0
j = 0
ans = [0] * n
for h, (x, i) in enumerate(arr):
    while j < h and arr[j].value < x:
        push(pq, nums2[arr[j].index])
        s += nums2[arr[j].index]
        if len(pq) > k:
            s -= pop(pq)
        j += 1
    ans[i] = s
return ans
```

At the start of each iteration the heap holds the `k` largest `nums2` values among indices with `nums1 < x` (or all of them when there are fewer than `k`), `s` is their sum, and `j` is the first sorted position not yet absorbed. The while loop absorbs exactly the indices whose value is strictly smaller than `x` and not already in the heap; trimming a min-heap to `k` discards only the smallest value, so the top-`k` property is restored after every push. Hence `ans[i]` is the maximum sum of at most `k` eligible values - taking fewer is never better because all values are positive.

## Complexity

- **Time:** `O(n log n + n log k)` - one sort, and each element is pushed and popped at most once.
- **Space:** `O(n)` for `arr` and `ans`, plus `O(k)` for the heap.

## Edge cases

- No smaller element: `0`.
- `k` at least the number of eligible indices: the sum of all of them.
- Duplicate `nums1` values: none of them sees the others.
- `k = 1`: the single best eligible value.
- All `nums1` equal: every answer is `0`.
