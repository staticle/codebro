## C++

- Shape: `class Solution { public: RET name(params) { ... } };` — a method on
  `class Solution`, exactly as the starter template shows. No `main`.
- The harness prepends the standard headers and `using namespace std;`. Write no
  `#include` and no `using` of your own.
- **No variable-length arrays.** `int a[n]` is a Clang extension here and is
  rejected; use `std::vector`.
- **Exceptions are disabled.** `throw` does not unwind — it aborts the process.
  Never use exceptions, and never rely on `at()` to report a bug.
- Out-of-bounds `vector`/`string` indexing is undefined behaviour and surfaces as
  a segmentation fault that kills every case. Bound every loop.
- Use `long long` for sums that can overflow `int`.
