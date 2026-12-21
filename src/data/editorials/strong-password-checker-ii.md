Decide whether a password is "strong": at least 8 characters, containing a lowercase letter, an uppercase letter, a digit and one of `!@#$%^&*()-+`, with no two equal adjacent characters. The length is at most 100, so any single pass is trivially fast; the naive trap is checking each criterion with a separate regex or replacement pass, which makes the adjacent-duplicate rule easy to apply to the wrong string and the special-character set easy to mistype.

## The key observation

The four character-class requirements are independent "have I seen one?" facts, which fit in a 4-bit mask. The adjacency rule is a comparison with the previous character during the same left-to-right scan, and the length check can short-circuit before any scanning. One pass therefore handles everything with constant state.

## Approach

- Reject immediately if the length is below 8.
- Initialize `mask = 0`. For each index `i` and character `c`: if `i > 0` and `c == password[i-1]`, return `false`; otherwise set bit `1` for lowercase, `2` for uppercase, `4` for digit, `8` for any other character (the constraints guarantee those are exactly the allowed specials).
- Return `mask == 15`, i.e. all four bits set.

```text
if len(password) < 8:
    return false
mask = 0
for i, c in password:
    if i > 0 and c == password[i-1]:
        return false
    if c is lowercase: mask |= 1
    elif c is uppercase: mask |= 2
    elif c is digit: mask |= 4
    else: mask |= 8
return mask == 15
```

Each bit is set exactly when at least one character of its class has been seen, so `mask == 15` is equivalent to all four classes occurring. The scan returns `false` exactly when some position repeats its predecessor, which is precisely the violation of the adjacency rule - checking it against the original string, before any hypothetical normalization, is what the statement requires. Together with the upfront length check, the function returns `true` exactly for strong passwords.

## Complexity

- **Time:** `O(n)` - one pass over at most 100 characters.
- **Space:** `O(1)` - a mask and an index.

## Edge cases

- Length exactly 8 with all classes and no repeats: accepted.
- A repeated character anywhere, including a special such as `--`: rejected even if all classes are present.
- Length below 8: rejected before class checks, as in `"1aB!"`.
- Digits are not special characters: `4` sets bit `4`, not bit `8`.
- Uppercase and lowercase are distinct classes; one letter cannot satisfy both.
- Non-alphanumeric characters outside the allowed set cannot appear by the constraints, so the `else` branch is safe.
