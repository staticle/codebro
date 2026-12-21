Given a sorted array of `1` and distinct primes, consider every fraction `arr[i] / arr[j]` with `i < j` and return the `k`-th smallest as the pair `[arr[i], arr[j]]`. There are up to $n(n-1)/2 \approx 5 \cdot 10^5$ fractions, so the naive trap - generate everything, sort, index - uses $O(n^2)$ memory and $O(n^2 \log n)$ time. The follow-up explicitly asks for better than $O(n^2)$.

## The key observation

Fix the denominator `j`. Because `arr` is strictly increasing, the fractions `arr[0]/arr[j], arr[1]/arr[j], ..., arr[j-1]/arr[j]` are increasing in `i`. So the whole collection is the merge of `n - 1` sorted lists, one per denominator, and the `k`-th smallest element of a merge of sorted lists comes from a min-heap holding the head of each list.

## Approach

- Seed a min-heap with `arr[0] / arr[j]` for every `j >= 1`, storing the ratio together with `(i = 0, j)`.
- Pop the smallest entry `k - 1` times. When `(i, j)` is popped, the next element of that list is `(i + 1, j)`; push it if `i + 1 < j`.
- The top of the heap is now the `k`-th smallest fraction; return `[arr[i], arr[j]]`.

```text
heap = min-heap of (arr[0]/arr[j], 0, j) for j in 1..n-1
repeat k - 1 times:
    (_, i, j) = pop(heap)
    if i + 1 < j:
        push(heap, (arr[i+1]/arr[j], i+1, j))
return [arr[top.i], arr[top.j]]
```

The invariant is that the heap always contains, for each denominator list, its smallest element that has not been popped yet. The minimum of the heap is therefore the smallest remaining fraction overall. Popping it removes exactly the next fraction in sorted order and advances that one list by one element. After `k - 1` pops, exactly the `k - 1` smallest fractions are gone, so the heap's minimum is the `k`-th.

## Complexity

- **Time:** $O(n + k \log n)$ - building the heap is linear, and each of the `k - 1` pops does one heap operation, with at most one push.
- **Space:** $O(n)$ - the heap holds at most one entry per denominator.

## Edge cases

- `k = 1`: no pops, the initial heap minimum is the answer.
- `n = 2`: the heap holds the only fraction.
- `i + 1 == j`: the list is exhausted (no valid fraction with `i == j`), so nothing is pushed.
- Ties cannot occur: `arr` entries are distinct primes (or 1), so `a/b = c/d` implies `a = c` and `b = d`.
- Ratios are compared as floating point; the closest distinct fractions differ by at least $1/(3 \cdot 10^4)^2$, far above double precision, so the order is exact.
