Given a bracket string of even length containing exactly n/2 `[` and n/2 `]`, you may swap any two characters, and you must return the fewest swaps that make it balanced: every prefix has at least as many `[` as `]`. With n up to 10^6, simulating greedy swaps or searching over swap choices is the trap; the answer depends only on one imbalance statistic that a single scan computes.

## The key observation

Match brackets greedily from left to right: each `]` cancels one earlier unmatched `[`. Let x be the number of unmatched `[` left at the end. Because both bracket totals are equal, x is also the number of unmatched `]`. One swap between an unmatched `]` and a `[` from the end repairs two units of deficit at once - the `]` becomes matched and the brought-in `[` matches another `]` - so ceil(x/2) swaps are necessary and sufficient.

## Approach

- Keep a counter x of unmatched `[`.
- For each character: `[` increments x; `]` decrements x when x > 0 (cancelling a pair); an unmatched `]` is ignored.
- Return `(x + 1) >> 1`, the integer ceiling of x/2.

```text
x = 0
for c in s:
    if c == '[':
        x += 1
    else if x > 0:
        x -= 1
return (x + 1) >> 1
```

After the greedy cancellation, x is the number of unmatched `[`. Since the string has equal totals of both brackets, it is also the number of unmatched `]`, which is exactly the deepest excess of `]` over `[` in any prefix - the deficit that makes the string unbalanced. A swap changes only two positions, so it can lower that deficit by at most 2, and swapping the first unmatched `]` with the last `[` lowers it by exactly 2. Hence ceil(x/2) is both necessary and sufficient.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)` - a single counter.

## Edge cases

- Already balanced, e.g. `"[]"`: x ends at 0, answer 0.
- Two characters `"[]"` reversed, `"]["`: one swap.
- All closers first, `"]]][[["`: x = 3, answer 2 - one swap repairs two deficits.
- n up to 10^6: the scan is iterative, so there is no recursion-depth risk.
- Odd-looking prefixes do not matter; only the final residual x does.
