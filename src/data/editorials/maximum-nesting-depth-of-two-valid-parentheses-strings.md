A valid parentheses string can be coloured into two subsequences, each of which must itself be valid, and the goal is to minimize the larger of the two nesting depths. The answer is any optimal colouring, as `0`/`1` per character.

The naive trap is searching over colourings - there are $2^n$ - or balancing greedily by counting characters, which says nothing about depth. What matters is nesting level: a parenthesis at level $d$ is one of $d+1$ simultaneously open pairs. Splitting those pairs alternately between the two sequences keeps each sequence's depth at about half.

## The key observation

At any point where the original string is $D$ levels deep, the open pairs occupy levels $0..D-1$, and they are distributed between the two subsequences. One subsequence must therefore have depth at least $\lceil D/2 \rceil$ - a lower bound. Assigning by level parity reaches it.

## Approach

1. Track the current depth `x = 0`.
2. For `(`, assign `x & 1` and then increment `x`.
3. For `)`, decrement `x` first, then assign `x & 1`.
4. Return the assignment array.

```text
maxDepthAfterSplit(seq):
    ans = [0] * len(seq)
    x = 0
    for i, c in enumerate(seq):
        if c == '(':
            ans[i] = x & 1
            x += 1
        else:
            x -= 1
            ans[i] = x & 1
    return ans
```

Both parentheses of a matching pair get the same value, because the opening at level $d$ is coloured $d \bmod 2$ and the closing, which drops back to level $d$, is coloured the same. A subsequence made of whole matching pairs of a VPS is itself a VPS, so both colours are valid. At any prefix of depth $x$, the first sequence holds exactly the open pairs at even levels - $\lceil x/2 \rceil$ of them - so its depth is at most $\lceil D/2 \rceil$, and the second at most $\lfloor D/2 \rfloor$. Combined with the lower bound, the maximum is exactly $\lceil D/2 \rceil$, which is optimal.

## Complexity

- **Time:** $O(n)$ - one pass over the string.
- **Space:** $O(n)$ for the answer array, $O(1)$ auxiliary.

## Edge cases

- `"()"` - both characters get the same colour, depth 1.
- `"()()()"` - every pair sits at level 0, so everything is coloured 0 and the max depth is 1.
- Deeply nested `"(((...)))"` - colours alternate with level, splitting the depth evenly.
- Any valid string - the answer may differ from the examples, since any optimal colouring is accepted.
- `n = 10000` - linear time and space.
