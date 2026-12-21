Can you swap exactly two letters of `s`, at distinct indices, to obtain `goal`? Return a boolean. The naive trap is trying all `O(n^2)` swaps and comparing strings, which is `O(n^3)` at `n = 2 * 10^4`; a subtler trap is checking only that exactly two positions differ, which mishandles `s == goal`, where the swap must exchange two equal letters.

## The key observation

A single swap changes at most two positions, and only those two. So the mismatching positions between `s` and `goal` decide everything: with more than two, one swap cannot fix them; with exactly two, say `i` and `j`, a swap fixes both only if `s[i] == goal[j]` and `s[j] == goal[i]`, which follows from equal letter multisets; with zero mismatches, any swap is legal but must leave the string unchanged, which requires a letter occurring at least twice.

## Approach

- If the lengths differ, return false.
- Count letters of both strings; if the multisets differ, return false - no swap changes the multiset.
- Count positions where `s[i] != goal[i]`.
- Return `diff == 2`, or `diff == 0` and some letter count exceeds one.

```text
if len(s) != len(goal):
    return false
if multiset(s) != multiset(goal):
    return false
diff = count of i where s[i] != goal[i]
return diff == 2 or (diff == 0 and max count of any letter in s > 1)
```

The multiset check is necessary because a swap only permutes letters. Given equal multisets, `diff` cannot be 1: if exactly one position differed, the remaining letters of both strings would already match, forcing `s[i] == goal[i]` there as well. For `diff == 2` at `i` and `j`, multiset equality forces `s[i] == goal[j]` and `s[j] == goal[i]`, so swapping `i` and `j` produces `goal`. For `diff == 0`, `s` already equals `goal`, and the only swap preserving that exchanges two equal letters, possible exactly when a letter repeats. For `diff > 2`, one swap cannot repair more than two positions. These cases cover every possibility, so the predicate is exact.

## Complexity

- **Time:** `O(n)` - one pass to count, one to compare.
- **Space:** `O(1)` with a fixed 26-slot alphabet table, or `O(n)` with hash maps.

## Edge cases

- `s = "ab", goal = "ba"`: two mismatches, true.
- `s = "ab", goal = "ab"`: no mismatch and all letters distinct, false.
- `s = "aa", goal = "aa"`: no mismatch but `a` repeats, true.
- Different lengths: false before any counting.
- Same letters, four mismatches (`"abcd"` versus `"badc"`): false, one swap fixes at most two positions.
- `n = 1`: always false - there is no second index to swap with.
