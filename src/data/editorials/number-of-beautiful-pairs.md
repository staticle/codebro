A pair `(i, j)` with `i < j` is beautiful when the first digit of `nums[i]` and the last digit of `nums[j]` are coprime. With `n <= 100` the quadratic double loop passes, but it is the naive trap: it re-reads digits for every pair and hides the fact that only ten possible digits exist. The constraint that matters is `nums[i] % 10 != 0`, so last digits are 1..9 and the first digits of positive numbers are 1..9.

## The key observation

Both properties depend on a single digit, so a number collapses to the pair `(first digit, last digit)`. For a fixed right endpoint `j`, the test is against the last digit of `nums[j]` only, so we can aggregate all earlier numbers by their first digit in a ten-slot table and answer each `j` with ten gcd checks.

## Approach

Walk the array once, treating the current number as the `j` of every pair it completes. Keep `cnt[d]` = how many earlier numbers have first digit `d`. For the current number with last digit `l`, add `cnt[d]` for every `d` with `gcd(l, d) == 1`. Then extract the first digit (divide by 10 while greater than 9) and increment its slot.

```text
cnt = [0] * 10
ans = 0
for x in nums:
    for d in 0..9:
        if cnt[d] > 0 and gcd(x % 10, d) == 1:
            ans += cnt[d]
    first = x
    while first > 9: first = first / 10
    cnt[first] += 1
return ans
```

The invariant at the top of each iteration is that `cnt[d]` is the number of indices `i` before the current one with first digit `d`. Every pair `(i, j)` with `i < j` is counted exactly once: at step `j`, when `i` is already in the table, and only if the gcd condition holds. Conversely, each added `cnt[d]` corresponds to that many distinct valid indices. Summing over the scan counts all beautiful pairs and nothing else.

## Complexity

- **Time:** `O(n * 10 * log 10)` - ten gcd computations per element, so `O(n)` with the digit alphabet treated as constant.
- **Space:** `O(10)` = `O(1)` for the count table.

## Edge cases

- Single-digit numbers: first and last digit coincide.
- Digit 1 is coprime with everything (`gcd(1, 1) == 1`), so it pairs with every earlier first digit.
- Equal digits like 2 and 4 are not coprime (`gcd == 2`) and are correctly rejected.
- Two elements only: one gcd check.
- The no-trailing-zero constraint is what keeps `gcd(0, d) == d` out of the picture; if a last digit were 0 it would only pair with first digit 1.
- Leading-digit extraction terminates because `nums[i] >= 1`.
