Process `instructions` left to right, inserting each value into a growing sorted multiset. Each insertion costs the smaller of the number of strictly smaller elements already present and the number of strictly greater ones, and you return the total cost modulo `10^9 + 7`. Both the length and the values are up to `10^5`. The naive trap is to really keep a sorted array: locating the position is `O(log n)` but each insertion shifts `O(n)` elements, making the whole process `O(n^2)`; recounting the two sides by scanning is even worse.

## The key observation

The cost only needs two prefix counts over values: how many inserted elements are `< x` and how many are `> x`. A Fenwick tree (binary indexed tree) over the value range returns both in `O(log V)` and supports point insertion in `O(log V)`.

## Approach

Build a BIT sized to `max(instructions)`. For each index `i` with value `x`:

- `less = query(x - 1)` - strictly smaller.
- `greater = i - query(x)` - everything inserted so far (`i` elements) minus everything `<= x`; equal values are excluded, as the definition requires.
- Add `min(less, greater)` to the answer, insert `x` with `update(x, 1)`, and reduce modulo `10^9 + 7`.

The BIT stores counts per value; `query` is the standard prefix-sum walk over `x, x - (x & -x), ...` and `update` adds to `x` and every ancestor `x + (x & -x)`.

```text
tree = BIT(max(instructions))
ans = 0
for i, x in enumerate(instructions):
    less = tree.query(x - 1)
    greater = i - tree.query(x)
    ans = (ans + min(less, greater)) % MOD
    tree.update(x, 1)
return ans
```

At the start of iteration `i` the multiset contains exactly `instructions[0..i-1]`, which is precisely the state described before inserting `instructions[i]`. A BIT prefix query returns the number of inserted values in the range `[1..t]`, so `query(x - 1)` is the strictly-smaller count and `i - query(x)` is the strictly-greater count - elements equal to `x` appear in `query(x)` and on neither side. The cost added is therefore exactly the problem's minimum, and summing over all insertions gives the total. The modulus is safe because every cost is a non-negative integer and modular addition preserves the final residue.

## Complexity

- **Time:** `O(n log V)` - two queries and one update per element, with `V = max(instructions) <= 10^5`.
- **Space:** `O(V)` for the tree.

## Edge cases

- Duplicates: equal values count on neither side, so `[3, 3, 3]` costs `0`.
- Already sorted ascending: nothing is greater, cost `0`.
- Already sorted descending: nothing is smaller, cost `0`.
- One element: cost `0`.
- A value inserted in the middle of a long run is where the cost grows, e.g. `[1, 5, 6, 2]` costs `1`.
- The running total reaches about `n^2 / 2` (~5e9), so fixed-width languages need 64-bit arithmetic even before the modulus.
- Values could be coordinate-compressed if the range were huge; here the direct range is fine.
