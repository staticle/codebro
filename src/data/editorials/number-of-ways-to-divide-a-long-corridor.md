The corridor is a string of seats (`S`) and plants (`P`). Dividers may be placed in some gaps, and every resulting section must contain exactly two seats. Count the valid divisions modulo `10^9 + 7`. With `n` up to `10^5` there are up to `2^(n-1)` divider subsets, so enumeration is out; the state that matters while scanning is only how many seats the current section has.

## Approach

Scan left to right and track `k`, the number of seats in the current section (`0`, `1` or `2`). At each position:

- Consume the character: a seat increments `k`; if `k` becomes `3` the state is dead (a section can never hold three seats).
- Do not place a divider after this position: continue with the same `k`.
- Place a divider after this position: only legal when `k == 2`, because the section is then complete; the next section starts with `k = 0`.

At the end of the string the last section must also be complete, so the base case accepts only `k == 2`, and the answer is `ways(0, 0)`. The reference memoizes `ways(i, k)` - `3n` states in Python's `@cache` or an `n x 3` table in Java.

```text
mod = 10^9 + 7
ways(i, k):
    if i == n: return k == 2 ? 1 : 0
    if corridor[i] == 'S': k += 1
    if k > 2: return 0
    ans = ways(i + 1, k)
    if k == 2: ans = (ans + ways(i + 1, 0)) % mod
    return ans
return ways(0, 0)
```

The invariant is that `ways(i, k)` counts divider placements in the gaps from `i` onward such that all sections completed before `i` had exactly two seats, the current section already contains `k` seats, and the final section will contain exactly two. The induction is direct: after consuming position `i`, the next decision is exactly "divider or not", the two branches are disjoint by the presence of a divider, and the `k == 2` guard matches the rule that a section closes only with two seats. The base case enforces the final section. A valid division corresponds to exactly one path - the dividers it places - so the count is exact. Placing a divider after the last character leads to `ways(n, 0) = 0`, so the pre-installed right divider is not double counted.

## Complexity

- **Time:** `O(n)` - each of the `3n` states is computed once with `O(1)` transitions.
- **Space:** `O(n)` for the memo table plus `O(n)` recursion depth.

## Edge cases

- Zero or odd total seats: returns `0` (the final `k == 2` check).
- Exactly two seats: exactly one way, no matter how many plants surround them.
- `"S"`: `0`.
- Plants only: `0`.
- Three seats in a row: `k` reaches `3` and the branch dies.
- Trailing plants: dividers among them are rejected because they would leave an empty final section.
