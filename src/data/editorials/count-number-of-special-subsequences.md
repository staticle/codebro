Count the subsequences of `nums` (only values `0`, `1`, `2`) of the form $0^+1^+2^+$, modulo $10^9+7$, for $n$ up to $10^5$. The naive trap is to enumerate subsequences, or to multiply digit counts only at the end - order matters (`[0,1,2,0]` is not special), so the count must respect the left-to-right phases.

## The key observation

Every special subsequence is built left to right and passes through three phases. So a prefix of the array can be summarized by three numbers: how many nonempty subsequences are all $0$s, how many are $0^+1^+$, and how many are $0^+1^+2^+$. A new element either extends a subsequence of the matching phase, promotes one from the previous phase, or is skipped.

## Approach

Keep the three counts and update them on each element:

- On `0`: the all-zero count becomes $2a + 1$ - skip, append to any of the $a$, or start the singleton `[0]`. Nothing else changes.
- On `1`: a $0^+1^+$ subsequence either skips this `1` (there are $b$) or uses it as its last element; removing that element leaves either a $0^+$ ($a$ choices) or another $0^+1^+$ ($b$ choices). So $b \gets a + 2b$.
- On `2`: symmetrically, $c \gets b + 2c$.

```text
MOD = 10^9 + 7
a = b = c = 0
for v in nums:
    if v == 0:
        a = (2 * a + 1) mod MOD
    else if v == 1:
        b = (a + 2 * b) mod MOD
    else:
        c = (b + 2 * c) mod MOD
return c
```

This is the same recurrence as the reference's $n \times 3$ table, with only the previous row kept. After processing a prefix, $a$ is exactly the number of nonempty all-zero subsequences: each is either the new singleton or an old one with or without the new `0`. For $b$, the counted subsequences split disjointly into those that ignore the new `1` and those that end at it, and deleting that last `1` gives a unique $0^+$ or $0^+1^+$ subsequence. The argument for $c$ is identical. By induction the three counts are exact after every element, so $c$ at the end is precisely the number of special subsequences.

## Complexity

- **Time:** $O(n)$ - constant work per element.
- **Space:** $O(1)$ - three counters (the reference stores the full table, $O(n)$).

## Edge cases

- No `1` or no `2`: $c$ stays $0$.
- First element `2`: it cannot start anything, and $b = 0$ keeps $c$ at $0$.
- `[0,1,2]`: exactly one special subsequence.
- `[0,0,1,1,2,2]`: $3 \cdot 3 \cdot 3 = 27$ - every choice of nonempty groups.
- `[2,1,0]`: `0`.
