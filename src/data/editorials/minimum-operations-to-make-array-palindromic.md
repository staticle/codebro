One operation replaces every occurrence of `x` by `y`; we want a palindrome for the least operations. With $n$ up to $10^5$ and values up to $10^9$ there is no room for per-pair simulation of value changes, and the naive trap is counting mismatched mirrored pairs - it overcounts when several pairs mention the same value (two pairs `(1,2)` need one operation, not two) and under-plans for chains (`(1,2)` and `(2,3)` need two).

## The key observation

Every mirrored pair `(a, b)` forces `a` and `b` to end up equal, and forcing is transitive: if `1` must equal `2` and `2` must equal `3`, all three collapse into one class. Model values as nodes and each mismatched pair as an edge; every connected component must be collapsed to a single value. Collapsing a component of `s` values takes `s - 1` operations, and one operation merges exactly two classes, so the answer is the number of merges - exactly what a union-find counts.

## Approach

- Maintain a union-find over values in a hash map (values are sparse and large): `find` creates a singleton on first sight and compresses paths.
- Scan `i` over the first half only; let `x = nums[i]` and `y = nums[n - i - 1]`.
- If `x != y` and their roots differ, union the roots and increment the answer.
- Equal values need nothing; the middle of an odd-length array is never compared.
- Return the number of successful unions.

```text
parent = {}
find(x):
    if x not in parent: parent[x] = x
    if parent[x] != x: parent[x] = find(parent[x])
    return parent[x]

ans = 0
for i in 0..n/2-1:
    x = nums[i]; y = nums[n-1-i]
    if x != y:
        px = find(x); py = find(y)
        if px != py:
            parent[px] = py
            ans += 1
return ans
```

Upper bound: collapsing each component to one value - replace every other member by a chosen representative - costs `s - 1` operations per component and makes every mirrored pair equal, so `ans` operations suffice. Lower bound: at the end all values in one initial component must be equal, since each edge's endpoints are equal and equality is transitive, and one operation can reduce the number of distinct classes by at most one; at least `sum(s - 1)` operations are therefore necessary. The union-find increments exactly once per merge that reduces the component count, so it returns exactly this number.

## Complexity

- **Time:** `O(n α(V))` with `V` distinct values - near-linear, path compression only.
- **Space:** `O(V)` for the parent map.

## Edge cases

- Already palindromic (`[3,4,3]`): 0.
- Odd length: the middle element is never compared.
- Chain `(1,2), (2,3)` costs 2; the repeated pair `(1,2), (1,2)` costs 1.
- Disjoint pairs cost one operation each.
- A value appearing in several pairs is handled by the shared roots.
