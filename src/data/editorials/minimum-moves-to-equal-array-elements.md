One move increments `n - 1` elements. The naive trap is simulation or a search over the target value: the number of moves can be enormous (roughly `10^14` here) and the feasibility condition is fiddly. The observation that collapses the problem: adding 1 to all `n` elements changes nothing about equality, and a move is exactly that minus a decrement of the one element left out. So, up to a global shift, a move simply decrements a single element.

## Approach

- Shift the view: ignore the global `+1`, so each move is `nums[i] -= 1` for the untouched index.
- Only decrements are available, so the final common value cannot exceed the current minimum.
- Choosing the common value equal to the minimum, each element `x` needs `x - min` decrements, for a total of `sum(nums) - n * min`.
- A single pass computes both the minimum and the sum.
- The Java reference accumulates in `long`, since `n * min` can reach `10^14`; the answer itself is guaranteed to fit in 32 bits, so it casts back.

```text
mi = nums[0]
s = 0
for x in nums:
    s += x
    mi = min(mi, x)
return s - mi * len(nums)
```

Any real sequence of `m` moves ending in a constant array, after subtracting `m` from every element, is a sequence of `m` single-element decrements ending in a constant array. Because only decrements occur, that constant is at most the original minimum, so at least `sum(nums) - n * min` decrements are necessary. Conversely, decrementing each element down to the minimum takes exactly that many, and each such decrement is realized by a real move (increment everything else). The formula is therefore both a lower bound and achievable.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.

## Edge cases

- Already equal: the result is `0`.
- `n = 1`: a move increments zero elements, and the formula gives `0`.
- Negative values: only differences and the minimum matter, so signs are irrelevant.
- Two distinct values: the answer is their difference.
- Large `n` and values near `10^9`: the intermediate `n * min` overflows 32 bits, so widen the accumulator before narrowing the result.
