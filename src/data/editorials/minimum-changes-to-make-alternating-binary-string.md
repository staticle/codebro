Given a binary string `s`, one operation flips a single character, and the goal is the fewest flips that leave the string alternating - no two adjacent characters equal. With $n$ up to $10^4$ a few scans are cheap, but the trap is treating this as a search: trying flip combinations explodes, and greedy left-to-right editing gets stuck because a flip changes what its neighbors should be. The constraint that matters is that an alternating string of fixed length is completely determined by its first character.

## The key observation

There are exactly two alternating strings of length $n$: `0101...` and `1010...`. They are bitwise complements, so a position that matches one necessarily mismatches the other. If `s` mismatches the first pattern in `cnt` positions, it mismatches the second in `n - cnt` positions. Each mismatch must be flipped, and flipping every mismatch produces the pattern exactly, so the cost of a pattern is precisely its mismatch count. The answer is `min(cnt, n - cnt)`.

## Approach

1. Walk the string once with index `i`.
2. Compare `s[i]` against `'01'[i & 1]`, the character the `0101...` pattern expects at `i`.
3. Count every mismatch into `cnt`.
4. Return `min(cnt, n - cnt)`.

```text
cnt = 0
for i from 0 to n - 1:
    if s[i] != '01'[i mod 2]:
        cnt += 1
return min(cnt, n - cnt)
```

Every alternating string of length $n$ starts with either `0` or `1`, and once the first character is fixed the rest are forced, so the two candidates are exhaustive. For a fixed candidate, a position that differs must be flipped at least once, and flipping exactly the differing positions changes nothing else, so the mismatch count is both a lower bound and an achievable cost. Taking the minimum over the two candidates is therefore the exact optimum. Positions that already match are never touched, which is why no extra flips can help.

## Complexity

- **Time:** $O(n)$ - one pass over the string, constant work per character.
- **Space:** $O(1)$ - only the mismatch counter.

## Edge cases

- `n = 1` is already alternating: `cnt` is 0 or 1 and the minimum is 0.
- An already alternating string has one candidate with 0 mismatches.
- `"1111"`: 2 mismatches against `0101` and 2 against `1010`, answer 2.
- Since the two counts sum to $n$, the answer never exceeds $\lfloor n/2 \rfloor$.
- No early exit is needed; the full count feeds both candidates.
