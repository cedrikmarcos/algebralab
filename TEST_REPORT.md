# Auditoria matemática do AlgebraLab

O Node.js v24.24.0 executou `node --test tests/math.mjs` com **27 testes aprovados**, zero falhas e zero testes ignorados.

| Grupo | Ordem | Expoente | Subgrupos | Normais |
| --- | ---: | ---: | ---: | ---: |
| C1 | 1 | 1 | 1 | 1 |
| C2 | 2 | 2 | 2 | 2 |
| C6 | 6 | 6 | 4 | 4 |
| C12 | 12 | 12 | 6 | 6 |
| V4 | 4 | 2 | 5 | 5 |
| Q8 | 8 | 4 | 6 | 6 |
| D3 | 6 | 6 | 6 | 3 |
| D4 | 8 | 4 | 10 | 6 |
| S3 | 6 | 6 | 6 | 3 |
| S4 | 24 | 12 | 30 | 4 |
| A4 | 12 | 6 | 10 | 3 |
| C2 × C4 | 8 | 4 | 8 | 8 |

Cada grupo passou por verificação exaustiva de associatividade, identidade, inversos, ordens dos elementos e propriedade de quadrado latino da tabela. A busca pelos caminhos de multiplicação à direita com os geradores alcançou todos os vértices de cada grafo de Cayley.

Para todos os subgrupos enumerados, os testes conferiram fechamento, inversos, geradores, divisibilidade de Lagrange, partições à esquerda e à direita e relações de cobertura por inclusão estrita. Para cada subgrupo normal, todas as escolhas de representantes produziram o produto esperado no quociente. Para cada subgrupo não normal, o teste validou a testemunha por conjugação e a rejeição do quociente.

Os produtos foram comparados com as ações nos vértices de triângulos e quadrados, com a composição das permutações de S3, S4 e A4, com as relações dos quatérnios e com a adição coordenada em C2 × C4. Essas verificações tratam da matemática usada nas visualizações.

Uma amostra reprodutível de **2.048 triplas por grupo** verificou associatividade, identidade, inversos e divisibilidade das ordens em C256, D128, C16 × C16, S5, A5 e C17 ⋊ C8 (ação por multiplicação por 2). A geração do grupo inteiro foi conferida em cada caso.
