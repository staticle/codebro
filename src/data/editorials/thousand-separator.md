Format a non-negative integer with dots as thousands separators: `1234` becomes `"1.234"`, `987` stays `"987"`, and `0` becomes `"0"`.

The bound $2^{31}-1$ means at most ten digits, so any approach is fast; the trap is purely in the details. Inserting separators from the left needs to know the length modulo 3 first, and inserting from the right invites an off-by-one that leaves a trailing dot or a leading one. The reference avoids both by peeling digits from the right, grouped in threes, and reversing at the end.

## Approach

Repeatedly take the last digit with `divmod(n, 10)`, append it to a character buffer, and count digits in the current group. After a digit is appended:

1. If `n` is now zero, stop - this check comes *before* the separator logic, which is exactly what prevents an extra dot after the most significant digit.
2. If the group has three digits, append `'.'` and reset the counter.

Finally reverse the buffer and join it.

```text
cnt = 0
buf = []
loop:
    n, v = divmod(n, 10)
    buf.append(v)
    cnt += 1
    if n == 0: break
    if cnt == 3:
        buf.append('.')
        cnt = 0
return reverse(buf) joined
```

Digits are therefore grouped as the last three, the next three, and so on, with the leftmost group holding the remainder (one to three digits). Reversing restores the normal order, and because no dot was added after the most significant digit, the result has no leading dot.

The loop consumes exactly the decimal digits of `n`, from least significant to most significant, and inserts a dot after every third digit except at the very end. Reading the buffer backwards gives the standard thousands-separated representation - the same string produced by inserting dots every three characters from the right. The early `n == 0` break is the only subtlety: if the separator were appended after the final digit, the dot would sit at the front once the buffer is reversed.

## Complexity

- **Time:** $O(d)$ where $d \le 10$ is the number of decimal digits - one division and a constant amount of work per digit.
- **Space:** $O(d)$ for the character buffer.

## Edge cases

- `n = 0`: the loop runs once, appends `0`, and breaks - returns `"0"`.
- `n < 1000`: a single group, no dots.
- `n = 1000`: returns `"1.000"`; the break prevents a dot after the leading digit.
- `n = 1234567`: returns `"1.234.567"`, with a leading group of one digit.
- `n = 2^31 - 1 = 2147483647`: ten digits, returns `"2.147.483.647"`.
