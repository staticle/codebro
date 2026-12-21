Start with 1 unit of `initialCurrency`, convert any number of times on day 1, then any number of times on day 2, and maximize the amount of `initialCurrency` at the end. Each pair converts both ways at `r` and `1/r`, and each day's graph is guaranteed to be a forest with consistent rates. With at most ten pairs per day, the trap is enumerating conversion sequences or greedily chasing the best rate: you may want to end day 1 on an intermediate currency and convert back on day 2, as in the NGN example where 9 on day 1 and 1/6 on day 2 gives 1.5.

## The key observation

In a forest there is exactly one simple path between two currencies, so the conversion rate from `initialCurrency` to any currency `c` is uniquely determined: multiply the edge rates along that path, using `1/r` when traversing an edge backwards. Walking back and forth cancels, so no sequence beats that value. If `d1[c]` is how much `c` you can hold after day 1 and `d2[c]` is how much `c` equals 1 `initialCurrency` on day 2, ending day 2 with `initialCurrency` is worth `d1[c] / d2[c]`. Maximize over currencies reachable on both days.

## Approach

- Build one undirected graph per day, with `a -> b` at `r` and `b -> a` at `1/r`.
- DFS from `initialCurrency` carrying the accumulated rate, recording `d[c]` the first time each currency is seen (the graph is acyclic, so no revisits are needed).
- Do this for both days, then take the maximum of `d1.get(c, 0) / d2[c]` over all `c` in `d2`.

```text
build(pairs, rates):
    g = undirected conversion graph
    d = {}
    dfs(initial, 1.0):
        d[node] = value
        for (next, r) in g[node]:
            if next not in d:
                dfs(next, value * r)
    return d

d1 = build(pairs1, rates1)
d2 = build(pairs2, rates2)
return max(d1.get(c, 0.0) / rate for c, rate in d2.items())
```

The invariant is that `d[c]` is the exact product of rates along the unique path from `initialCurrency` to `c`, for both days. Because paths are unique, `d1[c]` is the only amount of `c` reachable after day 1 (hence the best), and `d2[c]` converts `c` back to `initialCurrency` at `1/d2[c]`. Every strategy ends day 1 holding some currency `c` and is worth at most `d1[c]/d2[c]` in initial currency; choosing the argmax realizes that bound, and `c = initialCurrency` always gives at least 1.

## Complexity

- **Time:** `O(n + m)` - each currency and pair is visited once per day, with at most 22 currencies overall.
- **Space:** `O(n + m)` for the graphs and rate maps.

## Edge cases

- No shared currency except the initial one: answer 1.0 with zero conversions.
- Converting out and back on day 1 changes nothing, since rates are reciprocal.
- A currency reachable only on day 2 contributes 0 and can never win.
- A rate exactly 1.0.
- Float accumulation: products of at most 20 rates stay well within double precision.
