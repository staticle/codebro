Count the elements of `nums` that have at least `k` elements strictly greater than them. With $n \le 10^5$, counting witnesses per element costs $O(n \cdot k)$ - up to $10^{10}$ comparisons. The reference sorts once, then reduces qualification to a single pivot comparison per element.

## The key observation

After sorting ascending, the top $k$ values occupy indices $n-k \dots n-1$, and `nums[n-k]` is their minimum. For an element `v` at index $i < n-k$, the number of elements strictly greater than `v` is $n$ minus the number of elements $\le v$, and that count is $\ge k$ exactly when the first index holding a value $> v$ is at most $n-k$ - which, by sortedness, happens exactly when `nums[n-k] > v`. So qualification collapses to one comparison against the pivot `nums[n-k]`, duplicates included.

## Approach

Handle `k == 0` separately - every element vacuously qualifies, so the answer is `n`. Sort, take `pivot = nums[n-k]`, and count the indices `i < n - k` with `nums[i] < pivot`.

```text
if k == 0:
    return n
sort nums ascending
pivot = nums[n - k]
ans = 0
for i in 0 .. n - k - 1:
    if nums[i] < pivot:
        ans += 1
return ans
```

The invariant is the equivalence just proved: among indices $i < n-k$, exactly those with `nums[i] < pivot` have at least $k$ strictly greater elements, and each is counted once. Indices $i \ge n-k$ are excluded and need no check - with fewer than $k$ indices after $i$, they have at most $k-1$ possible witnesses - and they would fail the strict comparison anyway since `nums[i] >= pivot` there. The scan is exact for any duplicate structure because the pivot comparison is equivalent to the witness count, not merely correlated with it.

## Complexity

- **Time:** $O(n \log n)$ for the sort, then one linear pass.
- **Space:** $O(1)$ auxiliary - the reference sorts in place.

## Edge cases

- $k = 0$: every element qualifies; the reference returns `n` without sorting.
- $k = n-1$: only elements strictly below the maximum can qualify.
- Duplicates at the pivot (`[1,2,2,2]` with $k = 2$ gives 1): the strict `<` handles ties correctly.
- All equal: no element has any strictly greater value, so the answer is 0 for $k \ge 1$.
- $n = 1$: only $k = 0$ is valid, and the answer is 1.