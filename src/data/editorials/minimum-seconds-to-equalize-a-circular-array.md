Every second, each element of the circular array may keep its value or copy one of its two neighbors, and all positions update simultaneously. Return the minimum number of seconds until every element is equal. With `n` up to $10^5$, simulating the array second by second is the trap: the answer can be $\Theta(n)$ and each round costs $O(n)$.

## The key observation

The operation only spreads values that already exist, so the final common value must be some value $v$ present in the array. Fix $v$ and look at its occurrences around the circle: they spread outward one position per second, so the last cells to convert lie in the largest gap between consecutive occurrences. If two occurrences are $g$ index steps apart, there are $g-1$ cells between them, and the middle one needs $\lceil (g-1)/2 \rceil = \lfloor g/2 \rfloor$ seconds. Hence $v$ can equalize the array in $\lfloor \text{maxGap}(v)/2 \rfloor$ seconds, and the answer is the minimum over all values.

## Approach

- Group indices by value into sorted lists.
- For each list, the gaps are `idx[i] - idx[i-1]` plus the circular gap `idx[0] + n - idx[-1]`.
- Take the maximum gap per value, halve it with integer division, and keep the smallest candidate.

```text
groups = map from value to sorted list of indices
best = infinity
for idx in groups.values():
    gap = idx[0] + n - idx[-1]
    for consecutive (a, b) in idx:
        gap = max(gap, b - a)
    best = min(best, gap // 2)
return best
```

For a fixed $v$, every cell lies in exactly one circular gap between consecutive occurrences. A cell at distance $d$ from the nearer end of a gap of length $g$ satisfies $d \le \lfloor g/2 \rfloor$, and the middle cell attains it, so the value fills the circle in exactly $\lfloor \text{maxGap}/2 \rfloor$ seconds. Spreading never creates a new value, so some existing value must be the final one; minimizing over them is exact.

## Complexity

- **Time:** $O(n)$ - each index is inserted into one list and scanned once.
- **Space:** $O(n)$ for the index lists and hash map.

## Edge cases

- All elements equal: every gap is $1$, answer $0$.
- A value occurring once: its circular gap is $n$, contributing $\lfloor n/2 \rfloor$.
- $n = 1$: gap $1$, answer $0$.
- Alternating two values: each gap is $2$, answer $1$.
- Values up to $10^9$: hash by value; no coordinate compression needed.
