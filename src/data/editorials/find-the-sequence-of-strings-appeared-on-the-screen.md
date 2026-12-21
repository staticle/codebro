Typing `target` on a two-key keyboard - append `"a"`, or advance the last character to its successor (wrapping `z` to `a`) - and listing every intermediate screen string. The minimum-press route is forced: each target position starts as `a` and is incremented up to its final letter, never further. With `n <= 400` there are at most `26n` screens, so direct construction is both simple and fast; the only trap is simulating a single incrementing buffer and forgetting to record the intermediate strings.

## Approach

Keep `s`, the longest string produced so far, and for every character `c` of `target` emit `s + ch` for each `ch` from `'a'` through `c`. The inner loop reproduces exactly the key-2 presses needed for that position, and afterwards `s` becomes `s + c`, ready for the next character. No wrap-around ever happens because the increments stop at the target letter.

```text
ans = []
s = ""
for c in target:
    for ch in 'a'..c:
        ans.append(s + ch)
    s = ans.back()
return ans
```

Every screen string in the list is reachable with that many presses, and no shorter sequence exists: a position must receive key 1 exactly once before it can be incremented, and reaching `c` from `a` needs exactly `c - 'a'` presses of key 2, so the prefix is the only minimal route. The construction lists precisely those prefixes, in order, so it is the complete answer.

## Complexity

- **Time:** `O(26 * n^2)` worst case - at most `26n` strings of length up to `n` are built.
- **Space:** `O(26 * n^2)` for the output itself.

## Edge cases

- `target = "a"` - the answer is just `["a"]`.
- A `z` needs 25 increments but never wraps, since typing stops there.
- Repeated letters: each position starts over from `a` after the previous one completes.
- The empty string never appears in the output.
- Every intermediate string is included, not just the final one.
