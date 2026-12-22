At most eight dishes share five ingredient types, and each dish may be cooked at most once. With $n \le 8$ there are only $2^n \le 256$ possible menus, so the whole search space is tiny. The trap is greediness: a dish with the best tastiness may eat ingredients that two better dishes need, and the satiety threshold couples the choice - a tasty menu that misses `limit` is worthless. Enumerating every subset and filtering is both simpler and exact.

## Approach

- For each mask in `0 .. (1 << n) - 1`, accumulate tastiness `a`, satiety `b`, and the five ingredient counters of the selected dishes.
- A mask is feasible when `b >= limit` and each counter is at most the matching `materials[j]`.
- Keep the largest `a` over feasible masks, starting from `-1` so an unreachable limit reports itself.

```text
ans = -1
for mask in 0 .. (1 << n) - 1:
    a = b = 0
    used = [0, 0, 0, 0, 0]
    for i in 0 .. n - 1:
        if mask has bit i:
            a += attribute[i][0]
            b += attribute[i][1]
            used += cookbooks[i]
    if b >= limit and a > ans and used[j] <= materials[j] for all j:
        ans = a
return ans
```

Every menu is a subset of the dishes and appears under exactly one mask, so the loop visits each feasible menu exactly once. For a visited mask the checks are precisely the problem's conditions: the satiety sum reaches `limit` and no ingredient is over-consumed (`<=`, since leftover ingredients are fine). Therefore `ans` ends as the maximum tastiness among feasible menus, or `-1` when none exists, which is the required fallback.

## Complexity

- **Time:** `O(2^n · n · 5)` - about $10^4$ operations at `n = 8`.
- **Space:** `O(5)` counters per mask, so `O(1)` beyond the input.

## Edge cases

- No menu reaches `limit`: returns `-1`, including the empty menu whose satiety is `0`.
- Exactly using up an ingredient: `<=` still accepts it.
- Dishes with zero ingredients: they only add attribute, and are still considered.
- `n = 1`: the two masks are "cook nothing" and "cook the dish".
- Several menus tie on tastiness: any of them yields the same answer.
