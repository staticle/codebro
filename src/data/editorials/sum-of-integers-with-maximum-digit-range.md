Compute the digit range of each integer - its largest digit minus its smallest digit - and return the sum of every integer whose range equals the maximum range in the array. Here `n <= 100` and values reach `10^5`. The per-number work is small; the trap is the bookkeeping: a new maximum must discard all earlier contributions rather than add to them, and ties must keep accumulating.

## Approach

- For each `x`, peel digits with `v = y % 10`, `y = y // 10`, tracking the smallest digit `a` (initialized to 10, above any digit) and the largest `b` (initialized to 0).
- The range is `r = b - a`.
- If `r > mx`: a new champion - set `mx = r` and reset `ans = x`, discarding every previous contribution.
- If `r == mx`: a tie - `ans += x`.
- If `r < mx`: ignore the number.

```text
ans = 0
mx = 0
for x in nums:
    a, b = 10, 0
    y = x
    while y > 0:
        v = y % 10
        y //= 10
        a = min(a, v)
        b = max(b, v)
    r = b - a
    if r > mx:
        mx = r
        ans = x
    elif r == mx:
        ans += x
return ans
```

The invariant is that after processing a prefix, `mx` is the maximum digit range seen so far and `ans` is the sum of exactly those processed numbers that achieve `mx`. Each number updates the pair `(mx, ans)` in one of three ways, and the reset-on-strictly-greater rule is what keeps `ans` a sum of champions only: the moment a larger range appears, every smaller-range contribution is irrelevant and is replaced by `x` alone. Equal ranges extend the running sum; smaller ones are skipped. After the last number, the invariant says `ans` is precisely the sum over the maximum-range class. Initializing `a = 10` is safe because every digit is at most 9, and values are at least 10, so the peel loop always runs.

## Complexity

- **Time:** `O(n * d)` with at most `d = 6` digits per number - effectively `O(n)`.
- **Space:** `O(1)`.

## Edge cases

- All numbers share the same range (e.g., all repdigits, range 0): `ans` is the total sum.
- A single number: its own range is the maximum; `ans` is that number.
- Range-0 numbers mixed with larger ranges: they are dropped once a larger range appears.
- Ties for the maximum range: every tied number contributes.
- Sums stay within `100 * 10^5 = 10^7`, inside 32-bit range.
