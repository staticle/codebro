Count the ways to decode a string of digits and `*`, where `*` stands for any digit 1-9 and letters map to 1-26, modulo $10^9+7$. The length reaches $10^5$, so expanding each `*` (up to $9^{|\star|}$ strings) is hopeless, and plain recursion is exponential. Even after switching to DP the traps are in the cases: `*` excludes 0, `0` cannot stand alone but can be the second digit of 10 or 20, and a two-digit `**` has 15 valid pairs (11-19 and 21-26), not 17 or 81.

## Approach

Let $dp[i]$ be the number of decodings of the first $i$ characters. A decoding's last group is either one character or two, so $dp[i]$ is the sum of:

- One digit at $s[i-1]$: `*` contributes $9\,dp[i-1]$; a digit `1`-`9` contributes $dp[i-1]$; `0` contributes nothing.
- Two digits at $s[i-2..i-1]$, when $i \ge 2$: multiply $dp[i-2]$ by the number of valid letter values among the expansions. `**` gives 15; `*d` gives 2 when $d \le 6$ and 1 otherwise (for `d = 0`, both 10 and 20 are valid); `d*` gives 9 for $d=1$, 6 for $d=2$ and 0 otherwise; `dd` gives 1 when the first digit is nonzero and the value is at most 26.

Only $dp[i-1]$ and $dp[i-2]$ are ever needed, so the reference rolls them in three variables `a`, `b`, `c` and shifts after each position, reducing modulo at each addition.

```text
MOD = 10^9 + 7
a, b = 0, 1
for i in 1 .. n:
    c = 0
    if s[i-1] == '*':      c = 9 * b
    else if s[i-1] != '0': c = b
    if i > 1:
        if s[i-2] == '*' and s[i-1] == '*': c += 15 * a
        else if s[i-2] == '*': c += (2 if s[i-1] <= '6' else 1) * a
        else if s[i-1] == '*': c += (9 if s[i-2] == '1' else 6 if s[i-2] == '2' else 0) * a
        else if s[i-2] != '0' and value(s[i-2..i-1]) <= 26: c += a
    c %= MOD
    a, b = b, c
return b
```

Every decoding of the prefix of length $i$ ends in exactly one of these two ways: its last letter is encoded by the single character $i-1$, or by the pair $i-2, i-1$; the sets are disjoint and exhaustive. For each case the multiplier is exactly the number of character values that encode a letter, so the product with the corresponding prefix count enumerates all decodings uniquely. The base $dp[0]=1$ (one way to decode nothing) starts the induction. Reducing modulo preserves the count modulo $10^9+7$, and the rolling variables hold exactly $dp[i-2]$ and $dp[i-1]$ at the start of each iteration.

## Complexity

- **Time:** $O(n)$ - one constant-time transition per character.
- **Space:** $O(1)$ extra beyond the input string.

## Edge cases

- Leading `0`: no one-digit transition, and no two-digit transition because the first digit is 0 - answer 0.
- `"0"`: 0.
- `"10"`: 1, only the pair.
- `"*"`: 9.
- `"1*"`: 18; `"2*"`: 15.
- `"**"`: $9\cdot 9 + 15 = 96$.
- `"*0"`: 2, namely 10 and 20.
- `"00"`: 0.
- Very long runs of `*`: the modulo must be applied every step.
