Given a string over `a`, `b`, `c` (length up to $5 \cdot 10^4$), count the substrings that contain at least one of each letter. The naive approach enumerates all $O(n^2)$ substrings and checks each - about $2.5 \cdot 10^9$ checks at the limit, far too slow. What we need is a way to count all valid substrings ending at each position at once.

## The key observation

Fix the right end $i$. A substring $s[l..i]$ contains all three letters exactly when $l$ is at most the last occurrence of each letter within the prefix $s[0..i]$ - that is, $l \le \min(\text{last}[a], \text{last}[b], \text{last}[c])$. If $l$ is at or before that minimum, every letter has an occurrence at or after $l$; if $l$ is past it, the letter achieving the minimum is missing. So the number of valid starts for this end is $\min + 1$ (the starts $0, 1, \ldots, \min$).

## Approach

Maintain the three last-seen indices, initialized to $-1$, and scan once:

1. For position $i$ with character $c$, set `last[c] = i`.
2. Add `min(last[a], last[b], last[c]) + 1` to the answer.
3. Return the total.

```text
last = {a: -1, b: -1, c: -1}
ans = 0
for i, c in enumerate(s):
    last[c] = i
    ans += min(last[a], last[b], last[c]) + 1
return ans
```

The invariant after processing $i$ is that `last[c]` is the largest index at most $i$ holding $c$, or $-1$ if absent. From the observation above, exactly $\min + 1$ starts $l \in [0, \min]$ give a substring ending at $i$ that contains all three letters. Every substring has a unique right end, so summing over $i$ counts each valid substring exactly once, and no invalid one is counted.

## Complexity

- **Time:** $O(n)$ - one pass with constant work per character.
- **Space:** $O(1)$ - three counters.

## Edge cases

- A letter never appears: its last index stays $-1$, so the minimum is $-1$ and every contribution is zero.
- `s = "abc"`: one substring, the whole string.
- All characters identical: answer $0$.
- Repeated letters before the first occurrence of the missing ones, as in `"aaacb"`: starts at $0, 1, 2$ work for the end at `b`, giving $3$.
- Positions before all three letters have appeared contribute zero through the same formula.
