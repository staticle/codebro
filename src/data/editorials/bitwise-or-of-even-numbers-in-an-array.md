Return the bitwise OR of all even numbers in `nums`, or 0 if there are none. Values are small (up to 100, `n <= 100`), so the algorithm is one line in any language; the traps are bookkeeping: starting the accumulator at something other than 0, or OR-ing every number and filtering afterwards - which changes the answer, since odd values contribute bits the even ones never set.

## Approach

Fold the array with OR, skipping odd elements, seeded with 0 - the identity of OR, which also makes the "no even numbers" case fall out for free: the fold never leaves the seed.

```text
ans = 0
for x in nums:
    if x % 2 == 0:
        ans = ans | x
return ans
```

Correctness rests on OR being associative and commutative with identity 0, so the result is the OR of the selected elements in any order, and the filter selects exactly the even elements: `x % 2 == 0` is the definition of evenness for positive integers. The seed matters twice - it supplies the empty-selection answer (0, as required when no evens exist) and it contributes no bits, so the result equals the OR of precisely the even values and nothing else. No interaction between the filter and the accumulator can occur: odd elements are skipped before touching `ans`.

## Complexity

- **Time:** $O(n)$ - one pass, one parity test and one OR per element.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- No even numbers: the accumulator stays 0, matching the required answer.
- All numbers odd: same result, 0.
- `n = 1`: the answer is the single element if even, else 0.
- Even numbers sharing bits: OR merges them; duplicates change nothing (`4 | 4 = 4`).
- Values up to 100 fit in a byte; the OR of evens is always even, since every operand has bit 0 clear - a cheap sanity check, not needed by the algorithm.