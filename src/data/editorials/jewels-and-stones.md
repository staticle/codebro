We are given two short strings: `jewels`, listing the stone types that count as jewels, and `stones`, the stones we actually have. The answer is how many stones are jewels. The only real constraint is case sensitivity - `"a"` and `"A"` are different types - so a naive lowercase comparison is wrong. The other naive trap is scanning `jewels` once per stone, which is `O(j * s)`; with a membership structure the scan becomes linear.

## The key observation

Membership in `jewels` is a set query, and the set is tiny (at most 52 distinct letters). Building a set once and then testing each stone turns the double loop into two independent passes.

## Approach

- Insert every character of `jewels` into a set.
- Walk `stones`, counting each character that is in the set.
- Return the count.

```text
jset = set of characters in jewels
ans = 0
for c in stones:
    if c in jset:
        ans += 1
return ans
```

Because the set contains exactly the jewel types and characters are compared exactly (no case folding), a stone is counted if and only if its type appears in `jewels`. The count is therefore exactly the number of stones that are jewels.

## Complexity

- **Time:** `O(j + s)` - one pass to build the set, one pass over the stones; set lookups are `O(1)` expected.
- **Space:** `O(j)` for the set, or `O(1)` with a fixed 128-entry boolean table since the alphabet is bounded.

## Edge cases

- No overlap: `jewels = "z"`, `stones = "ZZ"` returns 0.
- Case matters: `jewels = "aA"`, `stones = "aAAbbbb"` returns 3.
- Repeated jewel types cannot occur (the statement guarantees uniqueness in `jewels`), but repeated stones are counted once each - `"aa"` against jewel `"a"` returns 2.
- Both strings are non-empty, so no empty-input handling is required.
