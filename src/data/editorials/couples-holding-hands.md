`2n` people sit in a row, couple `k` is `(2k, 2k+1)`, and a swap exchanges any two people. We need the minimum swaps so every couple sits on the same couch (adjacent pair of seats). The naive trap is simulating swap sequences - with `n <= 30` a search over arrangements is hopeless. The reference solution observes that the seating defines a graph: couples are vertices, couches are edges, and each connected component can be fixed independently.

## Approach

1. Use a union-find over the `n` couples.
2. For each couch `(row[i], row[i+1])` with `i` stepping by 2, union the couple ids `row[i] >> 1` and `row[i+1] >> 1` (a self-union when the couple is already together).
3. Count the roots - the connected components.
4. Return `n - roots`.

```text
n = len(row) / 2
parent = [0, 1, ..., n-1]
for i in 0, 2, 4, ...:
    union(row[i] >> 1, row[i+1] >> 1)
components = number of i with find(i) == i
return n - components
```

Each couple occupies two seats, so in the graph it has degree 2; a component with `k` couples therefore has exactly `k` edges (couch ends), i.e. `k` couches. A component of size `k` needs at least `k - 1` swaps: consider the potential `n - (number of components)`; a swap rewires two couches, and it can increase the component count by at most 1, so the potential drops by at most 1, while it must reach 0. And `k - 1` suffice: in a component with `k > 1`, take a couple on the component's cycle and swap one of its members with the partner of a member of an adjacent couch - that couple becomes correctly seated and splits off as its own component, leaving `k - 1` couples. Induction peels every component. Summing `(k_c - 1)` over components gives `n - components`.

## Complexity

- **Time:** `O(n α(n))` with path compression and union by rank - effectively linear.
- **Space:** `O(n)` for the parent array.

## Edge cases

- Everyone already seated together: `n` components, answer 0.
- One big cycle: one component, answer `n - 1`.
- `n = 2`: answer 0 or 1.
- Couch pairs like `(3, 2)`: couple ids are `1, 1`, a self-union - order and parity are handled by `>> 1`.
- Several independent cycles: the answer sums `k - 1` per component.
