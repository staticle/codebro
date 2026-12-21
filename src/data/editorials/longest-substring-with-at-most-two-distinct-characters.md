Given `s` of length up to $10^5$, return the length of the longest substring containing at most two distinct characters. Checking every substring and counting its distinct letters is $O(n^2)$ or worse; the constraint calls for a single pass.

## The key observation

For a window ending at `i`, validity is monotone in the start: if `[j, i]` has at most two distinct characters, so does every window `[j', i]` with `j' > j`; and if it has three, no window starting before `j` can be valid, because those are supersets. So for each right end there is a smallest valid start, and the best window ending at `i` is exactly `[j, i]` for that start.

## Approach

Maintain a sliding window `[j, i]` and a frequency map of its characters. For each `i`, add `s[i]`, then while the map has more than two keys, remove `s[j]` and advance `j`. Record the window length.

```text
count = empty map
ans = 0
j = 0
for i from 0 to n - 1:
    count[s[i]] += 1
    while size(count) > 2:
        count[s[j]] -= 1
        if count[s[j]] == 0:
            remove s[j] from count
        j += 1
    ans = max(ans, i - j + 1)
return ans
```

When the `while` condition is checked, the invalid window has exactly three distinct characters, since adding one character increases the count by at most one. Removing `s[j]` is the only way to make progress, and every start `j' < j` is a superset of the invalid window, hence also invalid. Therefore after the loop `j` is the smallest valid start, and `i - j + 1` is the longest valid substring ending at `i`. Taking the maximum over all `i` gives the answer.

## Complexity

- **Time:** `O(n)` - `i` advances `n` times and `j` advances at most `n` times in total; map operations are `O(1)` on a 26-letter alphabet.
- **Space:** `O(1)` - the map holds at most three keys at any moment.

## Edge cases

- One character: answer 1.
- All characters equal: the window never shrinks, answer `n`.
- Exactly two distinct characters overall: answer `n`.
- Three characters alternating, e.g. `"eceba"`: the window keeps the best pair, answer 3.
- A long run after a third character appears, e.g. `"ccaabbb"`: the start advances past the dropped character and the window grows again, answer 5.
