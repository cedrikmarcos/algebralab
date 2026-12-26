import { test } from 'node:test'
import assert from 'node:assert/strict'
import { group, generated, generators, subgroups, isSubgroup, witness, cosets, quotient, covers } from '../src/core.ts'

// ordem do grupo, expoente, total de subgrupos, total de normais, abelianidade.
const cases = {
  C1: [1, 1, 1, 1, true], C2: [2, 2, 2, 2, true],
  C6: [6, 6, 4, 4, true], C12: [12, 12, 6, 6, true],
  V4: [4, 2, 5, 5, true], Q8: [8, 4, 6, 6, false],
  D3: [6, 6, 6, 3, false], D4: [8, 4, 10, 6, false],
  S3: [6, 6, 6, 3, false], S4: [24, 12, 30, 4, false],
  A4: [12, 6, 10, 3, false], C2xC4: [8, 4, 8, 8, true]
}
const seq = n => Array.from({ length: n }, (_, i) => i)
const sort = xs => [...xs].sort((a, b) => a - b)
const key = xs => sort(xs).join(',')
const subset = (H, K) => H.every(x => K.includes(x))

for (const [code, [n, exponent, count, normals, abelian]] of Object.entries(cases)) {
  const g = group(code), items = seq(n)
  const table = items.map(a => items.map(b => g.mul(a, b)))
  test(code + ' — axiomas, ordens e caminhos de Cayley', () => {
    assert.equal(g.labels.length, n)
    assert.equal(new Set(g.labels).size, n)
    assert.equal(g.exp, exponent)
    assert.equal(g.abelian, abelian)
    assert.equal(table.every((row, i) => row.every((v, j) => v === table[j][i])), abelian)
    for (const a of items) {
      assert.deepEqual(sort(table[a]), items)
      assert.deepEqual(sort(table.map(row => row[a])), items)
      assert.equal(table[0][a], a)
      assert.equal(table[a][0], a)
      assert.equal(table[a][g.inv[a]], 0)
      assert.equal(table[g.inv[a]][a], 0)
      let value = 0, order = 0
      do { value = table[value][a]; order++ } while (value && order <= n)
      assert.equal(value, 0)
      assert.equal(order, g.orders[a])
      assert.equal(n % order, 0)
      for (const b of items) for (const c of items)
        assert.equal(table[table[a][b]][c], table[a][table[b][c]])
    }
    const visited = new Set([0])
    for (const x of visited) for (const s of g.gens) visited.add(table[x][s])
    assert.deepEqual(sort(visited), items)
  })
  test(code + ' — subgrupos, classes laterais, quocientes e coberturas', () => {
    const list = subgroups(g)
    assert.equal(list.length, count)
    assert.equal(new Set(list.map(key)).size, count)
    let normalCount = 0
    for (const H of list) {
      assert.ok(H.includes(0))
      assert.equal(H.length, new Set(H).size)
      assert.equal(n % H.length, 0)
      assert.ok(H.every(a => H.includes(g.inv[a]) && H.every(b => H.includes(table[a][b]))))
      assert.ok(isSubgroup(g, H))
      assert.deepEqual(generated(g, generators(g, H)), sort(H))
      const left = cosets(g,H), right = cosets(g,H,true)
      for (const [blocks, reversed] of [[left,false],[right,true]]) {
        assert.equal(blocks.length, n / H.length)
        assert.deepEqual(sort(blocks.flat()), items)
        for (const block of blocks) {
          assert.equal(block.length, H.length)
          for (const x of block) assert.equal(key(block), key(H.map(h => reversed ? table[h][x] : table[x][h])))
        }
      }
      const normal = items.every(x => H.every(h => H.includes(table[table[x][h]][g.inv[x]])))
      assert.equal(normal, left.map(key).sort().join('|') === right.map(key).sort().join('|'))
      const w = witness(g,H)
      assert.equal(w === null, normal)
      if (!normal) {
        assert.ok(H.some(h => !H.includes(table[table[w][h]][g.inv[w]])))
        assert.throws(() => quotient(g,H))
        continue
      }
      normalCount++
      const q = quotient(g,H), cls = []
      assert.equal(q.labels.length, left.length)
      left.forEach((block,i) => block.forEach(x => { cls[x] = i }))
      for (const a of items) for (const b of items) assert.equal(q.mul(cls[a],cls[b]), cls[table[a][b]])
    }
    assert.equal(normalCount, normals)
    const edgeKeys = covers(list).map(([a,b]) => a + ':' + b)
    const expected = []
    for (const [a,H] of list.entries()) for (const [b,K] of list.entries()) {
      if (a === b || !subset(H,K)) continue
      if (!list.some((M,i) => i !== a && i !== b && subset(H,M) && subset(M,K))) expected.push(a + ':' + b)
    }
    assert.deepEqual(edgeKeys.sort(), expected.sort())
  })
}

test('Transformações no polígono e permutações', () => {
  for (const n of [3,4]) {
    const g = group('D' + n)
    const act = (a,x) => (a % n + (a < n ? x : -x) + n) % n
    for (const a of seq(2*n)) for (const b of seq(2*n)) for (const x of seq(n))
      assert.equal(act(g.mul(a,b),x), act(a,act(b,x)))
  }
  for (const code of ['S3','S4','A4']) {
    const g = group(code), degree = Number(code[1])
    for (const [a,p] of g.perms.entries()) {
      assert.deepEqual(sort(p), seq(degree))
      if (code[0] === 'A') assert.equal(p.reduce((v,x,i) => v+p.slice(i+1).filter(y=>x>y).length,0)%2,0)
      for (const [b,q] of g.perms.entries()) assert.deepEqual(g.perms[g.mul(a,b)], q.map(x => p[x]))
    }
  }
})

test('Produtos de quatérnios e de pares de resíduos', () => {
  const q = group('Q8'), at = x => q.labels.findIndex(label => label.replace('−','-') === x)
  for (const [a,b,c] of [['i','j','k'],['j','k','i'],['k','i','j']]) {
    assert.equal(q.mul(at(a),at(b)),at(c))
    assert.equal(q.mul(at(b),at(a)),at('-'+c))
    assert.equal(q.mul(at(a),at(a)),at('-1'))
  }
  const product = group('C2xC4')
  for (const a of seq(8)) for (const b of seq(8))
    assert.equal(product.mul(a,b), (a%2 + b%2)%2 + 2*((Math.floor(a/2)+Math.floor(b/2))%4))
})

test('Amostras determinísticas em grupos maiores', () => {
  let seed = 0x243f6a88
  function draw(n) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return Math.floor((seed / 2**32) * n)
  }
  for (const [code,n] of [['C256',256],['D128',256],['C16xC16',256],['S5',120],['A5',60],['T17_8_2',136]]) {
    const g = group(code)
    assert.equal(g.labels.length,n)
    assert.deepEqual(generated(g,g.gens), seq(n))
    for (let i=0; i<2048; i++) {
      const a = draw(n), b = draw(n), c = draw(n)
      assert.equal(g.mul(a,g.mul(b,c)),g.mul(g.mul(a,b),c))
      assert.equal(g.mul(a,g.inv[a]),0)
      assert.equal(g.mul(0,b),b)
      assert.equal(n%g.orders[c],0)
    }
  }
})
