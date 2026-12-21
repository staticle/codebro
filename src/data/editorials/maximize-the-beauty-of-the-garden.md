Remove flowers so that at least two remain, the first and last have the same beauty, and the sum of the remaining beauties is as large as possible. Interior flowers can be kept or dropped freely without affecting validity, and values may be negative, so the naive traps are keeping everything positive and hoping the ends match, or enumerating all `O(n^2)` endpoint pairs. The endpoints are forced to be a matching pair, so the real question is how much positive beauty can be harvested between two equal values.

## The key observation

Fix the endpoints: equal value `v` at positions `l < r`. The best interior keeps exactly the positive flowers, giving `2v + sum(max(flowers[j], 0) for l < j < r)`. Prefix sums of `max(flowers[j], 0)` evaluate that in `O(1)`, and only the first occurrence of each value needs to be considered - replacing `l` with an earlier equal occurrence only adds non-negative interior terms.

## Approach

- Build a prefix array `p` with `p[i + 1] = p[i] + max(flowers[i], 0)`.
- Keep a map `d` from value to its first index, and `ans = -infinity`.
- For each index `i` with value `v`:
- If `v` was seen at `d[v]`, the candidate garden keeps both endpoints and all positive flowers strictly between them: `p[i] - p[d[v] + 1] + 2 * v`; update `ans`.
- Otherwise record `d[v] = i`.
- Return `ans`; the constraints guarantee at least one repeated value, so a valid pair exists.

```text
p = [0] * (n + 1)
d = {}
ans = -infinity
for i, v in enumerate(flowers):
    if v in d:
        ans = max(ans, p[i] - p[d[v] + 1] + 2 * v)
    else:
        d[v] = i
    p[i + 1] = p[i] + max(v, 0)
return ans
```

Consider any valid garden with endpoints `l < r`, equal value `v`, and interior set `I`. Its beauty is `2v + sum(flowers[j] for j in I)`, which is at most `2v + sum(max(flowers[j], 0) for l < j < r)`, because each interior term is bounded by its positive part. Keeping every positive interior flower attains that bound, so this expression is the best garden with those endpoints. If `l0` is the first occurrence of `v`, then `l0 <= l`, and the extra interior positions between `l0` and `l` contribute only non-negative amounts, so the candidate at `(l0, r)` is at least as good as `(l, r)`. The scan evaluates exactly that candidate when it reaches `r`, for every value `v`, hence the maximum over all valid gardens is returned. Note that a negative interior flower would only lower the sum, and dropping a positive one would only lower it too - the interior choice is optimal.

## Complexity

- **Time:** `O(n)` - one pass, with `O(1)` map and prefix operations per index.
- **Space:** `O(n)` for the prefix array and the first-occurrence map.

## Edge cases

- All values negative: the best is the two endpoints of the largest repeated value, `2v`, with no interior kept; `[-1, -2, 0, -1]` gives `-2`.
- Zeros as endpoints: `2 * 0` plus positive interior; zeros inside contribute nothing.
- A value appearing more than twice: the first occurrence paired with each later one is considered, and later left endpoints can never improve on the first.
- The answer can be negative, so `ans` must start below every possible sum rather than at `0`.
- At least one valid garden is guaranteed, so `ans` is always updated at least once.
