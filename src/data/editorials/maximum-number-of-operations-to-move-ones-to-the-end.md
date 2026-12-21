The string is binary, and one operation picks a `10` boundary - a `1` immediately followed by a `0` - then slides that `1` right across the entire zero run until it reaches the end of the string or another `1`. With $|s|$ up to $10^5$ we want the maximum number of such operations. Simulating choices on a mutable string is quadratic at best and the branching is large, so the maximum needs a closed form.

## The key observation

Look at the zero blocks. An operation moves one `1` across exactly the zero block immediately to its right: it cannot skip that block, and it stops before the next `1`, so it crosses no other block. Therefore a `1` crosses a given zero block at most once, and the number of operations is bounded by the number of (one, zero block) pairs where the one starts to the left of the block.

That bound is attainable. Define the potential $P$ as the sum over zero blocks of the number of ones to the left of that block. Every legal operation decreases $P$ by exactly one, and $P = 0$ exactly when the string is sorted (`0...01...1`), i.e. when no `10` boundary exists. While $P > 0$ a `10` boundary exists and an operation can be performed, so any maximal sequence has exactly the initial $P$ operations.

## Approach

Scan the string once, keeping `ones`, the number of ones seen so far. A zero block starts exactly when the current character is `0` and the previous one is `1`; at that moment every one seen so far lies left of the new block, so add `ones` to the answer. The reference implements precisely this scan.

```text
ans = 0
ones = 0
for i from 0 to len(s) - 1:
    if s[i] == '1':
        ones += 1
    else if i > 0 and s[i - 1] == '1':
        ans += ones
return ans
```

The scan adds `ones` exactly once per zero block, and `ones` at that moment equals the number of ones left of the block, so the scan computes the initial potential $P$. The potential argument shows $P$ operations are both achievable and unavoidable, which makes the result the maximum.

## Complexity

- **Time:** $O(n)$ - one pass over the string.
- **Space:** $O(1)$ - two counters.

## Edge cases

- `"00111"` - already sorted, no `10` boundary, answer 0.
- All ones or all zeros - no zero block sits after a one, answer 0.
- `"1010"` - the blocks after the first and second one contribute 1 and 2, answer 3.
- A long zero run counts once per one that crosses it, not once per zero.
- Zero blocks separated by a single one are still distinct blocks.
