Inside a rectangle with corners $(0,0)$ and $(X,Y)$ we need a path between those corners that avoids every disk and touches the boundary only at the two corners. Coordinates go up to $10^9$ and there are up to 1000 circles, so grid BFS or sampling is impossible; the question is purely about how the disks block the rectangle.

## The key observation

Split the boundary between the two corners into two arcs: $A$ = left edge plus top edge, $B$ = bottom edge plus right edge. A valid path exists iff no connected obstacle inside the rectangle joins $A$ to $B$, and neither corner lies in a disk. A connected set meeting both arcs separates the corners (Jordan curve theorem), so any path must cross it; conversely, if no obstacle component bridges the arcs, the free region still connects the corners. Overlapping disks form one obstacle, so this becomes reachability on a graph of circles.

## Approach

First reject if any circle contains $(0,0)$ or $(X,Y)$. A circle meets arc $A$ if it intersects the left edge ($|cx| \le r$ with $0 \le cy \le Y$) or the top edge ($|cy - Y| \le r$ with $0 \le cx \le X$); arc $B$ is symmetric with the right and bottom edges. Two circles are linked when their disks intersect (center distance $\le r_1 + r_2$) and the overlap is inside the rectangle. The reference tests the point
$$P = \left(\frac{x_1 r_2 + x_2 r_1}{r_1 + r_2}, \frac{y_1 r_2 + y_2 r_1}{r_1 + r_2}\right),$$
which lies in both disks whenever they intersect, and requires $P_x < X$ and $P_y < Y$. DFS from every circle touching $A$; reaching a circle touching $B$ means the corner is unreachable.

```text
if any circle contains (0, 0) or (X, Y):
    return false
visited = [false] * len(circles)
for i in circles:
    if not visited[i] and touches_left_or_top(i):
        if dfs(i):
            return false
return true

dfs(i):
    if touches_right_or_bottom(i):
        return true
    visited[i] = true
    for j not visited with disks i and j intersecting:
        P = weighted point of i and j
        if P.x < X and P.y < Y and dfs(j):
            return true
    return false
```

Each accepted link contains a common point inside the rectangle, so a DFS chain is a genuinely connected set starting on $A$ and ending on $B$: a real barrier, and returning false is justified. If the search finds no such chain, no obstacle component bridges the two arcs, and the separation argument above leaves a corner-to-corner path. Corner coverage is excluded up front because a path may touch the boundary at the corners.

## Complexity

- **Time:** $O(C^2)$ for $C$ circles - each pair is tested once.
- **Space:** $O(C)$ for the visited array and the recursion.

## Edge cases

- A circle covering a corner - immediate false.
- One circle crossing both arcs - false without any chain.
- Disks entirely outside the rectangle - they touch no edge and are ignored.
- Tangency counts as blocking (`<=`), because the path may not touch a disk at all.
- A huge disk covering the whole rectangle - false.
- No circle near the boundary - true.
