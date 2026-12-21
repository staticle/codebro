A stepping number has every pair of adjacent digits differ by exactly 1: `321` qualifies, `421` does not. Given `low` and `high`, return every stepping number in the inclusive range, sorted. `high` can be $2 \cdot 10^9$, so the naive trap - test each integer in the range and validate its digits - is two billion candidate checks, almost all of them rejected after the first digit comparison.

## Approach

Generate the numbers instead of filtering them. Every positive stepping number is a shorter stepping number with one digit appended: if `v` ends in digit `d`, its children are `10v + (d - 1)` and `10v + (d + 1)`, each valid only when it is a digit from 0 to 9. Seed a queue with 1-9 and expand breadth-first.

- Handle `0` separately: it is a stepping number only when `low == 0`, and it must not be expanded.
- Pop `v`; the queue is increasing, so once `v > high` stop.
- Append `v` if `v >= low`.
- Let `d = v % 10`; push `10v + d - 1` if `d > 0` and `10v + d + 1` if `d < 9`.

```text
q = [1, 2, 3, 4, 5, 6, 7, 8, 9]
ans = [0] if low == 0 else []
while q is not empty:
    v = q.pop_front()
    if v > high: break
    if v >= low: ans.append(v)
    d = v % 10
    if d > 0: q.push_back(10 * v + d - 1)
    if d < 9: q.push_back(10 * v + d + 1)
return ans
```

Every enqueued value is stepping: its parent is stepping and the appended digit differs from the parent's last digit by 1. Conversely, every positive stepping number of $L$ digits is reached from its $(L-1)$-digit prefix, which is stepping and is processed earlier because BFS works level by level; the first digit is in 1-9, so the seed covers all starts. Stopping at `v > high` is safe because children are larger than their parent, and values below `low` are simply not output. The result is sorted: BFS processes numbers by digit count, and within one level the queue is increasing - parents are popped in increasing order, every child of a smaller parent is smaller than any child of a larger one, and the `d - 1` child is pushed before `d + 1`.

## Complexity

- **Time:** `O(S)`, where `S` is the number of stepping numbers at most `high`; each is enqueued and popped once with constant work. Only a few thousand exist even near $2 \cdot 10^9$, since each digit position at most doubles the count.
- **Space:** `O(S)` for the queue and the answer.

## Edge cases

- `low == 0`: include `0`, and do not expand it.
- `high < 10`: every number in range is a single digit and therefore stepping.
- `low == high`: at most one value.
- A number ending in `0` has only the child ending in `1`; one ending in `9` only the child ending in `8`.
- Interior zeros are fine: `101` is generated from `10`.
- No stepping number in range: empty list.
- Values near $2 \cdot 10^9$: children can exceed 32-bit range, so the arithmetic needs a 64-bit or arbitrary-precision integer type.
