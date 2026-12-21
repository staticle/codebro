The input is a list of strings that must be joined in the given order into a loop. Each string may be kept or reversed, and the loop may then be cut at any character to produce a linear string. Among all orientation choices and all cut points, return the lexicographically largest result. The total length is at most 1000, so quadratic work over the final string is affordable, but enumerating $2^n$ orientations times every cut is not. The naive trap is to treat the orientation choice and the cut as independent search dimensions; a cut shows they are almost independent.

## The key observation

A cut falls inside exactly one string `s`. Every other string appears as a whole contiguous block. If a non-cut string were in its smaller orientation, flipping it would change the result at the first position where the two orientations differ - inside that block - and would increase the result. So every non-cut string should be its maximum of `s` and `reverse(s)`.

For the cut string the two pieces land at opposite ends of the result, so both orientations must be tried. Cutting `s` at `j` forward gives `s[j:] + rest + s[:j]`, while the same physical cut viewed in the reversed orientation gives `reverse(s[:j]) + rest + reverse(s[j:])`.

## Approach

1. Replace each `strs[i]` with `max(strs[i], reverse(strs[i]))`.
2. Initialize `ans` with the plain concatenation, which is the cut at a string boundary.
3. For each `i`, build `rest = strs[i+1:] + strs[:i]` - the loop read starting just after the cut string.
4. For each cut position `j` in `s = strs[i]`, set `a = s[j:]` and `b = s[:j]`, and update `ans` with both `a + rest + b` and `reverse(b) + rest + reverse(a)`.
5. Return `ans`.

```text
splitLoopedString(strs):
    for i in 0..strs.length-1:
        strs[i] = max(strs[i], reverse(strs[i]))
    ans = join(strs)
    for i in 0..strs.length-1:
        s = strs[i]
        rest = join(strs[i+1:]) + join(strs[:i])
        for j in 0..s.length-1:
            a = s[j:]
            b = s[:j]
            ans = max(ans, a + rest + b)
            ans = max(ans, reverse(b) + rest + reverse(a))
    return ans
```

Fix any orientation and cut, and let `i` be the string containing the cut. All other strings are whole blocks, and by the first-difference argument replacing any of them with its larger orientation cannot decrease the string, so an optimal solution exists in which every non-cut string is maximal. For that `i`, the loop over `j` tries every cut position, and the two expressions cover both orientations of `s`: the forward cut is `a + rest + b`, and reversing the entire loop reverses each block and yields `reverse(b) + rest + reverse(a)`. The candidate set therefore contains an optimal configuration, while every candidate is itself a legal loop and cut - so the maximum is exactly the answer.

## Complexity

- **Time:** `O(L^2)` where `L` is the total length. Building `rest` for each `i` costs `O(nL)`, and the `L` cut positions across all strings each build two strings of length `L`.
- **Space:** `O(L)` for `rest` and the candidate strings (slices allocate in the reference solution).

## Edge cases

- A single string: `rest` is empty, so the answer is the largest rotation of `max(s, reverse(s))` - for `"abc"` that is `"cba"`.
- One-character strings: only `j = 0` exists, and both expressions coincide.
- Palindromic strings: `max` keeps the string itself.
- A cut exactly at a string boundary: covered by `j = 0` of the next string and by the initial `ans`.
- Equal candidates: `max` keeps either; equal strings are indistinguishable.
