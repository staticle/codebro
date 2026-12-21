A perfect number is a positive integer equal to the sum of its positive divisors excluding itself - 28 is perfect because $1 + 2 + 4 + 7 + 14 = 28$. The task is a yes/no test for one integer, with `num` as large as $10^8$. The naive trap is trial division over every candidate below `num`: that is $O(num)$ and does up to $10^8$ iterations, which is slow in any language. There are smaller traps too: forgetting that 1 is always a proper divisor, or adding the square root twice when `num` is a perfect square.

## The key observation

Divisors come in pairs: if `d` divides `num`, so does `num / d`, and one member of the pair is at most $\sqrt{num}$. So it is enough to test candidates up to the square root and add both members of each pair. The pair collapses to a single divisor when `d == num / d`, which happens exactly at the square root of a perfect square.

## Approach

The reference solution applies that pairing directly:

- `num == 1` is rejected up front: its only positive divisor is itself, so the proper-divisor sum is 0.
- Start the sum at 1, the divisor every larger number has.
- For `i` from 2 while `i <= num // i` (the overflow-safe form of $i^2 \le num$): if `i` divides `num`, add `i`, and add `num // i` as well unless it equals `i`.
- Return whether the accumulated sum equals `num`.

```text
if num == 1:
    return false
s = 1
i = 2
while i <= num // i:
    if num % i == 0:
        s += i
        if i != num // i:
            s += num // i
    i += 1
return s == num
```

Every divisor `d` with $1 < d < \sqrt{num}$ is visited exactly once as the smaller member of its pair, and its partner is added at the same time; the square root, if it is a divisor, is added once. Together with the seeded 1, `s` is therefore exactly the sum of all positive divisors of `num` except `num` itself, so `s == num` holds precisely when `num` is perfect.

## Complexity

- **Time:** `O(sqrt(num))` - at most about $10^4$ iterations for the maximum input.
- **Space:** `O(1)` - one accumulator and one loop counter.

## Edge cases

- `num = 1`: returns false; the simplest non-perfect input.
- Primes such as 7: the sum stays 1, so false.
- Perfect numbers in range: 6, 28, 496 and 8128.
- Perfect squares such as 16: the divisor 4 is added once, not twice.
- `num = 10^8`: the loop runs about $10^4$ times, well within limits.
