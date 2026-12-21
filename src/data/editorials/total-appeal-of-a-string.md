The appeal of a string is its number of distinct characters; return the sum of appeals over all substrings of `s`, with `|s|` up to 10^5. Enumerating substrings is `O(n^2)`, and counting distinct characters in each makes it worse - that is the naive trap. The way out is to stop looking at substrings as objects and instead count, for each character occurrence, how many substrings it contributes to.

## The key observation

Fix a position `i` with character `c` and let `prev` be the previous occurrence of `c` (`-1` if none). In a substring, this occurrence contributes `1` to the appeal exactly when it is the first `c` in that substring. That happens for substrings that start after `prev` and end at or after `i`: there are `(i - prev)` choices of start and `(n - i)` choices of end. Summing `(i - prev) * (n - i)` over all positions gives the total appeal directly.

The reference solution carries the same sum end by end. Let `t` be the total appeal of all substrings ending at the current index. A character `c` contributes to `t` once per substring ending here that contains it, i.e. `last[c] + 1` times (the number of valid starts). So `t = sum over seen c of (last[c] + 1)`. When `c` appears at `i`, only its term changes, from `last[c] + 1` to `i + 1`, a delta of `i - last[c]`.

## Approach

- Initialize `t = 0`, `ans = 0`, and `last[c] = -1` for all 26 letters.
- For each index `i` and character `c`: `t += i - last[c]`, then `ans += t`, then `last[c] = i`.
- Return `ans`.

```text
ans = 0
t = 0
last = [-1] * 26
for i, ch in enumerate(s):
    c = ch - 'a'
    t += i - last[c]
    ans += t
    last[c] = i
return ans
```

The invariant is that after processing `i`, `t` equals the sum of appeals of all substrings ending at `i`: a substring ending at `i` contains `c` iff it starts at or before `last[c]`, so `c` accounts for `last[c] + 1` of those substrings, and summing over `c` counts every substring once per distinct character it contains. The update preserves the invariant because only `c`'s term changes, by exactly `i - last[c]`. Since `ans` adds `t` at every index, it is the sum over all end positions, which is the total appeal of all substrings.

## Complexity

- **Time:** `O(n)` - one pass with constant work per character.
- **Space:** `O(1)` - a 26-entry array.

## Edge cases

- All distinct, like `"code"`: every character occurrence contributes `(i + 1)(n - i)`, giving `20`.
- All equal, like `"aaaa"`: each substring has appeal `1`, so the answer is `n(n+1)/2 = 10`.
- A single character: the answer is `1`.
- Adjacent repeats: the second occurrence only adds substrings that start between the two, which the `i - last[c]` delta captures exactly.
- First occurrence of a character: `last[c] = -1` makes the delta `i + 1`, the count of substrings starting at or before `i`.
