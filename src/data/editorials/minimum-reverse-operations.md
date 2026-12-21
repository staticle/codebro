An array of `n` zeroes holds a single `1` at `p`. In one operation you may reverse any subarray of length `k` that contains the `1`, as long as the `1` does not land on a banned position. For every index `i`, return the minimum number of operations to place the `1` at `i`, or `-1` if impossible. With `n` up to `10^5`, simulating every window from every state is `O(nk)` and too slow. The naive trap is to treat the reachable positions as a plain interval: only every other position is reachable, since moving the window one step shifts the `1` by two.

## The key observation

Put the `1` at `i` and let a length-`k` window start at `l`, so `l <= i <= l + k - 1` and `0 <= l <= n - k`. Reversing the window sends `i` to `j = l + (l + k - 1) - i = 2l + k - 1 - i`. As `l` ranges over its valid bounds, `j` runs over all positions of one fixed parity in an interval `[mi, mx]`, where `mi = max(i - k + 1, k - i - 1)` and `mx = min(i + k - 1, 2n - k - i - 1)`. The parity is that of `mi`, which equals the parity of `k - 1 - i`.

## Approach

- Keep the unvisited, non-banned positions in two ordered sets, one per parity, and remove `p` and every banned position from them.
- Start BFS from `p` with distance `0`.
- For a popped `i`, compute `mi` and `mx`, take the set matching their parity, and remove every element `j` with `mi <= j <= mx`.
- Assign `ans[j] = ans[i] + 1` and enqueue `j`; each position is removed once.
- The C reference implements the same "remove a range" idea with a union-find successor structure instead of ordered sets.

```text
ans = [-1] * n
ans[p] = 0
sets = two ordered sets of 0..n-1 split by parity, minus p and banned
q = [p]
while q not empty:
    i = q.pop_front()
    mi = max(i - k + 1, k - i - 1)
    mx = min(i + k - 1, 2*n - k - i - 1)
    s = sets[mi % 2]
    for j = first element of s >= mi while j <= mx:
        s.remove(j)
        ans[j] = ans[i] + 1
        q.push_back(j)
return ans
```

Every `j` in the progression corresponds to an integer window start `l = (j - k + 1 + i) / 2` inside the valid bounds, so the interval lists exactly the legal destinations. BFS explores states in non-decreasing operation count, so the first assignment to a position is minimal. Positions are deleted when enqueued, so each is processed once, and banned positions are never in a set, so the `1` cannot land on them.

## Complexity

- **Time:** `O(n log n)` with ordered sets (`O(n α(n))` with the union-find variant) - each position is removed once.
- **Space:** `O(n)` - the sets, queue, and answer array.

## Edge cases

- `k = 1`: the only reachable position is `p` itself, everything else is `-1`.
- `k = n`: only the mirror position `n - 1 - p` is reachable.
- All positions banned except `p`: no move is possible.
- `k` even flips parity each operation; `k` odd preserves it - the two sets handle both.
