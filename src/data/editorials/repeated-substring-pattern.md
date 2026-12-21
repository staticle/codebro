Given a string `s`, decide whether it can be written as some substring `t` repeated two or more times: `s = t + t + ... + t`. The length bound is small enough that quadratic approaches almost pass, hiding the real point: the condition has a one-line characterization.

The naive trap is to try every unit length `d` dividing `n` and compare `s` against `s[:d] * (n // d)`. That is $O(n^2)$ in the worst case when the comparison is done slice by slice. A subtler trap is checking whether `s` occurs in `s + s` at offset `n`: that is trivially true for every string and proves nothing. The occurrence that matters is the one strictly between the two copies.

## The key observation

If `s = t^k` with `k >= 2`, then `s + s = t^(2k)` contains `s` starting at offset `|t|`, which is at most `n/2`, so that occurrence begins before offset `n`.

Conversely, suppose `s` occurs in `s + s` at some offset `p` with `0 < p < n`. Reading characters modulo `n`, this says `s[i] = s[(i + p) mod n]` for every `i` - rotating `s` by `p` leaves it unchanged. That rotation generates a subgroup of the cyclic group of order `n`; the orbits all have size `d = gcd(p, n)`, and `s` is constant on each orbit, so `s` is the prefix of length `d` repeated `n/d` times. Since `d <= p < n`, the repeat count `n/d` is at least 2.

So the test is exactly: does `s` occur in `s + s` at an offset in `(0, n)`?

## Approach

The reference leans on the language's string search:

- Build `doubled = s + s`.
- Find the first occurrence of `s` in `doubled` at offset `1` or later (Python's `index(s, 1)`; the Java version instead keeps the middle slice and asks `contains`).
- Return whether that offset is less than `n`.

An occurrence always exists at offset `n` (the second copy), so the search never fails and the comparison is always well defined.

```text
doubled = s + s
p = smallest index >= 1 with doubled[p : p + n] == s
return p < n
```

The Java variant drops the first and last character of `doubled` instead: the remaining string has length `2n - 2`, and `s` fits inside it exactly when an occurrence starts at an offset between `1` and `n - 1`.

The two directions above establish the equivalence: a repetition produces a middle occurrence, and a middle occurrence forces `s` to be invariant under a nontrivial rotation, which makes it a repetition of a block of length `gcd(p, n)`. Because the offset-`n` occurrence is always present, "the first occurrence at offset >= 1 is `< n`" is the same as "some occurrence lies in `(0, n)`".

## Complexity

- **Time:** `O(n)` with a linear-time substring search (KMP or Two-Way) over a string of length `2n`; a naive matcher degrades to `O(n^2)` in the worst case.
- **Space:** `O(n)` for the doubled string (the Java slice is another `O(n)`).

## Edge cases

- `n = 1`: `s` occurs at offset `1 = n`, so the answer is `false`.
- `"abab"`: occurs at offset `2 < 4` → `true`.
- `"aba"`: a middle occurrence would need period 2, but rotating by 2 gives `"aab"` → `false`.
- `"aaa"`: period 1 → `true` (`"a"` three times).
- `"ababab"`: period 2 (also 4) → `true`.
- A string of prime length is a repetition only if all characters are equal.
