Find the length of the shortest non-empty subarray whose sum is at least `k`, or `-1` if none exists. Elements can be negative, which breaks the natural approaches: the sliding window is invalid because shrinking a window can increase its sum when the removed element is negative, and enumerating all `O(n^2)` subarrays is too slow at `n = 10^5`.

## The key observation

Work with prefix sums `P[0..n]`: the subarray `(j, i]` has sum `P[i] - P[j]`, and we want the smallest `i - j` with `P[i] - P[j] >= k`, `j < i`. For a fixed right end `i`, the best left end is the largest index `j` with `P[j] <= P[i] - k`. Two monotone rules keep candidate indices in a deque: an index whose prefix is larger than a later index's is useless (the later, smaller prefix is at least as good and gives a shorter subarray), and once an index `j` satisfies the condition at `i`, it can be popped - a later `i'` would only give a longer subarray.

## Approach

- Compute `P` with `P[0] = 0`.
- Keep a deque of indices whose `P` values are strictly increasing.
- For each `i` from 0 to `n`: while the deque is non-empty and `P[i] - P[front] >= k`, update the answer with `i - front` and pop the front.
- Then while the deque is non-empty and `P[back] >= P[i]`, pop the back.
- Push `i`.
- Return the answer, or `-1` if it was never set.

```text
P = prefix sums of nums, P[0] = 0
q = empty deque
ans = infinity
for i, v in enumerate(P):
    while q not empty and v - P[q.front] >= k:
        ans = min(ans, i - q.pop_front())
    while q not empty and P[q.back] >= v:
        q.pop_back()
    q.push_back(i)
return -1 if ans == infinity else ans
```

The deque invariant is that indices increase and their prefix values strictly increase. The back rule restores it: if `P[back] >= P[i]`, then `back` is dominated for every future right end - `P[i]` is no larger and `i` is later, so any subarray starting at `back` is at least as long as one starting at `i`. The front rule is safe because `i` is the first right end that works for that front index: any later end gives a longer subarray, so the index can be discarded after one use. No optimum is missed: take an optimal `(j, i)`. If `j` is still in the deque at time `i`, the front loop pops it, recording `i - j`; if it was popped from the front earlier, an even shorter valid length was recorded; if it was popped from the back, it was replaced by a later index with a smaller prefix, which also forms a valid shorter subarray ending at `i`. Every recorded length is valid, so the minimum is the optimum.

## Complexity

- **Time:** `O(n)` - each index is pushed once and popped at most once from either end.
- **Space:** `O(n)` - the prefix array and the deque.

## Edge cases

- No subarray reaches `k` (e.g. `[1, 2]`, `k = 4`): returns `-1`.
- A single element `>= k`: answer 1.
- All positive numbers: behaves like a sliding window, and the deque finds the minimum.
- Negative numbers: prefix sums stop being monotone; the back rule tames them.
- `k` up to `10^9` with `n = 10^5`: prefix sums reach `10^{10}`, so use 64-bit integers.
- The whole array is the only valid subarray: length `n` is still found at `i = n`.
