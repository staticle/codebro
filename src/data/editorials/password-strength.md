A password's strength is a sum over classes of characters: each distinct lowercase letter is worth 1 point, each distinct uppercase letter 2, each distinct digit 3, and each distinct character from `!@#$` 5. A character counts at most once no matter how often it appears, and the string can be as long as $10^5$. The trap is summing per occurrence: scanning left to right and adding a class weight every time a character shows up overcounts every repeat, and sorting the string first is wasted work when all that matters is which classes appear.

## Approach

- Collect the distinct characters of the password in a set; duplicates collapse immediately.
- Classify each distinct character by range and add its weight: 1 for `a`-`z`, 2 for `A`-`Z`, 3 for `0`-`9`, 5 for the special characters.
- Return the accumulated total.

```text
seen = empty set
for ch in password:
    seen.add(ch)
ans = 0
for ch in seen:
    if 'a' <= ch <= 'z': ans += 1
    else if 'A' <= ch <= 'Z': ans += 2
    else if '0' <= ch <= '9': ans += 3
    else: ans += 5
return ans
```

The invariant is that `seen` ends up holding exactly the set of characters the score is defined over: the definition charges each distinct character once, so deduplication before scoring is not an optimization but a restatement of the rule. The four range tests partition the allowed alphabet (lowercase, uppercase, digits, and the four specials), so every element of `seen` is charged exactly one weight, and iteration order is irrelevant because addition commutes.

## Complexity

- **Time:** `O(len(password))` - one pass to build the set, one pass over at most 66 distinct characters.
- **Space:** `O(1)` - the set can never hold more than $26 + 26 + 10 + 4 = 66$ characters.

## Edge cases

- A character repeated many times (say 99,999 copies of `#`) contributes 5 exactly once.
- All characters from a single class: the answer is the length of the distinct set times that class's weight.
- Length 1: the single character's weight is the whole answer.
- Characters outside the four classes never appear, per the constraints, so the `else` branch is exactly the specials.
