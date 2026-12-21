There are `n` types of cheese and two mice. Cheese `i` is worth `reward1[i]` to the first mouse and `reward2[i]` to the second, each cheese is eaten exactly once, and the first mouse must eat exactly `k` of them; maximize the total points. With `n` up to `10^5`, a DP over items and `k` is `O(nk)` and far too slow, and trying all `k`-subsets is worse. The naive greedy - give the first mouse the `k` cheeses with the largest `reward1` - is wrong, because it ignores what the second mouse would have earned on those same cheeses.

## The key observation

Start from the assignment where the second mouse eats everything, worth `sum(reward2)`. Moving cheese `i` to the first mouse changes the total by `d[i] = reward1[i] - reward2[i]`. The first mouse needs exactly `k` cheeses, so the problem reduces to picking the `k` values with the largest `d[i]`.

## Approach

- Compute the total as if the second mouse ate every cheese.
- Sort the indices by `reward1[i] - reward2[i]` in descending order.
- Give the first `k` indices in that order to the first mouse and the rest to the second.
- Sum `reward1` over the first group and `reward2` over the second, and return the total.

```text
idx = indices 0..n-1 sorted by reward1[i] - reward2[i], descending
ans = 0
for i in idx[0..k-1]:
    ans += reward1[i]
for i in idx[k..n-1]:
    ans += reward2[i]
return ans
```

For any assignment where the first mouse eats a set `S` of size `k`, the score is `sum(reward2) + sum(d[i] for i in S)`. Every size-`k` set has that sum at most the sum of the `k` largest `d` values, and the set chosen by the sort attains exactly that bound. So the computed score is optimal. Differences may be negative - when `k` is large the first mouse is forced to take cheeses it values less - but the top-`k` choice is still the best possible.

## Complexity

- **Time:** `O(n log n)` - dominated by sorting the indices.
- **Space:** `O(n)` - the index array.

## Edge cases

- `k = 0`: the second mouse eats everything, answer is `sum(reward2)`.
- `k = n`: the first mouse eats everything, answer is `sum(reward1)`.
- All differences negative: the first mouse still eats exactly `k`, taking the least bad ones.
- Tied differences: any order among equals gives the same total.
- `n = 1`: `k` is `0` or `1` and the single reward is returned.

