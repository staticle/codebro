Given `s`, find any length-2 substring that also occurs in `reverse(s)`. With `n <= 100` a brute-force comparison is fine, but the reference is a clean `O(n)` check. The usual wrong instinct is to look for palindromes - the shared substring does not have to read the same in both directions; it just has to appear in both strings.

## The key observation

A pair `(a, b)` occurs in `reverse(s)` exactly when `(b, a)` occurs in `s`: reversing turns every adjacent pair around. So the question is whether some adjacent pair of `s` has its reverse also adjacent somewhere in `s`. In particular any doubled letter `aa` qualifies, and for distinct letters both `ab` and `ba` must appear.

## Approach

Collect the reversed adjacent pairs of `s` into a set, then scan `s`'s pairs and return true on the first hit. The C++ reference stores pairs in a 26x26 boolean matrix: scanning left to right it sets `st[s[i+1]][s[i]]` (the reversed order), then checks `st[s[i]][s[i+1]]`.

```text
seen = set()
for i in 0 .. n-2:
    seen.add((s[i+1], s[i]))
for i in 0 .. n-2:
    if (s[i], s[i+1]) in seen:
        return True
return False
```

Why correct: `(s[i], s[i+1])` is in `seen` iff `(s[i+1], s[i])` is adjacent in `s` iff `(s[i], s[i+1])` is adjacent in `reverse(s)`. So each hit is a witness substring, and if no pair hits, no length-2 substring of `s` appears in the reverse. The scan is complete, so the answer is exact.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(1)` - at most `26^2 = 676` pairs (a fixed boolean matrix in C++).

## Edge cases

- `n = 1`: no pairs, `false`.
- `"aa"`: `true` - a doubled letter is its own reverse.
- `"ab"`: `false` - `"ab"` does not occur in `"ba"`.
- `"abcba"`: `true` - the string equals its own reverse.
- `"leetcode"`: `true` via `"ee"`.
- `"abcd"`: `false` - all letters distinct, so no pair repeats reversed.
