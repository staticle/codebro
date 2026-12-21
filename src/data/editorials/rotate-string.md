Given strings `s` and `goal` of lowercase letters, decide whether some number of left shifts turns `s` into `goal`, where one shift moves the first character to the end. With lengths up to 100, trying every shift is cheap, but the reference is a one-liner worth understanding: `goal` must be a substring of `s + s`.

The naive trap is checking that logic without the length guard - `goal` shorter than `s` could appear inside `s + s` while not being a rotation.

## The key observation

Doubling `s` lists every rotation as a contiguous window. If `s` has length $n$, then

```text
s + s = s[0..n-1] s[0..n-1]
```

and the length-$n$ window starting at offset $k$ is `s[k..n-1] + s[0..k-1]`, which is exactly `s` after $k$ shifts. Conversely every length-$n$ window of `s + s` is such a rotation. So rotations of `s` and length-$n$ substrings of `s + s` are the same set.

## Approach

1. If `len(s) != len(goal)`, return false.
2. Otherwise search for `goal` inside `s + s`, using the language's native search: `in` in `python3`/`ruby`, `strstr` in `cpp`, `strings.Contains` in `go`.
3. Return whether the search succeeded.

```text
if len(s) != len(goal): return false
return goal occurs in s + s
```

The length check is what makes the membership test exact rather than merely necessary. With equal lengths, a match of `goal` in `s + s` sits at some offset $k \in [0, n]$, and its content is a rotation (offset $n$ repeats offset 0). Without it, `goal = "a"` would match inside `s = "ba"` even though lengths differ and no shift changes a string's length. When the lengths are equal, a match exists if and only if `goal` is a rotation, which is exactly what the function must decide.

## Complexity

- **Time:** $O(n)$ with an efficient substring search (the standard library implementations use linear-time algorithms); a naive search is $O(n^2)$ worst case, which is still trivial at $n \le 100$.
- **Space:** $O(n)$ for the concatenated string `s + s`.

## Edge cases

- Different lengths: rejected immediately, even if one contains the other.
- `s == goal`: accepted, corresponding to zero shifts.
- Highly repetitive strings such as `"abab"` and `"baba"`: the doubled string contains every rotation, including overlapping ones.
- `n = 1`: `s + s` is two copies of the character, so `goal` must be that same character.
- `goal` not a rotation but still a substring of `s + s` at a different alignment: with equal lengths, every matching window is a rotation, so this cannot produce a false positive.
