Two numbers in base $-2$, given as bit arrays from most to least significant, must be added and the result returned in the same format with no leading zeros. The values grow like $2^{1000}$, so converting to a machine integer overflows everywhere; the addition has to happen column by column, like ordinary binary addition, but the carry behaves differently because the base is negative.

## Approach

Walk both arrays from the right with pointers `i` and `j`, keep a carry `c`, and append output digits least-significant first:

1. Read `a = arr1[i]` (or `0` if exhausted) and `b = arr2[j]` (or `0`).
2. Compute the raw column value `x = a + b + c`. Because the carry can be `-1`, `0` or `1`, `x` lies in `-1..3`.
3. Reduce `x` to a legal digit and a new carry:
   - If `x >= 2`: the digit is `x - 2` and the carry is `-1`.
   - If `x == -1`: the digit is `1` and the carry is `1`.
   - Otherwise: the digit is `x` and the carry is `0`.
4. Append the digit, move both pointers left, and repeat while a pointer is in range or the carry is non-zero.
5. Strip leading zeros from the result (trailing zeros in the reversed buffer), keeping at least one digit, then reverse.

```text
i = len(arr1) - 1
j = len(arr2) - 1
c = 0
out = []

while i >= 0 or j >= 0 or c != 0:
    a = arr1[i] if i >= 0 else 0
    b = arr2[j] if j >= 0 else 0
    x = a + b + c
    c = 0
    if x >= 2:
        x -= 2
        c -= 1
    else if x == -1:
        x = 1
        c += 1
    out.append(x)
    i -= 1
    j -= 1

while len(out) > 1 and out[-1] == 0:
    out.pop()
return reverse(out)
```

The justification is the identity $(-2)^{k+1} = -2 \cdot (-2)^k$. A digit `d` at column $k$ and a carry `c'` into column $k+1$ together contribute $(d - 2c')(-2)^k$. The reduction rules pick `d` in $\{0, 1\}$ and `c'` so that `d - 2c' = x`, preserving the column's value: $x = 2$ or $3$ gives `d = x - 2`, `c' = -1`; $x = -1$ gives `d = 1`, `c' = 1`; otherwise `c' = 0`. Once both pointers are exhausted only zeros are read, so a carry of `-1` produces digit `1` and carry `1`, and then digit `1` and carry `0` - at most two extra columns. After trimming, the buffer is the canonical representation.

## Complexity

- **Time:** `O(max(m, n))` - one constant-work iteration per column, plus at most two carry columns and the reversal.
- **Space:** `O(max(m, n))` for the output buffer.

## Edge cases

- `[0] + [0]`: the loop runs once, output `[0]`.
- `[1] + [1]`: equals 2, represented as `[1,1,0]` since $4 - 2 = 2$ - the carry extends the length.
- `[0] + [1]`: `[1]`.
- Different lengths: the shorter array contributes zeros once exhausted.
- Cancellation can leave leading zeros, e.g. adding `[1]` and `[1,1]` ($1 + (-1) = 0$) yields `[0]`.
