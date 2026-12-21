Three parallel arrays of length `n` describe `n` coupons: a code string, a business line, and an active flag. A coupon survives only if its code is non-empty and made solely of `[A-Za-z0-9_]`, its business line is one of `electronics`, `grocery`, `pharmacy` or `restaurant`, and it is active. The surviving codes must then be ordered by business line and, inside a line, lexicographically. With `n <= 100` and codes up to 100 characters, efficiency is irrelevant; the traps are all in the details - an empty code passes a naive "every character is allowed" check vacuously, an unknown business line must be rejected before sorting rather than sorted alongside the rest, and sorting the codes alone instead of the `(line, code)` pairs loses the association between a code and its line.

## Approach

- Write a `valid(code)` predicate: reject the empty string, then reject any character that is not a letter, digit or underscore.
- Build a set of the four allowed business lines and keep the indices `i` where `isActive[i]`, `businessLine[i]` is allowed, and `valid(code[i])` all hold.
- Sort the kept indices by the pair `(businessLine[i], code[i])`.
- Map the sorted indices back to `code[i]`.

Working with indices rather than with copied strings is what keeps each code paired with its line through the sort.

```text
allowed = {"electronics", "grocery", "pharmacy", "restaurant"}
idx = []
for i in 0 .. n-1:
    if isActive[i] and businessLine[i] in allowed and valid(code[i]):
        idx.push(i)
sort idx by (businessLine[i], code[i])
return [code[i] for i in idx]
```

A useful detail is that the four allowed names are already in the requested order when compared lexicographically: `electronics < grocery < pharmacy < restaurant`. Plain string comparison of the business lines therefore reproduces the required category order exactly, with no rank table needed. Within a line the secondary key is the code itself, compared by ordinary character codes, which is what "lexicographical" means to the judge.

The validity predicate accepts exactly the three conditions from the statement, so no invalid coupon reaches the sort. Sorting indices keeps each code attached to its own line, so the primary key really orders by category rather than by some unrelated string. The final mapping preserves the sorted order and emits exactly the codes of the valid coupons.

## Complexity

- **Time:** `O(n log n + L)` where `L` is the total length of all codes - validation scans each code once and the sort handles at most `n` indices.
- **Space:** `O(n)` for the index list and the returned array.

## Edge cases

- Empty code: invalid, even though it trivially contains only allowed characters.
- Code containing `@`, `-`, a space or any other punctuation: invalid.
- Inactive coupon: invalid regardless of how clean its code is.
- Unknown business line: invalid, and it never participates in the sort.
- No valid coupons: return an empty array.
- Two coupons with the same code but different lines: both are kept, ordered by line first.
- Codes differing in case sort by character code, so uppercase letters precede lowercase ones within a line.
