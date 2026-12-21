Houses `1..n` sit on a line, joined by the streets between consecutive houses plus one extra street connecting `x` and `y`. For every `k`, count ordered pairs of houses whose shortest distance is exactly `k`. With `n <= 100` an $O(n^2)$ solution is enough, but it has to get the shortcut right: "just use the line" or "always use the shortcut" is wrong because the extra street only helps for some pairs.

## The key observation

A shortest path uses the extra street at most once - it never repeats a vertex - and the graph without it is a line. So for houses `i < j` there are only three candidates:

- along the line: `j - i`;
- `i -> x`, cross to `y`, then `y -> j`: `|i-x| + 1 + |j-y|`;
- `i -> y`, cross to `x`, then `x -> j`: `|i-y| + 1 + |j-x|`.

The distance is the minimum of the three.

## Approach

Enumerate every unordered pair `i < j`, add the minimum candidate to a histogram, and count each pair twice because `(i,j)` and `(j,i)` are both ordered pairs.

```text
ans = [0] * n
for i = 0 to n-1:
    for j = i+1 to n-1:
        d = min(j - i,
                abs(i-x) + 1 + abs(j-y),
                abs(i-y) + 1 + abs(j-x))
        ans[d-1] += 2
return ans
```

Correctness: in a graph with one extra edge, a shortest path is either a line path, or a line path that uses the edge exactly once in one of its two directions; the three candidates are exactly those lengths, so their minimum is the true distance. Every unordered pair is enumerated once and multiplied by two, so `ans[k-1]` ends up as the number of ordered pairs at distance `k`.

## Complexity

- **Time:** $O(n^2)$ - one constant-time computation per pair.
- **Space:** $O(n)$ for the result.

## Edge cases

- `x == y`: the extra street is a self-loop and never shortens a path; the minimum stays `j - i`.
- `x > y`: the formulas are symmetric, so no swap is needed.
- `n = 2`: a single pair, giving `ans = [2, 0]`.
- Adjacent shortcut `|x-y| = 1`: the extra street duplicates a line street and changes nothing.
- Distances never reach `n`, so the last entry of `ans` is always 0.
