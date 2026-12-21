The street is a string of `'H'` (a hamster) and `'.'` (empty). A hamster at index `i` is fed only if a food bucket sits at `i - 1` or `i + 1`, and buckets may be placed only on empty cells. Return the minimum number of buckets that feeds every hamster, or `-1` if some hamster cannot be fed.

The constraints are local: two adjacent hamsters (`HH`) have no empty cell between them, and an `H` with no empty neighbor at all is hopeless. A naive search over placements, or a DP over subsets of positions, is unnecessary once you notice that the only decision for a hamster is which side its bucket goes on, and that this choice can be made greedily.

## The key observation

Look at the leftmost hamster that is not yet fed. Its bucket must be at `i - 1` or `i + 1`. If `i + 1` is empty, putting the bucket there is never worse than putting it at `i - 1`: it feeds the current hamster and can also feed a hamster at `i + 2`, whereas a bucket at `i - 1` can help nothing further to the right. So whenever the right neighbor is empty, take it; otherwise fall back to the left neighbor.

## Approach

The reference scans left to right, counting buckets as it decides them:

1. On an `H`, if `i + 1 < n` and `street[i + 1] == '.'`, place a bucket at `i + 1`: increment the answer and skip two cells. The skip matters twice - the bucket cell is consumed, and a hamster at `i + 2` is already fed by that same bucket, so it must not be charged a second bucket.
2. Otherwise, if `i > 0` and `street[i - 1] == '.'`, increment the answer. The previous skip guarantees no bucket has been counted at that cell yet: an earlier hamster that placed a bucket there would have jumped over `i`.
3. Otherwise the hamster has no empty neighbor, so return `-1`.

```text
ans = 0, i = 0, n = len(street)
while i < n:
    if street[i] == 'H':
        if i + 1 < n and street[i + 1] == '.':
            ans += 1
            i += 2          # bucket at i+1; a hamster at i+2 is fed too
        else if i > 0 and street[i - 1] == '.':
            ans += 1        # bucket at i-1, shared with the previous hamster
        else:
            return -1
    i += 1
return ans
```

An exchange argument proves the greedy optimal. Assume the hamsters left of `i` are fed by the buckets counted so far, minimally. The leftmost unfed hamster `i` needs a bucket at `i - 1` or `i + 1`. If `i + 1` is empty, any solution using `i - 1` can move that bucket to `i + 1`: `i` stays fed, nothing to the left still needs it, and every remaining hamster interval that contained `i - 1` also contains `i + 1` because all hamster intervals have the same length. The code commits to that choice and skips the two covered cells. If `i + 1` is not empty, `i` must be fed from `i - 1`, exactly what the else branch counts. When neither neighbor is empty, no placement can feed `i`, so `-1` is correct.

## Complexity

- **Time:** $O(n)$ - each index is visited once and the skip only moves forward.
- **Space:** $O(1)$ - a counter and an index.

## Edge cases

- `"H"`: no empty neighbor, returns `-1`.
- `".H."`: one bucket, placed at index 2.
- `"H.H"`: one bucket at index 1 feeds both hamsters; the skip prevents double counting.
- `"HH"`: `-1`, there is no empty cell for a bucket.
- No hamsters: the branch is never entered and the answer stays `0`.
