Given a digit string `word` and a positive integer `m`, return an array whose `i`-th entry is `1` when the number formed by `word[0..i]` is divisible by `m` and `0` otherwise. `word` can have $10^5$ digits and `m` can be as large as $10^9$. The naive approach - build the prefix value as an integer and test it - is the trap: a $10^5$-digit number overflows every fixed-width type and cannot even be represented, and big-integer division per prefix is needlessly slow.

## The key observation

Appending a digit transforms the prefix value as $P_i = 10 \cdot P_{i-1} + d_i$. Whether $m$ divides $P_i$ depends only on $P_i \bmod m$, and the modulo distributes over this recurrence: $P_i \bmod m = (10 \cdot (P_{i-1} \bmod m) + d_i) \bmod m$. So one running remainder replaces the entire prefix.

## Approach

- Keep `x`, the remainder of the current prefix modulo `m`, starting at `0`.
- For each character `c` of `word`, update `x = (x * 10 + (c - '0')) % m`.
- Append `1` to the answer when `x == 0`, else `0`.

```text
x = 0
ans = []
for c in word:
    x = (x * 10 + digit(c)) % m
    ans.push(x == 0 ? 1 : 0)
return ans
```

After processing $i$ characters, `x` equals the numeric value of `word[0..i]` modulo `m`. This holds by induction: the empty prefix is $0$, and the update above is exactly the recurrence $P_i = 10 P_{i-1} + d_i$ reduced modulo $m$. Since $m$ divides a number exactly when its remainder is zero, `ans[i]` is precisely the divisibility indicator. No step ever stores more than `m - 1`, so no overflow can occur regardless of `m` or the length of `word`.

## Complexity

- **Time:** $O(n)$ - one constant-time update per digit.
- **Space:** $O(1)$ auxiliary; the output array is $O(n)$.

## Edge cases

- `m = 1`: every prefix is divisible, the answer is all ones.
- A prefix equal to `0` (for example `word = "0"`): `0` is divisible by every `m`, answer `1`.
- `m` larger than a short prefix value: the remainder is the value itself, nonzero unless the prefix is `0`.
- Leading zeros in `word`: harmless, `"01"` has the same remainder as `"1"`.
