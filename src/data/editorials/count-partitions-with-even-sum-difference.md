Split `nums` after index `i` (`0 <= i < n - 1`) into a non-empty left and right part, and count the splits where `left - right` is even. With `n <= 100`, recomputing both sums per split passes, but the parity structure makes the difference trivial to track. The trap is chasing the sign or magnitude of the difference: only its parity matters.

## The key observation

`left + right = total`, and `left - right = (left + right) - 2 * right`, so `left - right` and `total` have the same parity. The difference is even exactly when the *total* is even - a property of the whole array, not of the split. Either all `n - 1` splits qualify or none do.

## Approach

The reference keeps both sums live: start with `l = 0`, `r = total`, and for each `x` in `nums[:-1]` do `l += x`, `r -= x`, then count if `(l - r) % 2 == 0`. One pass, O(1) work per split, never recomputing a sum.

```text
r = sum(nums); l = 0; ans = 0
for x in nums[0 .. n-2]:
    l += x
    r -= x
    if (l - r) mod 2 == 0: ans += 1
return ans
```

After processing the first `j` elements, `l` is the sum of `nums[0..j-1]` and `r` the sum of `nums[j..n-1]`, so the check is exactly the condition for the split after index `j - 1`. Each of the `n - 1` splits is checked once, and the loop stops before the last element so the right part is never empty. Since `(l - r) mod 2 == total mod 2` at every step, the scan always returns `n - 1` for an even total and `0` for an odd one - the same answer as the parity shortcut.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.

## Edge cases

- `n = 2`: a single split, counted iff the total is even.
- Odd total: 0 (for example `[1,2,2]`).
- All entries even: every split counts.
- An even number of odd entries: the total is even and every split counts.
- Mixed values: only the total's parity matters, so no per-split arithmetic is actually needed.
