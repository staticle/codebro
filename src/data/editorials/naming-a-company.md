Given unique ideas, count ordered pairs `(A, B)` such that swapping the first letters of `A` and `B` yields two strings that are not in the original list; the company name is `A B`, so the pair is ordered. With $5 \times 10^4$ ideas, checking every pair is $2.5 \times 10^9$ swaps - too many. The key is that a swap only touches the first letter, and there are just 26 of those, so everything can be bucketed by initial.

## Approach

Let `swap(v, j)` mean `v` with its first letter replaced by `j`. For a pair `A` (initial `i`) and `B` (initial `j`), the result is valid exactly when `swap(A, j)` and `swap(B, i)` are both absent. Precompute

`f[i][j]` = number of ideas with initial `i` whose `swap(·, j)` is absent.

With a hash set of the ideas, each of these 26 tests is O(1) per string. Then for each idea `A` with initial `i`, every `j` with `swap(A, j)` absent contributes `f[j][i]` valid partners `B` - exactly those starting with `j` whose swapped version (initial `i`) is absent. Summing over all `A` and `j` counts each ordered valid pair once. Note `f[i][i]` is always 0, since `swap(A, i) = A` is in the set, so pairs with equal initials never contribute.

```text
s = set(ideas)
f[26][26] = 0
for v in ideas:
    i = index of v[0]
    for j = 0 .. 25:
        if swap(v, j) not in s:
            f[i][j] += 1

ans = 0
for v in ideas:
    i = index of v[0]
    for j = 0 .. 25:
        if swap(v, j) not in s:
            ans += f[j][i]
return ans
```

`f[i][j]` counts exactly the ideas `B` with initial `j` for which `swap(B, i)` is absent, by construction. For a fixed `A`, the inner loop adds this count precisely for the `j` where `swap(A, j)` is absent, so the pair `(A, B)` is counted iff both swapped names are absent - the definition of valid. Every ordered pair is considered once, when `A` is its first element, and distinct ideas make the concatenations `A B` distinct, so no name is double counted.

## Complexity

- **Time:** $O(26 \cdot n \cdot L)$ where `L <= 10` is the string length for hashing, i.e. effectively $O(n)$ with a constant of 26.
- **Space:** $O(n + 26^2)$ for the set and the table.

## Edge cases

- All ideas share one initial: only one row of `f` is ever nonzero, and every pair fails - answer 0.
- All initials distinct: every ordered pair is valid, $n(n-1)$.
- `["lack","back"]`: each swapped name exists, answer 0.
- Ideas with the same suffix in different buckets (e.g. `coffee`/`toffee`): the swap recreates an existing idea, so the pair is rejected by the membership test.
- Swapping to a letter with no ideas: always absent, so those partners always count.
- The answer can be about $2.5 \times 10^9$, which overflows a 32-bit int - the Java reference returns `long`.
