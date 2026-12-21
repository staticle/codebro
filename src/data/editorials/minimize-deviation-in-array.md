An even element can be halved and an odd element doubled, any number of times. Each value therefore lives on a chain `odd_core * 2^e`, and the deviation is the largest minus the smallest value currently present. The naive trap is to greedily halve the maximum without first normalizing the odd elements, which misses improvements, or to try to reason about all elements at once instead of focusing on the extremes.

## The key observation

Only the maximum can be lowered, and only while it is even. Doubling the minimum could raise it, but after the normalization below every value starts at the top of its chain, so the interesting move is always shrinking the current maximum. That suggests a sweep: keep everything as large as possible, repeatedly halve the maximum, and record the range at every state.

## Approach

1. Double every odd value once, so all elements are even and at the largest value of their chain. Track the minimum `mi`.
2. Build a max-heap of these values (the reference stores negatives in a min-heap).
3. Record the initial deviation `max - mi`.
4. While the maximum is even, halve it, push it back, update `mi = min(mi, halved)`, and record the new deviation.
5. Stop when the maximum is odd - it cannot be reduced any further - and return the smallest deviation recorded.

```text
h = max-heap
mi = infinity
for v in nums:
    if v is odd:
        v = v * 2
    push h, v
    mi = min(mi, v)
ans = max(h) - mi
while max(h) is even:
    x = pop(h) / 2
    push h, x
    mi = min(mi, x)
    ans = min(ans, max(h) - mi)
return ans
```

The sweep enumerates exactly the states where every element is at the largest value of its chain not exceeding the current maximum. Initially all elements are at their chain top; when the unique maximum is halved it moves one step down while everything else is already maximal below it. For an optimal final configuration with maximum `M`, raising any element to its largest chain value `<= M` cannot increase the maximum and cannot decrease the minimum, so some optimal configuration is one of these states. The answer is the minimum range over them. Once the maximum is odd, its chain has no lower value, so nothing can reduce the maximum further; any operation now either raises an element or lowers a non-maximum one, which can only enlarge the range.

## Complexity

- **Time:** `O(n log n log V)` - each element is halved at most `log2(V)` times (`V <= 10^9`, about 30), and each heap operation costs `O(log n)`.
- **Space:** `O(n)` for the heap.

## Edge cases

- All elements already equal: deviation 0.
- All odd: they are doubled first, then the sweep shrinks the largest.
- A value that is a power of two: it can be halved all the way down to 1.
- Very large odd values: doubling stays within the chain and is never repeated.
- `n == 2`: the sweep still finds the best pair of reachable values.
