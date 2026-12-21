Given `nums` whose largest element is unique, decide whether that largest element is at least twice every other element: return its index if so, otherwise `-1`. With `n` at most 50 and values at most 100 the work is trivial, but the naive traps are comparing the maximum only with its neighbor, or sorting the array first - sorting costs `O(n log n)` and throws away the index you must return.

## Approach

- Find the index `k` of the maximum in one pass: start `k = 0` and set `k = i` whenever `nums[k] < nums[i]`.
- Scan every `i != k`; if `nums[k] < 2 * nums[i]`, the condition fails, so return `-1`.
- If nothing fails, return `k`.
- Only the runner-up can ever fail the test, so scanning everything is equivalent to comparing against the second largest - just simpler. (The Python reference takes the two largest values and looks up the index of the first.)
- The guaranteed uniqueness of the maximum means `k` is well defined and no tie-breaking is needed.

```text
k = 0
for i in 1 .. n - 1:
    if nums[k] < nums[i]: k = i
for i in 0 .. n - 1:
    if i != k and nums[k] < 2 * nums[i]: return -1
return k
```

`k` is the index of the maximum by construction. If every other element satisfies `nums[k] >= 2 * nums[i]`, the definition holds and `k` is the answer. If some `i` fails, then even the largest element is not twice `nums[i]`, so no other element can be twice everything else either: the answer must be `-1`. The two cases are exhaustive.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(1)` - only the running index.

## Edge cases

- `nums = [3, 6, 1, 0]` -> 1.
- `nums = [1, 2, 3, 4]` -> -1, because 4 < 2 * 3.
- `nums = [0, 1]` -> 1, since 1 >= 2 * 0.
- `n = 2`: always the index of the larger element.
- A maximum of 0 is impossible under uniqueness with non-negative values, since every element would be 0.
- Large values do not matter: 100 * 2 fits easily.
