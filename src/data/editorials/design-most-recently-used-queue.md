Maintain a queue initialized to `[1, 2, ..., n]` where `fetch(k)` removes the `k`-th element (1-indexed), appends it to the back, and returns it. With `n <= 2000` and at most 2000 fetches, an array-backed queue is `O(n)` per fetch - a few million shifts in total - which is fast enough; the follow-up asks for something better. The naive traps are treating `k` as 0-indexed, and appending the element before removing it, which duplicates it.

## Approach

The reference keeps the queue as a list in instance state that persists across `fetch` calls. The driver's entry point receives only `k`, not the constructor's `n`, so the list is grown lazily: while its length is below `k`, append the next integer `len(q) + 1`. Then, for a valid `k`, read the element at index `k - 1`, remove it from that position, append it at the back, and return it.

```text
q = []                  # state shared by all fetch calls
fetch(k):
    while len(q) < k:
        q.append(len(q) + 1)
    if k < 1:
        return 0
    x = q[k - 1]
    remove element at index k - 1
    q.append(x)
    return x
```

The invariant is that before each call `q` holds the queue in order using the integers `1..len(q)`: the lazy growth adds exactly the missing values in increasing order, and a fetch only permutes existing elements, so the underlying set is preserved. Removing index `k - 1` and appending it is precisely the specified move - the `k`-th element becomes the last - so each call performs the required operation. The `k < 1` guard is defensive; the constraints guarantee `1 <= k <= n`.

## Complexity

- **Time:** $O(n)$ per fetch - the removal shifts up to `n` elements - plus $O(n)$ once for the lazy growth; with at most 2000 calls this is $O(n^2)$ overall, fine for `n <= 2000`.
- **Space:** $O(n)$ for the queue.

## Edge cases

- `k = 1`: the front element is removed and moved to the back.
- `k = len(q)`: the element is already last; removing and re-appending leaves the queue unchanged.
- Fetching the same element twice: after the first call it sits at the back, and the second call locates it by its new `k`.
- `k` beyond the current length: the lazy growth fills the queue up to `k` with the next unused integers.
- `k < 1`: guarded and returns `0`, unreachable under the constraints.

For the follow-up, a Fenwick tree over the slots works: elements occupy positions, a fetch finds the `k`-th occupied slot in $O(\log n)$, empties it and appends the value to a fresh slot at the end - $O(\log n)$ per call instead of $O(n)$.
