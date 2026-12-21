You must process the questions in order. Solving question `i` earns `points_i` but makes the next `brainpower_i` questions unavailable; skipping moves on to the next one. Return the maximum points. With `n` up to `10^5`, enumerating solve/skip subsets is `2^n`. The trap is that the next available index after solving depends only on the current index, so the suffix problem repeats and the exponential tree collapses into `n` overlapping states.

## Approach

Define `best(i)` as the maximum points obtainable from questions `i .. n-1`:

- Solve `i`: gain `points_i` and continue at `i + brainpower_i + 1`.
- Skip `i`: continue at `i + 1`.

`best(i)` is the larger of the two, and `best(i) = 0` once `i >= n`. The reference implements exactly this recurrence with memoization - `@cache` in Python, a `Long[]` table in Java - so each index is computed once. The answer is `best(0)`.

```text
best(i):
    if i >= n: return 0
    if best[i] is known: return best[i]
    p, b = questions[i]
    best[i] = max(p + best(i + b + 1), best(i + 1))
    return best[i]
return best(0)
```

The invariant is that `best(i)` returns the true optimum for the suffix starting at `i`. Prove it by induction on `n - i`: any plan for the suffix must either solve `i` or skip it. If it solves `i`, the remaining plan starts no earlier than `i + b + 1`, and by induction it earns at most `best(i + b + 1)`, so the plan earns at most `p + best(i + b + 1)`. If it skips, it earns at most `best(i + 1)`. Both bounds are attainable by the corresponding branch, so the maximum is exact. Memoization only reuses values already proven equal to the optimum, so it does not change the result.

## Complexity

- **Time:** `O(n)` - each of the `n` indices is computed once with `O(1)` work.
- **Space:** `O(n)` for the memo table, plus `O(n)` recursion depth in the worst case (a chain of skips).

## Edge cases

- One question: the answer is its points.
- `brainpower_i` larger than the remaining length: `i + b + 1 >= n`, and the solve branch simply ends.
- Large totals: `10^5` questions times `10^5` points reaches `10^10`, so typed languages need 64-bit arithmetic - the Java reference stores the memo and result in `long`.
- All questions equal: the DP still weighs both branches at every index.
- Memoization is essential; without it the solve/skip tree is exponential.
