Scan an integer array and add every strict local maximum (an interior index larger than both neighbors) while subtracting every strict local minimum. With `n <= 100` a single `O(n)` pass is more than enough. Two naive traps: using `<=`/`>=` so plateaus get misclassified, and expecting an index to be both - with strict inequalities a middle element is at most one of peak or valley, and endpoints are never either.

## Approach

- Initialize `ans = 0`.
- For every interior index `i` from 1 to `n-2`:
  - If `nums[i-1] < nums[i] > nums[i+1]`, add `nums[i]`.
  - Else if `nums[i-1] > nums[i] < nums[i+1]`, subtract `nums[i]`.
- Return `ans`.

```text
ans = 0
for i in 1..n-2:
    if nums[i-1] < nums[i] and nums[i] > nums[i+1]:
        ans += nums[i]
    else if nums[i-1] > nums[i] and nums[i] < nums[i+1]:
        ans -= nums[i]
return ans
```

Every interior index is examined once with exactly the comparisons from the definitions, so each peak value is added exactly once and each valley value subtracted exactly once; the endpoints are skipped because the loop never touches `0` or `n-1`. The `else if` is safe because both neighbors being greater and both being smaller can never hold simultaneously. Addition is associative, so the running total equals the peak sum minus the valley sum.

## Complexity

- **Time:** `O(n)` - one pass over the interior.
- **Space:** `O(1)` extra.

## Edge cases

- Plateaus, including equal neighbors on both sides: no strict inequality, so nothing is added or subtracted.
- Negative values: a valley of -6 contributes +6 when subtracted; keep the sign rules straight.
- Monotone arrays: no peaks or valleys, the answer is 0.
- `n = 3`: exactly one interior index.
- Alternating arrays: nearly every interior index counts, each neighbor pair checked independently.
- All equal: the answer is 0.
