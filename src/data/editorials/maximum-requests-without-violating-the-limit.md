Drop the fewest requests so no user ever makes strictly more than `k` requests inside any inclusive window `[t, t + window]`. Users are independent, so the problem decomposes per user: sort each user's timestamps and thin them out greedily. The naive trap is binary searching window endpoints or trying subsets - neither is needed, because for a fixed user the constraint only involves relative order of timestamps.

## The key observation

Process one user's timestamps in increasing order and decide keep-or-drop for each. When time `t` arrives, only the retained requests inside `[t - window, t]` matter, and a request may be kept only if that interval still holds fewer than `k` of them. Keeping the earliest requests is never worse than keeping later ones: a request that fits now expires from the window earliest, freeing room sooner. This is the classic greedy for "at most `k` per window" and it is optimal by an exchange argument.

## Approach

Group timestamps by user. For each user, sort ascending and walk them, maintaining a `kept` list and a `head` pointer. Advance `head` while `t - kept[head] > window` (strictly outside the inclusive window). If `kept.length - head < k`, keep `t` by appending it; otherwise drop it and decrement the global answer, which starts at the total request count.

```text
g = user -> list of times
ans = requests.length
for ts in g.values():
    sort ts ascending
    kept = []; head = 0
    for t in ts:
        while head < kept.length and t - kept[head] > window:
            head += 1
        if kept.length - head < k:
            kept.append(t)
        else:
            ans -= 1
return ans
```

## Complexity

- **Time:** `O(m log m)` for sorting per user plus `O(m)` scanning, where `m` is the total number of requests.
- **Space:** `O(m)` for the groups.

## Edge cases

- `window = 1`: the interval `[t, t+1]` is inclusive, so timestamps `1` and `2` are one window apart - a violation at `k = 1`, matching the example where user 1 keeps only one of `{1, 2}`.
- Users with fewer than `k + 1` requests in any window keep everything; only offending users reduce the answer.
- Duplicate timestamps count separately and can fill a window alone.
- `k >=` any window count: nothing is dropped and the answer is `requests.length`.
- The head pointer never revisits dropped-by-window entries, keeping the scan linear per user.