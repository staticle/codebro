Replay a cricket-style scorecard: digits add their value to the score, `W` is a wide that raises a counter without scoring, and `WD` and `NB` each add 1. Play stops the moment the counter reaches 10. With at most 1000 events, a straight left-to-right simulation is the entire solution; the traps are the stop rule and treating `WD`/`NB` as score digits.

## Approach

Keep `score` and `counter` at 0 and walk the array once. A string of digits adds `int(event)` to the score. `"W"` increments the counter and breaks out of the loop as soon as it hits 10. `"WD"` and `"NB"` fall into the else branch and add 1. Return `[score, counter]`.

```text
score = 0
counter = 0
for e in events:
    if e is all digits:
        score += int(e)
    else if e == "W":
        counter += 1
        if counter == 10:
            break
    else:                # "WD" or "NB"
        score += 1
return [score, counter]
```

Correctness follows from the event classification: every element is in exactly one of the three classes, and the loop applies its rule once per event in order, so the accumulators match the specification event by event. The only deviation from processing everything is the mandated early stop: breaking inside the `W` branch freezes both values at the instant the counter reaches 10, which is precisely the required stopping condition. Since the counter only grows on `W` events and stops at 10, it can never exceed 10, and no event after the break is consulted.

## Complexity

- **Time:** `O(m)` for `m` events.
- **Space:** `O(1)` beyond the output.

## Edge cases

- The counter can reach 10 on the very last event; breaking there is identical to finishing normally.
- `"0"` is a digit event and adds 0 to the score.
- `WD` and `NB` never touch the counter, only the score.
- A single-event array works because the loop runs once.
- Eleven `W`s in a row return `[0, 10]`: the eleventh is never processed.