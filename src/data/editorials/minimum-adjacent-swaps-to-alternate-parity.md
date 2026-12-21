The array holds distinct integers and the only allowed operation is swapping adjacent elements; an arrangement is valid when even and odd numbers alternate. Only parity matters, so the actual values are irrelevant beyond `x & 1`. Feasibility is decided by the counts: alternation is possible only when the numbers of even and odd elements differ by at most one. The naive traps are simulating swaps or trying permutations - the first has no useful bound, the second is `n!` - and a greedy that fixes the first mismatch without trying both patterns misses the optimal one when the counts are equal.

## The key observation

In a valid arrangement one parity occupies all even indices `0, 2, 4, ...` and the other fills the odd indices. If the counts are unequal, the majority parity must take the even slots. If they are equal, either parity can take them, so both assignments must be priced. For a fixed assignment, the elements of one parity are indistinguishable tokens that must land on the even slots in order, and the minimum number of adjacent swaps is the sum of absolute displacements `|pos[t] - 2t|`.

## Approach

1. Collect `pos[0]` and `pos[1]`, the indices of even and odd values.
2. If the two counts differ by more than one, return `-1`.
3. Define `calc(k)` as the cost of moving the elements of parity `k` onto indices `0, 2, 4, ...`: `sum |pos[k][t] - 2t|`.
4. If parity 0 is larger, return `calc(0)`; if parity 1 is larger, return `calc(1)`; otherwise return the minimum of the two.

```text
pos = [[], []]
for i, x in nums: pos[x % 2].append(i)
if |pos[0].size - pos[1].size| > 1: return -1

calc(k) = sum over t of |pos[k][t] - 2*t|

if pos[0].size > pos[1].size: return calc(0)
if pos[1].size > pos[0].size: return calc(1)
return min(calc(0), calc(1))
```

A valid arrangement puts one parity on the even indices, so when the counts differ the majority parity is forced there, and when they are equal either choice works - exactly the cases enumerated. For a fixed choice, every adjacent swap exchanges two elements of different parity and changes the position of exactly one token of parity `k` by one, so the total absolute displacement drops by at most one per swap: `sum |pos[t] - 2t|` is a lower bound. Bubbling each token toward its slot in order attains it, and matching the tokens to the slots in sorted order is optimal because for `a < b` and `t1 < t2` the crossing assignment `|a - t2| + |b - t1|` is never smaller than `|a - t1| + |b - t2|`. Hence `calc(k)` is the exact minimum for that pattern, and taking the minimum over the feasible patterns gives the answer.

## Complexity

- **Time:** `O(n)` - one pass to collect positions and one pass per pattern.
- **Space:** `O(n)` for the two position lists.

## Edge cases

- A single element: one parity has count 1, the other 0, and the cost is 0.
- Already alternating: both parities sit in the right slots and the cost is 0.
- Equal counts: both patterns are priced and the cheaper one wins.
- Counts differing by two or more: `-1`, regardless of values.
- All elements the same parity with `n > 1`: `-1`.
- Odd length: the majority parity has `ceil(n/2)` elements, exactly the number of even slots.
