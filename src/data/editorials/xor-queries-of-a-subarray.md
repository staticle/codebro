Given `arr` and up to 30,000 queries `[left, right]`, return the XOR of each range. Recomputing each range directly costs `O(n)` per query, up to about `9 * 10^8` operations - the naive trap. The structure to exploit is that XOR is associative and self-inverse: `x ^ x = 0`, so shared prefixes cancel.

## The key observation

Define `s[i] = arr[0] ^ ... ^ arr[i - 1]` with `s[0] = 0`. Then the XOR of `arr[left..right]` is `s[right + 1] ^ s[left]`: the prefix before `left` appears in both terms and cancels, leaving exactly the range.

## Approach

- Build `s` of length `n + 1`, starting at `0`, with `s[i] = s[i - 1] ^ arr[i - 1]`.
- For each query `[l, r]`, append `s[r + 1] ^ s[l]`.

```text
s = [0] * (n + 1)
for i = 1 to n:
    s[i] = s[i - 1] ^ arr[i - 1]
ans = []
for (l, r) in queries:
    ans.append(s[r + 1] ^ s[l])
return ans
```

By induction, `s[i]` is the XOR of the first `i` elements. For a query, `s[r + 1] ^ s[l]` expands to `(arr[0] ^ ... ^ arr[l-1]) ^ (arr[0] ^ ... ^ arr[r])`; every element before `l` occurs twice and cancels, leaving `arr[l] ^ ... ^ arr[r]`. The empty prefix `s[0] = 0` makes `l = 0` work without a special case.

## Complexity

- **Time:** `O(n + q)` - one pass to build the prefix array and constant work per query.
- **Space:** `O(n)` for the prefix array, plus the output.

## Edge cases

- `l == r`: the formula collapses to `s[l + 1] ^ s[l] = arr[l]`.
- `l == 0`: `s[0]` is zero, so the prefix cancels nothing.
- Full range `[0, n - 1]`: returns `s[n]`.
- Repeated identical queries: answered independently and consistently.
- Values up to `10^9`: XOR is bitwise, so there is no overflow concern.
- The input array is never modified.
