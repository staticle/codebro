Given at most ten positive integers, insert parentheses into the left-to-right float division `a0/a1/a2/...` so the value is as large as possible, and return the expression without redundant parentheses. The small limit invites brute force over all parenthesizations (Catalan-many), but there is a closed-form answer. The naive traps are actually attempting every parenthesization, and assuming the first number can ever end up in a denominator - it cannot.

## Approach

The first number is always a numerator, and the second is always a divisor: whatever the parenthesization, the expression divides something by something containing `a1`. Every other number `a_i` (`i >= 2`) appears with exponent either `+1` or `-1`, depending on how many division right-edges sit above it.

Since every value is at least 2, the value is maximized by putting every `a_i` (`i >= 2`) in the numerator and leaving `a1` alone in the denominator. That is achieved by one pair of parentheses around the entire tail:

- `n == 1`: just the number.
- `n == 2`: `a0/a1`, no parentheses are needed.
- `n >= 3`: `a0/(a1/a2/.../a_{n-1})`, which evaluates to `a0 * a2 * ... * a_{n-1} / a1`.

```text
if n == 1: return str(nums[0])
if n == 2: return nums[0] + "/" + nums[1]
return nums[0] + "/(" + join("/", nums[1:]) + ")"
```

The construction is optimal because any expression evaluates to a product of the `a_i` each raised to `+1` or `-1`, with `a0` necessarily `+1` and `a1` necessarily `-1`. The best possible assignment is therefore `+1` for everything except `a1`, since all values exceed 1, and the construction realizes exactly that assignment. Inside the parentheses the divisions are left-associative, which is what makes the tail `a1/a2/...` equal to `a1 / (a2 * ... * a_{n-1})`; a single outer pair is necessary and sufficient, so nothing redundant is emitted. For `n == 2` no parenthesization changes anything.

## Complexity

- **Time:** `O(n)` - joining the numbers once.
- **Space:** `O(n)` for the returned string.

## Edge cases

- `n = 1`: no division at all, return the number itself.
- `n = 2`: plain `a/b`, no parentheses.
- `n = 3`: `a/(b/c)` equals `a*c/b`, already maximal.
- Large values (up to 1000): only the string is built; the judge evaluates it.
- The problem guarantees a unique optimal division, so the exact string is unambiguous.
