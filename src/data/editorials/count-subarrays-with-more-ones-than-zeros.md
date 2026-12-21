You are given a binary array and must count subarrays with more 1s than 0s, modulo $10^9+7$. With $n \le 10^5$, checking every subarray is $O(n^2)$ - too slow - and summing run lengths only counts subarrays made entirely of ones.

## The key observation

Map 1 to $+1$ and 0 to $-1$, and let $P[0] = 0$, $P[i] = P[i-1] \pm 1$ be prefix sums. A subarray from `l` to `r` has more ones than zeros exactly when
$$P[r] - P[l-1] > 0 \iff P[l-1] < P[r].$$
So for each right end `r` the task is to count earlier prefix sums strictly smaller than $P[r]$.

## Approach

Prefix sums live in $[-n, n]$. Shift them by `base = n + 1` into the index range $[1, 2n+1]$ and keep a Fenwick tree of frequencies:

- Insert $P[0] = 0$ first.
- For each element, update the running sum `s`, add `query(s - 1 + base)` - the number of stored prefixes strictly below `s` - to the answer, then insert `s + base`.

```text
base = n + 1
tree = Fenwick over 1..2n+1
insert(base)                     # prefix sum 0
ans = 0, s = 0
for x in nums:
    s += x == 1 ? 1 : -1
    ans = (ans + query(s - 1 + base)) mod 1e9+7
    insert(s + base)
return ans
```

When index `r` is processed, the Fenwick tree holds exactly the multiset of prefix sums $P[0..r-1]$: $P[0]$ was inserted before the loop and each prior element inserted its prefix after its own query. `query(s - 1 + base)` sums frequencies at shifted positions up to $s - 1 + base$, i.e. exactly the prefix sums $< s$. Each such prefix corresponds to one subarray ending at `r` with more ones than zeros, and every subarray has a unique right end, so summing over `r` counts each qualifying subarray exactly once. The shift is a bijection on values and changes no comparison; reducing modulo $10^9+7$ at each step keeps the value bounded without affecting the count.

## Complexity

- **Time:** $O(n \log n)$ - each element performs one query and one update, each $O(\log n)$.
- **Space:** $O(n)$ - a Fenwick tree of size $2n + 2$.

## Edge cases

- All zeros: prefix sums strictly decrease, every query returns 0, answer 0.
- All ones: every subarray qualifies, answer $n(n+1)/2$ mod $10^9+7$.
- Single `[1]`: the query for 0 returns the inserted $P[0]$, answer 1.
- Single `[0]`: the query for $-2$ returns 0, answer 0.
- Negative prefix sums: handled by the `base` shift, never by clamping.
- `s = -n` at the first query: index 0 is queried and returns 0, which is correct since nothing is smaller.
