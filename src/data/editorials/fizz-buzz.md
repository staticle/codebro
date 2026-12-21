Return an array of strings for the numbers 1 to `n`, where multiples of 3 become `"Fizz"`, multiples of 5 become `"Buzz"`, multiples of both become `"FizzBuzz"`, and everything else is the number in decimal. The only real constraints are the order of the checks and the 1-indexing: the output has exactly `n` entries, and `answer[i]` corresponds to `i + 1`. The naive traps are testing divisibility by 3 and 5 separately and appending, producing `"FizzBuzz"` in two pieces by accident, or testing 3 before 15 so multiples of 15 never get the combined label; another common slip is building `n` strings indexed from 0.

## Approach

Loop `i` from 1 to `n` and classify each number with a single ladder, testing the most specific case first:

```text
ans = []
for i in 1..n:
    if i % 15 == 0: ans.append("FizzBuzz")
    elif i % 3 == 0: ans.append("Fizz")
    elif i % 5 == 0: ans.append("Buzz")
    else: ans.append(str(i))
return ans
```

Testing `i % 15 == 0` first is what makes the ladder correct: a multiple of 15 is a multiple of both 3 and 5, so any earlier test for 3 or 5 would shadow it. After that, the remaining cases are disjoint - multiples of 3 only, multiples of 5 only, and neither - so exactly one branch fires for every `i`.

An alternative that avoids the magic 15 is to build the label from two independent checks (`"Fizz"` if divisible by 3, `"Buzz"` if by 5) and fall back to `str(i)` when the label is empty. It is equally correct; the ladder is just shorter. Both do constant work per number.

## Complexity

- **Time:** `O(n)` - constant work per number (converting `i` to a string costs `O(log i)` characters, so strictly `O(n log n)` character work).
- **Space:** `O(n)` for the returned array, which is required output; `O(1)` auxiliary.

## Edge cases

- `n = 1`: returns `["1"]`.
- `n = 3`: ends with `"Fizz"`.
- `n = 5`: includes `"Buzz"` at index 4.
- `n = 15`: the last entry is `"FizzBuzz"`, and `"Fizz"` appears at 3, 6, 9, 12.
- `n = 10^4`: the upper bound; the loop is linear.
