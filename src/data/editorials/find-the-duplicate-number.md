An array holds `n + 1` integers, each in `[1, n]`, and exactly one value repeats - possibly more than twice. Return it without modifying the array and with only constant extra space. Those two restrictions rule out the easy answers: a hash set costs `O(n)` space, sorting mutates the input, and XOR only works when the duplicate appears exactly twice, since `[3,3,3,3,3]` cancels itself out. The reference solution instead binary-searches the value range, using counting to decide which half must contain the duplicate.

## The key observation

Since there are `n + 1` numbers and only `n` possible values, every value in `1..n` appears at least once, and exactly one value appears extra times. Count how many array entries are at most `mid`. All `mid` values in `1..mid` contribute at least once, and the duplicate contributes an extra time exactly when it is at most `mid`. Hence:

- If the duplicate is at most `mid`, the count is greater than `mid`.
- If the duplicate is greater than `mid`, the count is exactly `mid`.

So the comparison `count > mid` decides the half exactly.

## Approach

Search the value range with `left = 0`, `right = n`. While `left < right`, take `mid = (left + right) >> 1`, count the entries `v <= mid` in one pass, and if that count exceeds `mid` set `right = mid`; otherwise set `left = mid + 1`. Return `left`.

```text
left, right = 0, len(nums) - 1
while left < right:
    mid = (left + right) >> 1
    cnt = number of v in nums with v <= mid
    if cnt > mid:
        right = mid
    else:
        left = mid + 1
return left
```

The invariant is that the duplicate lies in `[left, right]`. It holds initially, and the key observation makes each branch exact: a count above `mid` forces the duplicate into `[left, mid]`, and a count equal to `mid` forces it into `[mid+1, right]`. The window shrinks every iteration, and when it collapses to one value that value must be the duplicate. Note `mid` can be 0 on the first step, where the count is 0 (values start at 1), correctly pushing `left` to 1.

## Complexity

- **Time:** `O(n log n)` - about `log n` rounds, each scanning the whole array.
- **Space:** `O(1)` - two indices and a counter, and the array is untouched.

Floyd's cycle detection would give `O(n)` time, but it relies on treating values as pointers; the counting search is the simpler argument and fits the constraints.

## Edge cases

- All entries identical, `[3,3,3,3,3]`: the count comparison homes in on 3.
- Duplicate is `n`: every count equals `mid`, so `left` climbs to `n`.
- Duplicate is 1: the first count already exceeds `mid` and `right` collapses to 1.
- `n = 1`, `[1,1]`: returns 1.
- Duplicates appearing four or more times: still correct, the count only grows.
- The array is never read out of bounds; `mid` stays within `[0, n-1]` while the loop runs.
