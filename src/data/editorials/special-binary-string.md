A special binary string is balanced in zeros and ones and never has more zeros than ones in a prefix. We may swap any two consecutive special substrings, and must return the lexicographically largest reachable string. The naive trap is exploring the move graph - the number of reachable strings explodes - or sorting characters, which ignores that moves only swap *whole special blocks*. The structure that matters is the unique decomposition into primitive blocks.

## The key observation

Every nonempty special string splits at its balance points (prefix count returning to zero) into primitive special blocks, and each block has the form `1 A 0` with `A` itself special. Consecutive blocks may be swapped, and adjacent transpositions generate every permutation of the blocks, so the top-level blocks can be arranged arbitrarily; the same argument applies recursively inside each `A`. Within one block the outer `1` and `0` can never move, so the best we can do is maximize `A`.

## Approach

1. If `s` is empty, return it.
2. Scan with a counter (`+1` for `1`, `-1` for `0`), tracking the block start `j`.
3. Whenever the counter hits zero at `i`, the block is `s[j..i]`: recursively solve its interior, wrap it as `"1" + solve(s[j+1..i-1]) + "0"`, and set `j = i + 1`.
4. Sort the collected blocks in descending lexicographic order and concatenate.

```text
solve(s):
    if s is empty: return ""
    blocks = []
    cnt = 0
    j = 0
    for i in 0..len(s)-1:
        cnt += (s[i] == '1' ? 1 : -1)
        if cnt == 0:
            blocks.append("1" + solve(s[j+1 .. i-1]) + "0")
            j = i + 1
    sort blocks descending
    return join(blocks)
```

Why is descending order optimal? Distinct primitive blocks cannot be proper prefixes of one another: if `x` were a prefix of `y`, the balance would hit zero at the end of `x` inside `y`, contradicting primitiveness. Without prefix relations, comparing concatenations `xy` versus `yx` is decided by comparing `x` and `y` directly, so an exchange argument shows sorting descending maximizes the concatenation. Recursion is valid because interior swaps are legal moves inside the block, and the wrapper is fixed. Hence the result is the global maximum.

## Complexity

- **Time:** `O(n^2)` worst case - each recursion level scans disjoint substrings totalling `O(n)`, and the nesting depth can be `O(n)` (for example `"1^k 0^k"`); sorting across levels adds `O(n log n)`.
- **Space:** `O(n)` auxiliary for the recursion stack and the block lists.

## Edge cases

- `"10"`: one block with empty interior, stays `"10"`.
- `"1100"`: interior `"10"` is already maximal, stays `"1100"`.
- `"1010"`: two equal blocks `"10"`, order irrelevant.
- `"11011000"`: the top block wraps `"101100"`, whose blocks sort to `"110010"`, giving `"11100100"`.
- Nested strings: the recursion goes as deep as `n/2`.
