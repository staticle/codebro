You must count integers in `[0, n]` whose binary representation consists of identical bits. `n` is at most 1000, so a brute-force scan testing every integer is affordable, but it misses the structure the reference exploits: the monobit numbers are so few that they can be generated directly.

## The key observation

A positive integer with `b` binary digits is monobit only if all `b` digits are 1, i.e. it equals $2^b - 1$. So the complete list of monobit integers is $0, 1, 3, 7, 15, \ldots$ - zero plus the all-ones numbers. Counting them means walking this short list, not scanning `[0, n]`.

## Approach

1. Start with `ans = 1`, counting zero.
2. Walk the all-ones sequence `x = 1, 3, 7, 15, ...` produced by repeatedly adding $2^i$; count each while `x <= n`.

```text
ans = 1                      # zero is monobit
x = 1; i = 1
while x <= n:
    ans += 1
    x += 1 << i              # 1, 3, 7, 15, ... = 2^i - 1
    i += 1
return ans
```

Adding $2^i$ to $2^{i-1} - 1$ yields $2^i - 1$, so `x` after each step is exactly the next all-ones number, and the loop visits every monobit integer above zero in ascending order, counting those within the bound. Since $n \le 1000 < 2^{10}$, the loop runs at most ten times. Zero counts because its representation is a single uniform bit, which the examples confirm (`n = 1` gives 2).

## Complexity

- **Time:** $O(\log n)$.
- **Space:** $O(1)$.

## Edge cases

- `n = 0`: only zero, answer 1.
- `n = 1`: zero and one, answer 2.
- `n` exactly an all-ones number such as 7: the inclusive bound counts it.
- Numbers with mixed bits like `2 = "10"` or `6 = "110"` are never counted, even though the brute-force scan would have considered them.