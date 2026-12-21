A positive integer is ugly when divisible by at least one of `a`, `b`, `c`; return the `n`th ugly number. With `n` up to `10^9`, generating the three multiples sequences and merging them - the usual Ugly Number II technique - is hopeless: it would walk a billion values. The guarantee that the answer is at most `2 * 10^9` is the hint that the value, not the index, should be binary searched.

## The key observation

Let `count(x)` be the number of positive integers at most `x` divisible by `a`, `b` or `c`. Inclusion-exclusion computes it in constant time:

$\text{count}(x) = \lfloor x/a \rfloor + \lfloor x/b \rfloor + \lfloor x/c \rfloor - \lfloor x/ab \rfloor - \lfloor x/bc \rfloor - \lfloor x/ac \rfloor + \lfloor x/abc \rfloor$

where `ab`, `bc`, `ac`, `abc` are least common multiples, not products. The function is nondecreasing, and the `n`th ugly number $u$ is the smallest `x` with `count(x) >= n`, because that inequality holds exactly for `x >= u`.

## Approach

Precompute the four lcms. Binary search `x` in `[1, 2e9]` for the smallest `x` with `count(x) >= n`, using the lower-bound template: if the predicate holds, move the right end to `mid`, otherwise move the left end past `mid`.

```text
ab = lcm(a,b); bc = lcm(b,c); ac = lcm(a,c); abc = lcm(ab,c)
lo, hi = 1, 2*10^9
while lo < hi:
    mid = (lo + hi) // 2
    cnt = mid//a + mid//b + mid//c
          - mid//ab - mid//bc - mid//ac + mid//abc
    if cnt >= n: hi = mid
    else: lo = mid + 1
return lo
```

Inclusion-exclusion counts each multiple of `a`, `b` or `c` exactly once. `count` is nondecreasing, so the binary-search invariant - the answer lies in `[lo, hi]` - is preserved by each branch, and the loop ends at the smallest `x` with `count(x) >= n`. That `x` must itself be ugly: `count` only increases at multiples of `a`, `b` or `c`, so the jump that reaches `n` happens at an ugly number, and it is the `n`th one.

## Complexity

- **Time:** `O(log 2*10^9)`, about 31 iterations, each `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `a = b = c`: the lcms collapse and the answer is `n * a`.
- `a = 1`: every number is ugly, so the answer is `n`.
- Shared factors such as `2, 4, 6`: using true lcms (not pairwise products) is what keeps the count exact.
- Answer at the `2 * 10^9` boundary: the initial `hi` is inclusive.
- Overflow: lcms can reach `10^18`, so use 64-bit arithmetic (`long`, `BigInt`); 32-bit products overflow.
