We want the largest $k$ such that `word` repeated $k$ times appears as a contiguous substring of `sequence`; if `word` never appears, the answer is 0. Both strings are at most 100 characters. The naive trap is counting occurrences of `word` in `sequence`: `"ab"` occurs twice in `"abxab"`, but no two copies are adjacent, so the true maximum is 1. A greedy scan that extends a run whenever another copy starts nearby can also trip over overlaps - `"aaaaa"` contains `"aa"` at four positions, but `"aaaa"` fits only once as a block, so the answer for `word = "aa"` is 2.

## Approach

Because repetition is monotone - if `word^k` is a substring then `word^(k-1)` is a prefix of it and also a substring - the feasible values of $k$ form a prefix $0, 1, \ldots, K$. So test $k$ from the largest possible value $\lfloor n/m \rfloor$ downward and return the first one that works; $k = 0$ always works because the empty string is a substring.

```text
maxRepeating(sequence, word):
    for k from floor(len(sequence)/len(word)) down to 1:
        if sequence contains word repeated k times:
            return k
    return 0
```

Monotonicity is what makes the descending scan correct: were some larger $k' > k$ feasible after $k$ failed, $k$ repetitions would be a prefix of $k'$ repetitions and would also be feasible - a contradiction. The scan therefore returns exactly the maximum, and 0 is returned when even a single copy is absent. The check itself is a plain substring test on a block of length $k \cdot m \le n$, so no alignment or boundary reasoning is needed: an occurrence of the block is precisely a place where $k$ adjacent copies fit.

## Complexity

- **Time:** at most $\lfloor n/m \rfloor + 1$ checks, each searching a pattern of length $\le n$ in a text of length $n$: $O(n^2/m)$ with linear-time substring search, and $O(n^3/m)$ under a naive matcher. Both are trivial for $n \le 100$.
- **Space:** $O(n)$ for the constructed repeated pattern.

## Edge cases

- `word` longer than `sequence`: the loop starts at 0 and the answer is 0.
- `word` absent: every check fails, return 0.
- `word == sequence`: answer 1.
- `word = "a"`, `sequence = "aaa"`: answer 3 - every character is a copy.
- Overlapping copies: `word = "aa"`, `sequence = "aaaaa"` gives 2, since `"aaaa"` fits but `"aaaaaa"` does not.
- Non-adjacent occurrences: `"abxab"` with `"ab"` gives 1, which occurrence-counting would get wrong.
