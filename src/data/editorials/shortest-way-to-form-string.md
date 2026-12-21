Given `source` and `target`, we want the fewest subsequences of `source` whose concatenation is `target`, or `-1` if some target character never appears in `source`. Both lengths are at most 1000. The naive trap is a DP over splits of `target`: checking every prefix split and every piece costs $O(n^2)$ subsequence tests, each $O(m)$, and it is easy to also miss the impossibility case. A greedy pass turns out to be optimal, because one pass of `source` can always be made to consume the longest prefix of the rest of `target` that is a subsequence of `source`.

## Approach

Repeatedly scan `source` from the beginning, matching characters of `target` in order:

1. Keep a pointer `j` into `target`.
2. For a pass, walk `source` left to right; whenever the current source character equals `target[j]`, advance `j`.
3. If a pass advances `j` at least once, count it and start another pass.
4. If a pass advances nothing, `target[j]` does not occur in `source`, so return `-1`.

```text
j = 0, ans = 0
while j < len(target):
    matched = false
    for i in 0 .. len(source)-1:
        if j < len(target) and source[i] == target[j]:
            j += 1
            matched = true
    if not matched:
        return -1
    ans += 1
return ans
```

Each pass emits a subsequence of `source` equal to the chunk of `target` it consumed, so `ans` passes really do form `target`: the answer is achievable. It is also minimal. Greedy matching a pattern inside a text consumes the longest prefix of the pattern that is a subsequence of the text - taking a match whenever possible can only help, since skipping it would leave the same suffix of the text with no more pattern consumed. So after the first pass, the greedy has consumed at least as much of `target` as the first piece of any valid decomposition; by induction it never needs more pieces than any decomposition. If a pass matches nothing, the current target character is absent from `source` entirely, so no subsequence of `source` can contain it and `-1` is correct.

## Complexity

- **Time:** `O(|source| * |target|)` in the worst case - each pass scans all of `source` and consumes at least one target character, so there are at most `|target|` passes. With both lengths 1000 this is about one million steps.
- **Space:** `O(1)` extra - two pointers and a counter.

## Edge cases

- `target == source`: one pass consumes everything, answer 1.
- A target character missing from `source`, e.g. `"d"` in `source = "abc"`: the next pass matches nothing, answer `-1`.
- `source = "a"`, `target = "aaa"`: one character per pass, answer 3.
- `source = "abc"`, `target = "abcbc"`: two passes (`"abc"` then `"bc"`).
- `source = "xyz"`, `target = "xzyxz"`: three passes (`"xz"`, `"y"`, `"xz"`).
- A pass that ends mid-target simply continues in the next pass - no state other than `j` needs to carry over.
