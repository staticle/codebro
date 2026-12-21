Given `piles` and an integer `k`, apply exactly `k` operations; each removes $\lfloor x/2 \rfloor$ stones from a chosen pile $x$, and the same pile may be chosen repeatedly. Minimize the total remaining. With $n, k \le 10^5$, the naive trap is to sort once and always shrink the first pile - after an operation the pile is smaller and belongs back in the order, and a one-time sort misses that.

## The key observation

The amount removed from a pile of size $x$ is $\lfloor x/2 \rfloor$, which is nondecreasing in $x$. An operation is therefore never better spent on a smaller pile while a larger one exists: swapping it to the larger pile cannot increase the final total. Each pile's remaining size after $t$ operations is $\lceil x / 2^t \rceil$, and the marginal gain of the next operation, $\lfloor \text{current}/2 \rfloor$, shrinks as the pile shrinks - the classic diminishing-returns exchange argument makes "always take the current maximum" optimal.

## Approach

Keep the piles in a max-heap. Repeat `k` times: take the maximum $x$, remove $\lfloor x/2 \rfloor$ stones, and push the remainder back. Then sum the heap.

```text
heap = max-heap(piles)
repeat k times:
    x = extract-max(heap)
    insert(heap, x - floor(x / 2))
return sum(heap)
```

The exchange argument above shows some optimal sequence always picks a maximum pile, and the heap implements exactly that choice at every step; by induction the heap's contents after $t$ operations match an optimal sequence for $t$ operations, so after $k$ the sum is minimal. Ties between equal piles are interchangeable, and an operation on a pile of size $1$ removes $0$ stones but still consumes one of the `k` - the heap handles it like any other.

## Complexity

- **Time:** $O(n + k \log n)$ - heapify once, then $k$ extractions and insertions.
- **Space:** $O(n)$ for the heap.

## Edge cases

- All piles are $1$: every operation removes $0$, the total stays $n$.
- `k` larger than the useful reductions: extra operations hit piles of $1$ and do nothing.
- `n = 1`, `piles = [9]`, `k = 2`: $9 \to 5 \to 3$, answer $3$.
- A pile of $2$ becomes $1$ after one operation.
- Repeated operations on one pile are allowed and are exactly what the heap does when it stays the maximum.
