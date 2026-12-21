Repeatedly take the first and last elements, concatenate their decimal numerals, add the result to a running total, and discard them; a lone middle element is added as itself. With `n` up to `1000`, physically deleting from the front of an array is `O(n)` per step and `O(n^2)` overall - and error-prone when the middle element is forgotten.

## The key observation

Every operation removes one element from each end, so the elements still in play always form a contiguous window `[i, j]`. Nothing needs to be deleted: advance `i` and retreat `j` instead. The concatenation of `x` and `y` is `x * 10^digits(y) + y`, which the reference writes as a string conversion.

## Approach

- Start `i = 0`, `j = n - 1`, `ans = 0`.
- While `i < j`: add `concat(nums[i], nums[j])`, then `i++` and `j--`.
- If `i == j`, add `nums[i]`.
- Return `ans`.

```text
ans = 0
i = 0
j = n - 1
while i < j:
    ans += concat(nums[i], nums[j])   # nums[i] * 10^len(str(nums[j])) + nums[j]
    i += 1
    j -= 1
if i == j:
    ans += nums[i]
return ans
```

Invariant: before each iteration the unprocessed elements are exactly `nums[i..j]`, and `ans` equals the concatenation value of the elements removed so far. The loop body performs exactly the next operation - concatenating the current first and last, adding it, and shrinking the window - so the invariant is preserved. When `i == j` one element remains and the rules add it directly; when the window is empty (`i > j`) nothing remains. Hence the final `ans` is the concatenation value.

## Complexity

- **Time:** `O(n)` - each element is consumed once, and digit counting is bounded by the value size.
- **Space:** `O(1)` extra, aside from transient string conversions.

## Edge cases

- `n = 1`: the loop is skipped and the single value is returned.
- Even `n`: the window empties exactly, with no middle element.
- Odd `n`: the middle element is added once, not twice.
- Multi-digit last element: use `digits(nums[j])`, not a fixed factor of 10.
- Large totals: hundreds of concatenations of five-digit numbers reach about `10^11`, so typed languages need 64-bit; JavaScript numbers stay exact.
