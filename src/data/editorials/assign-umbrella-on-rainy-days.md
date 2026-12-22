We simulate who receives the shared umbrella each day. Alice needs it only when today and tomorrow are both rainy, Bob needs it whenever today is rainy, at most one person gets it, and a tie in the running counts goes to Alice. The naive trap is to compute the two "needs" flags separately and then mishandle the last day or the tie rule; in fact the whole decision collapses into one branch.

## The key observation

Bob needs the umbrella on every rainy day, so Alice can receive it only when both conditions hold: tomorrow is also rainy (so Alice needs it at all), and she has not received it more often than Bob. In every other rainy-day situation Bob receives it - either because he is the only one who needs it, or because he has strictly fewer umbrellas than Alice.

## Approach

Keep the two received counts `a` and `b`. Scan the days:

- A dry day gives the umbrella to nobody and changes no count.
- On a rainy day, give it to Alice exactly when `i < n - 1`, `rain[i + 1] == 1` and `a <= b`; increment `a`.
- Otherwise give it to Bob and increment `b`.

```text
a = 0, b = 0
for i in 0..n-1:
    if rain[i] == 0:
        answer[i] = "None"
    else if i < n - 1 and rain[i+1] == 1 and a <= b:
        answer[i] = "Alice"
        a += 1
    else:
        answer[i] = "Bob"
        b += 1
```

The invariant is that before day `i`, `a` and `b` are exactly the numbers of umbrellas Alice and Bob have received so far. On a dry day neither needs one. On a rainy day Bob needs one; Alice needs one exactly when a tomorrow exists and is rainy. If Alice does not need it, Bob is the only candidate. If both need it, the rule is "fewer received wins, ties to Alice", which is precisely `a <= b` for Alice and otherwise Bob. Every branch therefore reproduces the specification, and the counts stay correct by induction.

## Complexity

- **Time:** `O(n)` - one pass over the days.
- **Space:** `O(n)` for the answer array, `O(1)` extra.

## Edge cases

- Last day: there is no tomorrow, so Alice never needs the umbrella; Bob receives it if it rains.
- `n = 1`: `"None"` on a dry day, `"Bob"` on a rainy day.
- First day tie `(0, 0)` with two rainy days: Alice receives it.
- Alternating rain: Alice never receives it, since no two rainy days are consecutive.
- A rainy day followed by a dry day always goes to Bob, even when Alice is behind.
- Dry days never change either count.
