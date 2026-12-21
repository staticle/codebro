We may prepend characters to `s` to make it a palindrome, and want the shortest result. The optimal shape is forced: keep the longest prefix of `s` that is already a palindrome, and mirror the remaining suffix in front of it. The naive trap is testing each prefix for palindromicity in `O(n)` - with `n` up to `5 * 10^4` that is `O(n^2)` and too slow.

## The key observation

A string is a palindrome exactly when it equals its reverse. Comparing prefix and reversed-prefix hashes incrementally gives a cheap test: maintain the hash of `s[0..i]` read left to right and the hash of the same prefix read right to left, and remember the last index where they agree. That index is the longest palindromic prefix.

Use a polynomial hash with base `131` and modulus `10^9 + 7`: the forward value is `forward * base + v(c)`, the backward value is `backward + v(c) * power`, and `power` multiplies by `base` each step, where `v(c)` is the letter's position starting at 1.

## Approach

```text
base = 131, mod = 1e9+7
prefix = suffix = 0
power = 1
idx = 0
for i, c in enumerate(s):
    v = ord(c) - ord('a') + 1
    prefix = (prefix * base + v) % mod
    suffix = (suffix + v * power) % mod
    power = power * base % mod
    if prefix == suffix:
        idx = i + 1
if idx == n: return s
return reverse(s[idx:]) + s
```

The equality `prefix == suffix` means the prefix hashes the same in both directions. Keeping the last match yields the longest palindromic prefix, and mirroring everything after it is exactly the shortest completion.

The construction is correct because `reverse(t) + p + t` is invariant under reversal when `p` is: reversing gives `reverse(t) + reverse(p) + reverse(reverse(t)) = reverse(t) + p + t`. It is shortest because prepending `x` characters produces `reverse(s[n-x:]) + s`, which is a palindrome exactly when the prefix `s[0..n-x-1]` is one - so the fewest prepended characters come from the longest palindromic prefix. One caveat: hash equality can collide. The reference accepts that risk with a large prime modulus; a deterministic alternative is to run KMP on `s + '#' + reverse(s)` and take the longest border.

## Complexity

- **Time:** `O(n)` - one pass for hashing, one for reversing the suffix.
- **Space:** `O(n)` for the returned string (`O(1)` auxiliary).

## Edge cases

- `s = ""`: the loop never runs, `idx = 0 = n`, return `""`.
- `s` already a palindrome: `idx = n`, return `s` unchanged.
- All characters distinct, e.g. `"abcd"`: `idx = 1`, return `"dcbabcd"`.
- Repeated characters: every prefix is palindromic, so `idx = n`.
- A single character: already a palindrome, returned as is.
