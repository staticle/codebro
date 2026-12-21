You are given an integer array `nums` and a pattern array whose entries are only `-1`, `0` and `1`. A window of `m + 1` consecutive elements matches when each adjacent comparison has the requested sign: rising for `1`, equal for `0`, falling for `-1`. With `n <= 100` and `m < n`, there are only `n - m` windows, so checking every window directly is comfortably fast. The trap here is comparing raw values against pattern entries - the pattern stores signs, not numbers - or sliding a window of `m` elements instead of `m + 1`, which shifts every comparison by one.

## Approach

- Write a small `sign(a, b)` helper: `0` when `a == b`, `1` when `a < b`, `-1` when `a > b`.
- For every start index `i` from `0` to `n - m - 1`, walk `k` from `0` to `m - 1` and compare `sign(nums[i + k], nums[i + k + 1])` with `pattern[k]`.
- If every position agrees, count the window; stop checking a window at its first disagreement.

```text
sign(a, b):
    if a == b: return 0
    if a < b: return 1
    return -1

ans = 0
for i in 0 .. n - m - 1:
    ok = true
    for k in 0 .. m - 1:
        if sign(nums[i + k], nums[i + k + 1]) != pattern[k]:
            ok = false
            break
    if ok:
        ans += 1
return ans
```

A window starting at `i` matches exactly when every one of its `m` adjacent pairs has the requested sign, and the inner loop tests precisely those comparisons, so `ok` is true if and only if the window is a match. The outer loop visits each of the `n - m` windows once, so `ans` is the number of matching subarrays. The helper's convention lines up with the statement: `sign(a, b) == 1` means the pair rises, which is what `pattern[k] == 1` asks for, and `0` and `-1` mirror equality and falling. Values are only compared, never subtracted, so numbers up to `10^9` cause no overflow concerns.

## Complexity

- **Time:** `O(n m)` - at most `n - m` windows, each checked against `m` signs.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `m == n - 1`: exactly one window; the answer is `0` or `1`.
- Equal neighbours produce sign `0`, so a run of duplicates only matches `0` entries.
- A pattern of all `1`s on a strictly increasing array counts every window.
- Large values (up to `10^9`) are fine because only comparisons are made.
- An early mismatch correctly discards the window without checking the rest.
