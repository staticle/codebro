An array loses its leftmost element every minute until empty, then regrows by appending the removed elements in their original order, forever. For each query `[time, index]`, return the value at that index at that minute, or `-1` if the index does not exist. `nums` has at most 100 elements, but there can be `10^5` queries with times up to `10^5`. The naive trap is simulating the process for each query, or even once minute by minute up to the largest time - both multiply out to around `10^{10}` steps. The process is periodic with period `2n`, and each phase has a closed form.

## The key observation

At minute `t`, reduced modulo `2n`:

- During the removal phase (`0 <= t <= n`) the array is the suffix `nums[t:]` - `t` leftmost elements have been removed - so it has length `n - t` and index `i` holds `nums[t + i]`.
- During the rebuild phase (`n < t < 2n`) exactly `t - n` elements have been appended, so the array is the prefix `nums[0 : t - n]`, and index `i` holds `nums[i]` whenever it exists.

At `t = 2n` the array is fully restored, so `t mod 2n` gives the same state for every later cycle.

## Approach

For each query `(t, i)`:

- Set `t = t mod (2n)`.
- If `t < n` and `i < n - t`, answer `nums[i + t]`.
- Otherwise, if `t > n` and `i < t - n`, answer `nums[i]`.
- Otherwise answer `-1`.

```text
n = len(nums)
ans = [-1] * len(queries)
for j, (t, i) in enumerate(queries):
    t = t mod (2n)
    if t < n and i < n - t:
        ans[j] = nums[i + t]
    else if t > n and i < t - n:
        ans[j] = nums[i]
return ans
```

The invariant is the phase description above, proved by induction on the minute: during removal, each minute drops the first element of `nums[t:]`, giving `nums[t+1:]`; at `t = n` the array is empty; during rebuild, each minute appends the next removed element, so after `t - n` appends the array is exactly `nums[0 : t - n]`; after `n` appends it is the original array and the cycle repeats. The guards `i < n - t` and `i < t - n` are precisely the condition that the index exists at that minute, so valid indices resolve to the correct element and the rest return `-1`. At `t = n` both branches are skipped and the empty array answers `-1` for every index.

## Complexity

- **Time:** `O(q)` - constant work per query, `q = len(queries)`.
- **Space:** `O(q)` for the answer array, `O(1)` auxiliary.

## Edge cases

- `t = 0`: the full array, `nums[i]`.
- `t = n`: empty array, every query answers `-1`.
- `t` a multiple of `2n`: reduced to `0`, the restored array.
- A single-element array `[2]`: alternates between `[2]` and `[]` every minute.
- `i` within `nums` but beyond the current array length: `-1`.
- Very large `t`: the modulo makes it irrelevant.
