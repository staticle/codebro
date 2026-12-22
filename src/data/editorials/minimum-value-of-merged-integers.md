Pair up the elements as `(0,1), (2,3), ...`, concatenate the decimal digits of each pair, and return the smallest resulting integer. With `n <= 100` and `nums[i] <= 1000`, every merged value has at most 6 digits and fits easily in 32 bits; the only trap is comparing pair elements numerically instead of comparing the merged results - `(34, 7)` merges to 347, smaller than `(9, 20)` merging to 920 even though the first pair starts with the larger element.

## Approach

- Initialize the answer to a sentinel maximum.
- For every even index `i`, build the merged value by parsing the string `str(nums[i]) + str(nums[i+1])`.
- Keep the minimum over pairs.
- Return it; `n` is even, so every element belongs to exactly one pair.

```text
ans = infinity
for i in 0, 2, 4, ..., n-2:
    v = parse(str(nums[i]) + str(nums[i+1]))
    ans = min(ans, v)
return ans
```

Each pair produces exactly one merged integer - concatenation is unambiguous because the second number's digits follow the first's - and the loop visits every pair once, so the running minimum ends as the minimum over all merged integers, which is the definition of the answer. Parsing after concatenating is equivalent to the decimal value, including trailing zeros such as `10` followed by `20` giving 1020.

## Complexity

- **Time:** `O(n)` pairs with at most 6 digits each.
- **Space:** `O(1)` extra.

## Edge cases

- `n = 2`: one pair, the answer is its merge.
- Numbers with trailing zeros (`[10, 20] -> 1020`): string concatenation preserves them.
- Different digit lengths (`[34, 7] -> 347`): the shorter number simply contributes fewer digits.
- The smallest first element does not guarantee the smallest merge - always compute the candidate.
- Negative values cannot occur (`nums[i] >= 1`), so no sign handling is needed.
