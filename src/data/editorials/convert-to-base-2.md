We must write `n` (0 to 10^9) in base `-2` as a string, with no leading zeros unless the result is `"0"`. The naive trap is to reuse the ordinary binary digits of `n`: in base `-2` the place values alternate `1, -2, 4, -8, ...`, so a `1` digit can contribute either positively or negatively, and plain binary is simply the wrong expansion. A second trap is arithmetic on negative intermediates: `%` and `//` behave differently across languages, and the value goes negative during the process.

## Approach

Build the digits from least significant to most significant, tracking the current place value `k = (-2)^i`. It starts at `1` and flips sign each step.

- Every higher place is a multiple of 2, so the current digit is forced by parity: it is `1` exactly when `n` is odd.
- If `n` is odd, append `1` and remove that digit's contribution with `n -= k`.
- If `n` is even, append `0`.
- The remainder is now even, so divide by 2: this shifts every remaining place down by one, which is the same as moving from base `-2` to the next digit. Then flip `k`.
- Stop at `n == 0`, reverse the digits, and return `"0"` for an empty result.

Tracing `n = 3`: `k = 1`, odd, emit `1`, `n = 2`; divide to `1`, `k = -1`; odd, emit `1`, `n = 1 - (-1) = 2`; divide to `1`, `k = 1`; odd, emit `1`, `n = 0`. The reversed digits are `"111"`, and `4 - 2 + 1 = 3`.

```text
k = 1
digits = []

while n != 0:
    if n is odd:
        digits.append(1)
        n -= k
    else:
        digits.append(0)
    n = n // 2
    k = -k

return reverse(digits) joined, or "0" if empty
```

Because `n` is made even before each division, floor division (Python) and truncating division (Java) agree, and `n % 2` being `0/1` or `0/-1` tests the same parity. The reference relies on exactly that.

Invariant at the top of the loop: `n` is the value still to represent using the place values `k, -2k, 4k, ...`. Initially `n` is the input and `k = 1`. The digit at place `k` must satisfy `d ≡ n (mod 2)`, since all other places are even; subtracting `k` when `d = 1` and nothing when `d = 0` leaves a multiple of `-2`. Dividing by `-2` shifts every remaining place down by one, which is precisely `n // 2` with `k` negated. Each iteration fixes one digit and restores the invariant, and when `n` reaches zero the reversed buffer is the full representation.

## Complexity

- **Time:** `O(log n)` iterations, each constant work.
- **Space:** `O(log n)` for the digit buffer (at most about 31 digits for `10^9`).

## Edge cases

- `n = 0`: the loop body never runs and the empty result becomes `"0"`.
- `n = 1`: `"1"`.
- `n = 2`: `"110"` (`4 - 2`).
- `n = 3`: `"111"` (`4 - 2 + 1`).
- `n = 4`: `"100"`.
- No leading zeros: the loop stops at the highest nonzero digit.
