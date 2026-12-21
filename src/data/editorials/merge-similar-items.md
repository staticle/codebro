Two arrays of `[value, weight]` pairs describe two inventories. Values are unique inside each array, but the same value can appear in both, and the task is to return one array of `[value, total weight]` sorted ascending by value. With up to 1000 items per array a pairwise match is still fast enough, but it is the wrong habit: the same shape with larger inputs needs a merge by value. The usual traps are concatenating the arrays and forgetting to combine equal values, or assuming the inputs are already sorted - they are not.

## Approach

The reference treats both arrays as updates to one map from value to weight. A `Counter` (or a plain hash map) accumulates `cnt[v] += w` for every pair in `items1`, then for every pair in `items2`. Since values are unique within one array, no pair is counted twice; across arrays they collapse into one entry holding the sum. Finally the map's keys are sorted and each key is emitted as `[v, cnt[v]]`.

```text
cnt = empty map from value to weight
for (v, w) in items1: cnt[v] += w
for (v, w) in items2: cnt[v] += w
ret = []
for v in sorted(keys of cnt): ret.append([v, cnt[v]])
return ret
```

After the two loops, `cnt[v]` is exactly the total weight of every item whose value is `v`: each input pair adds its weight once, and only pairs with the same value share a bucket. Sorting the distinct values and emitting them in that order satisfies the required ascending output, and no value can be emitted twice because the map has one entry per value.

## Complexity

- **Time:** $O(m + n + u \log u)$ - one pass over each array, then sorting the $u \le m + n$ distinct values.
- **Space:** $O(u)$ for the map and the output.

## Edge cases

- A value present in both arrays gets its weights summed, as with value `1` in the first example.
- A value present in only one array keeps its original weight.
- Either array may contain a single item.
- Input order is arbitrary; only the sorted keys determine the output order.
- All weights are positive, so every map entry is a real item and nothing has to be filtered out.
