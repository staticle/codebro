Find the number of digits of the smallest multiple of $k$ (up to $10^5$) made entirely of ones. The candidates grow like $10^m$, so the value itself can never be constructed for meaningful $m$; only the remainder modulo $k$ can be tracked, and that single fact bounds the whole search.

## The key observation

A number of all ones is odd, so any even $k$ has no multiple of this form and the answer is $-1$ immediately. For odd $k$, the repunits satisfy $R_{m+1} = 10 R_m + 1$ (appending a digit 1), so their remainders follow $x \leftarrow (10x + 1) \bmod k$ - a deterministic walk over at most $k$ states. If the remainder 0 is never reached within $k$ steps, the walk has cycled without hitting 0 and never will.

## Approach

Reject even $k$. Otherwise start with $x = 1 \bmod k$ representing the one-digit number and `ans = 1`, then repeatedly append a one: update the remainder, increment the digit count, and return the count as soon as the remainder is 0. Give up after $k$ iterations.

```text
if k % 2 == 0:
    return -1
x = 1 % k
ans = 1
repeat k times:
    x = (x * 10 + 1) % k
    ans += 1
    if x == 0:
        return ans
return -1
```

The invariant is that after each iteration, `x` equals the remainder of the all-ones number with `ans` digits modulo $k$: appending a digit maps $R \mapsto 10R + 1$, and the remainder update mirrors that exactly. Because the loop checks remainders in increasing digit order, the first 0 found gives the smallest such number. The $k$-iteration cap is justified by pigeonhole: there are only $k$ possible remainders, so if the first $k$ appends all miss 0, some state repeats, and determinism means the walk is trapped in a cycle excluding 0 forever - no multiple exists. (For odd $k$ one can show a solution always exists, since 10 is invertible modulo $9k$ and has a finite multiplicative order, so the fallback `return -1` only guards even $k$ in principle.)

## Complexity

- **Time:** $O(k)$ - at most $k$ remainder updates, each $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- Even $k$, including $k = 2$: immediate $-1$.
- $k = 3$: `111` works, answer 3; the loop finds it on the second iteration.
- $k = 7$: answer 6 (`111111`); $k = 11$: answer 2.
- $k$ divisible by 3 but odd (e.g. 9): digit-sum divisibility kicks in later; the walk still terminates.
- The returned value is a digit count, never the huge number itself, so no overflow concerns.