## Python

- Shape: `class Solution:` with `def name(self, ...)`. No `input()`, no
  `if __name__ == "__main__"`, no top-level code.
- The standard library is available; import only what you need.
- `sortedcontainers` is not installed, so `SortedList`, `SortedSet` and
  `SortedDict` do not exist here. Keep a list sorted with `bisect`, use
  `heapq`, or implement the structure yourself.
- Recursion is limited to 1000 frames by default. Prefer iteration for deep
  trees; raise the limit only if the reference does.
- Return the declared type: a tuple where a list is declared is a wrong answer.
- Never print; the harness prints the result.
