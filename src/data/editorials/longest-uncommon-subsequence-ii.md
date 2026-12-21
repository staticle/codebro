We get up to 50 strings of length at most 10 and want the length of the longest string that is a subsequence of exactly one of them. With such tiny strings, enumerating every subsequence is feasible, but the reference solution uses a sharper observation that avoids generation entirely.

## The key observation

The optimal uncommon subsequence can always be taken to be one of the input strings. If `u` is a subsequence of exactly one string `s`, then `u` is a subsequence of `s`, so `len(u) <= len(s)`. And `s` itself is uncommon: it is trivially a subsequence of itself, and if it were a subsequence of some other `t`, then `u` - being a subsequence of `s` - would also be a subsequence of `t`, contradicting that `u` is uncommon. So `s` is an uncommon subsequence at least as long as `u`.

That reduces the task to: for each string, decide whether it is a subsequence of any other string.

## Approach

For every string `s = strs[i]`, scan every `t = strs[j]` with `j != i` and test whether `s` is a subsequence of `t` with the greedy two-pointer scan: walk `t` left to right, advancing a pointer into `s` whenever the characters match; `s` is a subsequence iff the pointer consumed all of `s`.

- If some other `t` contains `s`, `s` is not uncommon; skip it.
- If no other string contains `s`, `s` is uncommon; update the answer with `len(s)`.
- Return the best length, or `-1` if nothing qualified.

```text
check(s, t):          # is s a subsequence of t?
    i = 0
    for j in 0..len(t)-1:
        if i < len(s) and s[i] == t[j]:
            i += 1
    return i == len(s)

ans = -1
for i, s in enumerate(strs):
    ok = true
    for j, t in enumerate(strs):
        if i != j and check(s, t):
            ok = false
            break
    if ok:
        ans = max(ans, len(s))
return ans
```

The greedy scan is exact because matching the earliest occurrence of the needed character can never hurt: it leaves the longest possible suffix of `t` for the rest of `s`.

Correctness: by the observation above, the answer is the maximum length over input strings that are subsequences of no other input string, and the loops compute exactly that maximum. Every string marked uncommon is genuinely uncommon (the inner loop found no container), and every skipped string is genuinely contained in another. Duplicates are handled automatically: a repeated string is a subsequence of its other copy and is discarded.

## Complexity

- **Time:** `O(n^2 * L)`, where `n` is the number of strings and `L` the maximum length - the subsequence check costs `O(L)` per pair. With `n <= 50` and `L <= 10` this is trivial.
- **Space:** `O(1)` beyond the input.

## Edge cases

- All strings identical: `-1`.
- `["aaa","aaa","aa"]`: the two `"aaa"` contain each other, and `"aa"` is contained in `"aaa"` - `-1`.
- `["aba","cdc","eae"]`: no string is a subsequence of another - `3`.
- A shorter word contained in a longer one is never the answer, even if it looks distinctive.
- Two distinct strings of the same length: neither is a subsequence of the other unless they are equal.
