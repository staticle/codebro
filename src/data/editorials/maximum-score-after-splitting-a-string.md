Given a binary string, split it into two non-empty parts and score the split as the number of zeros on the left plus the number of ones on the right. Return the best score over all splits.

With $n \le 500$ a quadratic rescan passes easily, so the naive trap is not performance but bookkeeping: recomputing both counts for each split, or splitting after the final character and counting a left part that swallowed the whole string. The reference avoids both by maintaining the two counts incrementally in a single sweep.

## Approach

Start with the split after the first character conceptually, but compute it by moving one character at a time from the right part to the left part:

1. Count all ones once - that is the right part's score when the left part is empty.
2. Keep `left_zeros` starting at 0.
3. Walk the first $n-1$ characters. For each character, move it into the left part: if it is `0`, increment `left_zeros`; if it is `1`, decrement the right ones.
4. After each move the split sits just after that character, so `left_zeros + right_ones` is that split's exact score. Track the maximum.

Stopping before the last character is what keeps both parts non-empty: the last character always stays on the right.

```text
right_ones = count of '1' in s
left_zeros = 0
best = 0
for x in s[0 .. n-2]:
    left_zeros += 1 if x == '0' else 0
    right_ones -= 1 if x == '1' else 0
    best = max(best, left_zeros + right_ones)
return best
```

After processing position $i$, `left_zeros` is the zero count of `s[0..i]` and `right_ones` is the one count of `s[i+1..n-1]`, which is exactly the definition of the score for the split after $i$. The loop visits every legal split from $i = 0$ to $i = n-2$ once, so the recorded maximum is the maximum over all legal splits. Each update is exact - a character is counted on precisely one side - so no split's score is ever over- or under-estimated.

## Complexity

- **Time:** $O(n)$ - one pass to count ones, one pass to evaluate the $n-1$ splits.
- **Space:** $O(1)$ - two counters and the best score, regardless of input size.

## Edge cases

- All ones, `"1111"`: every split scores only the right part's ones, so the best is $n-1 = 3$.
- All zeros, `"00"`: the only split scores 1; longer all-zero strings score $n-1$.
- Length 2: exactly one split; the loop runs once.
- Zeros before ones, `"00111"`: the optimal split separates them, scoring $2 + 3 = 5$.
- Interleaved strings like `"011101"`: the sweep finds the best trade-off without rescanning, here 5.
- A trailing `0`: it can only sit on the right, where it contributes nothing, so splits before it are unaffected in value but still evaluated correctly.
