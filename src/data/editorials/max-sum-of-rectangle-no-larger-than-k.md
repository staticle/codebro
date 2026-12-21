Given an `m x n` matrix and an integer `k`, return the largest sum of a rectangle that does not exceed `k`. A rectangle with such a sum is guaranteed to exist. With `m, n <= 100` there are $O(m^2n^2)$ rectangles - about $10^8$ - before even summing them, so brute force is hopeless. The constraint that makes the problem tractable is that every rectangle is the intersection of a contiguous row band and a contiguous column interval: fixing the row band collapses the matrix into a one-dimensional problem.

## Approach

Enumerate every row band `[i, j]` and compress it into an array `nums`, where `nums[h]` is the sum of column `h` over rows `i..j` (grown in place as `j` increases). Every rectangle inside the band is now a contiguous subarray of `nums`, so what remains is: find the maximum subarray sum not exceeding `k`.

Solve that with prefix sums and an ordered set:

- Keep the set `ts` of prefix sums seen so far, starting with `{0}`.
- Walk `nums`, maintaining `s`, the prefix sum through the current position.
- For an earlier prefix `p`, the subarray between them sums to `s - p`. To maximize it under `s - p <= k`, take the smallest `p >= s - k`. Binary search `ts` for `s - k` (`bisect_left` / `lower_bound`); if such a `p` exists, update the answer with `s - p`.
- Insert `s` into `ts`.

The Python reference keeps `ts` as a sorted list with `bisect.insort`; the C++ reference uses `std::set`.

```text
ans = -infinity
for i = 0..m-1:
    nums = [0] * n
    for j = i..m-1:
        for h = 0..n-1: nums[h] += matrix[j][h]
        ts = ordered set {0}
        s = 0
        for x in nums:
            s += x
            p = smallest element of ts >= s - k
            if p exists: ans = max(ans, s - p)
            insert s into ts
return ans
```

For a fixed band, `nums[h]` is exactly the band's column sum, so the sum over columns `l..r` equals the prefix difference $s_r - s_{l-1}$. The set holds precisely the prefixes before the current position, so the smallest $p \ge s - k$ maximizes $s - p$ subject to the bound. Every rectangle belongs to exactly one row band and one column interval, and every interval of every band is examined, so the best valid rectangle is found. The existence guarantee ensures `ans` is updated at least once.

## Complexity

- **Time:** `O(m^2 n log n)` with a balanced search tree - `O(m^2)` row bands, each doing an `O(n log n)` prefix scan. The Python reference's sorted list makes each insertion `O(n)`, so that variant is `O(m^2 n^2)` in the worst case.
- **Space:** `O(n)` for `nums` and the prefix set, beyond the input matrix.

## Edge cases

- One row or one column: the band loop still covers every interval.
- All values negative: the best rectangle is some subarray; the guarantee means one fits under `k`.
- `k` negative: the machinery is unchanged, and since a prefix is inserted only after being measured, `s - p` always describes a non-empty interval.
- Duplicate prefix sums: the set collapses them, which is safe because equal prefixes give equal candidates.
- `k` at least the largest element: the answer can still be a subarray rather than the whole matrix.
