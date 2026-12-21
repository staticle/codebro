Choose exactly one number from each of the `m` sorted rows, sum them, and return the `k`-th smallest possible sum. The decisive constraint is `k <= 200`, not the number of choices, which can be $40^{40}$. The naive trap is enumerating combinations, or binary-searching the answer while counting sums - far more machinery than needed. Keeping only the `k` best partial sums after each row is enough.

## The key observation

After some rows are processed, only the `k` smallest partial sums can matter: a partial sum outside that set can only produce totals that are at least as large as those made from a smaller partial sum plus the same next element. The same holds inside a row - an element past the row's first `k` cannot appear in a `k`-th smallest total, because that row alone offers `k` smaller-or-equal choices.

## Approach

1. Start with `pre = [0]`.
2. For each row `cur`, form every sum `a + b` with `a` in `pre` (at most `k` values) and `b` in the first `k` elements of `cur` (at most `k` values).
3. Sort those sums and keep the first `k` as the new `pre`.
4. After the last row, `pre[-1]` is the answer.

```text
pre = [0]
for cur in mat:
    sums = []
    for a in pre:
        for b in cur[0 .. min(k, len(cur)) - 1]:
            sums.append(a + b)
    sort(sums)
    pre = first k elements of sums
return pre[-1]
```

Invariant: after rows `0..r`, `pre` is the sorted list of the `k` smallest sums obtainable by picking one element from each of those rows, duplicates kept because different choices with equal sums count separately. For the extension, any excluded pair has `b` beyond the row's first `k` (since `pre` was already capped at `k`), so there are `k` row elements `b' <= b` giving `k` included sums no larger than it. Hence every excluded sum is at least the `k`-th smallest included sum, while the included sums already provide `k` candidates, so the `k`-th smallest overall is unchanged by the truncation. Sorting plus cutting computes exactly the new invariant. By induction, after the last row `pre[-1]` is the `k`-th smallest total.

## Complexity

- **Time:** `O(m * k^2 log k)` - at most `k^2` sums per row, sorted each time.
- **Space:** `O(k^2)` transiently for the sums, `O(k)` for `pre` itself.

## Edge cases

- `k = 1`: each step keeps the minimum, so the answer is the sum of each row's first element.
- One row: the `k`-th smallest element, since `k <= n` is guaranteed.
- A row shorter than `k`: `cur[:k]` is the whole row.
- Rows of length 1: exactly one sum per row, `pre` stays a single element.
- Duplicate values in a row: equal sums are kept as separate entries, matching the count of distinct choices.
- Early rows with `n < k` produce fewer than `k` sums; `pre[-1]` is still the largest, and later rows fill the list up.
