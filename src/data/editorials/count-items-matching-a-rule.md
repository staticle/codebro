`items` is a list of triples `[type, color, name]`, and a rule names one attribute (`ruleKey`) plus the value it must equal (`ruleValue`); count the items where that attribute matches. The whole difficulty is not being fooled by the rule key: the naive mistakes are comparing `ruleValue` against every field - which overcounts, for example a phone whose *name* is `"phone"` - or hardcoding the wrong index. The fixed order of the triple is the structure to exploit.

## Approach

Map the rule key to its position once: `"type"` is 0, `"color"` is 1, `"name"` is 2. The reference does this by first character - `'t'` for type, `'c'` for color, anything else (only `'n'` remains) for name - which avoids repeated whole-string comparisons. Then scan `items` and count the entries whose element at that index equals `ruleValue`.

```text
idx = 0 if ruleKey[0] == 't' else 1 if ruleKey[0] == 'c' else 2
count = 0
for item in items:
    if item[idx] == ruleValue: count += 1
return count
```

The rule matches an item exactly when the selected attribute equals `ruleValue`, and `idx` is the selected attribute's index by construction - the three keys start with distinct characters `t`, `c`, `n`. The comparison is therefore exactly the rule, and counting each item once yields the number of matching items. Since only one attribute is ever examined per item, there is no benefit to building a name-to-index dictionary or to checking the other two fields.

## Complexity

- **Time:** `O(n)` - one comparison per item, with strings of at most 10 characters.
- **Space:** `O(1)` beyond the input.

## Edge cases

- No item matches: returns 0.
- Every item matches: returns `n`.
- `ruleKey = "name"`: the else branch selects index 2.
- An item whose other attributes equal `ruleValue`: not counted, because only `item[idx]` is compared.
- `ruleValue` equal to both the selected attribute and another one of the same item: counted once, as the item is visited once.
- Duplicate items are counted separately - they are distinct entries in the list.
