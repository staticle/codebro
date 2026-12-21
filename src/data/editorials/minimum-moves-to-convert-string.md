You are given a string of `'X'` and `'O'` characters. One move turns any three consecutive characters into `'O'` (an `'O'` stays `'O'`), and you must convert every `'X'`. With length at most 1000, an exponential search over move positions is hopeless, and clearing `'X'`s one at a time can waste moves when several sit close together; the reference is a single greedy scan.

## The key observation

Only the leftmost remaining `'X'` matters. Any move that clears it must start at `i - 2`, `i - 1` or `i` (or be shifted to fit the end of the string). Of those, the move starting at `i` covers the leftmost `'X'` and reaches furthest to the right, so it can only do more than any alternative.

## Approach

Scan left to right with an index `i`:

- If `s[i] == 'X'`, spend one move on the block starting at `i` and skip three positions - the two following characters are already `'O'`.
- Otherwise advance by one.

```text
ans = 0
i = 0
while i < len(s):
    if s[i] == 'X':
        ans += 1
        i += 3
    else:
        i += 1
return ans
```

Exchange argument: take an optimal set of moves and look at the leftmost `'X'`, at index `i`. Some move in the set covers it, starting at `j <= i`. Every `'X'` that move covers lies at position at least `i` (nothing left of `i` is `'X'`) and at most `j + 2 <= i + 2`, so replacing it with the move starting at `i` still clears every `'X'` it cleared and leaves the rest of the solution untouched. Greedy is therefore part of some optimal solution; repeating the argument on the remaining suffix yields the greedy count.

The invariant: before each loop body at index `i`, the `ans` moves chosen so far clear every `'X'` in `s[0..i)` and can be extended to an optimal solution for the rest. Initially the prefix is empty. Each step either skips an `'O'` or commits the dominant move for the leftmost remaining `'X'`, preserving the invariant. When `i` passes the end, no `'X'` remains uncovered.

Near the end, when `i + 2` would pass the last index, the block is understood to be the last three characters of the string; it still contains `i` and every remaining `'X'`, because they all lie in `[i, n-1]` and `n >= 3`.

## Complexity

- **Time:** $O(n)$ - `i` strictly increases and each character is examined once.
- **Space:** $O(1)$ - two counters.

## Edge cases

- No `'X'`: the scan skips everything and returns 0.
- `"XXX"`: one move clears the whole string.
- `"XXOX"`: the first move clears `XXO`, the second the trailing `X` - answer 2.
- An `'X'` in the last position: one move, using the final length-3 block.
- Long runs like `"XXXX"`: the first move clears three positions, the scan handles the leftover - answer 2.
