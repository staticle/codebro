Given a string `s` of lowercase letters, compute its reverse degree: for each character, multiply its position in the reversed alphabet (`'a'` = 26, `'b'` = 25, ..., `'z'` = 1) by its 1-indexed position in the string, and sum the products. Length is at most 1000, so any correct linear scan passes; the only real risk is an off-by-one. Two common slips: iterating with a 0-based index (the first character contributes nothing), and reversing the string instead of the alphabet.

## The key observation

The reversed-alphabet weight of a letter is determined by its offset from `'a'`: `weight = 26 - (c - 'a')`. The string position is just `i` when counting from 1. The answer is the dot product of the two sequences.

## Approach

The reference solution walks the string once, computing the weight and adding `i * weight`.

```text
ans = 0
for i, c in enumerate(s, start = 1):
    x = 26 - (ord(c) - ord("a"))
    ans += i * x
return ans
```

The loop invariant is that `ans` equals the reverse degree of the prefix processed so far: at step `i`, the term `i * x` is exactly the contribution of character `i` as defined - position `i` in the string times its reversed-alphabet position `x`. Since `'a'` has offset 0 and weight 26 while `'z'` has offset 25 and weight 1, the mapping is correct for every letter, and summing over all positions yields the full reverse degree. No ordering or sorting is involved, so the single left-to-right pass is complete.

## Complexity

- **Time:** `O(n)` - one pass, constant work per character.
- **Space:** `O(1)`.

## Edge cases

- `"a"`: `1 * 26 = 26`.
- `"z"`: `1 * 1 = 1`.
- `"az"`: `1 * 26 + 2 * 1 = 28`.
- `"abc"`: `1*26 + 2*25 + 3*24 = 148`.
- `"zaza"`: `1 + 52 + 3 + 104 = 160` - repeated letters still get distinct positional weights.
- Maximum length all `'a'`: `26 * n(n+1)/2`, at most about 13 million for `n = 1000`, which fits comfortably in 32 bits.
