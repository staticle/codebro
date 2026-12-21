Each person who is "it" (a `1`) may catch at most one person who is not "it" (a `0`), and only within `dist` indices. This is a matching between two sets of positions on a line. Checking every catcher against every candidate target is `O(n^2)` - 10^10 pairs at the limit - and arbitrary pairing is not obviously optimal, because a catcher that grabs a far target can strand a near one. The rule that makes the greedy provably optimal is leftmost-first: serve the leftmost still-available target with the leftmost catcher that can reach it.

## Approach

Sweep the array once with a pointer `j` to the leftmost person not yet ruled out as a target.

- For each index `i` where `team[i] == 1`, advance `j` while `j < n` and either `team[j] == 1` (a catcher is not a target) or `i - j > dist` (target `j` is too far left).
- If `j < n` and `abs(i - j) <= dist`, pair `i` with `j`: increment the answer and `j`.
- Return the answer.

```text
ans = 0
j = 0
for i in 0 .. n-1:
    if team[i] == 1:
        while j < n and (team[j] == 1 or i - j > dist):
            j += 1
        if j < n and abs(i - j) <= dist:
            ans += 1
            j += 1
return ans
```

When `i - j > dist`, target `j` is out of range of `i`, and every later catcher sits even further right, so `j` can never be caught by anyone and is safely discarded forever. Catchers skipped at `j` are not lost - the outer loop reaches them later. If `j` is in range, it is the leftmost available target, and an exchange argument shows pairing it with `i` is safe: in any optimal matching, either `i` is paired with some `k >= j` - swap its partner to `j`, which is reachable - or `i` is free while `j` is unmatched or paired with `i' >= i`, in which case pairing `i` with `j` keeps the same cardinality. Applying this to each catcher in turn yields an optimal matching, so `ans` is maximal.

## Complexity

- **Time:** `O(n)` - `i` and `j` each move forward monotonically.
- **Space:** `O(1)` extra.

## Edge cases

- No catchers, or no non-catchers: answer 0.
- All ones or all zeros: the pointer scan handles both without special cases.
- `dist` at least `n`: every catcher can reach every target, so the answer is the smaller of the two counts.
- A target far to the left of every catcher: discarded by the `i - j > dist` condition.
- `team = [0, 1, 0]`, `dist = 1`: the catcher at 1 takes the target at 0, answer 1.
- Several catchers competing for one target: only one scores, because `j` advances after each catch.
