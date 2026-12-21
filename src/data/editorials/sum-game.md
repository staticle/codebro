Alice and Bob alternately replace `?` in an even-length digit string with any digit, Alice first. Bob wants the two halves to end with equal sums; Alice wants them different. With up to 10^5 characters, minimizing over digit choices is hopeless - the game is decided by counting wildcards per side.

## The key observation

Let $L, R$ be the digit sums of the left and right halves and $l, r$ the number of `?` in each. Define the potential

$$E = (L + 4.5 l) - (R + 4.5 r)$$

i.e. each half's sum if every `?` were worth the average digit $4.5$. A move changes $E$ by $d - 4.5$ when digit $d$ is written on the left and by $4.5 - d$ on the right: at most $4.5$ in magnitude, and two moves can cancel exactly. Since the final halves have no `?`, $E = L - R$ at the end, so Bob wins exactly when he can force $E$ to $0$.

## Approach

- Count wildcards and digit sums per half.
- If $l + r$ is odd, Alice moves last: on her final move the difference is some $e$, and at most one digit choice would cancel it, so she picks another. Alice wins.
- If $l + r$ is even, Bob moves last and answers each Alice move: the same digit $d$ in the other half if it still has a `?`, otherwise $9 - d$ in the same half. Either reply changes $E$ by the opposite of Alice's move, so every pair restores $E$ exactly - and a `?` is always available.
- Hence with an even number of wildcards Bob wins iff $E = 0$, i.e. $L - R = 9(r - l)/2$. If $E \ne 0$, Alice moves $E$ away from zero each turn (any `?` allows $+4.5$ or $-4.5$, using digit 9 or 0), so before every Bob move $|E| > 4.5$ and his single move cannot cancel it.
- The reference returns `(l + r) % 2 == 1 or L - R != 9 * (r - l) // 2`.

```text
l = count of '?' in num[0 .. n/2)
r = count of '?' in num[n/2 .. n)
L = sum of digits in num[0 .. n/2)
R = sum of digits in num[n/2 .. n)
if (l + r) is odd:
    return true
return L - R != 9 * (r - l) / 2
```

The exchange invariant: after each complete pair of moves $E$ is unchanged, because one move changes it by $\pm(d - 4.5)$ and the reply by the exact opposite. With an even number of wildcards Bob completes the last pair, so the final difference is pinned to its initial value and he wins precisely when that value is zero. With an odd number Alice owns the last unpaired move and can always break equality. The division by 2 runs only when $l + r$ is even, so $r - l$ is even and it is exact.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)` - four counters.

## Edge cases

- No `?` at all: whether the half sums differ.
- `"5023"`: sums are equal, Bob wins (`false`).
- `"25??"`: two wildcards on the right, Bob cannot catch up (`true`).
- A single `?`: Alice fills it and wins.
- Digits are 0-9, so each `?` is worth at most 9 - the factor `9` in the formula.
- `r - l` can be negative; the division is exact when evaluated.
