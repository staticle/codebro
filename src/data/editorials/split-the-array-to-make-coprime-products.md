Given an array, find the smallest index `i` such that the product of `nums[0..i]` is coprime with the product of the rest, or `-1` if there is none. Products of $10^4$ values up to $10^6$ are astronomically large: the naive trap is computing them (or prefix/suffix gcds on the real products), which overflows and is slow. Coprimality only cares about which primes appear on each side.

## The key observation

Two products are coprime exactly when they share no prime factor. So a split at `i` is valid iff no prime divides both some element on the left and some element on the right. For each prime $p$ appearing in the array, let $first(p)$ and $last(p)$ be its first and last occurrence indices. A split at `i` is invalid exactly when $first(p) \le i < last(p)$ for some $p$, so the valid splits are the positions not covered by any of these intervals.

## Approach

Factor every number by trial division, recording the first index of each prime and updating the last index of the position where it was first seen:

- `first[p] = i` on first sight;
- `last[first[p]] = i` on every later sight.

Then sweep left to right with `mx`, the farthest last occurrence covered by primes already seen: if `mx < i`, position `mx` is a valid split and is the smallest, so return it; otherwise extend `mx = max(mx, last[i])`. Return `-1` if the sweep ends.

```text
last = [0, 1, ..., n - 1]
first = {}
for i, x in nums:
    for each prime p dividing x:
        if p in first:
            last[first[p]] = i
        else:
            first[p] = i
mx = last[0]
for i in 0 .. n - 1:
    if mx < i:
        return mx
    mx = max(mx, last[i])
return -1
```

`last[j]` is the maximum last occurrence among primes first seen at `j`. At the check for `i`, `mx` equals $\max(last[0..i-1])$, the right end of the union of prime intervals starting before `i`. If `mx < i`, no prime has an occurrence on both sides of `mx`, so `mx` is a valid split; and every `j < mx` was covered by some prime interval - otherwise the sweep would have returned at `j + 1` - so `mx` is the smallest. If `mx >= i`, position `i` lies inside a prime's span and cannot be a split. Since a return only happens when `mx < i \le n-1`, the answer is never the last index.

## Complexity

- **Time:** $O(n \sqrt{A})$ for trial division, with $A \le 10^6$, plus a linear sweep.
- **Space:** $O(n + P)$ for the `last` array and the map of $P$ distinct primes.

## Edge cases

- `nums[0] = 1`: split at 0 is always valid, since the prefix product is 1.
- All ones: answer 0.
- `n = 1`: no split exists, `-1`.
- `[4,7,8,15,3,5]`: the prime 2 spans 0 to 2, answer 2.
- `[4,7,15,8,3,5]`: 2 spans 0 to 3 and 3 spans 2 to 4, so every split is blocked, `-1`.
- A prime larger than the square root of its number: handled by the leftover `x > 1` branch.
- Interior ones: no prime factors, so they never block a split.
