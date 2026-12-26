# Convenções matemáticas
O índice zero representa a identidade. Em Cₙ usamos potências e em Zₙ usamos resíduos aditivos. Em Dₙ, de ordem 2n, r é a rotação de 2π/n e s uma reflexão. O produto de (i,j) e (k,l) em coordenadas rⁱsʲ é (i + (−1)ʲk mod n, j+l mod 2). Em Sₙ e Aₙ aplica-se primeiro a permutação à direita. V₄ é o produto de dois grupos de ordem dois. Em Q₈ valem ij=k, ji=−k e i²=j²=k²=−1.
O produto direto é coordenado. Em Tn_m_k a ação de 1 em Cₘ é multiplicar por k módulo n. Exigimos mdc(k,n)=1 e kᵐ≡1 mod n. O produto é (a,b)(c,d)=(a+kᵇc,b+d), reduzido nos módulos respectivos.

## Construções
Os inversos vêm da tabela e as ordens da primeira potência positiva igual à identidade. O expoente é o mínimo múltiplo comum das ordens. A busca por produtos à direita enumera o fecho gerado porque, em grupos finitos, inversos são potências não negativas. O grafo usa x → xs, com componentes x⟨S⟩. Cada involução produz arestas não orientadas.
A enumeração parte do trivial e acrescenta um gerador por vez, descartando repetições. Todo subgrupo aparece porque admite um conjunto gerador finito. Uma inclusão própria é cobertura se não houver intermediário estrito.
As órbitas gH e Hg particionam G em blocos de tamanho |H| pelas bijeções de translação. Normalidade equivale à ausência de g,h com h∈H e ghg⁻¹∉H. Só então (aH)(bH)=abH independe das escolhas, pois (ah)(bk)=ab(b⁻¹hb)k. Em D₄, ⟨s⟩ não é normal e ⟨r⟩ é normal de índice dois.
Limites de ordem: 256 para operações, 96 para grafos e 64 para enumeração de subgrupos. Permutações até grau cinco.
