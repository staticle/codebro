Count the distinct three-digit even numbers that can be built from `digits`, using each copy at most once and with no leading zero. There are at most 10 digits. The naive trap is to count ordered index permutations directly: repeated digit values produce the same number many times (`[2, 2, 2]` forms only `222`), and it is easy to forget that the units digit must be even while the hundreds digit must be non-zero.

## The key observation

With at most 10 digits, trying every ordered triple of distinct indices is at most 1000 attempts, and inserting each resulting number into a set removes all duplicates caused by repeated digit values.

## Approach

- Create an empty set `seen`.
- For every index `i` used as the units digit, skipping odd `digits[i]`:
  - for every index `j != i` as the tens digit:
    - for every index `k` different from both as the hundreds digit, skipping `digits[k] == 0`:
      - insert `100 * digits[k] + 10 * digits[j] + digits[i]`.
- Return the size of the set.

```text
seen = empty set
for i, a in enumerate(digits):
    if a is odd: continue
    for j, b in enumerate(digits):
        if j == i: continue
        for k, c in enumerate(digits):
            if k == i or k == j or c == 0: continue
            seen.add(100 * c + 10 * b + a)
return len(seen)
```

Every number inserted is valid: the units digit is even, the hundreds digit is non-zero, and the three indices are distinct, so no digit copy is used twice. Conversely, any valid number has an even units digit, a non-zero hundreds digit, and three distinct positions, so the loops generate it from the indices holding its digits. The set therefore contains exactly the valid numbers and its size is the required count.

## Complexity

- **Time:** `O(n^3)` - at most 1000 index triples.
- **Space:** `O(n^3)` for the set, though it holds at most 450 numbers (9 hundreds digits x 10 tens digits x 5 even units digits).

## Edge cases

- No even digit: 0.
- `[2, 2, 2]`: 1 (`222`).
- `[0, 0, 0]`: 0, because the hundreds digit would be zero.
- Zero used only as tens or units, e.g. `[0, 2, 4]`.
- Repeated digits mixed with distinct ones.
- Exactly three digits: at most one number.
