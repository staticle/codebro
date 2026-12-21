Repeatedly delete runs of `k` equal adjacent letters until none remain, and return the final string (guaranteed unique). The naive trap is rescanning the string after every deletion: each removal concatenates the two sides and can create a new run, so a quadratic simulation with repeated copies is easy to write and slow at `n = 10^5`.

## The key observation

Scan left to right while keeping the fully reduced form of the prefix. A new character can only interact with the run at the top of the stack: either it extends that run or starts a new one. When the top run reaches `k` it disappears - and because adjacent stack entries always have different characters, the entry exposed below differs from the removed one, so nothing cascades.

## Approach

Keep a stack of `[char, count]` entries with counts in `1 .. k-1` and no two adjacent entries holding the same character. For each character: if it matches the top, increment the count modulo `k` and pop on zero; otherwise push `[c, 1]`. Expand the stack at the end.

```text
stk = []
for c in s:
    if stk not empty and stk.top.char == c:
        stk.top.count = (stk.top.count + 1) % k
        if stk.top.count == 0:
            stk.pop()
    else:
        stk.push([c, 1])
return concat(char repeated count for [char, count] in stk)
```

The invariant is that the expanded stack equals the unique fully reduced form of the processed prefix. For an empty prefix this holds trivially. Appending `c`: if it differs from the top, it is adjacent to that top in the reduced string and cannot merge with anything deeper, so pushing is the reduced form. If it matches, only that run can change; at `k` the run vanishes and its two neighbours - different characters by the invariant - become adjacent without merging. This mirrors any sequence of legal deletions, and since the final string is unique, the stack's expansion is it.

## Complexity

- **Time:** `O(n)` - each character is pushed once and popped at most once.
- **Space:** `O(n)` worst case for the stack.

## Edge cases

- `k` larger than every run: the string is unchanged.
- The entire string cancels, e.g. `"aabb"` with `k = 2` gives `""`.
- A deletion creates a new run, e.g. `"abba"` with `k = 2`: `"aa"` then `""`.
- Runs longer than `k`: the modulo wraps the count correctly.
- `k = 2`: this is the classic adjacent-duplicate removal.
- Alternating characters: nothing is ever removed.
