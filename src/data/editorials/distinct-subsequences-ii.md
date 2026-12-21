Count the distinct non-empty subsequences of a string of length up to 2000, modulo $10^9 + 7$. The naive approach - generate all $2^n$ subsequences and put them in a set - is exponential in both time and memory. A plain "each character doubles the count" recurrence is also wrong, because repeated characters create the same subsequence in several ways.

## Approach

Track subsequences by their last character. Let `f[c]` be the number of distinct non-empty subsequences of the prefix processed so far that end with letter `c`. For a new character `c`:

```text
f = [0] * 26
for c in s:
    f[c] = (1 + sum(f)) % (10^9 + 7)
return sum(f) % (10^9 + 7)
```

The `1` is the one-character subsequence `"c"`. For every existing distinct subsequence `t` - including the empty one - `t + c` is another distinct subsequence ending in `c`, and appending the same character to different `t`s gives different results. Assigning rather than adding is the crucial step: the old `f[c]` is already part of `sum(f)`, so its subsequences are re-created by appending `c`, and overwriting discards the duplicates.

## Correctness

Invariant: after processing a prefix, `f[c]` equals the number of distinct non-empty subsequences of that prefix ending in `c`. Any non-empty subsequence ending in `c` either is `"c"` or has a prefix `t` that is a subsequence of the earlier text, so it appears in `{ "c" } ∪ { t + c }`. That set is exactly what the update computes, and its size is `1 + sum(f)` because the map `t -> t + c` is injective and `"c"` is not of that form for non-empty `t`. Distinct last characters mean the sets counted by different `f[c]` are disjoint, so summing them counts each distinct subsequence once.

## Complexity

- **Time:** `O(26 n) = O(n)` - each character does one constant-size sum over 26 entries.
- **Space:** `O(26) = O(1)` - one array regardless of string length.

## Edge cases

- Single character: `f` has one entry `1`, answer `1`.
- All identical characters, e.g. `"aaa"`: each update sets the same slot to `1, 2, 3`, answer `3`.
- All distinct characters, e.g. `"abc"`: answer $2^3 - 1 = 7$.
- Repeated pattern `"aba"`: answer `6` (`"a"`, `"b"`, `"ab"`, `"aa"`, `"ba"`, `"aba"`).
- Letters not present stay zero and contribute nothing.
- The modulus is applied at each update; the empty subsequence is never included because each `f[c]` counts only non-empty ones.
- Long strings: the count is reduced every step, so it never overflows.
