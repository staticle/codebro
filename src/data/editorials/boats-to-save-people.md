Each boat carries at most two people and at most `limit` total weight; everyone must be carried, and we want the fewest boats. Since `people[i] <= limit`, one person per boat is always feasible. Naive traps are trying all pairings and ad-hoc greedy pairing without a provable rule. The reference sorts and pairs the heaviest remaining person with the lightest remaining one.

## The key observation

Consider the heaviest remaining person `H` and the lightest `L`. If `H + L > limit`, then `H` cannot share a boat with anyone (everyone else is at least `L`), so `H` must sail alone. If `H + L <= limit`, some optimal solution pairs them: if `H` is with `x` and `L` with `y` (or alone), swapping gives `H + L` and `x + y`, and `x + y <= x + H <= limit` because `y <= H`; boats are neither added nor removed.

## Approach

- Sort `people` ascending.
- Keep pointers `i = 0`, `j = n - 1` and `ans = 0`.
- While `i <= j`: if `people[i] + people[j] <= limit`, pair them and `i += 1`; then always `j -= 1` and `ans += 1`.
- Return `ans`.

```text
sort(people)
i = 0
j = len(people) - 1
ans = 0
while i <= j:
    if people[i] + people[j] <= limit:
        i += 1
    j -= 1
    ans += 1
return ans
```

Each iteration settles the heaviest remaining person, so after the loop everyone is carried. When the heaviest cannot share with the lightest, one boat for them is forced. Otherwise there is an optimal solution pairing them with the lightest, as the exchange above shows, so consuming both is safe. By induction on the remaining people the boat count is minimal, and the loop's `ans` counts exactly the boats used.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the two-pointer scan.
- **Space:** `O(1)` extra beyond the input - the sort is in place (`O(log n)` stack for comparison sorts).

## Edge cases

- One person: one boat.
- Everyone heavier than `limit/2`: nobody pairs, answer `n`.
- Everyone can pair: answer `ceil(n/2)`.
- Duplicate weights: pointers consume two equal people when they fit.
- A person exactly `limit`: cannot share, sails alone.
- Pair weight exactly `limit`: allowed, since the check is `<=`.
