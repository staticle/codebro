Find the longest string `t` such that `t` repeated `k` times is a subsequence of `s`, returning the lexicographically largest `t` among ties, or `""` if none exists. The bounds `n < 2001` and `n < 8k` are the real constraints: they force `|t| <= n / k < 8`. The naive trap is enumerating subsequences of `s` (exponential) or all possible strings; instead, feasibility of a candidate is cheap, so the search space can be walked level by level.

## The key observation

If `t` is repeated `k` times inside `s`, each character of `t` appears at least `k` times in `s`. So the candidate alphabet is only the characters whose frequency is at least `k`, and since `n < 8k` there are at most seven of them. Feasibility of `t` is a greedy scan: match `t` over and over against `s`, always taking the earliest matching character. Matching as early as possible can never hurt - it leaves the largest suffix for the remaining copies - so the greedy check is exact.

## Approach

- Count characters in `s`; collect `cs`, the characters with count at least `k`, in ascending order.
- Breadth-first search over strings built from `cs`, starting from the empty string.
- For each dequeued prefix, append every candidate character and test whether the result repeated `k` times is a subsequence of `s`.
- On success, record it as `ans` and enqueue it; only feasible strings are expanded, because feasibility is prefix-closed: if `t^k` is a subsequence, so is `u^k` for every prefix `u` of `t`.
- Return the last recorded `ans`.

```text
check(t):
    i = 0
    remaining = k
    for c in s:
        if c == t[i]:
            i += 1
            if i == len(t):
                remaining -= 1
                if remaining == 0:
                    return true
                i = 0
    return false

cs = [c for c in 'a'..'z' if count(c) >= k]
q = [""]
ans = ""
while q is not empty:
    cur = q.pop_front()
    for c in cs:
        nxt = cur + c
        if check(nxt):
            ans = nxt
            q.push_back(nxt)
return ans
```

The greedy check is correct by an exchange argument: if some embedding of `t^k` exists, replacing each matched character by the earliest possible match keeps the rest embeddable, so the scan succeeds exactly when `t^k` is a subsequence. BFS processes strings in non-decreasing length, and within one level in lexicographic order, because parents are dequeued in that order and children are appended with characters in ascending order. Every feasible string is reached (its prefixes are feasible and expanded), so the last successful string is the longest, and among the longest the lexicographically largest.

## Complexity

- **Time:** `O(C * n)`, where `C` is the number of checked candidates, at most `1 + a + a^2 + ... + a^L` with `a <= 7` the alphabet size and `L = floor(n/k) <= 7`.
- **Space:** `O(C * L)` for the queue of strings.

## Edge cases

- No character occurs `k` times: `cs` is empty and the answer is `""`.
- `s = "bb", k = 2`: `"b"` is returned.
- `s = "ab", k = 2`: each character occurs once, answer `""`.
- Ties for the longest length: ascending character order in the BFS makes the last success the lexicographically largest.
- A candidate longer than `n / k` can never pass the check, so the BFS depth stays bounded.
