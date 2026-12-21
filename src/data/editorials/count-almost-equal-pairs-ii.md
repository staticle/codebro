Version ii allows up to two digit swaps and raises `n` to 5000 with values below `10^7`. Comparing pairs directly now costs too much - `O(n^2 * d^4)` if each pair tries all swap combinations - so the reference keeps the neighborhood idea from version i and extends it: for each number, generate every value reachable with at most two swaps and count matches against a hash map of values already seen.

## The key observation

A number has at most 7 digits, so the neighborhood is small: a first swap picks one of at most 21 position pairs, a second another 21, giving at most a few hundred distinct strings per number. Every product of at most two transpositions can be reordered so that the first swap uses the two smallest moved positions and the second swap only touches positions after the first index: two disjoint swaps are ordered by their smallest position, a 3-cycle `(a b c)` is `(a b)` followed by `(b c)`, and a single swap is the first swap with the second omitted. That is why, after swapping `(i, j)`, the inner loops only try pairs `i < p < q`.

## Approach

Sort `nums` and keep a count map. For each `x`, start `vis = {x}`; for every first swap `(i, j)`, swap and record, then for every second swap `(p, q)` with `i < p < q`, swap, record, and swap back; finally restore the first swap. Add the counts of all values in `vis`, then increment the count of `x`.

```text
sort(nums)
cnt = {}
ans = 0
for x in nums:
    vis = {x}
    s = digits of x
    for j in 0..len(s)-1:
        for i in 0..j-1:
            swap(s[i], s[j])
            vis.add(int(s))
            for q in i+1..len(s)-1:
                for p in i+1..q-1:
                    swap(s[p], s[q])
                    vis.add(int(s))
                    swap(s[p], s[q])
            swap(s[i], s[j])
    for y in vis:
        ans += cnt[y]
    cnt[x] += 1
return ans
```

`vis(x)` contains exactly the values reachable from `x` with at most two swaps: every generated string is clearly reachable, and the reordering argument shows nothing is missed. For the later `x` in sorted order and any earlier `y`, `y` is almost equal to `x` iff `y` is in `vis(x)` - `y` has at most as many digits, a swap in `y` cannot produce a longer `x`, and for equal lengths swaps are invertible. So the sum counts each pair once, at its later element; equal values pair through `x` in `vis(x)`.

## Complexity

- **Time:** `O(n log n + n d^5)` with `d <= 7` - `O(d^2)` first swaps times `O(d^2)` second swaps, each producing a string in `O(d)`; for `n = 5000` this is a few tens of millions of operations.
- **Space:** `O(n)` for the map plus `O(d^4)` for the current set.

## Edge cases

- `[1,10,100]`: all three pairs are almost equal through leading zeros - 10 becomes 01, 100 becomes 001 or 010.
- Single-digit numbers: no swaps exist, only duplicates pair.
- Swapping the same pair twice cancels out; it is generated but harmless.
- Leading zeros after swaps are expected: the string is parsed as an integer.
- 123 and 231: a 3-cycle needs two swaps, so this pair is almost equal here even though version i rejected it.
- The answer can reach roughly `n^2/2 = 12.5` million, which fits in a 32-bit integer.
