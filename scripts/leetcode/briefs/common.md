# Porting a solution into the missing languages

You are filling gaps in a LeetCode solution set. Every problem already has at
least one working solution in another language; your job is to port it.

## What you are given

- `references` — one or two existing solutions, keyed by language. **This is the
  algorithm to port.** Follow its approach; do not substitute your own.
- `targets` — the starter template for each language. It shows the exact shape
  the harness expects: a class, an object, `impl`, or a plain function.
- `signatures` — for each language, `entry` (the name), `params` (the parameter
  list) and `returns` (the return type). Use these **verbatim**: the harness
  looks the entry up by that name, calls it with those argument shapes, and
  expects exactly that return type. The starter template often omits the return
  type; `signatures` never does.
- `description`, `examples` — the statement. Read it; the reference alone is not
  always enough.

## How your code is executed

This is not LeetCode's runner. It is this project's harness:

- The harness parses the test-case arguments on the host and calls your entry
  point directly with them. **You never read stdin, and you never print.**
  Do not write `main`, a driver, or any test code.
- One process runs **every test case** for the problem, calling your entry point
  once per case.
- A failure is fatal to the whole program. An uncaught exception, a panic, a
  segfault or an out-of-bounds access loses **every** case, not just the one that
  crashed. Do not use exceptions for control flow.
- **Do not carry state between calls.** Do not memoise into instance fields or
  globals; write the entry point as a pure function of its arguments.
- Inputs can be large. Match the reference's complexity; an accidental quadratic
  loop where the reference is linear will time out.

## Output

Every value is the complete source for that language — the whole file the
compiler sees, not a fragment. Return the declared type exactly; a value that is
merely convertible is a wrong answer.

## Node types

For problems using linked lists or trees, the harness **already defines**
`ListNode` and `TreeNode`. Do not declare them, and do not paste LeetCode's
"Definition for singly-linked list" comment block.

## Style

- Port the reference algorithm; keep its structure and variable names where the
  language allows. A correct translation of a working solution is the goal, not
  an original solution.
- Use each language's idioms only where they are mechanical, never in a way that
  changes the algorithm.
- Keep helpers inside the class or object the template shows.

## Verification

Every solution is executed against generated test cases and compared with the
reference. A translation that compiles but computes something else is worse than
useless, because it silently disagrees with the reference. Read the reference
carefully; port it exactly.
