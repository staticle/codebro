Every letter of `word` is distinct, and the eight keys `2`-`9` can each hold any number of letters: the first letter placed on a key costs one push, the second two pushes, the third three, and so on. The naive trap is to think the actual letters or their order matter, or to try to enumerate mappings - with distinct letters only the length `n` matters.

## The key observation

Across all keys there are exactly 8 slots that cost 1 push (the first letter on each key), 8 that cost 2, 8 that cost 3 and 8 that cost 4. A mapping assigns each of the `n` letters a distinct slot, and the total is the sum of the chosen costs. The cheapest possible multiset is therefore the `n` smallest values of $1^8, 2^8, 3^8, 4^8$: fill cost-1 slots first, then cost-2 slots, and so on. Since `n <= 26`, at most four levels are ever needed.

## Approach

The reference walks the levels: charge 8 letters at the current cost while at least 8 remain, then charge the remainder at the next cost.

```text
n = len(word)
ans = 0
cost = 1
while n >= 8:
    ans += 8 * cost
    n -= 8
    cost += 1
ans += n * cost
return ans
```

The exchange argument behind it: if two letters sit on slots of costs $c_1 < c_2$, swapping them leaves the total unchanged - only the multiset of costs matters. Any assignment uses at most 8 slots of cost 1, at most 8 of cost 2, and so on, so its total is at least the sum of the `n` smallest available costs, which is exactly what the loop computes. That bound is attained by placing letters greedily into the cheapest free slots, so it is the minimum.

## Complexity

- **Time:** $O(n)$ - at most four iterations, effectively $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- `n <= 8`: every letter costs one push, so the answer is `n`.
- `n = 26`: $8 + 16 + 24 + 8 = 56$.
- `n` a multiple of 8: the final remainder contributes nothing.
- Single letter: answer 1.
- All 26 letters: the last two share cost 4, which is still optimal because all cheaper slots are full.
