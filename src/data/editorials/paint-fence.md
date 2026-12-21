Paint `n` posts with `k` colors, exactly one color per post, so that no three consecutive posts share a color. `n` is at most 50 while `k` can be `10^5`, so the answer is combinatorial and enumerating the `k^n` paintings is hopeless. The naive trap is tracking only the color of the previous post: whether the next post may repeat it depends on whether the run already has length two, so the state needs one bit - "same as previous" or "different" - rather than the color itself.

## Approach

Let `f[i]` be the number of valid paintings of posts `0..i` where post `i` differs from post `i-1`, and `g[i]` the number where post `i` equals post `i-1`. For the first post there is no predecessor: `f[0] = k` (any color) and `g[0] = 0`.

For each later post:

- A different color is always legal, whichever state came before, and there are `k - 1` choices: `f[i] = (f[i-1] + g[i-1]) * (k - 1)`.
- A repeated color is legal only if post `i-1` differed from `i-2`, and then the color is forced: `g[i] = f[i-1]`.

The answer is `f[n-1] + g[n-1]`, covering both possible endings.

```text
f[0] = k, g[0] = 0
for i = 1 to n - 1:
    f[i] = (f[i - 1] + g[i - 1]) * (k - 1)
    g[i] = f[i - 1]
return f[n - 1] + g[n - 1]
```

Every valid painting ends in exactly one of the two states, so summing them counts each once. The transitions are exact: extending with a different color can never create a run of three, while extending with the same color creates one unless the previous pair already differed, which is precisely the condition `g[i] = f[i-1]`. By induction over `i`, `f[i] + g[i]` equals the number of legal paintings of the first `i + 1` posts, so the final sum is the required count.

## Complexity

- **Time:** `O(n)` - one constant-time transition per post.
- **Space:** `O(n)` as written for the two arrays; only `f[i-1]` and `g[i-1]` are read, so rolling variables reduce it to `O(1)`.

## Edge cases

- `n = 1`: returns `k`, the single post can be any color.
- `n = 2`: returns `k^2`; equal colors are allowed because a run of three is impossible.
- `k = 1`: returns 1 for `n <= 2` and 0 for `n >= 3` - with one color any third post would repeat.
- `n = 7, k = 2`: returns 42, matching the Fibonacci-like growth of the two-state recurrence.
- Large `k`: the multiplication can be large, but the problem guarantees the final answer fits in a signed 32-bit integer.
