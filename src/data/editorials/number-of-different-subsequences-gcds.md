You are given an array of positive integers and must count how many distinct values occur as the GCD of some non-empty subsequence. With `n` up to `10^5`, enumerating subsequences is hopeless - there are `2^n` of them. The constraint that matters is the value bound: `nums[i] <= 2 * 10^5`. Since every subsequence GCD divides each of its elements, no GCD can exceed the maximum value, so there are only `M = max(nums)` candidates to test, and each candidate can be tested using divisibility structure rather than subsequences.

## The key observation

Fix a candidate `g`. Any subsequence whose GCD is `g` consists only of multiples of `g`. Consider the subsequence formed by *all* array elements that are multiples of `g`. Its GCD is a multiple of `g` and divides the GCD of every other subsequence of multiples of `g`. Therefore:

- If the GCD of all present multiples of `g` equals `g`, that full subsequence itself witnesses `g`.
- If some subsequence has GCD `g`, the GCD of all present multiples divides `g` yet is a multiple of `g`, so it equals `g`.

So `g` is achievable exactly when the GCD of the present multiples of `g` is `g`. Duplicates in the array are irrelevant, so membership is all we need.

## Approach

1. Let `M = max(nums)` and record which values occur (the reference uses a set).
2. For each `g` from `1` to `M`, scan its multiples `g, 2g, 3g, ...` up to `M`.
3. For each multiple that is present, fold it into a running GCD `acc = gcd(acc, y)`.
4. If `acc` ever becomes exactly `g`, count `g` and stop scanning its multiples - it cannot get any better.
5. Return the count.

```text
M = max(nums)
present = set(nums)
count = 0
for g in 1..M:
    acc = 0
    for y in g, 2g, 3g, ... <= M:
        if y in present:
            acc = gcd(acc, y)
            if acc == g:
                count += 1
                break
return count
```

The invariant is that `acc` is always the GCD of the present multiples of `g` seen so far; starting from `0` is neutral because `gcd(0, y) = y`. The early break is safe: once `acc == g` the full GCD cannot drop below `g`, and it can never exceed `g` because every term is a multiple of `g`. Values not divisible by `g` are ignored, since they cannot participate in a subsequence with GCD `g`. Running this for every `g` therefore counts exactly the achievable GCDs, each once.

## Complexity

- **Time:** the scan visits `M/1 + M/2 + ... + M/M = O(M log M)` multiples in total, and each GCD costs `O(log M)`, so `O(M log M log M)` worst case - usually summarized as `O(M log M)`. The early break makes the typical run much faster.
- **Space:** `O(n)` for the set of present values in the reference (or `O(M)` with the boolean array other solutions use).

## Edge cases

- A single element `x`: only `x` is counted; every proper divisor `g` sees all present multiples share the larger GCD `x`.
- Value `1` is counted only when the overall GCD of the array is `1`; an array like `[6, 10]` never produces it.
- Duplicates collapse in the set and never change the answer.
- `g = M` is always counted, because `M` is present and the only multiple of `M` in range is `M` itself.
- No candidate above `M` is considered - none could be achieved.
