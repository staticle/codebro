Find the longest substring in which all distinct characters appear the same number of times; $n$ is up to $1000$. Balance is not extendable — appending a character can break or fix it in either direction — so no two-pointer sliding window applies, and tracking a running minimum and maximum count per window drags extra state along. With $n \le 1000$, the intended solution is all $O(n^2)$ substrings, each tested in $O(1)$ via a product invariant.

## The key observation

For a window of length $L$ with $v$ distinct characters and maximum count $mx$: the counts sum to $L$ and each is at most $mx$, so $L \le mx \cdot v$, with equality exactly when every count equals $mx$. So `mx * v == L` is a precise balancedness test needing no min-count bookkeeping.

## Approach

For each start index, extend the end one character at a time, maintaining the window's counts, the maximum count `mx` (monotone within a start, so it never needs recomputation), and the distinct count `v` (incremented when a character's count hits $1$). Test the product after every extension.

```text
ans = 0
for i in 0 .. n - 1:
    cnt = empty map
    mx = 0
    v = 0
    for j in i .. n - 1:
        cnt[s[j]] += 1
        mx = max(mx, cnt[s[j]])
        if cnt[s[j]] == 1:
            v += 1
        if mx * v == j - i + 1:
            ans = max(ans, j - i + 1)
return ans
```

Correctness: the invariant above makes the test exact in both directions — a window passing it has all counts equal, and a balanced window has $L = v \cdot mx$ by definition. Every substring is examined exactly once as the pair $(i, j)$, so `ans` is the maximum length over all balanced substrings. Single characters always pass ($v = 1$, $mx = 1$), so a non-empty string always yields at least $1$.

## Complexity

- **Time:** $O(n^2)$ window extensions, $O(1)$ work each (alphabet is $26$, so map operations are constant).
- **Space:** $O(1)$ — the count map holds at most $26$ entries and is reset per start.

## Edge cases

- `"abbac"` gives $4$: the window `abba` has $a$ and $b$ twice each.
- `"aba"` gives $2`: `aba` fails the test ($mx = 2$, $v = 2$, product $4 \ne 3$), but `ab` and `ba` pass.`
- All characters distinct: every window of length $1$ passes, longer ones fail, answer $1$.
- `mx` and `cnt` must reset for each new start; carrying `mx` across starts would wrongly reject shorter windows.
- A run like `zzzz` is balanced for every prefix of the run, so the answer grows with the run.