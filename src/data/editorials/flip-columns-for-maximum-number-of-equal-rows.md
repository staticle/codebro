A binary matrix can have any of its columns flipped, and the goal is the largest number of rows that become all equal (all zeros or all ones) after one common set of flips. With `n` up to 300, trying all `2^n` flip subsets is hopeless. The useful observation is that flipping columns applies the same XOR mask to every row, so only the relative pattern of a row matters.

## The key observation

Fix a flip mask `F`. Row `r` becomes constant exactly when `r XOR F` is all zeros or all ones, i.e. when `F` is `r` or the complement of `r`. Two rows `r` and `s` can therefore be made constant at the same time exactly when `r == s` or `r == complement(s)`: then `r XOR s` is all zeros or all ones, and choosing `F = r` works for both. Rows in different such classes cannot be satisfied together.

So the problem reduces to grouping rows into classes `{r, complement(r)}` and taking the largest class.

## Approach

Normalize every row so that both members of a class map to the same key: if the row starts with `0`, keep it; if it starts with `1`, complement every bit. The key always starts with `0`. Count how often each key occurs with a hash map and return the maximum count.

```text
counts = empty map
for each row in matrix:
    if row[0] == 0:
        key = row
    else:
        key = [1 - x for x in row]
    counts[key] += 1
return max(counts.values())
```

Rows that are equal or complementary produce the same normalized key, and no other pair does: if two rows normalize to the same key, they are equal (both started with 0) or one is the complement of the other (one started with 0, the other with 1). The count for a key is exactly the size of its class. Choosing the flip mask equal to that key makes every row in the class constant - rows equal to the key become all zeros, their complements become all ones - so the maximum count is achievable. It is also an upper bound, because a single mask can only satisfy rows from one class.

## Complexity

- **Time:** `O(m * n)` - each row is normalized and hashed in linear time.
- **Space:** `O(m * n)` for the stored keys (up to `m` keys of length `n`).

## Edge cases

- A single row, or a single cell: returns `1`.
- All rows identical: every row can be made equal, returns `m`.
- All rows pairwise complementary: also returns `m`.
- One column (`n = 1`): flipping it or not makes every row constant, returns `m`.
- Rows that agree in some columns but differ in a non-complementary pattern: they land in different classes and are not counted together.
