Given a string `s`, rebuild it by repeatedly appending the smallest remaining character, then the smallest remaining character greater than the last appended one, and so on upward; when nothing larger remains, append the largest remaining character, then the largest remaining character smaller than the last appended one, and so on downward; repeat the whole cycle until `s` is empty. With `s` up to 500 characters over a 26-letter alphabet, the naive trap is maintaining a sorted list and searching for the next greater or smaller character at every step - `O(n^2)` work with awkward bookkeeping at the boundaries.

## The key observation

One ascending sweep visits the letters `a` to `z`, appending each one that still has occurrences left, at most one per letter per sweep; the descending sweep does the same from `z` down to `a`. That is exactly steps 1-6 of the process, so the whole algorithm is: repeat the two sweeps until every count is zero. Counts are all the state needed.

## Approach

The reference solution counts occurrences of each letter, then generates output:

- Build `cnt[26]` from `s`.
- While the output is shorter than `s`: loop `i` from 0 to 25 and, if `cnt[i] > 0`, append letter `i` and decrement; then loop `i` from 25 down to 0 doing the same.

```text
cnt = counts of s
ans = []
while len(ans) < len(s):
    for i in 0..25:
        if cnt[i] > 0:
            ans.append('a' + i); cnt[i] -= 1
    for i in 25..0:
        if cnt[i] > 0:
            ans.append('a' + i); cnt[i] -= 1
return join(ans)
```

The invariant is that after any number of full cycles, `ans` equals the prefix produced by the described process applied to the consumed letters, and `cnt` holds the unconsumed remainder. The ascending sweep appends the smallest remaining letter, then repeatedly the smallest letter greater than the previous append, stopping when none is left - precisely steps 1-3. The descending sweep is the mirror image for steps 4-6. Since a letter is appended only when its count is positive and every appended character matches the multiset, the final string is a permutation of `s`, and the loop ends exactly when all counts are zero.

## Complexity

- **Time:** `O(26 * passes + n)` where each pass is two sweeps of 52 iterations. A pass consumes each still-present letter at least once (twice when both sweeps see it), so `passes <= max count <= n`, giving `O(26 * n)`, i.e. linear for a fixed alphabet.
- **Space:** `O(n)` for the output plus `O(26)` for the counts.

## Edge cases

- A single character returns itself.
- All identical characters are consumed two per pass, still producing the same character repeated.
- Already sorted or reverse-sorted inputs are handled by the same sweeps - no special casing.
- Letters that run out mid-sweep are simply skipped by the `cnt[i] > 0` test.
- Any valid output order is accepted; the sweep order is deterministic.
