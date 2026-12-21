Given `n`, return any string of `n` lowercase English letters in which every distinct character occurs an odd number of times. `n` is at most 500, so size is not the issue; the naive trap is overthinking the construction - trying to balance many letters, or searching for a split of `n` into odd parts. One observation about parity removes the search entirely.

## The key observation

The sum of the counts must be `n`, and a sum of odd numbers is odd exactly when the number of terms is odd. But a single character sidesteps that: if `n` is odd, one letter repeated `n` times already has an odd count. If `n` is even, `n - 1` is odd, so repeat one letter `n - 1` times and add exactly one other letter, whose count 1 is also odd.

## Approach

The reference solution is that two-case construction:

- If `n` is odd, return `'a' * n`.
- Otherwise return `'a' * (n - 1) + 'b'`.

```text
generate(n):
    if n is odd: return 'a' repeated n
    else:        return 'a' repeated (n - 1) + 'b'
```

In the odd case the only count is `n`, which is odd. In the even case the counts are `n - 1` (odd, because `n` is even) and 1 (odd). In both cases the length is `n` and the characters are lowercase letters, so the construction satisfies every requirement; any valid string is accepted.

## Complexity

- **Time:** `O(n)` to build the string.
- **Space:** `O(n)` for the returned string (the extra working memory is `O(1)`).

## Edge cases

- `n = 1` returns `"a"`.
- `n = 2` returns `"ab"` - two characters with odd counts.
- Even `n` always uses exactly two distinct letters; odd `n` always uses one.
- The judge accepts any valid answer, so the fixed letters `a` and `b` are fine.
- The constraints start at 1, so no empty string is needed.
