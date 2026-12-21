Given a pattern of `n` characters `I` (next digit larger) and `D` (next digit smaller), build the lexicographically smallest string of `n + 1` digits from `1` to `9`, each used at most once, matching every relation. The constraint `n <= 8` is the key: there are at most nine positions and nine digits, so the whole search space is at most `9!` leaves. The naive trap is a greedy that always picks the smallest digit satisfying the current relation - a run of `D`s can strand it, for example the first digit of `"D"` must be `2`, not `1`. Correctness needs backtracking.

## The key observation

Depth-first search that tries digits in increasing order at every position enumerates candidate strings in lexicographic order. The first complete assignment it reaches is therefore the smallest valid one, and no exhaustive scoring is needed. A prefix can be pruned as soon as it repeats a digit or violates the inequality against the previous digit, because no completion can repair it.

## Approach

- Keep `used[1..9]`, a buffer `t` of the digits chosen so far and a global `ans`.
- `dfs(u)` fills position `u`. If `ans` is already set, unwind immediately.
- If `u == n + 1`, join `t` into `ans` and return.
- Otherwise try each digit `i` from 1 to 9 that is not used. When `u > 0`, skip `i` if `pattern[u-1] == 'I'` and `t[-1] >= i`, or if `pattern[u-1] == 'D'` and `t[-1] <= i`.
- Mark `i`, append it, recurse, then unmark and pop.

```text
used = [false] * 10
t = []
ans = none

dfs(u):
    if ans is set: return
    if u == len(pattern) + 1:
        ans = join(t)
        return
    for i in 1 .. 9:
        if used[i]: continue
        if u > 0 and pattern[u-1] == 'I' and t[-1] >= i: continue
        if u > 0 and pattern[u-1] == 'D' and t[-1] <= i: continue
        used[i] = true; t.push(i)
        dfs(u + 1)
        used[i] = false; t.pop()
```

DFS explores the tree of prefixes in lexicographic order, and the pruning conditions reject exactly the prefixes that are already invalid - a repeated digit or a broken relation - none of which can be extended into a valid string. So leaves are reached in lexicographic order of the strings they spell, and the first leaf is the minimum. A solution always exists: any sequence of `n` inequalities can be satisfied by a permutation of `1..n+1`, and `n + 1 <= 9`.

## Complexity

- **Time:** `O(9!)` worst case for the search, with the join at a leaf costing `O(n)`; pruning makes the real count far smaller. Both are effectively constant for `n <= 8`.
- **Space:** `O(n)` for the recursion stack, the buffer and the used array.

## Edge cases

- All `D`, e.g. `"DDD"`: the answer is `"4321"` - the smallest descending run, not `"9876"`.
- All `I`: `"12345..."`, where the greedy value is correct.
- `"IIIDIDDD"`: `"123549876"`.
- `n = 1`: `"12"` for `I` and `"21"` for `D`.
- Digit `0` is never allowed, so there is no leading-zero case.
