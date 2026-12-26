export type Group = {
  name: string
  op: string
  labels: string[]
  gens: number[]
  mul: (a: number, b: number) => number
  inv: number[]
  orders: number[]
  exp: number
  abelian: boolean
  relation: string
  perms?: number[][]
}

type Product = Group["mul"]
const groups = new Map<string, Group>()
const lattices = new WeakMap<Group, number[][]>()
const seq = (n: number) => Array.from({length: n}, (_, i) => i)
const sorted = (xs: Iterable<number>) => Array.from(xs).sort((a, b) => a - b)
const mod = (a: number, n: number) => ((a % n) + n) % n

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b]
  return a
}

function checkSize(n: number) {
  if (!Number.isSafeInteger(n) || n < 1 || n > 256)
    throw new Error("A ordem do grupo deve estar entre 1 e 256.")
}

function make(name: string, op: string, labels: string[], gens: number[], operation: Product, relation: string): Group {
  const n = labels.length
  checkSize(n)
  const table = new Uint8Array(n * n)
  const inv = Array<number>(n)
  const orders = Array<number>(n)
  let exp = 1
  let abelian = true
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      const value = operation(a, b)
      table[a*n+b] = value
      if (b < a && table[b*n+a] !== value) abelian = false
      if (value === 0) inv[a] = b
    }
  }
  const mul: Product = (a, b) => table[a*n+b]
  for (let a = 0; a < n; a++) {
    let k = 1, power = a
    while (power !== 0 && k <= n) {
      power = mul(power, a)
      k++
    }
    if (power !== 0 || k > n) throw new Error("Operação de grupo inválida.")
    orders[a] = k
    exp = exp / gcd(exp, k) * k
  }
  return {name, op, labels, gens: gens.filter(x => x !== 0), mul, inv, orders, exp, abelian, relation}
}

function powerLabel(letter: string, k: number): string {
  return k === 0 ? "" : k === 1 ? letter : letter + "^" + k
}

function cycleLabel(p: number[]): string {
  const seen = new Set<number>()
  let result = ""
  for (let i = 0; i < p.length; i++) {
    if (seen.has(i)) continue
    const cycle: number[] = []
    for (let j = i; !seen.has(j); j = p[j]) {
      seen.add(j)
      cycle.push(j + 1)
    }
    if (cycle.length > 1) result += "(" + cycle.join(" ") + ")"
  }
  return result || "e"
}

function permutationGroup(family: string, n: number): Group {
  if (n < 1 || n > 5) throw new Error("O grau de permutação deve estar entre 1 e 5.")
  const perms: number[][] = []
  function enumerate(prefix: number[], remaining: number[], odd: boolean) {
    if (!remaining.length) {
      if (family === "S" || !odd) perms.push(prefix)
      return
    }
    remaining.forEach((v, i) => enumerate([...prefix, v], remaining.filter(x => x !== v), odd !== (i % 2 === 1)))
  }
  enumerate([], seq(n), false)
  const index = new Map(perms.map((p,i) => [p.join(","), i]))
  const compose: Product = (a,b) => index.get(perms[b].map(i => perms[a][i]).join(","))!
  const g = make(family+n, "∘", perms.map(cycleLabel), [], compose, "Composição de permutações da direita para a esquerda.")
  g.gens = generators(g, seq(perms.length))
  g.perms = perms
  return g
}

function build(code: string): Group {
  if (code.includes("X")) {
    const parts = code.split("X")
    if (parts.length !== 2) throw new Error("O produto direto requer dois fatores.")
    const a = group(parts[0]), b = group(parts[1])
    const n = a.labels.length, size = n * b.labels.length
    checkSize(size)
    return make(a.name+" × "+b.name, "·", seq(size).map(i => "("+a.labels[i%n]+", "+b.labels[Math.floor(i/n)]+")"),
      [...a.gens, ...b.gens.map(i => n*i)], (i,j) => a.mul(i%n,j%n)+n*b.mul(Math.floor(i/n),Math.floor(j/n)),
      "O produto é calculado coordenada a coordenada.")
  }
  const semi = /^T(\d+)_(\d+)_(\d+)$/.exec(code)
  if (semi) {
    const [n, m, raw] = semi.slice(1).map(Number)
    checkSize(n); checkSize(m); checkSize(n*m)
    if (!Number.isSafeInteger(raw)) throw new Error("Parâmetro da ação inválido.")
    const k = raw % n, action = [1 % n]
    for (let j = 1; j <= m; j++) action.push(action[j-1]*k % n)
    if (gcd(n,k) !== 1 || action[m] !== action[0]) throw new Error("A ação requer k invertível módulo n e k^m ≡ 1 (mod n).")
    return make("C"+n+" ⋊ C"+m, "·", seq(n*m).map(i => powerLabel("a",i%n)+powerLabel("b",Math.floor(i/n)) || "e"),
      [1%n,m > 1 ? n : 0], (x,y) => (x%n+action[Math.floor(x/n)]*(y%n))%n + n*((Math.floor(x/n)+Math.floor(y/n))%m),
      "a^"+n+" = b^"+m+" = e, bab⁻¹ = a^"+k)
  }
  if (code === "V4") return make(code, "·", ["e","a","b","c"], [1,2], (a,b) => a^b, "a² = b² = c² = e, ab = ba = c.")
  if (code === "Q8") {
    // Entries encode the signed product of two positive units; the low bit is the sign.
    const units = [[0,2,4,6],[2,1,6,5],[4,7,1,2],[6,4,3,1]]
    return make(code,"·",["1","−1","i","−i","j","−j","k","−k"],[2,4],
      (a,b) => units[a>>1][b>>1] ^ ((a^b)&1), "i² = j² = k² = ijk = −1.")
  }
  const simple = /^([CZDSA])(\d+)$/.exec(code)
  if (!simple) throw new Error("Código de grupo desconhecido.")
  const family = simple[1], n = Number(simple[2])
  checkSize(n)
  if (family === "S" || family === "A") return permutationGroup(family,n)
  if (family === "D") {
    checkSize(2*n)
    return make(code,"·",seq(2*n).map(x => powerLabel("r",x%n)+(x >= n ? "s" : "") || "e"), [1%n,n],
      (a,b) => mod(a%n + (a<n ? b%n : -(b%n)),n) + ((a<n) !== (b<n) ? n : 0),
      "r^"+n+" = s² = e, srs = r⁻¹.")
  }
  const additive = family === "Z"
  return make(code,additive ? "+" : "·",seq(n).map(i => additive ? String(i) : powerLabel("a",i) || "e"),[1%n],
    (a,b) => (a+b)%n, additive ? "Adição módulo "+n+"." : "a^"+n+" = e.")
}

export function group(code: string): Group {
  const key = code.replace(/\s+/g,"").replace(/×/g,"X").toUpperCase()
  const cached = groups.get(key)
  if (cached) return cached
  const g = build(key)
  groups.set(key,g)
  return g
}

function valid(g: Group, x: number): boolean {
  return Number.isInteger(x) && x >= 0 && x < g.labels.length
}

export function generated(g: Group, seeds: number[]): number[] {
  if (!seeds.every(x => valid(g,x))) throw new Error("Gerador fora do grupo.")
  const steps = [...new Set(seeds)].filter(x => x !== 0)
  const queue = [0], seen = new Set(queue)
  for (let i = 0; i < queue.length; i++) {
    for (const s of steps) {
      const v = g.mul(queue[i],s)
      if (!seen.has(v)) { seen.add(v); queue.push(v) }
    }
  }
  return sorted(queue)
}

export function generators(g: Group, H: number[]): number[] {
  let seen = new Set([0])
  const seeds: number[] = []
  for (const h of [...H].sort((a,b) => g.orders[b]-g.orders[a] || a-b)) {
    if (!seen.has(h)) {
      seeds.push(h)
      seen = new Set(generated(g,seeds))
    }
  }
  return seeds
}

export function isSubgroup(g: Group, H: number[]): boolean {
  const members = new Set(H)
  if (!members.has(0) || !H.every(h => valid(g,h)) || g.labels.length % members.size !== 0) return false
  for (const a of members) for (const b of members) if (!members.has(g.mul(a,b))) return false
  return true
}

export function subgroups(g: Group): number[][] {
  if (g.labels.length > 64) throw new Error("A enumeração de subgrupos aceita grupos de ordem até 64.")
  const cached = lattices.get(g)
  if (cached) return cached.map(H => H.slice())
  const list = [[0]], seen = new Set(["0"])
  for (let i = 0; i < list.length; i++) {
    const H = list[i], members = new Set(H), seeds = generators(g,H)
    for (let x = 1; x < g.labels.length; x++) {
      if (members.has(x)) continue
      const K = generated(g,[...seeds,x]), key = K.join(",")
      if (!seen.has(key)) { list.push(K); seen.add(key) }
    }
  }
  list.sort((a,b) => {
    if (a.length !== b.length) return a.length - b.length
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]
    return 0
  })
  lattices.set(g,list)
  return list.map(H => H.slice())
}

function requireSubgroup(g: Group, H: number[]) {
  if (!isSubgroup(g,H)) throw new Error("O conjunto deve ser um subgrupo.")
}

export function witness(g: Group, H: number[]): number | null {
  requireSubgroup(g,H)
  const members = new Set(H)
  for (let a = 0; a < g.labels.length; a++)
    if (H.some(h => !members.has(g.mul(g.mul(a,h),g.inv[a])))) return a
  return null
}

export function cosets(g: Group, H: number[], right = false): number[][] {
  requireSubgroup(g,H)
  const result: number[][] = [], seen = new Set<number>()
  for (let a = 0; a < g.labels.length; a++) {
    if (seen.has(a)) continue
    const block = sorted(new Set(H.map(h => right ? g.mul(h,a) : g.mul(a,h))))
    block.forEach(x => seen.add(x))
    result.push(block)
  }
  return result
}

export function quotient(g: Group, H: number[]): Group {
  if (witness(g,H) !== null) throw new Error("O quociente requer um subgrupo normal.")
  const blocks = cosets(g,H), classOf: number[] = []
  blocks.forEach((block,i) => block.forEach(x => { classOf[x] = i }))
  return make(g.name+"/H", g.op, blocks.map(block => block[0]===0 ? "H" : g.labels[block[0]]+(g.op==="+" ? "+H" : "H")), [...new Set(g.gens.map(x => classOf[x]))],
    (a,b) => classOf[g.mul(blocks[a][0],blocks[b][0])], "Operação induzida pelo produto dos representantes.")
}

export function covers(subs: number[][]): [number,number][] {
  const sets = subs.map(H => new Set(H))
  const smaller = subs.map(A => subs.map((B,j) => A.length < B.length && A.every(x => sets[j].has(x))))
  const edges: [number,number][] = []
  for (let a = 0; a < subs.length; a++) for (let b = 0; b < subs.length; b++)
    if (smaller[a][b] && !smaller[a].some((intermediate,c) => intermediate && smaller[c][b])) edges.push([a,b])
  return edges
}
