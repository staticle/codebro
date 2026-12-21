On day 1 one person learns a secret. Anyone who knows it shares it with one new person every day starting `delay` days after learning it, and forgets it `forget` days after learning it - a person cannot share on the day they forget it. Return how many people know the secret at the end of day `n`, modulo `10^9 + 7`. With `n` up to 1000 and a population that grows exponentially, the naive trap is tracking each person as an object or a set of aware people: the work explodes with the population, while the only thing that matters is how many people learned on each day.

## The key observation

A person who learns the secret on day `i` stays aware on days `i` through `i + forget - 1`, and creates one new learner on every day from `i + delay` through `i + forget - 1`. So if `cnt[i]` is the number of people who learn on day `i`, new learners are pushed forward as window sums of earlier `cnt` values, and the aware total at day `t` is the sum of `cnt` over the last `forget` days. The reference pushes each day's learners forward directly: a difference array `d` accumulates awareness over each person's lifetime, and a loop adds `cnt[i]` to every day on which those people can share.

## Approach

- Allocate `cnt` and a difference array `d`, both large enough for indices up to `n + forget`, and set `cnt[1] = 1`.
- For `i` from 1 to `n`, if `cnt[i] > 0`:
  - Add `cnt[i]` at `d[i]` and subtract it at `d[i + forget]` - the lifetime interval.
  - For every day `j` from `i + delay` to `i + forget - 1`, add `cnt[i]` to `cnt[j]`.
- The answer is the prefix sum of `d` through day `n`, taken modulo `10^9 + 7`.

```text
cnt[1] = 1
d = zeros(2n + 10)

for i in 1..n:
    if cnt[i] > 0:
        d[i] += cnt[i]
        d[i + forget] -= cnt[i]
        for j in i + delay .. i + forget - 1:
            cnt[j] += cnt[i]

ans = 0
running = 0
for t in 1..n:
    running += d[t]
    ans += running
return ans mod 10^9+7
```

The invariant is that `cnt[i]` equals the number of people whose discovery day is exactly `i`. It holds for day 1, and each earlier learner on day `j` adds one learner to every sharing day in `[j + delay, j + forget - 1]`, which is exactly what the inner loop does - and nothing is added on `j + forget`, matching the rule that forgetting stops sharing. The difference array adds `cnt[i]` at `i` and removes it at `i + forget`, so its prefix sum at day `t` is the number of people aware at the end of day `t`. The prefix sum at `n` is therefore the requested count.

## Complexity

- **Time:** `O(n * forget)` - at most about `10^6` updates; a sliding window would make it `O(n)`.
- **Space:** `O(n)` - the `cnt` and `d` arrays are sized `2n + 10`.

## Edge cases

- `delay = 1`: a learner starts sharing the very next day.
- `forget = n`: early learners stay aware through the last day.
- `n = 2`: only the first person exists, answer 1.
- A person always shares at least once because `delay < forget`.
- Large counts: every accumulation is reduced modulo `10^9 + 7`.
