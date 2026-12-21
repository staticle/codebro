You are given an integer `num`. Twice, independently, you may choose a digit `x` and a digit `y` and replace every occurrence of `x` in the decimal representation of `num` by `y`; the results are `a` and `b`, and you want the largest possible `a - b`. Neither result may be 0 or have a leading zero. Since `num <= 10^8` has at most nine digits, trying all 100 digit pairs is cheap - the real difficulty is the leading-zero rule. The naive trap is minimizing `b` by replacing its leading digit with `0`: for `num = 1001` that gives `0001 = 1`, which has a leading zero and is invalid.

## Approach

Maximize `a` first. Take the leftmost digit that is not already `9` and turn every copy of that digit into `9`. Earlier positions are already `9` and cannot improve; at the first non-9 position any other replacement gives a smaller digit, and replacing all copies of the digit can only help later positions. If every digit is `9`, `a = num`.

Minimize `b` under the "no leading zero, not 0" rule:

1. If the first digit is not `1`, replace that digit everywhere with `1`. The leading position dominates, and `1` is the smallest legal leading digit.
2. Otherwise the first digit is already `1`. Scan from the second digit for the first digit that is neither `0` nor `1`, and replace every copy of it with `0`. A `1` cannot be replaced, because the replacement would also hit the leading `1` and create a leading zero; a `0` is already minimal.
3. If no such digit exists, `b = num`.

Return `int(a) - int(b)`.

```text
a = digits(num)
for c in a from left to right:
    if c != '9':
        a = replace every c in a with '9'
        break

b = digits(num)
if b[0] != '1':
    b = replace every b[0] with '1'
else:
    for c in b[1:]:
        if c not in {'0', '1'}:
            b = replace every c with '0'
            break

return to_int(a) - to_int(b)
```

`a` is the maximum achievable value: replacing a digit by anything smaller than `9` is never better, and among the digits the gain is decided by the leftmost occurrence, which is exactly the first non-9 digit. `b` is the minimum legal value by the same lexicographic argument: the leading digit cannot be `0`, so it becomes `1` when possible; once it is `1`, no replacement of `1` is legal, and the leftmost digit above `1` becomes `0`, the smallest digit. Every case is covered, so the difference is maximal.

## Complexity

- **Time:** `O(d^2)` in the strictest model, where `d <= 9` is the digit count - each replacement scans the string.
- **Space:** `O(d)` for the digit strings.

## Edge cases

- `num = 9`: `a = 9` (using `x = y = 9`), `b = 1`, answer 8.
- `num = 555`: `a = 999`, `b = 111`, answer 888.
- `num = 1001`: `a = 9009`, `b = 1001`, answer 8008.
- `num = 111`: `b` cannot become 101, because replacing 1 would also replace the leading digit; `a = 999`, answer 888.
- Leading digit already `1`: skip the first minimization rule and look after it.
- All digits `9`: `a` is unchanged and only `b` changes.
