Two strings of up to $2 \cdot 10^5$ characters. A quadruple $(i,j,a,b)$ counts when `firstString[i..j]` equals `secondString[a..b]`, and among all such quadruples only those attaining the smallest $j-a$ are counted. Enumerating matching substring pairs is hopeless at this size. What collapses the problem is that the length of a match never helps: for a fixed start $i$, extending a match to the right raises $j$ one character at a time while $a$ stays put, so a one-character match is always at least as good. After that reduction, only the earliest occurrence in the first string and the latest occurrence in the second matter.

## Approach

Record `last[c]`, the last index of every character $c$ in `secondString`. A match starting at index $i$ of `firstString` can use $a \le$ `last[c]`, and any match has $j \ge i$, so $j - a \ge i -$ `last[c]`. The one-character quadruple $(i, i,$ `last[c]`, `last[c]`$)$ attains that bound, so the best value for this $i$ is exactly $t = i -$ `last[c]`.

The reference then scans `firstString` once, keeps the smallest $t$ seen so far in `best`, and counts how many indices produce it. Distinct starts $i$ are distinct quadruples, so ties simply accumulate.

```text
last = { c: last index of c in secondString }
best = +infinity, count = 0
for i, c in firstString:
    if c in last:
        t = i - last[c]
        if t < best:
            best = t
            count = 1
        else if t == best:
            count += 1
return count
```

For any valid quadruple, $j \ge i$ and $a$ is an occurrence of `firstString[i]`, hence $a \le$ `last[c]`; therefore $j - a \ge i -$ `last[c]`. The scan's minimum is thus the global minimum of $j-a$. Equality forces both inequalities tight - $j = i$ and $a =$ `last[c]` - and then $b = a$, so each optimal start $i$ corresponds to exactly one optimal quadruple. The counter increments once per such $i$, which makes it exactly the required number.

## Complexity

- **Time:** $O(|firstString| + |secondString|)$ - one pass to build `last`, one pass over the first string.
- **Space:** $O(1)$ beyond the input - `last` holds at most 26 entries.

## Edge cases

- No character in common: the branch is never taken, `best` stays infinite and the count is `0`.
- Single-character strings that match: `last[c] = 0`, `i = 0`, $t = 0$, answer `1`.
- A character repeated in `firstString`: each earlier start gives a smaller $t$, and ties across different characters accumulate.
- A character repeated in `secondString`: only its last occurrence can be optimal, since an earlier one gives a larger $j-a$.
- Very different lengths: the asymmetry does not matter; only matching characters are considered.
