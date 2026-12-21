The input `s = "(1234)"` is a coordinate pair with every comma, space and decimal point stripped. Return every original pair `"(x, y)"` that could have produced it, where numbers never carry extraneous zeros: no leading zeros in the integer part unless the number is exactly `0`, no trailing zeros in the fractional part, and a decimal point always has digits on both sides. The string has length at most 12, so brute force is acceptable - but the naive trap is generating all splits and filtering with ad-hoc string checks, which misses rules like `"0.01"` being legal (a leading zero in the fraction is fine) while `"1.0"` is not (a trailing zero in the fraction is not), or allowing `"00"`.

## Approach

The reference solution factors the problem into a helper that lists all valid numbers from a substring, then combines the two sides.

1. `numbers(lo, hi)` tries every split `k` of `s[lo..hi)` into a left part `l = s[lo..lo+k)` and a right part `r = s[lo+k..hi)`.
2. `l` is a valid integer part iff `l == "0"` or `l` does not start with `0`.
3. `r` is a valid fraction iff it is empty or does not end with `0` - a fraction may start with `0`.
4. Emit `l + ("." if r is non-empty) + r` when both checks pass.
5. For each split point `i` with at least one digit on each side (`2 <= i <= n-2`), combine every `x` from `numbers(1, i)` with every `y` from `numbers(i, n-1)` into `"(x, y)"`.

```text
numbers(lo, hi):
    out = []
    for k in 1 .. hi - lo:
        l = s[lo .. lo+k)
        r = s[lo+k .. hi)
        if (l == "0" or l[0] != "0") and (r is empty or r[-1] != "0"):
            out.append(l + ("." if r non-empty else "") + r)
    return out

ans = []
for i in 2 .. n-2:
    for x in numbers(1, i):
        for y in numbers(i, n-1):
            ans.append("(" + x + ", " + y + ")")
return ans
```

## Correctness

Every number produced is in canonical form: the integer part is either the single digit `0` or has no leading zero, the fraction has no trailing zero, and the dot appears only when both sides are non-empty. Conversely, any number the original representation could have contained splits into its integer and fractional digits at some `k`, and that split passes both checks - so no valid number is missed. Each original coordinate pair corresponds to exactly one cut of the digit string into `x` and `y`, and within each side to one decimal placement, so the nested enumeration produces each possibility exactly once and nothing else.

## Complexity

- **Time:** `O(n^4)` in the worst case: `O(n)` split points times `O(n)` numbers per side times `O(n)` output pairs, each string built in `O(n)`. With `n <= 12` this is negligible.
- **Space:** `O(n)` recursion-free working space plus the output, which can be `O(n^3)` strings.

## Edge cases

- `"(123)"` yields four pairs: `(1, 2.3)`, `(1, 23)`, `(1.2, 3)`, `(12, 3)`.
- `"(00011)"` yields only `(0, 0.011)` and `(0.001, 1)` - `"00"` and `"0.0"`-style numbers are rejected.
- A coordinate of `"0"` is valid; `"00"` is not.
- A fraction like `"01"` is valid (`0.01`), while `"10"` as a fraction is invalid (`1.0` has a trailing zero).
- No decimal point may come before any digit, which the split `k >= 1` enforces.
- The inner string always has at least two digits, so every split point has both sides non-empty.
- The output order is arbitrary.
