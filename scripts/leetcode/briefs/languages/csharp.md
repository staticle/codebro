## C#

- Shape: `public class Solution { public RET Name(params) { ... } }`. The entry
  name is PascalCase — `signatures` gives it exactly; a lowercase name will not
  be found.
- The harness adds `using System; using System.Collections.Generic; using
  System.IO; using System.Linq; using System.Reflection; using System.Text;
  using System.Text.Json; using System.Threading.Tasks;`. Add nothing.
- Return the declared type exactly; the template stubs `object`, the signature
  gives the real type, and the harness casts it.
- `StackOverflowException` cannot be caught and kills the process — avoid deep
  recursion.
- Use `long` for sums that can exceed `int`.
