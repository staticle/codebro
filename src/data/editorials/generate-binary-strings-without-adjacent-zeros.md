Generate every binary string of length `n` that has no `"00"` substring, in any order. `n` is at most 18, so there are at most $2^{18}$ candidates - exhaustive generation is affordable, and the point is to prune instead of filtering afterward. The trap is the first position: a leading `0` is legal because there is nothing to its left, and a check written as `t[i - 1] == '0'` without the `i == 0` guard either crashes or wrongly rejects it.

## Approach

Depth-first search over positions, with a buffer holding the prefix chosen so far.

- At level `i`, try `'1'` always, and `'0'` only when `i == 0` or the previous character is `'1'`.
- Append, recurse, pop.
- When `i == n`, the buffer is a complete valid string: join and record it.

```text
ans = []
t = []

dfs(i):
    if i >= n:
        ans.append(join(t))
        return
    for d in ['0', '1']:
        if d == '0' and i > 0 and t[i - 1] == '0':
            continue
        t.append(d)
        dfs(i + 1)
        t.pop()

dfs(0)
return ans
```

The invariant is that whenever `dfs(i)` is entered, `t` is a valid prefix of length `i` - it contains no `"00"`. The guard preserves it: `'1'` can never create `"00"`, and `'0'` is only appended when the last character is not `'0'` (or nothing precedes it). Completeness follows by induction on the remaining length: every valid string of length `n` has a valid prefix at each level, its next character passes the guard, and the search tries every allowed character at every node - so its exact sequence of choices is followed. Distinct strings have distinct choice sequences, so each is emitted exactly once at a leaf.

## Complexity

- **Time:** `O(n * V(n))` where `V(n)` is the number of valid strings - Fibonacci growth, $V(n) = V(n-1) + V(n-2)$ with $V(1) = 2$, $V(2) = 3$, i.e. $F_{n+2}$ - and each leaf copies `n` characters.
- **Space:** `O(n)` for the recursion and buffer, plus the output.

## Edge cases

- `n = 1`: `["0", "1"]`.
- `n = 2`: `["01", "10", "11"]` - `"00"` is excluded.
- A leading `0` must be allowed; only a `0` after another `0` is pruned.
- Order is unspecified: the examples list `["010","011","101","110","111"]` for `n = 3`, any permutation is accepted.
- A trailing `0` is fine: `"010"` is valid.
