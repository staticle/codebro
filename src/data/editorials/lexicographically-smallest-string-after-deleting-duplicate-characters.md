Repeatedly delete one occurrence of any letter that appears at least twice in the current string; return the lexicographically smallest reachable string, with `|s|` up to 10^5. Trying deletion orders is exponential, and a plain "remove duplicate letters" stack is wrong here because the operation forbids deleting a letter's last occurrence - every letter present must survive at least once.

## The key observation

When a smaller character arrives, any larger character on top of the stack should be dropped - but only while that larger letter still has another copy available, so the deletion stays legal and the string can still be completed. That single guard turns the classic monotonic-stack greedy into an exact rule for this operation.

## Approach

Count every letter first. Scan the string; while the stack top is greater than the current character and the top's remaining count is above 1, pop it and decrement its count. Push the current character. At the end, repeatedly pop the top while its count is above 1, trimming duplicated tail letters that no later smaller character forced out.

```text
cnt = count of each letter in s
stk = []
for c in s:
    while stk nonempty and stk[-1] > c and cnt[stk[-1]] > 1:
        cnt[stk[-1]] -= 1
        stk.pop()
    stk.append(c)
while stk nonempty and cnt[stk[-1]] > 1:
    cnt[stk[-1]] -= 1
    stk.pop()
return "".join(stk)
```

Invariant: after processing a prefix, the stack is the lexicographically smallest string reachable from that prefix under the "keep at least one copy" rule. Popping a larger top before a smaller `c` is safe exactly when its count exceeds 1, because a copy of the popped letter remains available later in the string, and any result that kept the larger top instead would be larger at that position with no way to recover. The `cnt > 1` guard is what makes the pop correspond to a legal operation: the letter still appears at least twice until the moment of deletion. The final cleanup applies the same rule to the tail - duplicated letters with nothing smaller after them can still be reduced to one copy each.

## Complexity

- **Time:** `O(n)` - each character is pushed and popped at most once.
- **Space:** `O(1)` auxiliary - 26 counters plus the stack.

## Edge cases

- All characters distinct: nothing is ever popped; the string is returned unchanged.
- All characters equal: the tail cleanup reduces the string to a single copy.
- Duplicates at the very end: handled by the final cleanup loop, not the main scan.
- `n = 1`: the single character is returned as-is.
- A letter whose only remaining copy sits on the stack: `cnt == 1` blocks the pop and preserves feasibility.
