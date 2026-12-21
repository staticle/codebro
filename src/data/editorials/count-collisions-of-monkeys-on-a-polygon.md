A convex $n$-gon has exactly one monkey per vertex. Simultaneously, each monkey moves to an adjacent vertex - clockwise or counterclockwise - and a collision is counted when two monkeys end on the same vertex or cross the same edge in opposite directions. Return the number of move assignments with at least one collision, modulo $10^9 + 7$. Since $n \le 10^9$, enumerating the $2^n$ assignments is impossible; the answer has to be a closed form evaluated with fast exponentiation.

## The key observation

Count the complement: assignments with no collision. If every monkey moves clockwise, they all shift by one vertex and nothing collides; the same holds for all counterclockwise. Any mixed assignment has both directions present, and walking around the cycle the direction must change somewhere - so some edge has one endpoint moving clockwise and the other counterclockwise, and those two monkeys traverse that edge in opposite directions, which is a collision. Hence exactly 2 of the $2^n$ assignments are collision-free.

## Approach

Compute $2^n \bmod (10^9+7)$ and subtract the two collision-free assignments, adding the modulus to keep the result nonnegative.

```text
MOD = 1_000_000_007
return (pow(2, n, MOD) - 2 + MOD) % MOD
```

Every assignment is a choice of direction per monkey, so there are exactly $2^n$. The complement argument is an exact count: collision-free holds if and only if all directions agree, and that set has size 2. Subtracting gives the number with at least one collision. Modular arithmetic is valid because only the count modulo a prime is needed, and `+ MOD` before the final reduction avoids a negative intermediate (the Python reference relies on Python's nonnegative `%` instead).

## Complexity

- **Time:** $O(\log n)$ - binary exponentiation.
- **Space:** $O(1)$.

## Edge cases

- `n = 3`: $8 - 2 = 6$.
- `n = 4`: $16 - 2 = 14$.
- Small `n`: no modular wrap, the plain count is returned.
- Huge `n`: the power wraps; the subtraction is still taken modulo.
- The result is never negative thanks to the added modulus.
