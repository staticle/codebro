The distribution rule is fully deterministic, so this problem is a simulation, not an optimization. The first two values seed the arrays, and every later value goes to the array whose last element is larger. With `n <= 50` there is no performance concern; the naive trap is looking for a global strategy or sorting something, when the statement already describes the exact algorithm. The only state that matters is the two back elements, so two plain lists suffice.

## Approach

Keep `arr1` and `arr2`, seeded with `nums[0]` and `nums[1]`. Walk the remaining values in order and compare the current backs. Append to `arr1` when `arr1.back > arr2.back`, otherwise to `arr2` - the `else` also covers equality, although the constraints make all values distinct. Finish by concatenating `arr2` onto `arr1`.

```text
arr1 = [nums[0]]
arr2 = [nums[1]]
for i in 2..n-1:
    if arr1.back > arr2.back:
        arr1.push(nums[i])
    else:
        arr2.push(nums[i])
return arr1 + arr2
```

After processing the first `i` values, `arr1` and `arr2` together contain exactly `nums[0..i-1]`, each in the order it was appended, and every append satisfied the rule as it stood at that moment. The base case is the two seeds. For the step, the invariant says the backs are the last appended elements, which is exactly what the rule inspects; appending to one array only changes that array's back, and the partition grows by one element. At the end all `n` values are distributed, so concatenation produces the required `result`.

## Complexity

- **Time:** `O(n)` - one comparison and one append per element.
- **Space:** `O(n)` for the two arrays and the result.

## Edge cases

- `n = 3`: exactly one comparison decides the last element.
- All elements are distinct, so the strict comparison never actually ties; the `else` branch would send a tie to `arr2`.
- The first two elements are placed unconditionally, even if the second is larger than the first.
- Values are small (`1..100`), so there are no overflow or ordering concerns.
