Remove at most one character from `s` and maximize the length of the common prefix with `t`. Both strings can have length $10^5$, so the trap is to try every deletion, which is $O(n^2)$ in the worst case, or to overthink the choice of which character to delete - the greedy choice is forced, as shown below. "At most" also matters: no deletion is allowed and sometimes best.

## The key observation

At the first mismatch `s[i] != t[j]`, the only useful removal is `s[i]`. Keeping it cannot help, because `t[j]` must be matched next by some character and `s[i]` is not it; deleting any later character leaves this mismatch in place. So skip `s[i]`, keep `j`, and continue. A second mismatch ends the process, because only one removal is permitted.

## Approach

- Keep two pointers, `i` over `s` and `j` over `t`, plus a flag `removed`.
- If `s[i] == t[j]`, advance both.
- Otherwise, if no removal has been used, mark it used and advance only `i` - the mismatching character is treated as deleted.
- If a removal is already used, stop.
- Return `j`, the length of `t`'s prefix that was matched.

```text
i = j = 0
removed = false
while i < len(s) and j < len(t):
    if s[i] != t[j]:
        if removed: break
        removed = true
    else:
        j += 1
    i += 1
return j
```

The invariant is that at the top of the loop `t[0..j)` has been matched using `s[0..i)` with at most one removal already applied - exactly one iff `removed` is set. A match advances both pointers and preserves it; the first mismatch skips one character of `s` and preserves it too. Greedy optimality follows by exchange: any strategy that deletes a later character could instead delete `s[i]` and match at least as much, and any strategy that deletes nothing has already failed at this mismatch. When the loop ends because `t` or `s` is exhausted, `j` cannot be improved further; when it ends at the break, `t[j]` mismatched again with no removal left, so no longer prefix is reachable.

## Complexity

- **Time:** $O(n)$ where $n = \lvert s \rvert$ - `i` advances on every iteration and each iteration does $O(1)$ work.
- **Space:** $O(1)$ - two pointers and one flag.

## Edge cases

- `s == t`: no removal is used, and the answer is $\min(\lvert s \rvert, \lvert t \rvert)$.
- Mismatch on the very first character: remove `s[0]` and keep matching.
- Two mismatches: stop at the second one.
- `s` exhausted while still matching: return the current `j`.
- `t` longer than `s`: the answer cannot exceed `len(s)`.
- `s = "madxa"`, `t = "madam"`: after `mad` matches, `x` is removed, then `a` matches - answer 4.
