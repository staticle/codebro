Return the third largest distinct value in `nums`, or the largest value when there are fewer than three distinct values. The follow-up asks for `O(n)`, which rules out the obvious sort (or a set plus sort). The naive traps are treating duplicates as separate ranks - `[2, 2, 3, 1]` must return `1`, not `2` - and using a sentinel that collides with real input: values can be as low as `-2^31`, so `-2^31` is a poor "missing" marker in fixed-width languages (Python's `-inf` is safe).

## Approach

Keep three registers `m1 > m2 > m3`, initialised to `-infinity`. For each number:

- Ignore it if it equals `m1`, `m2` or `m3` - it is a duplicate and must not be counted twice.
- If it exceeds `m1`, shift: `m3, m2, m1 = m2, m1, num`.
- Else if it exceeds `m2`, shift: `m3, m2 = m2, num`.
- Else if it exceeds `m3`, set `m3 = num`.

At the end return `m3` if it was ever set, otherwise `m1`.

```text
m1 = m2 = m3 = -infinity
for num in nums:
    if num == m1 or num == m2 or num == m3: continue
    if num > m1:   m3, m2, m1 = m2, m1, num
    elif num > m2: m3, m2 = m2, num
    elif num > m3: m3 = num
return m3 if m3 != -infinity else m1
```

The invariant is that after each element, `m1`, `m2`, `m3` are the three largest distinct values seen so far, in order, with `-infinity` filling any missing slot. The duplicate check maintains distinctness; the cascading comparisons insert the new value at the right rank and demote the ones below it. If fewer than three distinct values exist, `m3` stays `-infinity` and `m1` is the maximum, as required.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` - three registers, versus `O(n)` for a set.

## Edge cases

- `nums = [1, 2]`: only two distinct values, returns `2`.
- `nums = [2, 2, 3, 1]`: returns `1`; the repeated `2` counts once.
- `nums = [1, 1, 1]`: returns `1`.
- Negative values such as `[-1, -2, -3]`: returns `-3`.
- Values at `-2^31`: with `-infinity` as the sentinel there is no collision.
