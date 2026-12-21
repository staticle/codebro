A non-negative integer is given as its decimal digits, most significant first, with no leading zeros, and must be incremented by one. The array can be 100 digits long, so converting to a machine integer is the naive trap - it overflows in fixed-width languages and silently loses precision in others. The only thing addition by one can do is carry through a suffix of nines: `123 -> 124`, but `1299 -> 1300` and `999 -> 1000`.

## Approach

Walk from the least significant digit and let the carry stop as soon as it can:

- For each position from the end to the start, increment the digit and reduce it modulo 10.
- If the digit is now non-zero, there is no carry left: return the array immediately.
- If the digit became `0`, it was a `9`, and the carry continues to the left.
- If the loop finishes, every digit was a `9` and became `0`, so the number is `10^n`: prepend a `1`.

```text
for i from n - 1 down to 0:
    digits[i] = (digits[i] + 1) % 10
    if digits[i] != 0:
        return digits
return [1] + digits
```

Modifying the input is allowed here and keeps the early return allocation-free.

Why it is correct: adding one affects only the least significant digit unless that digit is `9`, in which case it becomes `0` and one is carried left. The loop implements exactly that carry. When it returns early, the digits left of `i` are untouched and the digits right of `i` were all turned from `9` to `0`, which is the correct representation of the incremented number. If it never returns early, every digit was `9`, all are now `0`, and the value is `10^n`, represented by a leading `1` followed by `n` zeros - the prepend.

## Complexity

- **Time:** `O(n)` worst case (all nines); `O(1)` when the last digit is not `9`.
- **Space:** `O(1)` auxiliary in the early-return case; `O(n)` only for the new list when the leading `1` is prepended.

## Edge cases

- `[0]`: returns `[1]`.
- `[9]`: returns `[1,0]`.
- `[9,9,9]`: returns `[1,0,0,0]`.
- `[1,2,3]`: returns `[1,2,4]` after one step.
- `[1,9,9]`: returns `[2,0,0]`.
- `[8,9]`: returns `[9,0]`.
