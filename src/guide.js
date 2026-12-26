export function guide(el, go) {
  const m = strings => math(String.raw(strings))
  const steps = [
    ['geometria', 'D3', '1. Veja as simetrias do triângulo', 'Uma simetria move a figura e a deixa exatamente sobreposta a si mesma. No triângulo equilátero, r gira 120° no sentido anti-horário e s reflete no eixo vertical.', `${m`r(A)=B, r(B)=C, r(C)=A`}.`, 'No experimento, aplique r uma, duas e três vezes. Conte quando a figura volta ao início.'],
    ['explorar', 'D3', '2. Combine movimentos', 'Compor significa fazer uma transformação e depois outra. A ordem importa: primeiro se aplica a transformação à direita.', `${m`s r s = r^{-1}`}.`, 'Escolha r e s como fatores. Troque os dois e compare os resultados.'],
    ['grafo', 'C6', '3. Encontre o neutro e os inversos', 'O neutro não muda nada. O inverso desfaz um movimento; juntos, movimento e inverso dão o neutro.', `${m`a^6=e`}: seis passos de 60° completam uma volta.`, 'No ciclo C6, siga o gerador até retornar ao neutro e identifique o inverso de um passo.'],
    ['subgrupos', 'Z12', '4. Reconheça um subgrupo', 'Um subgrupo é um subconjunto que também forma grupo com a mesma operação: inclui o neutro e permanece fechado ao combinar seus elementos e tomar inversos.', `${m`\langle 4\rangle=\{0,4,8\}`} em soma módulo 12.`, 'Selecione 4 no experimento e confira quais elementos ele gera.'],
    ['classes', 'D3', '5. Agrupe por classes', 'Uma classe lateral é um conjunto obtido ao combinar um elemento fixo com todos os elementos de um subgrupo.', `${m`aH=\{ah:h\in H\}`}.`, 'Escolha um subgrupo de ordem 2 em D3 e compare as classes esquerda e direita de uma rotação.'],
    ['reticulado', 'V4', '6. Compare subgrupos', 'O reticulado desenha subgrupos como pontos. Uma linha liga um subgrupo a outro que o contém sem nenhum subgrupo intermediário.', `${m`\{e\}\subset H\subset V_4`}.`, 'Encontre os subgrupos de ordem 2 de V4 e conte os caminhos até o grupo inteiro.'],
    ['tabela', 'D3', '7. Leia uma tabela de Cayley', 'Cada célula mostra o resultado de combinar o elemento da linha com o da coluna. Simetria na diagonal significa que a ordem não altera o resultado.', `${m`ab=ba`}; se isso vale para todos, o grupo é abeliano.`, 'Compare uma rotação e uma reflexão em D3, trocando a ordem dos fatores.'],
    ['quociente', 'Z12', '8. Construa um quociente', 'Um grupo quociente agrupa elementos que diferem por um elemento do subgrupo escolhido. Ele só funciona quando o subgrupo é normal.', `${m`G/H`}.`, 'Escolha em Z12 o subgrupo de ordem 3 e observe as classes e a operação entre elas.']
  ]
  el.innerHTML = `<h1>Teoria dos grupos: primeiros passos</h1>
    <p class="muted">Um grupo é um conjunto com uma operação que combina dois elementos e produz outro no mesmo conjunto. Pense nos movimentos de um triângulo. Há um elemento neutro, cada elemento tem um inverso e a forma de agrupar combinações não muda o resultado.</p>
    <section class="panel"><h2>Comece pelo triângulo</h2><p>Considere um triângulo equilátero com posições iniciais A, B e C. O movimento <strong>r</strong> gira 120° anti-horário; <strong>s</strong> reflete no eixo vertical. As seis simetrias são ${m`e,r,r^2,s,rs,r^2s`}, o grupo ${math("D_3")}.</p><p class="muted">A notação ${m`r^2`} quer dizer aplicar r duas vezes; e significa não mover a figura.</p></section>
    ${steps.map(([page, code, title, concept, example, exercise]) => `<details class="panel"><summary><strong>${title}</strong></summary><p>${concept}</p><p><strong>Exemplo:</strong> ${example}</p><p><strong>Experimente:</strong> ${exercise}</p><div class="row"><button class="primary" data-lesson="${page}" data-code="${code}">Abrir experimento: ${code}</button></div></details>`).join('')}`
  el.querySelectorAll('[data-lesson]').forEach(button => {
    button.onclick = () => go(button.dataset.lesson, button.dataset.code)
  })
}

