Parse a chemical formula into counts of each element and return them as sorted element names, each followed by its count only when the count exceeds one. Element names start with an uppercase letter followed by zero or more lowercase letters, counts are optional multi-digit numbers that follow the thing they count, and parentheses may nest with their own counts. The naive traps are treating digits one at a time (`C12` is not carbon-1-carbon-2), matching `M` instead of `Mg` for a two-letter element, and losing the enclosing group count when a nested group closes.

## Approach

Scan the formula from right to left, because a count always follows what it counts - reading backwards, the count is known before the element or group it applies to:

- `multiplier` is the product of all group counts enclosing the current position; `stack` saves the outer value at each `)`.
- `freq` is the count just read from the digits to the right (0 when there are none).
- On a lowercase letter, extend left over the whole lowercase run, take the slice from its uppercase letter, add `max(freq, 1) * multiplier` to that element, and reset `freq`.
- On an uppercase letter, add `max(freq, 1) * multiplier` and reset `freq`.
- On a digit, parse the entire digit run into `freq` with place value (units, tens, ...).
- On `)`, push `multiplier`, multiply it by `max(freq, 1)`, and reset `freq`.
- On `(`, restore `multiplier` from the stack.

Finally sort the element names and concatenate name plus count when the count is greater than one.

```text
cnt = {}
stack = []
multiplier = 1, freq = 0
for i from len(formula) - 1 down to 0:
    c = formula[i]
    if c is lowercase:
        read the lowercase run ending at i; key = that run with its uppercase letter
        cnt[key] += max(freq, 1) * multiplier; freq = 0
    elif c is uppercase:
        cnt[c] += max(freq, 1) * multiplier; freq = 0
    elif c is digit:
        freq = the whole number ending at i (place values)
    elif c == ')':
        stack.push(multiplier); multiplier *= max(freq, 1); freq = 0
    else:  # '('
        multiplier = stack.pop()
```

The invariant at each position is that `multiplier` equals the product of the counts of all groups that enclose it and `freq` is the count attached to the token immediately to its right, so an element contributes exactly `max(freq, 1) * multiplier` atoms. Digits are consumed as a whole number, so `12` becomes twelve, not one and two. A `)` multiplies everything inside the group because the multiplier is applied while scanning that interior; the matching `(` restores the saved outer value, which is why nesting works to any depth. Each atom is added exactly once, and the sorted formatting reproduces the required string, omitting counts of one.

## Complexity

- **Time:** $O(n + A \log A)$ - one pass over the formula, then sorting the at most $A$ distinct elements.
- **Space:** $O(A + d)$ - the count map plus a stack of depth $d \le n$.

## Edge cases

- A single atom, `"H"`, returns `"H"`.
- Nested groups: `"K4(ON(SO3)2)2"` gives `"K4N2O14S4"`.
- Multi-digit counts: `"C12H22O11"` keeps all digits together.
- `"Mg(OH)2"` sorts to `"H2MgO2"`, since `"Mg"` is one element, not `"M"` plus `"g"`.
- A group count after `)`, and a group with no count (implicit 1).
- Lexicographic order is case-sensitive; uppercase letters sort before lowercase ones, which is the required order.
