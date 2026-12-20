## Ruby

- Shape: `def name(args) ... end` — a **plain function**, exactly as the starter
  template shows. No class and no `puts`.
- The standard library is available; require only what you need.
- Deep recursion raises `SystemStackError` and kills every case.
- Return the declared shape exactly; a symbol where a string is declared is a
  wrong answer.
- Indexing past the end returns `nil`, it does not raise. `arr[i]`,
  `str[i]`, `str[i, n]`, `hash[key]` and `String#getbyte` all answer `nil` out
  of range, so the first symptom is usually a `NoMethodError: undefined method
  '-' for nil` two lines later, or a `null` answer. Check the bound before you
  index, and make every path return.
- Never size one input's loop from another's. `words[0].length` is not every
  word's length and `board.length` is not every row's length; the hidden cases
  do not always respect the constraints in the statement, and a reference
  solution that quietly returns `nil` on such a case still sets the expected
  output. Bound each loop by the array or string it walks.
