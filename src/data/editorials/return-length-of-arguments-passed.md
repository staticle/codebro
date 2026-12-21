This is a JavaScript API question: `argumentsLength` must return how many arguments it was called with, for any arity from 0 to 100 and any argument values. The naive traps are declaring fixed parameters and missing the extras, using the `arguments` object inside an arrow function (arrows do not bind `arguments`), or looping over values to count them - the language already exposes the count. The values themselves are irrelevant: `undefined`, `null`, objects and duplicates all count the same.

## Approach

Declare a rest parameter `...args`. A rest parameter collects all positional arguments into a real array, in call order, so its `length` is exactly the number of arguments passed. Return that length. It is preferable to the `arguments` object: it is a genuine array, so `length` is directly available, and it also works in arrow functions, where `arguments` is not bound.

```text
function argumentsLength(...args):
    return args.length
```

The rest parameter is bound to an array whose elements are exactly the arguments passed after any fixed parameters - there are none - in order. Its length therefore equals the argument count for every call, including zero arguments, where the array is empty and the length is 0. No value is inspected, coerced or compared, so no argument content can change the result: `argumentsLength(5)` returns 1 and `argumentsLength({}, null, "3")` returns 3.

## Complexity

- **Time:** $O(k)$ to gather $k$ arguments into the rest array, then $O(1)$ to read its length.
- **Space:** $O(k)$ for that array, bounded by 100 here.

## Edge cases

- Zero arguments: the rest array is `[]`, so the result is 0.
- Falsy arguments (`0`, `""`, `null`, `false`, `undefined`): still counted - only presence matters.
- Objects, arrays and functions: counted once each, by reference.
- Duplicate values: each occurrence counts.
- A spread call `argumentsLength(...arr)` counts the expanded elements, not the array itself.
- Maximum 100 arguments: the array stays small; no overflow concerns.
