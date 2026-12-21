Given a string `s` and a budget `k`, where changing a character costs its cyclic alphabet distance to the target, return the lexicographically smallest string reachable with total cost at most `k`. With up to 100 characters and `k` up to 2000, searching over strings or running a DP over positions and budget is unnecessary: lexicographic order is decided left to right, so a greedy that spends the budget on the earliest positions is optimal. The naive traps are distributing the budget to optimize some global measure, or lowering the last character to `'a'` first while an earlier one could have been lowered.

## The key observation

At the first position where two candidate results differ, the one with the smaller character wins regardless of everything after it. So position 0 should become the smallest character we can afford, then position 1 with the remaining budget, and so on. Paying to increase a character is never useful - it makes that position larger and consumes budget - and because the cost of a given change is fixed, spending `d` here can only remove options later, which cannot outweigh an earlier improvement.

## Approach

Walk `i` from left to right. For the current character `c1`, try `c2` from `'a'` upward while `c2 < c1`, compute the cyclic distance `d = min(c1 - c2, 26 - c1 + c2)`, and take the first affordable one: assign it and subtract `d` from `k`. If nothing smaller is affordable, keep `c1` (distance zero). No change ever increases a character.

```text
for i in 0 .. n-1:
    c1 = s[i]
    for c2 in 'a' .. c1-1:
        d = min(c1 - c2, 26 - c1 + c2)
        if d <= k:
            s[i] = c2
            k -= d
            break
return s
```

The invariant is that after processing position `i`, the prefix `s[0..i]` is the lexicographically smallest prefix achievable by any string within the original budget. Suppose an optimal result `t` first differs from the greedy at `i`, agreeing before it. If `t[i] < s[i]` (the greedy value), then `t[i] < c1` and its cost is at most the budget remaining at `i` (the rest of `t` also has to fit), so the greedy would have found it affordable - contradiction. If `t[i] > s[i]`, the greedy is already smaller. Hence no reachable string beats the greedy at the first difference, and the greedy result is optimal.

## Complexity

- **Time:** `O(26 * n)` = `O(n)` - at most 26 checks per position.
- **Space:** `O(1)` beyond the mutable copy of the string (the Python reference builds a list of characters).

## Edge cases

- `k = 0`: nothing is affordable and the string is returned unchanged.
- A character already `'a'`: the inner loop is empty and no budget is spent.
- `'z'` with `k >= 1` becomes `'a'`, since the cyclic distance is 1.
- Leftover budget simply improves later positions; the greedy never wastes it.
- The distance is symmetric and wraps, so `'b'` is 1 away from `'z'` - the `26 - c1 + c2` term handles that.
- `k` can exceed the total needed to turn everything into `'a'`; the surplus is ignored.
