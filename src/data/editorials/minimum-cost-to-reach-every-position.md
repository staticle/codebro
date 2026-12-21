You begin at position `n`, the back of a line of `n + 1` people, and want the minimum cost to reach each position `i`. Swapping with someone ahead of you costs exactly their `cost`, while someone behind you swaps for free. The trap is to search over swap sequences: the free swaps make the paid moves so flexible that the whole search collapses into one prefix minimum.

## The key observation

If you pay person `j`, you take position `j`. Everyone between `j` and any target `i >= j` is now behind you, so they can pass you one at a time for free until you sit at `i`. Hence every `j <= i` is a valid route to `i` costing `cost[j]`, and paying more than one person only adds cost. The answer at `i` is the cheapest `cost[j]` with `j <= i`.

## Approach

- Keep a running minimum `mi`, initialized to `cost[0]`.
- Scan left to right: update `mi = min(mi, cost[i])`, then write `mi` to `answer[i]`.

```text
mi = +infinity
for i = 0 .. n-1:
    mi = min(mi, cost[i])
    answer[i] = mi
```

The invariant is `answer[i] = min(cost[0..i])`. It is achievable: pay the person `j` attaining the minimum, then let persons `j+1 .. i` swap past you for free. It is optimal: any route to `i` pays some person `j` at least once; free swaps only move you toward people with larger indices, so `j <= i`, and the route costs at least `cost[j] >= answer[i]`. Extra paid swaps cannot lower the total.

## Complexity

- **Time:** `O(n)` - one pass over `cost`.
- **Space:** `O(1)` extra beyond the required output.

## Edge cases

- `n = 1`: return `[cost[0]]`.
- A cheap first person: every later answer equals `cost[0]`.
- Equal costs: the minimum does not change and all entries match.
- All costs positive: there is never a reason to pay twice.
