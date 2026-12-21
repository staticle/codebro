Each digit stands for a set of letters, and a phone number stands for every string formed by choosing one letter from each digit's set - the Cartesian product of the sets. For `"23"` that is `{a,b,c} x {d,e,f}`, nine strings.

The sizes are tiny (`digits.length <= 4`, at most four letters per digit, so at most `4^4 = 256` combinations), which means an exhaustive enumeration is not just acceptable - it is the intended solution. The only design question is how to enumerate without duplicates or omissions.

## Approach

Build the strings one digit at a time:

- Keep a list of prefixes, starting with the single empty prefix `[""]`.
- For each digit, replace every prefix with `prefix + letter` for every letter of that digit.
- After the last digit the list is the answer.

This is the iterative form of a backtracking search. The recursive form is the same computation with the prefix passed as an argument instead of stored in a list; both visit exactly one node of the product tree per output.

The mapping is fixed data:

| digit | letters | digit | letters |
| --- | --- | --- | --- |
| 2 | abc | 6 | mno |
| 3 | def | 7 | pqrs |
| 4 | ghi | 8 | tuv |
| 5 | jkl | 9 | wxyz |

```text
mapping = { '2': "abc", '3': "def", ..., '9': "wxyz" }
if digits is empty:
    return []
prefixes = [""]
for digit in digits:
    next = []
    for prefix in prefixes:
        for letter in mapping[digit]:
            next.append(prefix + letter)
    prefixes = next
return prefixes
```

The recursive equivalent:

```text
walk(index, prefix):
    if index == len(digits):
        output.append(prefix)
        return
    for letter in mapping[digits[index]]:
        walk(index + 1, prefix + letter)
```

By induction on the number of digits processed, `prefixes` contains exactly every string that can be formed from the first `k` digits, once each. The base case is the empty string, and the step appends exactly one letter per possible choice for the next digit - the definition of the Cartesian product. After the last digit, the list is the full set of combinations.

## Complexity

- **Time:** `O(4^n * n)`, where `n = len(digits)` - at most `4^n` outputs, each requiring `O(n)` to build.
- **Space:** `O(4^n * n)` for the output; `O(n)` extra for the recursion stack in the recursive form.

## Edge cases

- Empty digit string: the constraints exclude it, but returning `[]` (rather than `[""]`) is the conventional answer.
- One digit: one string per letter.
- `'7'` and `'9'` have four letters, so they dominate the output size.
