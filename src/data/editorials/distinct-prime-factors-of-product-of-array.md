Return the number of distinct prime factors of the product of `nums`. Each element is at most 1000 and there can be $10^4$ of them, so the product itself may be astronomically large and would overflow any fixed-width integer. The trap is trying to multiply first, or counting prime factors with multiplicity instead of distinct primes.

## The key observation

A prime divides a product exactly when it divides at least one factor. Therefore the distinct prime factors of the product are simply the union of the distinct prime factors of the individual elements. No product is ever needed: factor each element, insert its primes into a set, and return the set's size.

## Approach

For each number `n`, trial-divide from `i = 2` while `i <= n // i`. Whenever `i` divides `n`, insert `i` into the set and divide `n` by `i` repeatedly until it no longer does. Then continue with the next `i`. When the loop ends, if `n > 1`, the remaining `n` is prime and is inserted as well.

```text
seen = empty set
for n in nums:
    i = 2
    while i <= n // i:
        if n % i == 0:
            seen.add(i)
            while n % i == 0:
                n = n // i
        i += 1
    if n > 1:
        seen.add(n)
return len(seen)
```

The shrinking value is important. At the start of an iteration, `n` has no prime factor below `i` - every such factor was already found and stripped. If `i` divides `n`, then `i` must itself be prime, since a composite `i` would have a smaller prime factor dividing `n`. Dividing out all copies records the prime once while removing its multiplicity. Once `i > n // i`, no factor of `n` can be at most its square root, so `n` is either 1 or prime. The set therefore contains exactly the union of the elements' prime factors, with no duplicates.

## Complexity

- **Time:** $O(\sum \sqrt{nums[i]})$ worst case - trial division up to the square root of each value, which shrinks as factors are removed.
- **Space:** $O(D)$ - the set holds at most $D$ distinct primes, and for values up to 1000, $D \le 168$.

## Edge cases

- `nums = [1]`: no factors are found and the answer is `0`.
- A prime element, such as `7`: the loop does nothing and `7` is inserted at the end.
- Powers such as `2, 4, 8, 16`: all contribute only the prime `2`, so the answer is `1`.
- The same prime appearing in several elements: the set counts it once.
- A composite leftover after trial division, such as `n = 49` after testing `2` through `6`: the final `n > 1` check inserts `7`, because the loop's square-root condition has ended.
- Large repeated values do not cause overflow, since no product is formed.
