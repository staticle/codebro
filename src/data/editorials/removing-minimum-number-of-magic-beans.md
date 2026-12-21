Each bag holds beans; beans may only be removed, and afterwards every non-empty bag must hold the same count. We want the fewest beans removed. With up to 10^5 bags and 10^5 beans per bag, the trap is assuming the target is the average or the minimum, or that only whole bags are emptied: bags above the target are trimmed, not emptied, so the cost is not just the sum of the small bags.

## The key observation

Fix a target `x`. A bag with fewer than `x` beans cannot be raised, so it must be emptied completely; a bag with at least `x` keeps exactly `x` and loses its surplus. The total removed is therefore `sum(beans) - x * (#bags with at least x)`. If `x` is not one of the bag counts, it can be raised to the next bag count: the same bags stay non-empty and each of them keeps more, so strictly fewer beans are removed. Hence an optimal target is always some `beans[i]`.

## Approach

- Sort `beans` and compute `s = sum(beans)`.
- For each index `i`, try `x = beans[i]`: bags `i..n-1` all have at least `x` and keep `x` each, while bags before `i` are emptied. Removed = `s - x * (n - i)`.
- Return the minimum.

```text
sort beans
s = sum(beans)
ans = s
for i = 0..n-1:
    ans = min(ans, s - beans[i] * (n - i))
return ans
```

For a fixed target the formula is exact: every bag below it contributes all its beans, every bag at or above it contributes its count minus `x`. For sorted beans and `x = beans[i]`, the number of bags at least `x` is `n - i`, giving `s - beans[i] * (n - i)`. Since some bag count is always optimal, evaluating all of them - and never needing more than the array - finds the global minimum. Emptying every bag is dominated by keeping the smallest bag's count, which removes at most as many beans, so the loop also covers it.

## Complexity

- **Time:** `O(n log n)` for the sort, then one linear pass.
- **Space:** `O(1)` extra beyond the sort's own storage.

## Edge cases

- One bag: keep it, answer 0.
- All bags equal: answer 0.
- Duplicate counts: only the first occurrence of a value minimizes the cost, and the minimum covers it.
- Target equal to the maximum: only the maximum bags survive; all others are emptied.
- A bag with a single bean: either kept as the target or emptied.

Note: I should double check that last bullet - if target is 1 and a bag has 1 bean, it's kept; if the target is larger, it's emptied. Fine.
