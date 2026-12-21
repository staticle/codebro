Given `left` and `right` up to $10^6$, find two primes inside the inclusive range with the smallest gap. Ties go to the pair with the smaller first prime, and if fewer than two primes exist return `[-1, -1]`. Testing every number for primality and then every pair of primes is wasteful; the range bound is small enough for a sieve, and sorted primes have special structure.

## The key observation

List the primes in increasing order: $p_1 < p_2 < \dots < p_m$. The closest pair must be adjacent in this list. If $j > i + 1$, then

$$
p_j - p_i = (p_{i+1} - p_i) + \dots + (p_j - p_{j-1}),
$$

a sum of positive gaps, so it is larger than at least one of those adjacent gaps. Checking adjacent pairs is therefore both necessary and sufficient. Scanning in increasing order and updating only on a strictly smaller gap automatically keeps the first (smallest-`num1`) pair when gaps tie.

## Approach

Build all primes up to `right` with a linear sieve. `st[x]` marks composites, and `prime` stores the primes found so far. For each `i`, if it is unmarked it is prime. Then mark multiples `p * i` for primes `p` while `p <= right // i`; break as soon as `p` divides `i`, so each composite is generated once by its smallest prime factor.

Collect the primes in `[left, right]`, scan consecutive pairs, and keep the pair with the smallest difference.

```text
st = false[0..right]
prime = []
for i = 2..right:
    if not st[i]: prime.append(i)
    for p in prime:
        if p > right // i: break
        st[p * i] = true
        if i % p == 0: break

p = [v for v in prime if left <= v <= right]
best = INF, ans = [-1, -1]
for a, b in consecutive(p):
    if b - a < best:
        best = b - a
        ans = [a, b]
return ans
```

The sieve invariant is that every composite is marked exactly by its smallest prime factor, so `st[i]` is false exactly for primes. Filtering preserves their order. By the observation, some adjacent pair realizes the minimum, and the strict comparison keeps the earliest one on ties. With fewer than two primes there are no pairs, so the initialized answer remains `[-1, -1]`.

## Complexity

- **Time:** $O(right)$ for the linear sieve, plus $O(\pi(right))$ to filter and scan the primes.
- **Space:** $O(right)$ - the marker array and the prime list.

## Edge cases

- `right < 2`: there are no primes, so the answer is `[-1, -1]`.
- Only one prime in the range: no pair exists, so the answer is `[-1, -1]`.
- `left = right`: at most one candidate, again `[-1, -1]`.
- Twin primes such as `[11, 13]` and `[17, 19]`: the gap is `2`, and the earlier pair wins the tie.
- `left = 1`: `1` is not prime, and the sieve correctly never lists it.
- A range whose first prime is much larger than `left`: filtering starts the scan at the first actual prime, not at `left`.
