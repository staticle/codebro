Given a digit string and a mapping `change[0..9]`, we may mutate one contiguous substring (possibly none) and want the lexicographically largest result. The trap is to apply every improvement independently: the operation must be a single substring, so once we stop replacing we cannot resume, and a digit that maps lower must not be touched. Greedy per digit is also subtly wrong unless the one-block rule is respected.

## The key observation

Numbers compare by the most significant digit first. So the first position where the mapping increases a digit should definitely be mutated - any result that skips it is smaller, no matter what happens later. After that, keep mutating while the mapping does not decrease the digit, and stop at the first decrease: continuing would lower a more significant digit, and skipping it to start a new block later can never beat leaving it as it is. Equal mappings are neutral and may be included freely.

## Approach

```text
s = digits of num
changed = false
for i in 0 .. n-1:
    d = change[s[i]]
    if changed and d < s[i]:
        break
    if d > s[i]:
        s[i] = d
        changed = true
return s
```

Before `changed` is set, digits that map lower are simply skipped (left untouched) because the block has not started - the loop keeps looking for the first improvement. Once `changed` is true, the block is open: equal mappings continue it, and the first strictly decreasing mapping ends it.

Correctness: let `p` be the first index whose mapping is strictly larger. Any mutation block starting after `p` leaves digit `p` unchanged, which is lexicographically worse than mutating `p`, so an optimal solution starts at or before `p`; starting before `p` cannot help because those mappings are at most the original digits, so starting exactly at `p` is at least as good. From `p`, the greedy takes the longest run while the mapping is at least the digit. Ending earlier leaves a digit that could still be raised, and ending later would include a decrease, which is strictly worse than stopping. Hence no other single-block mutation is lexicographically larger.

## Complexity

- **Time:** $O(n)$ - one left-to-right pass over the digits.
- **Space:** $O(n)$ for the mutable copy of the string.

## Edge cases

- No digit improves: the string is returned unchanged.
- A decrease before any improvement is skipped, not applied.
- Equal mappings inside the block are harmless and keep the block contiguous.
- Leading zeros may be raised, as in `"021"` becoming `"934"`; the result is a string, so no integer parsing is involved.
- A mapping that lowers every digit leaves the number untouched.
