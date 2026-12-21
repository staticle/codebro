Sum every element of an array whose total frequency is divisible by $k$, counting each such element as many times as it appears. The array is tiny ($n \le 100$), so there is no algorithmic difficulty at all — the traps are reading the note correctly and mishandling the "no qualifying elements" case.

## Approach

Count frequencies with a hash map, then add `value * frequency` for every value whose frequency is divisible by $k$. The note matters: a qualifying element contributes its value once per occurrence, not once total.

```text
cnt = frequency of each distinct value in nums
total = 0
for value, freq in cnt:
    if freq % k == 0:
        total += value * freq
return total
```

Correctness: the map partitions the array into classes of equal value, so each entry's frequency is exact and no element is counted twice or missed. The filter keeps exactly the classes whose frequency is a multiple of $k$, and within such a class the element appears `freq` times, contributing `value * freq`. Elements in classes that fail the filter contribute nothing, matching the requirement to return $0$ when no class qualifies — an empty sum, which the loop naturally produces.

## Complexity

- **Time:** $O(n)$ — one pass to count, one over at most $n$ distinct values.
- **Space:** $O(n)$ for the map; values are bounded by $100$, so in practice tiny.

## Edge cases

- $k = 1$: every frequency is divisible by $1$, so the answer is the sum of the whole array.
- $k > n$: no frequency can be divisible by $k$ (all are between $1$ and $n$), so the answer is $0$ — as in `[1,2,3,4,5]` with $k = 2$.
- `[1,2,2,3,3,3,3,4]` with $k = 2$ gives $16$: $2 \cdot 2 + 3 \cdot 4$; the single-occurrence $1$ and $4$ are excluded.
- `[4,4,4,1,2,3]` with $k = 3$ gives $12$: only the triple $4$ qualifies.
- Duplicate-heavy arrays are fine: frequency is per value, not per position.
- All values are positive, so there are no sign or zero-value subtleties.