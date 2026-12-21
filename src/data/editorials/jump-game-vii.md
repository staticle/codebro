You stand at index `0` of a binary string and may jump forward from `i` to any `j` with `i + minJump <= j <= i + maxJump`, landing only on `'0'`. Decide whether the last index is reachable. The string can have $10^5$ characters, and the naive trap is BFS or DFS over every allowed jump: each position has up to `maxJump - minJump + 1` outgoing edges, so the edge count is quadratic in the worst case. The constraint that matters is that reaching `i` depends only on whether *some* reachable position lies in a contiguous window behind it - an existence question that prefix counts answer in constant time.

## The key observation

Let `f[i]` mean index `i` is reachable. Then `f[i]` is true iff `s[i] == '0'` and the window `[i - maxJump, i - minJump]` contains an index with `f` true. Maintain a prefix count `pre` of reachable indices so the window query is one subtraction.

## Approach

Set `f[0] = true` and `pre[k]` to the number of reachable indices in `[0, k)`, so `pre[0] = 0` and `pre[1] = 1`. Scan `i` from `1` to `n-1`: if `s[i] == '0'`, clamp the window to `l = max(0, i - maxJump)` and `r = i - minJump`, and set `f[i]` to `l <= r` and `pre[r+1] - pre[l] > 0`. Then append `f[i]` to the prefix count. Return `f[n-1]`.

```text
n = len(s)
f[0] = true, f[i] = false for i > 0
pre[0] = 0, pre[1] = 1        # pre[k] = number of reachable indices in [0, k)
for i in 1..n-1:
    if s[i] == '0':
        l = max(0, i - maxJump)
        r = i - minJump
        f[i] = (l <= r) and (pre[r + 1] - pre[l] > 0)
    pre[i + 1] = pre[i] + f[i]
return f[n - 1]
```

By induction on `i`, `f[i]` is exactly reachability: any jump into `i` starts at a reachable `j` in the window, and conversely every reachable `j` in the window can jump to `i` (all conditions are satisfied, and `i` is a `'0'`). The prefix difference counts the reachable indices in the window exactly, and `l <= r` rejects windows that lie entirely before index `0`. Since `pre` is built from already-decided `f` values, the scan is self-consistent, and the answer for the last index is returned.

## Complexity

- **Time:** $O(n)$ - each index is processed once with constant work.
- **Space:** $O(n)$ for the reachability array and prefix counts (the prefix array alone suffices if `f` is kept as the running value).

## Edge cases

- Last character `'1'`: never reachable, returns false.
- `minJump = maxJump`: the window is a single index.
- `i < minJump`: no legal source exists, and the window check rejects it.
- `maxJump` larger than the string: the window's left end clamps to `0`.
- All zeros with a reachable chain: true; a `'1'` blocking every window: false.
