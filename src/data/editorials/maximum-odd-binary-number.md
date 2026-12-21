A binary string `s` containing at least one `1` may be rearranged in any order. Among all rearrangements, return the one representing the largest odd binary number, as a string. Leading zeros are allowed, and `s` is at most 100 characters. The naive trap is to build the number digit by digit from the left: the oddness requirement constrains the last bit, not the first, so maximizing greedily from the front can strand the mandatory trailing `1`.

## The key observation

A binary number is odd exactly when its last bit is `1`. Rearranging preserves how many `1`s and `0`s exist, so exactly one `1` must be reserved for the final position. Every remaining bit should then be as large as possible in the most significant positions, which means all remaining `1`s first, then all `0`s. Because leading zeros are permitted, the zeros need no special placement.

## Approach

Count the `1`s in `s`, say `cnt`. Place one `1` at the end, then `cnt - 1` ones, then all `n - cnt` zeros:

```text
cnt = number of '1' in s
return '1' * (cnt - 1) + '0' * (len(s) - cnt) + '1'
```

This is the construction the reference solution uses in every language: count, then concatenate.

## Correctness

The returned string is a permutation of `s`: it contains exactly `cnt` ones and `len(s) - cnt` zeros. It is odd, since its final character is `1`.

For maximality, consider any odd arrangement `t`, which must also end in `1`. Compare the parts before the final bit: both are binary strings of length `n - 1` over the same multiset of `cnt - 1` ones and `n - cnt` zeros. For equal-length binary strings, lexicographic order is numeric order, and the lexicographically largest arrangement of a fixed multiset places every `1` before every `0` - if a `0` preceded a `1`, swapping them would increase the value. The reference string does exactly that, so its prefix is at least `t`'s prefix, and with both ending in `1` it is at least `t`. Hence it is the maximum odd arrangement.

## Complexity

- **Time:** `O(n)` - one pass to count, one concatenation.
- **Space:** `O(n)` for the returned string (the count itself is `O(1)`).

## Edge cases

- `s = "1"`: `cnt - 1` is zero, so the answer is `"1"`.
- All ones: the result is all ones, still ending in `1`.
- A single `1` among zeros: every zero is emitted before the lone trailing `1`, e.g. `"010"` becomes `"001"`.
- `s = "10"`: the only odd permutation is `"01"`, so the leading-zero form is the answer.
