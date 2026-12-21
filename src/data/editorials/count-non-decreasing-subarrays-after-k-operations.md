Count subarrays that can be made non-decreasing with at most `k` increments, each increment raising one element by 1. With `n` up to `10^5`, checking every subarray is `O(n^2)` at best, and recomputing its cost from scratch makes it worse. The trap is to treat the operations greedily per subarray without noticing that the minimal cost has a closed form and that it can be maintained as the window slides.

## The key observation

Only increments are allowed, so the cheapest way to fix a subarray is to raise each element to the running maximum seen so far:

```text
cost(l, r) = sum over i in [l, r] of (max(nums[l..i]) - nums[i])
```

Raising anything higher is wasted work, and each element must reach at least the final value of its predecessor, which is at least the prefix maximum.

Two monotonicity facts follow: `cost(l, r)` never decreases when `r` grows, and never decreases when `l` moves left (adding an element can only raise prefix maxima). That makes a two-pointer window valid: for each left end `l` there is a largest feasible right end `r`, and `r` only moves left as `l` moves left.

## Approach

The reference scans `l` from right to left, keeping the window `[l, r]` and its exact cost, plus a monotonic deque `q` of indices with strictly decreasing values whose front is the maximum of the window. The deque encodes the blocks of equal prefix maximum.

When a new element `x = nums[l]` arrives, it becomes the prefix maximum for every block whose value is `<= x`. Pop such a block starting at `s`; the next block start (or `r + 1`) is where it ends, so the cost grows by `(end - s) * (x - nums[s])`. Ties are popped too, keeping the deque strict.

After pushing `l`, if the cost exceeds `k`, drop the right end: removing `r` saves exactly `prefixMax(r) - nums[r] = nums[q.front] - nums[r]` (the front is the window max, and it is `r` itself when `r` is the leftmost occurrence of the max, in which case it also leaves the deque). Then add `r - l + 1` - all subarrays starting at `l` that end at or before `r` are feasible.

```text
q = empty deque of indices (values strictly decreasing)
cost = 0; r = n - 1; ans = 0

for l = n-1 down to 0:
    x = nums[l]
    while q not empty and nums[q.back] <= x:
        s = q.pop_back()
        end = q.back if q not empty else r + 1
        cost += (end - s) * (x - nums[s])
    q.push_back(l)
    while cost > k:
        cost -= nums[q.front] - nums[r]
        if q.front == r: q.pop_front()
        r -= 1
    ans += r - l + 1
```

Invariant: `cost` equals `cost(l, r)` and `q` holds exactly the prefix-maximum breakpoints of `[l, r]`, so popping blocks updates the cost exactly. After shrinking, `r` is the largest feasible endpoint, and the monotonicity above guarantees no later `l` needs a larger `r`. Each index enters and leaves the deque once and `r` only decreases, so the scan is linear.

## Complexity

- **Time:** `O(n)` amortized.
- **Space:** `O(n)` for the deque.

## Edge cases

- `k` huge or the array already sorted: every subarray counts, `n(n+1)/2`.
- Strictly decreasing input: only short subarrays fit, so the window shrinks aggressively.
- Single elements always count (cost 0).
- Equal neighbours: popped with `<=` but contribute zero cost.
- Costs reach about `10^14` (values `10^9` times `10^5` elements) and the count about `5 * 10^9`, so both need 64-bit arithmetic.
