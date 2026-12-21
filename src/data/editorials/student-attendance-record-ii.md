Now we count, rather than check, records of length `n` over `A`, `L`, `P` with fewer than 2 absences and no 3 consecutive lates, modulo $10^9 + 7$. With `n` up to $10^5$, enumerating $3^n$ strings is hopeless. The naive traps are a DP that tracks the total number of lates instead of the current trailing run - only consecutive lates matter, and a `P` or `A` resets the run - and forgetting the modulo or applying it only at the end.

## Approach

Use a state `(a, l)`: `a` absences used so far (0 or 1) and `l` the length of the late run ending at the current position (0, 1 or 2). Let `f[a][l]` be the number of valid ways to fill the remaining suffix from that state. With an empty suffix there is exactly one way, so `f` starts as all ones.

Each iteration extends the suffix by one position at its front. From state `(a, l)` the next character is:

- `P`: the state becomes `(a, 0)`, contributing `f[a][0]`.
- `A`: allowed only when `a == 0`, state `(1, 0)`, contributing `f[1][0]`.
- `L`: allowed only when `l < 2`, state `(a, l + 1)`, contributing `f[a][l + 1]`.

```text
mod = 10^9 + 7
f = [[1, 1, 1], [1, 1, 1]]
repeat n times:
    g = [[0, 0, 0], [0, 0, 0]]
    for a in 0 .. 1:
        for l in 0 .. 2:
            ans = f[a][0]
            if a == 0: ans += f[1][0]
            if l < 2: ans += f[a][l + 1]
            g[a][l] = ans % mod
    f = g
return f[0][0]
```

The recurrence partitions completions by their first character: a completion is `P` followed by a completion from `(a, 0)`, or `A` followed by one from `(1, 0)`, or `L` followed by one from `(a, l+1)`, and the three cases are disjoint and exhaustive. By induction on the suffix length, `f[a][l]` after `t` iterations counts exactly the valid suffixes of length `t` from state `(a, l)`. After `n` iterations, `f[0][0]` counts valid records of length `n` starting from no absences and no late run, which is the answer.

## Complexity

- **Time:** `O(n)` - six states, constant work each, `n` iterations.
- **Space:** `O(1)` - two 2x3 tables.

## Edge cases

- `n = 1`: returns 3 (`P`, `A`, `L`).
- `n = 2`: returns 8, the only invalid record being `AA`.
- A third consecutive `L` is impossible because state `l = 2` has no `L` transition.
- State `a = 1` never takes the `A` transition, enforcing the single-absence limit.
- Values are reduced every iteration, so the counts never overflow before the modulo.
