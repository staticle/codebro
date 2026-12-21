Count the ways to split a digit string $s$ (length up to $10^5$, no leading zero) into numbers in $[1, k]$ with $k \le 10^9$, modulo $10^9+7$. Each split corresponds to one array the forgotten program could have printed.

The naive trap is enumerating splits - exponential - or writing a DP that ignores the leading-zero rule. A subtler trap is parsing segments into a 32-bit integer: $k$ fits in 32 bits, but a segment of the string can be arbitrarily long, so the value overflows before it is compared with $k$.

## Approach

Let $f[i]$ be the number of valid splits of the suffix $s[i:]$. The suffix can be empty in exactly one way, so $f[n] = 1$, and the table is filled right to left:

```text
f[n] = 1
for i = n-1 down to 0:
    if s[i] == '0':
        continue          # f[i] stays 0
    x = 0
    for j = i .. n-1:
        x = x * 10 + digit(s[j])
        if x > k:
            break
        f[i] = (f[i] + f[j+1]) mod
return f[0]
```

Two details carry the correctness. If $s[i]$ is `0`, no valid number can start at $i$: a segment beginning there is either 0 or has a leading zero, both forbidden. Otherwise each first number is a prefix $s[i:j+1]$; as soon as its value exceeds $k$, every longer prefix does too, because appending digits only multiplies by ten and adds, so the loop can stop. Interior zeros are fine - `"1000"` accumulates to 1000 normally.

By induction from the right, $f[i]$ counts exactly the valid splits of $s[i:]$: every such split has a unique first number $s[i:j+1]$ with value at most $k$, followed by any split counted by $f[j+1]$. The sum over eligible $j$ is disjoint and complete. Hence $f[0]$ is the answer.

## Complexity

- Time: $O(n \log k)$ - each position extends at most about 10 digits before the value exceeds $k$.
- Space: $O(n)$ for the DP table.

## Edge cases

- `"1000"` with $k = 10000$ - 1, the whole string.
- `"1000"` with $k = 10$ - 0; the only split would need a number above 10.
- A `0` in the middle of a number is allowed; a `0` at the start of a number is not.
- $k = 1$ - only segments equal to 1 are usable.
- A single digit greater than $k$ - 0.
- `"1317"` with $k = 2000$ - 8 different splits.
