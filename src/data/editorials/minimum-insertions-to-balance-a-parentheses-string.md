Here a balanced string pairs every `(` with the two consecutive `)` that follow it - `"())"` is balanced, `"()"` is not - and every `)` belongs to exactly one pair. We may insert `(` or `)` anywhere and want the minimum number of insertions. With `|s|` up to `10^5`, a linear pass is expected. The naive trap is treating this like ordinary parentheses: one `)` per `(` gives the wrong count, and repairing greedily at the end misses lone `)` that can be completed by the next character.

## Approach

Scan left to right, keeping `x` = unmatched `(` and `ans` = insertions so far.

- On `(`: increment `x`.
- On `)`: it wants to be the first of a `))` pair. If the next character is also `)`, consume it; otherwise insert one `)`.
- The completed pair still needs an opening `(` before it. If `x == 0`, insert a `(`; otherwise decrement `x`.
- At the end, every remaining `(` needs two `)`, so add `2 * x`.

```text
ans = x = 0
i = 0
while i < len(s):
    if s[i] == '(':
        x += 1
    else:
        if i + 1 < len(s) and s[i + 1] == ')': i += 1
        else: ans += 1
        if x == 0: ans += 1
        else: x -= 1
    i += 1
ans += 2 * x
return ans
```

After each step, `x` counts `(` that are still waiting for their `))`, and `ans` is the minimum insertions for the processed prefix with every completed pair valid. A `)` followed by another `)` should consume it - inserting one instead could never cost less - and a lone `)` is cheapest to complete by inserting its partner immediately after it. The pair needs an earlier `(`: using an open one is free, while none being open forces an insertion. Leftover opens are independent, each costing exactly two `)`. Hence the total is minimal. For example, `"())"` consumes the `))`, drops `x` to 0 and needs nothing, while `"()"` must complete the lone `)` to `))` and then use the open `(`, costing 1.

## Complexity

- **Time:** `O(n)` - one pass, each character inspected once.
- **Space:** `O(1)` - two counters.

## Edge cases

- All `(`: `2n` insertions.
- All `)`: each pair of `)` needs one `(`, and an odd trailing `)` needs an extra `)`; `")"` costs 2.
- `"())"` is already balanced: 0.
- `"(()))"`: the final `)` completes the second pair, cost 1.
- A trailing single `)` after an open `(` gets its partner inserted.
- Long runs of `)` must be grouped two at a time.
