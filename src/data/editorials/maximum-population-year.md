Each person is alive during `[birth, death - 1]`, and we must return the earliest year with the largest number of people alive simultaneously. The years lie in a fixed range, 1950 to 2050, and there are at most 100 people. A per-year scan over all logs is only $101 \times n$ here, but the clean solution treats the input as range additions. The naive trap is counting the death year as alive (`[birth, death]` instead of `[birth, death)`), which shifts every population figure by one year.

## Approach

The reference uses a difference array over the 101 possible years:

1. Allocate `d[101]`, where index `y - 1950` represents year `y`.
2. For each `[birth, death]`, do `d[birth - 1950] += 1` and `d[death - 1950] -= 1`.
3. Sweep `i = 0..100` with a running sum `s += d[i]`; when `s > best`, record `best = s` and `bestYear = i`.
4. Return `bestYear + 1950`.

The `+1` at birth and `-1` at death make the prefix sum at year `y` count exactly the people with `birth <= y < death`. The strict `>` when updating the maximum keeps the first year attaining it.

```text
d = [0] * 101
for [birth, death] in logs:
    d[birth - 1950] += 1
    d[death - 1950] -= 1
s = best = 0
bestYear = 0
for i = 0 to 100:
    s += d[i]
    if s > best:
        best = s
        bestYear = i
return bestYear + 1950
```

Consider one person's contribution to the prefix sum at year `y`: it is 1 when `y` is at least their birth index and less than their death index, and 0 otherwise, because their `+1` and `-1` cancel from the death year onward. Summing over people, `s` after index `i` equals the population of year `1950 + i`. The sweep therefore examines every year, and the strict comparison keeps the earliest index among those with maximum population. The `-1` at the death index is what excludes the death year, matching the definition `[birth, death)`.

## Complexity

- **Time:** $O(n + 101) = O(n)$ - one pass over the logs and one over the fixed year range.
- **Space:** $O(101) = O(1)$.

## Edge cases

- One person: the birth year is returned.
- Disjoint lifetimes: the earliest birth wins among population-1 years.
- Overlapping lifetimes: the first year of maximum overlap wins, which can be a birth year but never a death year.
- `death = 2050`: the decrement lands on the last index, and 2050 is not counted as alive for that person.
- `birth = 1950`: index 0.
- Ties at the maximum: the earliest year is kept because updates require a strictly greater population.
