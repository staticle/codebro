A digit string must be read as a sequence of letter codes, `1` to `26` for `A` to `Z`, and we must count how many different groupings decode it. Two things make this harder than counting digits: codes can be one or two digits, and zeros are only legal as the second digit of `10` or `20`. The naive trap is a greedy or plain recursive count - `"226"` has three decodings, and `"06"`, `"0"` and `"100"` have none - and naive recursion also re-solves the same prefixes exponentially often.

The prefix structure is clean: the ways to decode the first `i` digits depend only on the first `i-1` and `i-2` digits, which is a two-term recurrence.

## Approach

Let `f[i]` be the number of decodings of the prefix of length `i`, with `f[0] = 1` - the empty prefix has exactly one decoding, and this base is what lets a two-digit code at the very start be counted. For each `i` from 1 to `n`:

- The last code is one digit `s[i-1]`: valid only if it is not `'0'`, contributing `f[i-1]`.
- The last code is two digits `s[i-2..i-1]`: valid only if the first digit is not `'0'` and the value is at most 26, contributing `f[i-2]`.

The two cases are disjoint by the length of the final code, so they add. Return `f[n]`.

```text
n = len(s)
f = [1] + [0] * n
for i in 1..n:
    if s[i - 1] != '0':
        f[i] = f[i - 1]
    if i > 1 and s[i - 2] != '0' and int(s[i - 2 .. i - 1]) <= 26:
        f[i] += f[i - 2]
return f[n]
```

Correctness follows by induction on `i`. Any decoding of the first `i` digits ends in either a one-digit code or a two-digit code. If it ends in one digit, that digit is nonzero and the rest is a decoding of the first `i-1`; if it ends in two, the pair lies in `10..26` (no leading zero, at most 26) and the rest is a decoding of the first `i-2`. These maps are inverse to appending the respective code, so the counts match the recurrence. For `i = 0` there is one empty decoding.

## Complexity

- **Time:** `O(n)` - one constant-time step per prefix; the two-digit check touches two characters.
- **Space:** `O(n)` for the table, though only the last two values are ever read, so two variables would give `O(1)`.

## Edge cases

- `"0"` or `"06"`: a leading zero cannot start a code, so the answer is 0.
- `"10"` or `"20"`: exactly one decoding, the pair; the single digit path is blocked by the zero.
- `"100"`: zero after `10` cannot stand alone nor pair with the next zero, giving 0.
- `"27"`: the pair is invalid, so only `2, 7` remains, giving 1.
- `"101"`: only 1, because `10, 1` works while `1, 0, 1` does not - the zero is forced to pair with the preceding one.
- `"226"`: 3 (`2, 2, 6`, `22, 6`, `2, 26`), showing how both code lengths combine.
- `"11106"`: 2 (`1, 1, 10, 6` and `11, 10, 6`), because `06` is not a valid code.
- Very long strings: the count grows quickly, so fixed-width languages should use a wide enough integer.
