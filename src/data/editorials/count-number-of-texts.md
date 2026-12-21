On a phone keypad, each digit from `2` to `9` maps to letters, and typing a letter means pressing its key one or more times. `pressedKeys` is the raw sequence of presses, and we must count how many text messages could have produced it, modulo `10^9 + 7`. Digits `7` and `9` have four letters; every other usable digit has three. The naive trap is enumerating messages or using one recurrence for the whole string: the allowed chunk size depends on the digit.

## The key observation

A letter is produced by a run of equal digits, so different runs are independent: no letter can span a change of digit. For a run of length `m` on a three-letter key, let `f[m]` be the number of ways to split it into chunks of size 1, 2 or 3. The last letter uses 1, 2 or 3 presses, so `f[m] = f[m-1] + f[m-2] + f[m-3]`, with `f[0] = 1`. For `7` and `9`, the same argument with four-letter keys gives `g[m] = g[m-1] + g[m-2] + g[m-3] + g[m-4]`. The total is the product of the run counts.

## Approach

- Precompute `f` and `g` up to the length of `pressedKeys`, keeping every value modulo `10^9 + 7`.
- Scan the string one run at a time, finding the end of the current run of equal digits.
- Multiply the answer by `g[run length]` for `7` or `9`, otherwise by `f[run length]`.
- Return the product.

```text
MOD = 10^9 + 7
f[0] = f[1] = 1; f[2] = 2; f[3] = 4
g[0] = g[1] = 1; g[2] = 2; g[3] = 4
for i from 4 through n:
    f[i] = (f[i-1] + f[i-2] + f[i-3]) % MOD
    g[i] = (g[i-1] + g[i-2] + g[i-3] + g[i-4]) % MOD

ans = 1
i = 0
while i < n:
    j = i
    while j + 1 < n and keys[j+1] == keys[i]:
        j = j + 1
    m = j - i + 1
    if keys[i] == '7' or keys[i] == '9':
        ans = (ans * g[m]) % MOD
    else:
        ans = (ans * f[m]) % MOD
    i = j + 1
return ans
```

After each completed run, the invariant is that `ans` is the product of the numbers of decodings of all runs seen so far. The recurrence for a run is exact: every decoding has a unique final chunk of length 1, 2, 3 or 4, and deleting that chunk leaves a decoding of the shorter prefix, so the cases are disjoint and exhaustive. Runs are separated by a different digit, so concatenating independent run decodings is a bijection onto decodings of the whole string. Multiplication modulo the prime gives the required count.

## Complexity

- **Time:** `O(n + maxLen)` - preprocessing is linear in the maximum key length and the scan is linear in `n`.
- **Space:** `O(maxLen)` for the two precomputed tables; the reference fixes `maxLen` at 100,000.

## Edge cases

- A single digit: one run, and `f[1] = g[1] = 1`.
- Four presses of `7`: `g[4] = 8`, because `7` has four letters and shorter chunks can also combine.
- Four presses of `2`: `f[4] = 7`, since only chunks of at most three are allowed.
- Very long runs: values must be reduced modulo `10^9 + 7` at every step.
- Mixed runs: each run contributes independently, so the answer is their product.
