Given a non-negative integer $c \le 2^{31}-1$, decide whether $c = a^2 + b^2$ for integers $a, b$. Only squares matter, so we may assume $0 \le a \le b$, and both are at most $\lfloor\sqrt c\rfloor \approx 46341$. The naive trap is to loop over $a$ and test whether $c - a^2$ is a perfect square with floating-point `sqrt`: rounding at the boundary is a classic source of wrong verdicts, and a nested loop over both $a$ and $b$ is $O(c)$ instead of $O(\sqrt c)$. The reference avoids both with two pointers.

## Approach

Start with `a = 0` and `b = floor(sqrt(c))`, the smallest and largest possible values. Compute $s = a^2 + b^2$. If $s = c$, return true. If $s < c$, the sum is too small: for this `b`, every $a' \le a$ gives an even smaller sum, so no solution uses row `a`; increase `a`. If $s > c$, the sum is too large: for this `a`, every $b' \ge b$ gives an even larger sum, so no solution uses column `b`; decrease `b`. The loop stops when `a > b`, meaning every pair with $a \le b$ has been ruled out.

```text
a = 0
b = floor(sqrt(c))
while a <= b:
    s = a * a + b * b
    if s == c: return true
    if s < c: a += 1
    else: b -= 1
return false
```

Invariant: no pair $(a', b')$ with $a' < a$ or $b' > b$ satisfies the equation. Initially the discarded region is empty. When $s < c$, every pair in row `a` with $b' \le b$ has sum at most $s < c$, so advancing `a` discards only non-solutions. When $s > c$, every pair in column `b` with $a' \ge a$ has sum at least $s > c$, so retreating `b` is safe. The invariant is preserved and a solution is never discarded. When `a > b` the remaining region is empty, so returning false is correct. Restricting to $a \le b$ loses nothing because the equation is symmetric: any solution can be swapped into that order.

## Complexity

- **Time:** $O(\sqrt c)$ - each step moves one pointer, and the pointers travel at most $\lfloor\sqrt c\rfloor$ steps in total.
- **Space:** $O(1)$.

## Edge cases

- $c = 0$: true, $0^2 + 0^2$.
- $c = 1$: true, $0^2 + 1^2$.
- $c = 2$: true, $1^2 + 1^2$.
- $c = 3$: false.
- Perfect squares such as $c = 4$: true via $0^2 + 2^2$.
- $c = 2^{31}-1$: the answer must still be decided without overflow - $a^2 + b^2$ can exceed the signed 32-bit range, so fixed-width languages need 64-bit arithmetic.
