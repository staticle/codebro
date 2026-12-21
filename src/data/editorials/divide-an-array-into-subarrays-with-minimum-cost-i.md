Split `nums` into three non-empty contiguous subarrays; the cost of a subarray is its first element, and the total cost must be minimized. With `n <= 50` one could enumerate both cut points (`O(n^2)` pairs) and pass, but the structure collapses the problem to a linear scan. The trap is to assume the cut values must be adjacent (they need not be) or to think the contents of the later subarrays matter beyond their first element.

## The key observation

The first subarray always starts at index `0`, so its cost is fixed at `nums[0]`. The second and third subarrays start at some indices `p < q` with `1 <= p` and `q <= n - 1` - any such pair is a valid split, because the pieces `[0..p-1]`, `[p..q-1]`, `[q..n-1]` are non-empty. So the total is `nums[0] + nums[p] + nums[q]`, and the problem is just: take the two smallest values among `nums[1:]`.

## Approach

- Keep `b` and `c` as the two smallest values seen in `nums[1:]`, initialized to infinity.
- For each `x` in `nums[1:]`:
  - if `x < b`, demote `b` to `c` and set `b = x`;
  - else if `x < c`, set `c = x`.
- Return `nums[0] + b + c`.

```text
b = c = infinity
for x in nums[1:]:
    if x < b: c, b = b, x
    elif x < c: c = x
return nums[0] + b + c
```

Every valid split corresponds to a pair `p < q`, with cost `nums[0] + nums[p] + nums[q]`, and every pair gives a valid split, so the minimum equals `nums[0]` plus the minimum sum of two elements from distinct positions of the suffix - which is exactly the sum of its two smallest values. The loop maintains the invariant `b <= c` are the two smallest values processed so far: a new value smaller than `b` pushes the old `b` into `c`, a value between them replaces `c`, and anything larger changes nothing. By induction the final `b + c` is the minimal pair sum.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)`.

## Edge cases

- `n = 3`: the only split is `[0]`, `[1]`, `[2]`, so the answer is the sum of all three elements.
- Duplicates: `[5,1,1]` gives `5 + 1 + 1 = 7`; the `elif` keeps equal values in both slots.
- `nums[0]` is always paid even if it is the smallest element.
- Two equal minima in the suffix: both are picked, since positions differ.
