A password is strong when it is 6 to 20 characters long, contains a lowercase letter, an uppercase letter and a digit, and has no three equal characters in a row. One step inserts, deletes or replaces a single character, and the length regime decides which is cheapest.

The naive trap is to add the repairs independently: pad the length, add the missing classes, then break every triple. That overcounts, because one operation can repair two problems at once - a replacement inside a triple can introduce a missing class, an insertion can lengthen the string and add a class, and a forced deletion can break triples for free.

## Approach

Count `types`, the number of the three classes present, and the lengths of maximal runs of equal characters. Then branch on the length $n$.

- $n < 6$: at least $6-n$ insertions are needed, and at least $3-\text{types}$ missing classes must be supplied. One insertion can do both, and insertions can split runs, so return $\max(6-n,\ 3-\text{types})$.
- $6 \le n \le 20$: a run of length $c$ needs $\lfloor c/3 \rfloor$ breaks, so `replace = sum(c // 3)`. Replacement is the only operation needed, and one replacement can cover a break and a missing class, so return $\max(\text{replace},\ 3-\text{types})$.
- $n > 20$: at least $n-20$ deletions are mandatory. Spend them on runs, where a delete can lower `replace` by one, cheapest first:

| run length mod 3 | deletes that save one replacement |
| --- | --- |
| 0 | 1 |
| 1 | 2 |
| 2 | 3 |

Spend one delete on every run with $c \bmod 3 = 0$, count the $c \bmod 3 = 1$ runs as two-delete candidates, use remaining deletes in pairs on them, then in triples on anything left. Return $n-20 + \max(\text{replace},\ 3-\text{types})$.

```text
types = number of classes present among lowercase, uppercase, digit
runs = lengths of maximal equal-character runs
n = len(password)
if n < 6:
    return max(6 - n, 3 - types)
if n <= 20:
    return max(sum(c // 3 for c in runs), 3 - types)

remove = n - 20
replace = sum(c // 3 for c in runs)
remove2 = 0                     # runs with c % 3 == 1, two deletes per saved replacement
for c in runs where c >= 3:
    if remove > 0 and c % 3 == 0:
        remove -= 1
        replace -= 1
    elif c % 3 == 1:
        remove2 += 1

use2 = min(replace, remove2, remove // 2)
replace -= use2
remove -= 2 * use2
use3 = min(replace, remove // 3)
replace -= use3
remove -= 3 * use3
return n - 20 + max(replace, 3 - types)
```

In the middle regime, a run of length $c$ contains $\lfloor c/3 \rfloor$ disjoint triples and one operation destroys at most one of them, so `replace` is a lower bound; each missing class is another, and a replacement centred on a triple serves both, so the max is achievable. For $n > 20$ deletions are forced, and the mod-3 order is exactly the cost of making a delete reduce `replace`. For $n < 6$, one insertion satisfies both bounds.

## Complexity

- **Time:** $O(n)$ - one pass for runs and classes.
- **Space:** $O(1)$ - run lengths can be folded into the pass.

## Edge cases

- Already strong, e.g. `"1337C0d3"`: returns 0.
- `"a"`: returns $\max(5, 2) = 5$.
- `"aaa"`: returns $\max(3, 2) = 3$.
