One operation takes two distinct indices, adds $2$ to one element and subtracts $2$ from the other. The goal is to make `nums` similar to `target` - same multiset of values - in the fewest operations. A greedy that pairs arbitrary surplus and deficit elements is tempting, but it ignores the one thing the operation cannot change: the parity of each element. Sorting everything together by value also fails, because an odd element can never become even. The reference sorts both arrays by parity first, then by value, and divides the total distance by four.

## The key observation

Adding or subtracting $2$ preserves $x \bmod 2$. So even numbers of `nums` can only turn into even numbers of `target`, and odd into odd. Because the multisets must match overall, the counts per parity class already match, and the problem splits into two independent instances: match the sorted evens to the sorted evens, and the sorted odds to the sorted odds.

Within one class, sorted matching minimizes the sum of absolute differences: for $a \le b$ and $c \le d$, $|a-c| + |b-d| \le |a-d| + |b-c|$, so any crossing pair can be uncrossed without increasing the total.

## Approach

1. Sort `nums` and `target` with the key $(x \bmod 2, x)$.
2. Sum $|nums[i] - target[i]|$ over all positions.
3. Return that sum divided by $4$.

```text
sort nums   by (x mod 2, x)
sort target by (x mod 2, x)
total = 0
for i = 0..n-1:
    total += abs(nums[i] - target[i])
return total / 4
```

Each operation moves $2$ units from an element that is too large to one that is too small, so it can reduce the total distance by at most $2 + 2 = 4$. Conversely, whenever the distance is positive, some element exceeds its target and some falls short (the differences sum to zero), and one operation between such a pair reduces the distance by exactly $4$. Hence the number of operations is exactly the total distance divided by $4$ - and the distance is a multiple of $4$ because every per-element difference is even (parities are matched) and the differences sum to zero, making the positive part add up to half the total.

## Complexity

- **Time:** $O(n \log n)$ - two sorts; the rest is a linear scan.
- **Space:** $O(1)$ beyond the input arrays (in-place sorts), or $O(n)$ if a language's sort copies.

## Edge cases

- Arrays already similar: the total distance is `0`.
- `n = 1`: the only element must already match, so `0`.
- All elements odd or all even: the parity key degenerates to plain value order.
- Very different values: the sum reaches $10^5 \cdot 10^6 = 10^{11}$, so use 64-bit arithmetic.
