Two run-length encoded arrays describe two equal-length expanded arrays; multiply them elementwise and return the result in run-length encoded form, compressed to the minimum possible length. Expanding is the naive trap: one segment can carry up to $10^4$ repetitions and there can be $10^5$ segments, so the expanded arrays can hold a billion entries even though the encoding itself is small. The only information that matters is where the runs of the two arrays begin and end relative to each other.

## The key observation

Inside the overlap of one run of `encoded1` and one run of `encoded2`, both values are constant, so the product is constant too. The overlap length is the smaller of the two remaining frequencies. After consuming it, at least one run is exhausted, so a single walk with a pointer visits every run once.

## Approach

Keep an index `j` into `encoded2` and, for the current segment `(vi, fi)` of `encoded1`, loop while `fi > 0`. The shared length is `f = min(fi, encoded2[j].freq)` and the product value is `v = vi * encoded2[j].val`. Append `(v, f)` to the answer, except that when the previously emitted run has the same value, add `f` to its frequency instead - this merge is what keeps the encoding minimal, since equal products can come from different value pairs (for example `2*3` followed by `1*6`). Then subtract `f` from `fi` and from `encoded2[j].freq`, advancing `j` when the latter reaches zero.

```text
ans = []
j = 0
for (vi, fi) in encoded1:
    while fi > 0:
        f = min(fi, encoded2[j].freq)
        v = vi * encoded2[j].val
        if ans is not empty and ans.last.val == v:
            ans.last.freq += f
        else:
            ans.append((v, f))
        fi -= f
        encoded2[j].freq -= f
        if encoded2[j].freq == 0:
            j += 1
return ans
```

Before each inner iteration, `fi` and `encoded2[j].freq` are exactly the numbers of unconsumed elements of the current runs, and the consumed prefixes of both expanded arrays have equal length. The next `f` elements of both expanded arrays come from these two constant runs, so all their products are `v`, and `f` is maximal because one run ends there. Advancing the exhausted run restores the invariant, and when the loop ends every element has been consumed. Merging adjacent equal values yields the unique encoding with maximal runs, which is the minimum-length one.

## Complexity

- **Time:** $O(|\text{encoded1}| + |\text{encoded2}|)$ - every inner iteration exhausts at least one run, and runs are never revisited.
- **Space:** $O(1)$ beyond the returned encoding.

## Edge cases

- A single run on each side: exactly one output run.
- Adjacent chunks with equal products but different value pairs: merged into one run.
- One run of `encoded1` overlapping several runs of `encoded2`: split by the inner loop.
- The last run of `encoded2` is exhausted exactly when `encoded1` ends; `j` may move past the end but is never read again.
- Values are at most $10^4$, so products are at most $10^8$ and fit in a 32-bit integer.
