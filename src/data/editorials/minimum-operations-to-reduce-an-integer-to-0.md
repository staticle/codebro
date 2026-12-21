Starting from a positive integer `n`, one operation adds or subtracts any power of two. Find the minimum number of operations to reach 0, for `n <= 10^5`. A BFS over reachable values is the naive trap: additions can push the value above `n` (`15 -> 16`), the state space fans out, and the branching factor is the number of powers. The binary representation has the structure that makes it easy.

## The key observation

Subtracting a power clears one bit; adding a power turns a whole run of ones into a carry: `...0111 + 1 = ...1000`. So a maximal run of consecutive 1s behaves as one unit. A run of length 1 is cheapest to subtract. A run of length at least 2 is cheapest to eliminate by adding 1 at its bottom, which merges it into the next run on the left, and then subtracting the single resulting power - two operations instead of one per bit. The reference scans bits from low to high, keeping `cnt`, the size of the current block of ones including any incoming carry.

## Approach

- For each bit, low to high:
  - if it is `1`, increment `cnt`;
  - if it is `0` and `cnt > 0`, the block ends: pay one operation, and if the block had at least two ones the carry leaves a 1-bit behind, so set `cnt = 1`, otherwise `cnt = 0`.
- After the last bit, pay 1 if `cnt == 1`, or 2 if `cnt > 1`.

```text
ans = 0, cnt = 0
while n > 0:
    if n & 1:
        cnt += 1
    elif cnt > 0:
        ans += 1
        cnt = 1 if cnt > 1 else 0
    n >>= 1
if cnt == 1: ans += 1
elif cnt > 1: ans += 2
return ans
```

`cnt` counts consecutive ones ending at the current position plus a carried one, and each `ans += 1` commits one operation. A block of length 1 is closed by one subtraction. A block of length at least 2 is closed by one addition at its bottom, whose carry survives into the next zero; the code models that by leaving `cnt = 1`, and the following zero turns it into a subtraction (or merges it with the next run). Why is this optimal? If a solution uses two or more operations inside one run, replacing them by one addition at the run's bottom plus one subtraction of the resulting power costs no more, and the merged power may coincide with an operation the solution needed anyway. Single-bit runs cannot be improved, since each nonzero bit must be touched at least once. Induction over runs gives exactly the scan's count.

## Complexity

- **Time:** `O(log n)` - one pass over the bits.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: one subtraction.
- A power of two: one operation (the run has length 1).
- `n = 2^k - 1` (all ones): two operations, `+1` then `-2^k`.
- `n = 3`: two operations (`3 - 1 - 2` or `3 + 1 - 4`).
- Runs separated by a single zero merge through the carry.
- `n = 39` (`100111`): `3` operations.
