Given a decimal string `number` and a digit character `digit`, remove exactly one occurrence of `digit` so that the remaining string is as large as possible, and return it. `number` has up to 100 digits, so it must stay a string. The naive trap is a greedy guess - remove the first occurrence, or the last - because both are wrong in general: for `"1231"` and `digit = '1'`, removing the first gives `"231"` while removing the last gives `"123"`, and the first is larger. The reference solution avoids the guess entirely.

## Approach

Enumerate every occurrence of `digit` and keep the best result:

- Scan `number` left to right.
- When `number[i] == digit`, build the candidate `number[:i] + number[i + 1:]`.
- Keep the maximum candidate over all `i`.

The constraints guarantee at least one occurrence, so `best` is always set. Since every candidate is a string of the same length `n - 1`, comparing them as strings compares them as numbers: lexicographic order on equal-length digit strings is exactly numeric order (and the leading digit is never `0`, so there is no leading-zero subtlety).

```text
best = ""
for i, d in enumerate(number):
    if d == digit:
        candidate = number[0:i] + number[i+1:]
        if candidate > best:
            best = candidate
return best
```

The candidates are exactly all legal results: any legal result is obtained by deleting one occurrence of `digit` at some index, and every index with `number[i] == digit` produces exactly that result. Taking the maximum over a set that contains every legal result therefore returns the largest one. Equal-length comparison then guarantees that the string maximum is the numeric maximum, so no candidate with a larger numeric value is missed.

## Complexity

- **Time:** `O(n^2)` - up to `n` occurrences, each candidate costs `O(n)` to build and compare; `n <= 100` makes this trivial.
- **Space:** `O(n)` for the current candidate and the best result.

## Edge cases

- `digit` occurs once: the only candidate is returned.
- `"551"` with `digit = '5'`: both removals give `"51"`, and the maximum is unchanged.
- Removing the leading digit: `"1231"` with `digit = '1'` returns `"231"`.
- All characters equal to `digit`: `"555"` returns `"55"`.
- `digit` occurs only at the end: `"123"` with `digit = '3'` returns `"12"`.
- Ties produce identical strings, so which index wins does not matter.
