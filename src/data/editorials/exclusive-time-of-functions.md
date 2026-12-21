Parse a call log of starts and ends on a single-threaded CPU and report, per function id, the time spent executing its own code - excluding time spent in functions it called. Timestamps are inclusive at the unit level: a call that starts at 6 and ends at 6 ran for one unit. The naive trap is to add `end - start + 1` for every call: that counts nested child time in the parent too, double counting. Treating the end timestamp as an exclusive boundary is the opposite mistake and undercounts by one.

## Approach

Keep a stack of active function ids, an answer array, and `pre`, the first timestamp not yet attributed. Every log boundary closes an interval `[pre, ...]` that belongs entirely to the function on top of the stack.

- On `start` at `t`: if the stack is non-empty, the parent has been running from `pre` to `t-1`, so add `t - pre` to it. Push the new id and set `pre = t`.
- On `end` at `t`: the top function has been running from `pre` through `t`, so add `t - pre + 1`, pop it, and set `pre = t + 1`; the parent resumes at the next unit.

Splitting each log on `:` gives the id, the operation and the timestamp; the operation's first letter distinguishes start from end.

```text
stack = []
ans = [0] * n
pre = 0
for log in logs:
    id, op, t = parse log
    if op starts with 's':
        if stack is not empty: ans[stack.top] += t - pre
        push id
        pre = t
    else:
        ans[pop()] += t - pre + 1
        pre = t + 1
return ans
```

Invariant: before each log, `pre` is the first unit not yet accounted for, the stack top is the function currently executing (if any), and every unit before `pre` has been attributed to exactly the function that executed it. A start closes the parent's interval at `t-1` and opens the child's at `t`; an end closes the child's interval at `t` and lets the parent resume at `t+1`. Each unit between `pre` and the boundary is executed by the top function only, so charging it there is exact, and nested time is removed from the parent automatically because the child's interval is charged to the child while it is on top. After the last log every interval is closed, so `ans` holds the exclusive times.

## Complexity

- **Time:** $O(L)$ for $L$ log entries - constant work per entry.
- **Space:** $O(n + d)$ for the answers and the stack, where $d$ is the maximum call depth ($\le L$).

## Edge cases

- Recursive calls of the same id: every end adds to the same entry.
- A call lasting one unit (`start` and `end` at the same timestamp): the `+1` makes it 1.
- Nested calls: the parent's time excludes the child's whole interval.
- $n = 1$ with a recursively called function: all time lands in one slot.
- Timestamps up to $10^9$: totals can exceed the 32-bit signed range, so accumulate in 64-bit.
- An end followed by a start: `pre` moves to `t+1`, so the next interval begins after the unit already counted.
