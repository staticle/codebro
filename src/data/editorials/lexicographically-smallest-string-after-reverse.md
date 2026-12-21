You must apply exactly one operation to `s`: reverse either its first `k` characters or its last `k` characters, for any `k` from `1` to `n`, and return the lexicographically smallest result. With `n <= 1000` the tempting trap is trying to be clever - reasoning about where the first improvement can occur, or only considering prefix reversals - when the whole search space is just `2n` candidates. The second trap is forgetting that the operation is mandatory but reversible at `k = 1`: reversing a single character leaves the string unchanged, so the answer is never worse than `s` itself.

## Approach

Brute force every option and keep the minimum:

1. Start `ans = s`; this is always achievable via `k = 1`.
2. For each `k` from `1` to `n`, build two candidates: reverse the first `k` characters and keep the rest, and keep the first `n - k` characters and reverse the last `k`.
3. Replace `ans` with the smallest of `ans` and the two candidates.
4. Return `ans`.

```text
ans = s
for k in 1..n:
    t1 = reverse(s[0:k]) + s[k:]
    t2 = s[:n-k] + reverse(s[n-k:])
    ans = min(ans, t1, t2)
return ans
```

Correctness is exhaustive counting plus a minimum: every string reachable by exactly one legal operation is one of the `2n` candidates - each operation is determined by its type and `k` - and the loop compares the running best against each of them, so the final `ans` is the minimum over the entire reachable set. Initializing with `s` is safe because `k = 1` reproduces `s`, so the seed is itself a reachable candidate and can never win unfairly. No ordering assumption about the letters is needed; lexicographic comparison of full candidates is exactly the problem's objective.

## Complexity

- **Time:** `O(n^2)` - `2n` candidates, each built and compared in `O(n)`; about 2 million character steps for `n = 1000`.
- **Space:** `O(n)` for the candidate strings.

## Edge cases

- `n = 1`: the only operation reverses one character; answer is `s`.
- All characters equal: every candidate equals `s`.
- Already sorted ascending: `s` is optimal and wins by the `k = 1` seed.
- Strictly descending string: reversing the whole string (`k = n`) is among the candidates.
- Palindrome such as `"aba"`: reversing prefixes or suffixes only rearranges equal characters, so `s` stays the answer.
- Ties between prefix and suffix reversals: `min` keeps the first found, and equal strings are interchangeable.
