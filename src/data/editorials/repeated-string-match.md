Repeat `a` as few times as possible so that `b` becomes a substring; return the count, or `-1` if no repetition works. Both strings are at most $10^4$ long. The naive trap is testing only the first repetition long enough to hold `b`: an occurrence may straddle a boundary and need one more copy, and a loop that keeps appending without a bound never terminates on impossible inputs.

## The key observation

Let `q0 = ceil(|b| / |a|)` - the smallest repeat count whose length reaches `|b|`. If `b` occurs in the infinite periodic string `aaaa...` at all, take an occurrence starting at offset `r < |a|`; then `a^(q0+1)` is long enough to contain it, since `(q0+1)|a| >= |b| + |a| > |b| + r`. So only `q0` or `q0+1` needs to be tested. The reference checks three counts, one more than the bound requires.

## Approach

- Start with `q = ceil(len(b) / len(a))` and a list holding `q` copies of `a`.
- Three times: if `b` is a substring of the joined text, return `q`; otherwise increment `q` and append one more `a`.
- If all three checks fail, return `-1`.

```text
q = ceil(len(b) / len(a))
parts = [a] * q
repeat 3 times:
    if b in join(parts): return q
    q += 1
    parts.append(a)
return -1
```

No count below `q0` can work because the text is then shorter than `b`. The observation shows that if any count works, one of the tested counts does, and the checks run in increasing order, so the first success is the minimum. If all fail, `b` does not occur in the infinite periodic string, hence in no repetition. The extra third check is harmless: it can only confirm the bound.

## Complexity

- **Time:** `O(n + m)` per check with a linear-time substring search over a text of length `O(n + m)`, where `n = |b|` and `m = |a|`; three checks are still `O(n + m)`.
- **Space:** `O(n + m)` for the repeated text (the list and the joined string).

## Edge cases

- `b == a`: one repetition.
- `a = "ab", b = "ba"`: the occurrence straddles the boundary, so the answer is 2.
- `a = "abcd", b = "cdabcdab"`: 3, the example.
- `b` contains a character absent from `a`: all checks fail, `-1`.
- `a = "a", b = "aa"`: 2.
- `b` much longer than `a`: `q0` grows, and the same two counts suffice.
- Single-character strings: the shortest cases.
