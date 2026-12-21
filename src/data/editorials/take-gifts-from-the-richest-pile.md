Each second, pick the largest pile and replace it with the floor of its square root; repeat `k` times and report the total. Both `n` and `k` are at most `1000`, and each pile is at most `10^9`. A linear scan for the maximum every second is fast enough at these sizes, but it is the wrong shape: the operation is defined on the current maximum, and a max-heap maintains it in logarithmic time while keeping the rest of the multiset intact.

## The key observation

Only the current maximum is ever touched, and after the operation it is replaced by a much smaller value (for `10^9` it becomes `31622`, then `177`, then `13`, then `3`, then `1`). A max-heap gives the maximum in `O(1)` and restores the heap after a replacement in `O(log n)`, so the whole simulation is `O(n + k log n)`. Ties need no decision: equal values have equal square roots, so every tie-breaking order produces the same multiset.

## Approach

- Build a max-heap from `gifts` (negate the values where only a min-heap is available).
- Repeat `k` times: pop the maximum `v` and push `floor(sqrt(v))`.
- Sum the heap and return it.

```text
h = max_heap(gifts)
repeat k times:
    v = h.pop_max()
    h.push(floor(sqrt(v)))
return sum(h)
```

After `t` iterations the heap contains exactly the multiset of pile sizes obtained by applying the described operation `t` times. This invariant holds for `t = 0` by construction, and if it holds for `t`, then the heap root is the maximum of that multiset - the pile the rules say to choose - and replacing it with its integer square root performs the operation, preserving the invariant for `t+1`. When the loop ends, the heap is the final multiset, so its sum is the number of gifts remaining. The order of equal elements is irrelevant because the replacement is a function of the value alone.

## Complexity

- **Time:** `O(n + k log n)` - heapify once, then `k` pop/push pairs.
- **Space:** `O(n)` for the heap, which can reuse the input array.

## Edge cases

- All piles are `1`: the square root is `1`, so the total is unchanged.
- `k` larger than useful: values reach `1` and stay there; the loop still terminates correctly.
- One pile: every second applies to it.
- `gifts[i] = 10^9`: `floor(sqrt)` is `31622`, and values collapse quickly.
- Total up to `10^3 * 10^9 = 10^12`: use 64-bit arithmetic for the sum.
- `k = 0`: return the original sum.
