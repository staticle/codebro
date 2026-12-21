We must transform a string `s` of lowercase letters (length up to $5 \cdot 10^5$) into all `'a'`s, where one operation picks a character `c` and replaces every occurrence of `c` with the next letter, `'z'` wrapping to `'a'`. The trap is per-character accounting: summing the cost of each letter's own journey overcounts, because operations are shared - every occurrence of a letter moves together, and letters that merge into a later class ride its operations for free.

## The key observation

Think of the string as twenty-six classes. An operation on class `c` moves all of its current members one step forward, merging them into class `c + 1`; a `'y'` moved to `'z'` then rides the later `'z' -> 'a'` operation. The bottleneck is the letter farthest from `'a'`: a member at `c` needs $26 - (c - \text{'a'})$ forward steps, and no single operation moves a member more than one step, so those steps must be distinct operations.

## Approach

The answer is the maximum of $26 - (c - \text{'a'})$ over the distinct letters `c != 'a'`, and `0` when the string is all `'a'`. Achievability comes from an ascending pass: process letters from the smallest non-`'a'` letter up to `'z'`, incrementing each class exactly once. Members of the smallest class are merged forward at every subsequent step and land on `'a'` after exactly $26 - (c_{min} - \text{'a'})$ operations; letters closer to `'a'` are carried by the same operations. Only the presence of letters matters, not their counts, so one pass over the characters (or twenty-six flags) suffices.

```text
ans = 0
for each distinct character c in s:
    if c != 'a':
        ans = max(ans, 26 - (c - 'a'))
return ans
```

Correctness has two directions. Lower bound: let `D` be the maximum distance. A member at the farthest letter must advance `D` steps to reach `'a'`, and an operation advances a member by at most one step - it moves the member only when it targets the member's current class - so at least `D` operations are needed. Upper bound: the ascending pass uses exactly `D` operations, one per class from `c_min` to `'z'`, and a member of class `c` is moved by the operations on `c, c + 1, ..., 'z'`, which is $26 - (c - \text{'a'}) \le D$ steps, landing every member on `'a'`. The letter `'a'` is never targeted: incrementing it would move it away from the goal.

## Complexity

- **Time:** `O(n)` - a single pass (or a fixed scan of twenty-six flags).
- **Space:** `O(1)`.

## Edge cases

- All `'a'`: answer `0`, the reference's `default=0` case.
- Only `'z'`: answer `1`.
- `"yz"`: answer `2` - one operation moves `y -> z`, the next sends both to `a`.
- A lone `'b'` forces `25` operations even if the rest of the string is `'a'`.
- Multiplicities are irrelevant: a thousand copies of `'y'` cost the same as one.
