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
const point = 'gen Point { x: i64  y: i64 }'
const getX = `pub fun getX() -> i64 {
    let p = Point { x: 42, y: 100 }
    p.x
}`
const vector = 'gen Vector2D { dx: f64  dy: f64 }'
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
  rectangle: { source: 'gen Rectangle { width: i64  height: i64 }', expect: 'checked' },
  circle: {
    source: `// Step 1: Define the Circle gene
gen Circle { radius: f64 }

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
  id: i64
  name: string
  age: i64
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
  invariant: {
    source: `// An invariant is a function that returns bool:
// you can call it, and test it.
gen Product {
  id: i64
  name: string
  price: f64
}

docs {
  A product for sale. Its price is never negative
  and its name is never empty.
}

pub fun valid_product(name: string, price: f64) -> bool {
  price >= 0.0 && name != ""
}

fun main() -> bool {
  valid_product("tea", 3.5)
}`,
    expect: 'true',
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
// Demonstrates genes, traits, and systems

module order.system @ 1.0.0

// Core gen definition
pub gen Order {
  id: u64
  customer_id: u64
  items: Vec<OrderItem>
  status: OrderStatus
  created_at: i64
  total_amount: f64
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

// What an order offers
pub trait Orderable {
  fun total() -> f64
  fun item_count() -> i64
}

// System composition
system order.service @1.0.0 {
  requires order.model >= 0.0.1

  orders: Vec<Order>
  persistence: string
}

docs {
  Order system with status tracking and service
  composition. Every order has at least one item,
  and its total is never negative.
}`,
    expect: 'checked',
  },
} satisfies Record<string, Cell>

export const cells: Record<keyof typeof all, Cell> = all
