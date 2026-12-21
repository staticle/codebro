Choose `k` distinct candies from `price`. The tastiness of a basket is the smallest absolute difference between any two chosen prices, and we want the maximum possible tastiness. With $k \le price.length \le 10^5$, enumerating baskets is impossible; the prices also reach $10^9$, so the answer is not something to search one by one naively.

## The key observation

Sort the chosen prices. The smallest pairwise difference is then the smallest gap between adjacent chosen prices: any non-adjacent pair has a difference equal to the sum of the gaps between it, which is at least each individual gap.

This turns the problem into a decision question: can we choose `k` sorted prices with every consecutive gap at least `x`? That predicate is monotone - if it is possible for `x`, it is possible for every smaller value - so binary search on `x` works. The answer lies between `0` and `max(price) - min(price)`.

## Approach

Sort `price` in place. For a candidate `x`, greedily scan from the smallest price:

- Keep the last chosen price `pre`, initially `-x`, so the first price is always selectable.
- If `cur - pre >= x`, take `cur`, set `pre = cur`, and increment the count.
- Succeed if at least `k` prices were taken.

The binary search uses an upper middle `mid = (l + r + 1) >> 1`. If `check(mid)` succeeds, `l = mid`; otherwise `r = mid - 1`. This keeps the largest feasible value and terminates with `l == r`.

```text
sort(price)
check(x):
    cnt = 0
    pre = -x
    for cur in price:
        if cur - pre >= x:
            pre = cur
            cnt += 1
    return cnt >= k

l = 0, r = price[-1] - price[0]
while l < r:
    mid = (l + r + 1) >> 1
    if check(mid): l = mid
    else: r = mid - 1
return l
```

The greedy check is correct because taking the earliest compatible price leaves the largest possible room for later choices. More formally, after $t$ choices its last selected price is no larger than the $t$-th price of any feasible selection; choosing earlier can only make the next gap easier to satisfy. Thus if any `k`-subset works, the greedy scan also reaches `k`. Binary search is valid because feasibility is monotone, and upper-middle rounding avoids an infinite loop when `l` and `r` differ by one.

## Complexity

- **Time:** $O(n \log n + n \log(\max price))$ - sorting, then $O(n)$ per binary-search step.
- **Space:** $O(1)$ beyond the input and the sort's internal storage.

## Edge cases

- All prices equal: `r = 0`, and the answer is `0`.
- `k = 2`: the best pair is adjacent in sorted order, and the search finds the maximum adjacent gap.
- `k = n`: every candy must be used, so the answer is the minimum adjacent gap of the sorted array.
- Duplicate prices: gaps of zero are only acceptable when the candidate `x` is zero; the greedy scan naturally skips duplicates for positive `x`.
- A single distinct large gap surrounded by equal prices: the search still returns the largest feasible uniform separation.
