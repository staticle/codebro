Given two integers `a` and `b`, each at most 100, return any string with exactly `a` `'a'` characters and `b` `'b'` characters that contains neither `"aaa"` nor `"bbb"`. The problem guarantees a valid string exists, which is the constraint that matters: it implies $a \le 2(b+1)$ and $b \le 2(a+1)$, so after pairing letters the leftover run is never longer than two. The naive trap is appending the currently more frequent letter one character at a time without tracking the run - with `a = 4, b = 1` that writes `"aaa"` immediately - and even run-aware character greedies can paint themselves into a corner near the end. The reference solution emits small balanced chunks instead.

## Approach

- While both counts are positive, compare them and emit a chunk.
- If `a > b`, append `"aab"`, then `a -= 2` and `b -= 1`.
- If `a < b`, append `"bba"`, then `a -= 1` and `b -= 2`.
- If `a == b`, append `"ab"`, then `a -= 1` and `b -= 1`.
- Finally append the leftover run, `"a" * a` or `"b" * b`.

```text
ans = []
while a > 0 and b > 0:
    if a > b:
        ans.push("aab"); a -= 2; b -= 1
    elif a < b:
        ans.push("bba"); a -= 1; b -= 2
    else:
        ans.push("ab"); a -= 1; b -= 1
if a > 0: ans.push("a" repeated a)
if b > 0: ans.push("b" repeated b)
return join(ans)
```

The invariant is that the prefix is always valid and the counts are exact. Inside a chunk the majority letter appears exactly twice, so no triple is formed. Across boundaries, after `"aab"` the remaining counts satisfy $a' \ge b'$ (because $a > b$ implies $a - 2 \ge b - 1$), so the next chunk starts with `'a'` - either another `"aab"` or `"ab"` - while the previous chunk ended with `'b'`; the mirror argument holds for `"bba"`. Hence no run of three spans two chunks. When the loop ends one count is zero and the other is at most two by the existence guarantee, so the final run is safe; if one input is zero from the start, the guarantee alone bounds the whole string.

## Complexity

- **Time:** `O(a + b)` - every chunk consumes at least two letters and the total output has `a + b` characters.
- **Space:** `O(a + b)` for the output, `O(1)` auxiliary.

## Edge cases

- `a = 0` or `b = 0`: the guarantee forces the other count to be at most 2, so the answer is that run.
- `a == b`: the output alternates `"ab"` and is balanced.
- `a = 1, b = 2`: the reference emits `"bba"`; `"abb"` and `"bab"` are equally valid.
- `a = 2, b = 1`: emits `"aab"`.
- Extreme legal imbalance $a = 2(b+1)$: the string ends with exactly `"aa"`, never `"aaa"`.
- `a = b = 0`: the empty string is valid.
