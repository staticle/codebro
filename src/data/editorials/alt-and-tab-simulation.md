`windows` lists the open windows from top to bottom, and each query brings one window to the top. Both lengths reach $10^5$, so the literal simulation - locate the window and move it to the front for every query - is $O(nq)$ and far too slow. The final order has to be derived from the queries as a whole.

## The key observation

Only the last query of each window matters: after it, that window stays above every window queried earlier, and later queries only push other windows above it. Therefore the queried windows appear at the top in reverse chronological order of their last occurrences, followed by the never-queried windows in their original relative order.

## Approach

Walk `queries` backwards, adding each window the first time it is seen, then append the windows that were never queried. Deduplication is handled by a set.

```text
seen = empty set
ans = []
for q in reverse(queries):
    if q not in seen:
        seen.add(q)
        ans.append(q)
for w in windows:
    if w not in seen:
        ans.append(w)
return ans
```

The reverse walk emits windows in exactly the order of their last queries, from latest to earliest, which is the final top-to-bottom order among queried windows. Windows never queried are never moved by any query, so their pairwise order is untouched and they all end below the queried ones; appending them in the original order preserves it. Every window appears exactly once, so `ans` is the complete final state.

## Complexity

- **Time:** $O(n + q)$ - one pass over each array.
- **Space:** $O(n)$ for the set and the result.

## Edge cases

- The same window queried many times - it appears once, at its last query.
- Every window queried - the second loop appends nothing.
- A query for the window already on top - no change, and deduplication keeps it that way.
- `n = 1` - the single window is always the answer.
- Windows never mentioned by any query - they keep their initial order.
