Sum the waviness - the number of peaks and valleys - of every number in `[num1, num2]`, where an interior digit counts if it is strictly greater or strictly less than both neighbors. The range is capped at `10^5`, which is the whole story: the reference brute-forces every number in the range with a small per-number digit scan.

## Approach

For each `x` in the range, extract its digits and score interior positions `1..m-2`: a digit is a peak when strictly greater than both neighbors, a valley when strictly less. Numbers with fewer than three digits contribute `0`. Digits are pulled off with `% 10` and `// 10`, which reverses their order - harmless, since being a peak or valley is symmetric under reversal.

```text
f(x):
    nums = digits of x, least significant first
    if len(nums) < 3: return 0
    s = 0
    for i in 1..len(nums)-2:
        if nums[i] > nums[i-1] and nums[i] > nums[i+1]: s += 1
        else if nums[i] < nums[i-1] and nums[i] < nums[i+1]: s += 1
    return s

return sum(f(x) for x in num1..num2)
```

The invariant: waviness of a number depends only on consecutive digit triples, each judged independently with strict comparisons, and every interior position is visited exactly once per number. Summing over the closed range covers each number once, so the total is exact - no inclusion-exclusion or per-digit combinatorics needed at this scale.

## Complexity

- **Time:** `O((num2 - num1 + 1) * D)` with `D <= 6` digits - at most about `6 * 10^5` steps.
- **Space:** `O(D)` for the digit array.

## Edge cases

- `num1 == num2`: a single number's waviness.
- One- and two-digit numbers always score `0`; endpoints of a number can never be peaks or valleys.
- Equal neighbors break both tests - strictness matters in both directions.
- A digit cannot be both peak and valley; the `elif` is just a shortcut.
- `100000` is the widest input at six digits, with interior positions `1..4`.