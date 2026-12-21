Fruits are processed left to right: each goes into the leftmost still-empty basket whose capacity is at least its quantity, and fruits that find no such basket stay unplaced. With `n <= 100`, the naive trap is to sort baskets and fruits and match greedily by smallest fitting capacity - that is a different rule and can give a different placement than the one the statement fixes, which depends on the original basket order and the leftmost choice.

## The key observation

The placement rule is completely deterministic, and `n <= 100` means a direct simulation costs at most 10^4 basket checks. No multiset or priority queue is needed, and none would reproduce the "leftmost" requirement without extra bookkeeping.

## Approach

- Keep a `vis` array marking used baskets and a counter of placed fruits.
- For each fruit `x`, scan baskets from index 0 upward.
- The first basket with `not vis[i]` and `baskets[i] >= x` takes the fruit: mark it, increment the counter, and break.
- Return `n - placed`.

```text
vis = [False] * n
placed = 0
for x in fruits:
    for i in 0..n-1:
        if not vis[i] and baskets[i] >= x:
            vis[i] = True
            placed += 1
            break
return n - placed
```

Before fruit `x` is processed, `vis` marks exactly the baskets occupied by the earlier fruits, each of which was placed according to the rule. The inner scan takes the first available basket with enough capacity, which is precisely the leftmost available basket with capacity at least `x`. So every fruit that can be placed under the rules is placed exactly as required, and `n - placed` is the number of unplaced fruit types.

## Complexity

- **Time:** `O(n^2)` - each fruit scans at most `n` baskets.
- **Space:** `O(n)` for `vis`.

## Edge cases

- A big fruit can consume the only basket a later fruit could use - that is the rule, not a bug.
- Equal capacities: the leftmost free basket is taken first.
- `n = 1`.
- All fruits fit: answer 0.
- No fruit fits: answer `n`.
- Duplicate fruit quantities: each is processed independently.
