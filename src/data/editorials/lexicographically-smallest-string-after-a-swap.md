You may swap one pair of adjacent digits that have the same parity, and want the lexicographically smallest result. With `n <= 100` trying every pair is easy, but the greedy answer is simpler and is what the reference does. The traps are swapping the first same-parity pair without checking that it actually improves the string, and forgetting that a digit may only swap with a neighbor of equal parity.

## Approach

Scan adjacent pairs from left to right and perform the first swap that makes the string smaller: the first `i` with `s[i-1] > s[i]` and `s[i-1] % 2 == s[i] % 2`. Swap it and return; if there is no such pair, return `s` unchanged.

```text
for i in 1 .. n - 1:
    a = s[i - 1]
    b = s[i]
    if a > b and a % 2 == b % 2:
        swap s[i - 1], s[i]
        break
return s
```

A swap only affects positions `i-1` and `i`. Suppose `i` is the first improving pair. Any swap at a later pair leaves `s[0..i-1]` unchanged, so it is larger than the greedy result, which has the smaller digit at position `i-1`. Any swap at an earlier pair has `a <= b` (no earlier pair improves), which either leaves the string unchanged or makes position `j-1` larger - never smaller. And since only one swap is allowed, there is no way to combine a neutral swap with a later improvement. Hence the greedy result is minimal, and when no improving pair exists no swap can decrease the string, so returning `s` is correct.

## Complexity

- **Time:** `O(n)` - one scan, at most one swap.
- **Space:** `O(n)` for the mutable copy (or `O(1)` on a mutable string).

## Edge cases

- No same-parity adjacent pair: the string is returned unchanged.
- `"45320"` -> `"43520"`: the first pair is `4, 5` (different parity), then `5, 3` (both odd, `5 > 3`) is swapped.
- Equal adjacent digits: `a > b` is false, so nothing happens.
- Same parity but already ordered (`a < b`): swapping would make it larger, so it is skipped.
- `n = 2`: at most one pair is examined.
- `"001"`: `0 > 0` and `0 > 1` are both false, so the answer is `"001"`.
