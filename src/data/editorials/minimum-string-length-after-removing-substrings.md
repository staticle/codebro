Remove occurrences of `AB` or `CD` - any of them, any number of times - and minimize the final length. Removal can create new occurrences at the seam, so a single left-to-right deletion pass is not enough. The string has at most 100 characters, which makes even an exponential search over removal orders technically feasible, but the clean solution is a stack.

## The key observation

The two patterns form disjoint pairs: `A` cancels only with a following `B`, and `C` only with a following `D`. Scanning left to right, the only new cancellation a character can create is with the current top of the stack - everything below it is already reduced. This is exactly bracket matching, with `AB` and `CD` as the two bracket types.

## Approach

- Keep a stack.
- For each character `c`: if the top is `A` and `c` is `B`, or the top is `C` and `c` is `D`, pop; otherwise push `c`.
- The answer is the stack size.

```text
stack = empty
for c in s:
    if stack is not empty and
       ((stack.top == 'A' and c == 'B') or (stack.top == 'C' and c == 'D')):
        stack.pop()
    else:
        stack.push(c)
return stack.size
```

Invariant: after each prefix, the stack is irreducible - it contains no `AB` or `CD`. Appending `c` can only create a new occurrence ending at `c`, since the stack was irreducible before. If the top and `c` form a pair, popping restores the previous irreducible stack; otherwise the stack stays irreducible. The rewrite system terminates (length shrinks) and the two patterns never overlap - they share no letters and do not self-overlap - so removals commute and every order reaches the same irreducible string. The stack computes that normal form, and since it is unique, no sequence can end shorter. Hence the stack size is the minimum length.

## Complexity

- **Time:** `O(n)` - one pass, `O(1)` per character.
- **Space:** `O(n)` for the stack.

## Edge cases

- `"AB"` → `0`; `"CD"` → `0`; `"ABCD"` → `0`.
- `"AAB"` → `1`: the inner pair goes first, and the stack handles this automatically.
- `"ABFCACDB"` → `2`; `"ACBBD"` → `5`.
- Single character → `1`.
- Characters other than `A`, `B`, `C`, `D` never match and accumulate on the stack.
- Several references start the stack with a sentinel (`" "`) so the top check never underflows and return `size - 1`; the JS/TS reference checks emptiness instead.
