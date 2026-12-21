Two non-negative integers; one operation subtracts the smaller from the larger (the first when they are equal), and we count operations until one of them is zero. Both inputs are at most 10^5, so the straightforward simulation - exactly what the reference does - runs in at most a couple of hundred thousand steps. The traps are stopping too late (subtracting zero forever) and mishandling the equality case, where `num1 >= num2` decides which side is reduced.

## Approach

- While both values are nonzero, perform the mandated subtraction: if `num1 >= num2`, replace `num1` with `num1 - num2`; otherwise replace `num2` with `num2 - num1`.
- Count every subtraction and return the count.

```text
ans = 0
while num1 != 0 and num2 != 0:
    if num1 >= num2: num1 -= num2
    else: num2 -= num1
    ans += 1
return ans
```

The operation is fully determined by the current pair, so the simulation follows the only possible sequence. Each iteration decreases the pair's sum by the smaller positive value, so the sum strictly decreases and the loop terminates. Once a value is zero, the rule would subtract zero from the other forever without changing it - so the stopping condition matches the problem: either value zero means there is nothing left to do. The count is exactly the number of operations, and it is minimal only in the sense that the sequence is forced; there are no choices to make.

## Complexity

- **Time:** `O(num1 + num2)` worst case - e.g. `(1, 10^5)` performs 10^5 subtractions. The exact count is the sum of the Euclidean algorithm's quotients minus one, but the simulation does not exploit that.
- **Space:** `O(1)`.

## Edge cases

- Either input zero: the loop never runs, answer 0.
- Equal values: one operation, because `num1 >= num2` subtracts `num2` and leaves 0.
- `(2, 3)`: 3 operations, as in the example.
- Lopsided pairs such as `(1, 10^5)` are the worst case for the naive loop; batching repeated subtractions with division would make it `O(log)` but is unnecessary at these bounds.
- Values only shrink, so there is no overflow.
