import Config

# Tree-shaking stays off: the eval server compiles and evaluates user code,
# and Popcorn drops the compiler/evaluator modules by default when it is on.