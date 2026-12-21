A valid square is centered at the origin, axis-parallel, and contains no two points with the same tag; maximize how many points it holds. The key observation is geometric: a point `(x, y)` lies inside the square of half-side `d` exactly when `max(|x|, |y|) <= d`. So a square does not select arbitrary points - it contains every point up to some Chebyshev radius, which means the contained set is always a prefix of the points sorted by `max(|x|, |y|)`. The naive trap is measuring with Euclidean distance, or checking tag duplicates only inside one radius group; a duplicate can come from an earlier, smaller radius.

## Approach

- Bucket every point by `d = max(|x|, |y|)`, keeping its index.
- Process radii in increasing order, maintaining a set of tags already inside.
- For each point in the current bucket: if its tag is already in the set, stop and return the count accumulated so far. Otherwise add the tag.
- If the whole bucket was added, increase the count by the bucket size and continue.

```text
groups = map from radius d to list of point indices
for i, (x, y) in points:
    groups[max(abs(x), abs(y))].append(i)

seen = empty set
ans = 0
for d in sorted(groups):
    for i in groups[d]:
        if s[i] in seen:
            return ans
        seen.add(s[i])
    ans += len(groups[d])
return ans
```

Any square with half-side `d` contains exactly the points whose radius is at most `d`, so its point set is a prefix of the radius groups. A prefix is valid exactly when all its tags are distinct. The first group that repeats a tag makes that prefix - and every longer prefix, since a bigger square only adds points and cannot remove the duplicate - invalid. Therefore the number of points in the longest valid prefix, which is what the loop accumulates, is the maximum. Points on the boundary count, since the comparison is `<=`.

## Complexity

- **Time:** `O(n log n)` - grouping is linear, sorting the distinct radii dominates.
- **Space:** `O(n)` for the groups and the tag set.

## Edge cases

- All tags distinct: every point fits, answer `n`.
- Two points with the same tag at the same radius: that whole group is excluded, because any square containing one contains both.
- Same tag at different radii: the smaller radius is inside every larger square, so processing stops at the larger group.
- Negative coordinates are handled by the absolute values.
- Answer can be `0`, e.g. `points = [[1,1],[-1,-1],[2,-2]]` with tags `"ccd"` - both radius-1 points share tag `c`.
- Side length zero is allowed, but it only contains a point at the origin.
