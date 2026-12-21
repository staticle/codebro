Return every integer in `[low, high]` whose digits each exceed the previous by exactly one, sorted ascending. The range can reach `10^9`, so the naive trap - testing each integer in the range digit by digit - is up to a billion checks. The key observation is that such numbers are astonishingly rare: every sequential number is a contiguous slice of the string `123456789`, so there are only `8 + 7 + ... + 1 = 36` candidates with at least two digits. Generate them all, keep the ones in range, and sort.

## Approach

1. Start with an empty result list.
2. For each starting digit `i` from `1` to `8`, set `x = i`.
3. Extend with `j = i+1, i+2, ...` up to `9`: `x = x * 10 + j`. Each `x` now has sequential digits - append it if `low <= x <= high`.
4. Sort the collected values and return them.

```text
ans = []
for i in 1..8:
    x = i
    for j in i+1..9:
        x = x * 10 + j
        if low <= x <= high:
            ans.append(x)
return sort(ans)
```

Starting at `9` is pointless: the one-digit number `9` is below `low >= 10`, and there is no larger digit to extend with. Every sequential number with at least two digits has a first digit `i` in `1..8` and is produced exactly once by the inner loop at the step where the last digit is appended - the digits are forced, so no number is missed and none is generated twice. Each generated number has sequential digits by construction, and the range filter keeps exactly the requested ones. The sort is needed because generation order follows the starting digit, which interleaves lengths (for example `89` is generated after `1234`).

## Complexity

- **Time:** `O(1)` - at most 36 candidates are built, each with one multiplication and addition, and sorting a constant-size list is constant.
- **Space:** `O(1)` - the output holds at most 36 numbers.

## Edge cases

- No sequential number in the range: return an empty list.
- `low` and `high` of different digit lengths: generation spans every length, and the filter handles the boundaries.
- `high = 10^9`: the nine-digit `123456789` is included, and there is no ten-digit sequential number since digits stop at `9`.
- `low` inside a longer number and `high` inside a shorter one: only exact values in the closed range pass.
- Single-digit numbers never appear because `low >= 10`.
- Duplicates are impossible: each number corresponds to a unique start digit and length.
- Both endpoints inclusive: the comparisons use `<=` on each side.
