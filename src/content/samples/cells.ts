// The DOL shown in the playground and REPL pages. tests/dol-cells.test.mjs
// runs every cell with the same compiler readers use.

export interface Cell {
  source: string
  /** Code from earlier boxes that this one needs. Shown to the reader. */
  prelude?: string
  /** The value it gives, or 'checked' / 'empty' when nothing is called. */
  expect: string
}

const square = 'pub fun square(x: i64) -> i64 { x * x }'
const cube = 'pub fun cube(x: i64) -> i64 { x * square(x) }'
const add = 'pub fun add(a: i64, b: i64) -> i64 { a + b }'
const area = 'pub fun area(radius: f64) -> f64 { 3.14159 * radius * radius }'
const point = 'gen Point { has x: i64  has y: i64 }'
const getX = `pub fun getX() -> i64 {
    let p = Point { x: 42, y: 100 }
    p.x
}`
const vector = 'gen Vector2D { has dx: f64  has dy: f64 }'
const vectorSum = `pub fun vectorSum() -> f64 {
    let v = Vector2D { dx: 3.0, dy: 4.0 }
    v.dx + v.dy
}`

const all = {
  // REPL basics and expressions
  first: { source: '42', expect: '42' },
  integer: { source: '42', expect: '42' },
  float: { source: '3.14159', expect: '3.14159' },
  arithmetic: { source: '10 + 20 * 2', expect: '50' },
  precedence: { source: '10 + 20 * 2', expect: '50' },
  parentheses: { source: '(10 + 20) * 2', expect: '60' },
  floatArithmetic: { source: '1.5 + 2.5', expect: '4.0' },
  calculate: { source: '// Replace this with your calculation', expect: 'empty' },

  // REPL functions
  square: { source: square, expect: 'checked' },
  callSquare: { source: 'square(7)', prelude: square, expect: '49' },
  add: { source: add, expect: 'checked' },
  callAdd: { source: 'add(10, 20)', prelude: add, expect: '30' },
  area: { source: area, expect: 'checked' },
  callArea: { source: 'area(10.0)', prelude: area, expect: '314.159' },
  cube: { source: cube, prelude: square, expect: 'checked' },
  callCube: { source: 'cube(4)', prelude: `${square}\n${cube}`, expect: '64' },
  celsius: { source: 'pub fun celsiusToFahrenheit(c: f64) -> f64 { c * 1.8 + 32.0 }', expect: 'checked' },
  defineFunction: { source: '// Define your function here', expect: 'empty' },

  // REPL genes
  point: { source: point, expect: 'checked' },
  getX: { source: getX, prelude: point, expect: 'checked' },
  callGetX: { source: 'getX()', prelude: `${point}\n${getX}`, expect: '42' },
  vector: { source: vector, expect: 'checked' },
  vectorSum: { source: vectorSum, prelude: vector, expect: 'checked' },
  callVectorSum: { source: 'vectorSum()', prelude: `${vector}\n${vectorSum}`, expect: '7.0' },
  rectangle: { source: 'gen Rectangle { has width: i64  has height: i64 }', expect: 'checked' },
  circle: {
    source: `// Step 1: Define the Circle gene
gen Circle { has radius: f64 }

// Step 2: Write your functions below`,
    expect: 'checked',
  },

  // Playground
  hello: {
    source: `// Welcome to DOL!
// A gen declares a kind of thing and its fields: name: type

gen Message {
  sender: string
  content: string
  sent_at: i64
}

docs {
  A message: who sent it, what it says, and when.
}

// main() builds a Message and returns one of its fields
fun main() -> string {
  let m = Message { sender: "Ada", content: "Hello from DOL!", sent_at: 1 }
  m.content
}`,
    expect: 'Hello from DOL!',
  },
  user: {
    source: `// Define a User gen with typed fields
pub gen User {
  has id: i64
  has name: string
  has age: i64
}

docs {
  A person with an account.
}

fun main() -> string {
  let ada = User { id: 1, name: "Ada", age: 36 }
  ada.name
}`,
    expect: 'Ada',
  },
  rule: {
    source: `// Rules declare invariants (rule replaces the deprecated constraint keyword)
gen product.exists {
  product has id
  product has name
  product has price
}

docs {
  A product for sale.
}

rule product.valid {
  price never negative
  name never empty
}

docs {
  Products must have positive prices
  and non-empty names.
}`,
    expect: 'checked',
  },
  counter: {
    source: `// Functions use the fun keyword.
// The last expression is the value they return.
pub fun increment(value: i64, max: i64) -> i64 {
  if value < max {
    value + 1
  } else {
    max
  }
}

fun main() -> i64 {
  let one = increment(8, 10)
  let two = increment(one, 10)
  increment(two, 10)
}`,
    expect: '10',
  },
  orderSystem: {
    source: `// Complete System Pattern
// Demonstrates genes, traits, rules, and systems

module order.system @ 1.0.0

// Core gen definition
pub gen Order {
  has id: u64
  has customer_id: u64
  has items: Vec<OrderItem>
  has status: OrderStatus
  has created_at: i64
  has total_amount: f64
}

// Enum-style gen for status
pub gen OrderStatus {
  type: enum {
    Pending,
    Confirmed,
    Shipped,
    Delivered,
    Cancelled
  }
}

// Trait for orderable items
trait order.valid {
  uses order.exists
  order has items
  items never empty
  total never negative
}

// System composition
system order.service @1.0.0 {
  requires order.valid >= 0.0.1

  uses Order
  service has persistence.strategy
}

docs {
  Order system with status tracking,
  validation rules, and service composition.
}`,
    expect: 'checked',
  },
} satisfies Record<string, Cell>

export const cells: Record<keyof typeof all, Cell> = all
