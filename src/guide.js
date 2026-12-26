const lessons = [
  ['explorar', 'Z12', 'Explorador de grupos',
    'A ordem de um grupo finito é seu número de elementos. A ordem de um elemento a é o menor inteiro positivo m tal que aᵐ = e. Em notação aditiva, essa condição se escreve ma = 0.',
    'Em ℤ₁₂, escolha 8 como primeiro operando e 4 como segundo. Confira a soma e o inverso de 8. Some 8 sucessivamente a partir de 0 até voltar ao ponto inicial.',
    'A sequência 0, 8, 4, 0 dá ordem 3 para o elemento 8. O grupo todo tem ordem 12.'],
  ['grafo', 'C6', 'Grafo de Cayley',
    'Os vértices representam elementos. Cada aresta orientada indica a multiplicação pelo gerador associado a ela. Um caminho registra uma sequência de multiplicações.',
    'Localize o neutro de C₆. Siga o mesmo gerador até voltar ao neutro e registre os vértices visitados.',
    'O gerador percorre os seis elementos antes do primeiro retorno. O ciclo representa a relação r⁶ = e, escrevendo r para esse gerador.'],
  ['subgrupos', 'Z12', 'Subgrupos',
    'Um subgrupo contém o neutro e é fechado para produtos e inversos. O subgrupo gerado por um conjunto S, escrito ⟨S⟩, é o menor subgrupo que contém S.',
    'Selecione apenas 4 em ℤ₁₂. Leia quais elementos pertencem ao subgrupo gerado. Acrescente esses elementos à seleção e confira o teste de subgrupo.',
    'O conjunto {0, 4, 8} contém os inversos de seus elementos e todas as suas somas módulo 12. Seu índice é 12/3 = 4.'],
  ['classes', 'D3', 'Classes laterais',
    'Para H ≤ G e a ∈ G, a classe esquerda aH reúne os produtos ah, com h ∈ H. A classe direita Ha reúne os produtos ha. As classes esquerdas particionam G em blocos de tamanho |H|.',
    'Escolha em D₃ um subgrupo de ordem 2 e tome uma rotação diferente do neutro como representante. Compare os elementos das classes esquerda e direita.',
    'Cada classe contém dois elementos. As duas classes comparadas contêm a rotação escolhida, mas seus elementos de reflexão são diferentes.'],
  ['reticulado', 'V4', 'Reticulado de subgrupos',
    'Os nós são os subgrupos de G. Uma ligação direta entre H e K indica que um contém o outro e que nenhum subgrupo fica estritamente entre eles.',
    'Em V₄, encontre o subgrupo trivial e o grupo inteiro. Conte os caminhos ascendentes entre eles e identifique a ordem do subgrupo intermediário de cada caminho.',
    'Há três caminhos, cada um passando por um dos três subgrupos de ordem 2. Dois desses subgrupos distintos se intersectam apenas no neutro.'],
  ['tabela', 'D3', 'Tabela de Cayley',
    'A célula da linha a e da coluna b registra o produto ab. O grupo é abeliano quando ab = ba para todo par, o que torna a tabela simétrica em relação à diagonal principal.',
    'Em D₃, encontre a célula que combina uma rotação de ordem 3 com uma reflexão. Inverta linha e coluna e compare os dois resultados.',
    'Os produtos são reflexões distintas. Um único par com ab ≠ ba demonstra que D₃ é não abeliano.'],
  ['quociente', 'Z12', 'Grupo quociente',
    'Um subgrupo H é normal quando aH = Ha para todo a. Nesse caso as classes formam o grupo G/H, e o produto de duas classes independe dos representantes escolhidos.',
    'Escolha em ℤ₁₂ o subgrupo de ordem 3. Na projeção, encontre as imagens de 1 e de 5. Some a classe de 1 a si mesma quatro vezes, acompanhando a tabela.',
    'Como 5 − 1 = 4 pertence a H, os dois números têm a mesma imagem. A classe de 1 gera as quatro classes do quociente, que é isomorfo a C₄.'],
  ['geometria', 'D4', 'Geometria e permutações',
    'Uma ação associa a cada elemento do grupo uma transformação, respeitando o produto e o neutro. Em D₄ essas transformações são as simetrias do quadrado. Em Sₙ elas permutam n símbolos.',
    'Aplique uma rotação de um quarto de volta ao quadrado e acompanhe um vértice. Aplique a inversa. Depois selecione S₃ no menu Grupo e acompanhe uma transposição na notação em duas linhas.',
    'A inversa devolve o vértice à posição inicial. Em S₃ uma transposição troca dois símbolos e fixa o terceiro. Aplicada duas vezes, devolve todos às posições iniciais.']
]

export function guide(el, go) {
  el.innerHTML = `<h1>Guia de teoria dos grupos</h1>
    <p>Um grupo é um conjunto com uma operação associativa, um elemento neutro e um inverso para cada elemento. Nos experimentos abaixo, faça uma previsão, teste-a e abra a resposta para comparar.</p>
    <p class="muted">Usamos Cₙ para o grupo cíclico de ordem n, ℤₙ para a adição módulo n e Dₙ para as simetrias de um polígono regular de n lados. Assim, |Dₙ| = 2n.</p>
    ${lessons.map(([page, code, title, concept, task, result]) => `
      <section class="panel">
        <h2>${title}</h2><p>${concept}</p>
        <p><strong>Experimento.</strong> ${task}</p>
        <button class="primary" data-lesson="${page}" data-code="${code}">Abrir experimento · ${code}</button>
        <details><summary>Conferir a conclusão</summary><p>${result}</p></details>
      </section>`).join('')}`
  el.querySelectorAll('[data-lesson]').forEach(button => {
    button.onclick = () => go(button.dataset.lesson, button.dataset.code)
  })
}
