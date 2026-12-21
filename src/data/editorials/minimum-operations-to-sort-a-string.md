You are given a lowercase string `s` (`|s| <= 10^5`). One operation picks any substring that is **not** the entire string and sorts it in non-descending order. Return the minimum number of operations to make `s` sorted, or -1 if impossible. The naive trap is to search the space of operation sequences: there are `O(n^2)` substrings and the state space explodes, so no BFS or simulation works at this scale.

## The key observation

The answer depends only on where the global minimum and maximum characters sit. If `s` is already sorted the answer is 0. If `s[0]` is the minimum, sorting the suffix `s[1:]` (a proper substring) leaves the anchored first character in place and sorts everything after it; symmetrically for `s[-1]` and the maximum. If the minimum or maximum is buried in the interior, one sort pulls it to a boundary and a second sort restores the order between the two halves. Otherwise - the only leftover configuration is the maximum at the front and the minimum at the end - three sorts always finish the job. A length-2 unsorted string is the sole impossible case: its only proper substrings are single characters.

## Approach

1. If `s` is non-descending, return 0.
2. If `len(s) == 2`, return -1.
3. If `s[0] == min(s)` or `s[-1] == max(s)`, return 1.
4. If any character of `s[1:-1]` equals `min(s)` or `max(s)`, return 2.
5. Otherwise return 3.

```text
minOperations(s):
    if s is non-descending:
        return 0
    if len(s) == 2:
        return -1
    mn = min(s); mx = max(s)
    if s[0] == mn or s[-1] == mx:
        return 1
    if any(c == mn or c == mx for c in s[1:-1]):
        return 2
    return 3
```

Each branch is both achievable and necessary: the endpoint test is exactly when one sort suffices, the interior test is exactly when one sort is not enough but two are, and the fallback configuration genuinely needs three (sorting the suffix, then the prefix, then the suffix again sorts any string whose maximum leads and minimum trails). The length-2 case is impossible because the only allowed substring is a single character, which cannot swap two mismatched letters.

## Complexity

- **Time:** `O(n)` - one pass for sortedness, one for the min and max, one for the interior scan.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Already sorted: 0.
- `n == 1`: sorted, 0.
- `n == 2` and unsorted: -1.
- All characters equal: sorted, 0.
- Minimum at the first position or maximum at the last: 1, even if an extreme is also buried inside.
- Maximum at the front and minimum at the end with no interior extreme: 3.