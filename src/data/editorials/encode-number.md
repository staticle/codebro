A secret function maps each non-negative integer to a binary string. The statement presents the mapping as a table plus two examples: $23 \mapsto \texttt{"1000"}$ and $107 \mapsto \texttt{"101100"}$. Since `num` can be $10^9$, the encoding is at most about 30 characters, so it must be computed directly, not listed. The naive trap is trying to reconstruct the table level by level with loops and off-by-one arithmetic; the pattern collapses to a single bit trick.

## The key observation

Reading the table by string length: $0 \mapsto \texttt{""}$; then $1,2 \mapsto \texttt{"0"},\texttt{"1"}$; then $3,4,5,6 \mapsto \texttt{"00"},\texttt{"01"},\texttt{"10"},\texttt{"11"}$; then $7 \dots 14 \mapsto \texttt{"000"} \dots \texttt{"111"}$. Length-$L$ encodings are all $L$-bit strings in binary order, assigned to the numbers $2^L - 1$ through $2^{L+1} - 2$. For such a number, $\text{num} + 1$ lies in $[2^L, 2^{L+1} - 1]$, so its binary form is a leading `1` followed by exactly the $L$-bit encoding. In other words, the encoding is the binary of `num + 1` with the leading `1` removed.

## Approach

The reference computes the binary of `num + 1` and drops the prefix and the leading one. In Python that is `bin(num + 1)[3:]` - the first three characters are `0`, `b` and the leading `1`. The C++ version converts `++num` to a 32-bit bitset, skips leading zeros to find the first `1`, and returns everything after it. Both are the same rule.

```text
s = binary representation of (num + 1)   // e.g. "0b11000" for num = 23
return s without the first three chars  // "1000"
```

Let $L = \lfloor \log_2(\text{num} + 1) \rfloor$. Exactly $2^L - 1$ smaller non-negative integers have shorter encodings, so `num` is the $(\text{num} + 1 - 2^L)$-th number of its level, counting from zero. That rank is precisely the suffix of `num + 1` after its leading bit, and by the table's construction the level lists all $L$-bit strings in increasing binary order. Hence the suffix is the encoding, and the formula matches the table by induction on the level.

## Complexity

- **Time:** $O(\log \text{num})$ - one binary conversion of at most 30 bits.
- **Space:** $O(\log \text{num})$ for the resulting string.

## Edge cases

- `num = 0`: `num + 1 = 1`, so the encoding is the empty string `""`.
- `num = 1` gives `"0"` and `num = 2` gives `"1"`.
- The first number of a level, `num = 2^L - 1`, encodes to $L$ zeros.
- The last number of a level, `num = 2^{L+1} - 2`, encodes to $L$ ones.
- Leading zeros in the encoding are significant (many test cases start with `0`) - only the leading `1` of `num + 1` is removed, never zeros of the suffix.
