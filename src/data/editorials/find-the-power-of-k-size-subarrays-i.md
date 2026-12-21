Every window of size `k` gets a power: its maximum if the elements are consecutive integers sorted ascending, otherwise -1. With `n <= 500`, even sorting each window passes, but the structure is simpler than that. The naive trap is checking "consecutive" by sorting or by a set plus a max-min test inside every window, which is `O(n k log k)` and hides the actual condition.

## The key observation

A window of distinct consecutive integers sorted ascending is exactly a run where every adjacent pair differs by 1: `nums[t] == nums[t-1] + 1` for all `t` in the window. So track `f[i]`, the length of the longest such run ending at `i`. The window ending at `i` qualifies iff the run reaches back over the whole window, `f[i] >= k`, and then the maximum is simply `nums[i]`, the last and largest element of the run.

## Approach

Compute `f[0] = 1` and `f[i] = f[i-1] + 1` when `nums[i] == nums[i-1] + 1`, else `f[i] = 1`. Then for every `i >= k-1` emit `nums[i]` if `f[i] >= k`, else -1. This is one linear pass for `f` and one for the answers.

```text
n = len(nums)
f = [1] * n
for i in 1..n-1:
    if nums[i] == nums[i-1] + 1:
        f[i] = f[i-1] + 1
ans = []
for i in k-1..n-1:
    ans.append(nums[i] if f[i] >= k else -1)
return ans
```

`f[i]` is by induction the length of the maximal consecutive ascending run ending at `i`: either it extends the run ending at `i-1`, or the adjacency fails and it restarts at 1. A window `nums[i-k+1..i]` is consecutive ascending iff all of its `k-1` adjacencies are +1, i.e. iff the run ending at `i` has length at least `k`. In that case its elements are `nums[i-k+1] < ... < nums[i]`, so its maximum is `nums[i]`; otherwise the power is -1. The emitted array therefore holds exactly the powers, in order.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(n)` for `f`, or `O(1)` with a rolling run length.

## Edge cases

- `k = 1`: every window qualifies (`f[i] >= 1`), so the output is `nums` itself.
- `k = n`: one entry, the power of the whole array.
- Duplicates like `2, 2, 2`: difference 0, runs restart, output -1.
- Descending values like `4, 3, 2`: -1 even though the set is consecutive, because the order is wrong.
- Runs not starting at 1 are fine: `5, 6, 7` is consecutive ascending.
- A run longer than `k` also qualifies, and its maximum is still `nums[i]`.
