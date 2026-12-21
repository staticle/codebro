Given a string of parentheses and an integer `k`, repeatedly remove every non-overlapping occurrence of `k` consecutive `'('` followed by `k` consecutive `')'` until no such substring remains, and return the result. With `|s| <= 10^5`, rescanning the string after each pass is quadratic, and a naive character stack must still handle cascades: deleting one block can join runs so a new block forms at the seam. A run-length stack with an eager check after every `')'` handles both concerns in one pass.

## Approach

- Keep a stack of runs `[char, count]`; a character extends the top run when it matches, otherwise it starts a new run.
- After each `')'`, check whether the top run's count has reached exactly `k` and the run below it is `'('` with count at least `k`. If so, the `k` `'('` immediately before those `k` `')'` form one removable block: pop the `')'` run, subtract `k` from the `'('` run, and pop that run if it becomes empty.
- Because runs are maximal and a `k`-balanced block needs exactly `k` `'('` directly followed by `k` `')'`, checking at the moment the `')'` run completes is exhaustive; leftover `'('` stay as a run and any further `')'` starts a fresh run that re-triggers the check.
- Expand the remaining runs into the final string.

```text
stk = []                       # list of [char, count]
for c in s:
    if stk and stk[-1].char == c:
        stk[-1].count += 1
    else:
        stk.append([c, 1])
    if c == ")" and len(stk) > 1 and stk[-1].count == k and stk[-2].count >= k:
        stk.pop()
        stk[-1].count -= k
        if stk[-1].count == 0:
            stk.pop()
return concatenation of char repeated count times for each run
```

The invariant is that the stack always holds the compressed run-length encoding of the current string with no removable block left inside it. Each trigger removes exactly the unique block that just completed - the last `k` of the `'('` run and all `k` of the `')'` run - and subtraction, not a whole-run pop, is what leaves oversized `'('` runs correctly split. Since block membership depends only on adjacency, which compression preserves, removals are confluent: any order of performing them ends at the same string, so the eager left-to-right policy loses nothing.

## Complexity

- **Time:** `O(n)` amortized - each character is pushed and popped a constant number of times.
- **Space:** `O(n)` for the stack, worst case when no character ever repeats adjacently.

## Edge cases

- `k = 1`: every adjacent `"()"` pair is removed, cascading as seams merge - `"(()("` collapses to two open parens.
- Deep cascades: removing an inner block can complete an outer one, e.g. `"((()))()()()"` with `k = 3` leaves `"()()()"`.
- A `'('` run longer than `k` consumes only its last `k` characters; the remainder survives.
- Nothing removable leaves the input unchanged; everything removable yields the empty string.