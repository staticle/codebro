The array is sorted, and one operation deletes any two elements with different values. We want the smallest possible final length. With up to `10^5` elements, trying all pairings is exponential; even a greedy scan that pairs adjacent unequal elements can strand a large block of equal values. What matters is only how many copies of each value exist.

## The key observation

Every removal pairs two elements from different value groups, so the problem is: match as many elements as possible without ever matching equal values. Think of each distinct value as a pile of tokens; an operation takes one token from each of two different piles. To minimize leftovers we should always take from the two largest piles, since that keeps the piles as balanced as possible and balance is exactly what permits future pairs. A max-heap of frequencies implements this directly.

## Approach

- Count frequencies with a hash map.
- Push every count into a max-heap.
- While the heap has at least two piles: pop the two largest counts `x` and `y`, decrement both, push back any positive remainder, and subtract 2 from the remaining length.
- Return the remaining length.

```text
cnt = frequency map of nums
heap = max-heap(cnt.values())
ans = len(nums)
while len(heap) > 1:
    x = pop max(heap)
    y = pop max(heap)
    x -= 1
    y -= 1
    if x > 0: push(heap, x)
    if y > 0: push(heap, y)
    ans -= 2
return ans
```

Each iteration removes two elements whose values differ, because the heap holds one entry per value with a positive count, so the process is legal and `ans` always equals the true number of remaining elements. It stops only when at most one value remains, where no further pair exists.

Greedy optimality follows from an exchange argument: take an optimal matching and consider the first moment it pairs the largest pile `A` with something smaller than the second-largest pile `B`. Swapping partners so that `A` is paired with `B` cannot reduce the number of pairs, because `B` is at least as large as the discarded partner and the remaining multiset is no more unbalanced. Repeating the exchange turns an optimal matching into the greedy one, so the greedy removes a maximum number of pairs. When the largest pile exceeds the sum of the rest, all of the rest is necessarily consumed against it; otherwise everything can be paired except possibly one element, and the greedy reaches that state too.

## Complexity

- **Time:** `O(n log d)` - at most `n/2` iterations, each with heap operations over `d` distinct values.
- **Space:** `O(d)` for the frequency map and heap.

## Edge cases

- All elements equal: no pair is legal, answer `n`.
- Two values with equal counts: everything is removed, answer `0`.
- One dominant value `m` copies among `n`: leftover `2m - n`.
- `n = 1`: answer `1`.
- `[10^9, 10^9]`: equal values cannot pair, answer `2`.
- Odd `n`: at least one element always remains.
