# AlgebraLab

Laboratório interativo de teoria dos grupos, em português. Escolha um grupo finito para estudar sua operação na tabela de Cayley, percorrer o grafo de geradores ou investigar como os subgrupos se relacionam por inclusão.

## Executar localmente

Na raiz do repositório, use Node.js 24 para executar os testes e gerar a aplicação.

```sh
npm install --ignore-scripts
npm test
npm run build
```

Abra `dist/index.html` no navegador. O arquivo reúne a interface e o código de cálculo e pode ser usado offline. Com as dependências instaladas, os comandos equivalentes são `node --test "tests/*.mjs"` e `node build.mjs`.

## Experimento com o triângulo

1. Selecione o grupo diedral D3, formado pelas seis simetrias do triângulo. No módulo de simetrias geométricas, acompanhe o efeito de uma rotação e de uma reflexão sobre os vértices.
2. Na tabela de Cayley, compare os dois produtos obtidos ao inverter a ordem desses elementos.
3. Entre em Subgrupos e identifique o subgrupo das três rotações, incluindo a identidade. Em Classes laterais, compare suas partições à esquerda e à direita.
4. Abra Grupos quocientes para ver por que as seis simetrias dão origem a apenas duas classes. Multiplicar a classe das reflexões por ela mesma produz a classe das rotações.

## Escopo dos cálculos

O núcleo trabalha com grupos finitos de ordem entre 1 e 256. A notação Dn designa o grupo de simetrias de um polígono regular de n lados, de ordem 2n. O módulo de quocientes exige um subgrupo normal. Para grupos maiores, a tabela tem até 65.536 células e o número de subgrupos depende da estrutura do grupo. O relatório de testes identifica os exemplos verificados exaustivamente e aqueles verificados por amostragem.

[Relatório de testes](TEST_REPORT.md) · [Arquitetura](ARCHITECTURE.md) · [Histórico de alterações](CHANGELOG.md)

[Usar o AlgebraLab](https://cedrikmarcos.github.io/algebralab/) · [Convenções e algoritmos](MATHEMATICAL_SPECIFICATION.md) · [Estado da versão](PROGRESS.md)

Os testes de navegador em tests/browser.js usam Playwright no GitHub Actions. Para atualizar o site, gere dist/index.html, copie para index.html na raiz e valide os testes antes de integrar em main.

