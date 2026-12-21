Customers pay for a `$5` lemonade with `$5`, `$10` or `$20` bills, one at a time, and you start with no change. Decide whether every customer can receive correct change. The naive trap is searching all ways to break a bill - three `$5` bills or one `$10` plus one `$5` for a `$20` - instead of noticing that a simple priority forces the right choice.

## The key observation

Change for `$10` is a single `$5` - forced. Change for `$20` is `$15`, which can be a `$10` plus a `$5`, or three `$5` bills. Whenever a `$10` is available, give it: `$5` bills are the only thing that can make change for `$10` customers, while `$10` bills are useful for nothing else. Spending the `$10` first preserves the scarcer `$5` bills.

## Approach

Keep two counters, `five` and `ten`.

- `$5`: increment `five`.
- `$10`: need `$5` change - increment `ten` and decrement `five`.
- `$20`: if `ten > 0`, give `$10 + $5` (decrement both); otherwise give three `$5` (decrement `five` by 3).
- After each customer, if `five < 0`, return false.
- If everyone is served, return true.

```text
five = 0
ten = 0
for bill in bills:
    if bill == 5:
        five += 1
    elif bill == 10:
        ten += 1
        five -= 1
    else:
        if ten > 0:
            ten -= 1
            five -= 1
        else:
            five -= 3
    if five < 0:
        return false
return true
```

The `$10` case is forced: no other combination sums to `$5`. For `$20`, an exchange argument shows the greedy choice is safe. Suppose a solution gives three `$5` bills while a `$10` sits in the till. Replace that with `$10 + $5`: the customer still receives `$15`, and afterwards the till has two more `$5` and one fewer `$10`. Any future `$10` customer needs a `$5`, so the modified state can serve at least everything the original could - `$10` bills are only useful for `$20` change. Hence if any strategy works, the greedy one does. The `five < 0` check catches borrowing change we do not have, including the first bill being `$10` or `$20`.

## Complexity

- **Time:** `O(n)` - one pass over the bills.
- **Space:** `O(1)` - two counters.

## Edge cases

- First bill is `$10` or `$20`: `five` goes negative, false.
- `[5,5,5,10,20]`: true - the `$10` covers the last customer.
- `[5,5,10,10,20]`: false - two `$10` bills cannot make `$15` without a `$5`.
- All `$5`: true, and no change is ever needed.
- A `$20` when only `$10` bills remain: the else branch takes three `$5`, goes negative, false.
- Extra change is harmless: exact bills only grow the counters.
