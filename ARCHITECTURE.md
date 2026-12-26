# Arquitetura
O núcleo TypeScript expõe grupos finitos indexados de zero a |G|−1, com identidade 0. Um subgrupo é uma lista ordenada de índices. A aplicação compartilha o código do grupo, elemento e subgrupo entre módulos via fragmento de URL e armazenamento local. SVG nativo permite exportação vetorial e controles por toque.
O build com Node 24 remove tipos e reúne módulos independentes num HTML portátil. A ausência de npm no ambiente motivou a escolha de DOM, CSS e notação Unicode nativos. Nenhuma dependência de rede em execução.
Layout fluido de 1180 px, títulos em Georgia, controles em Segoe UI e variáveis de cor por tema.

## Primeiros passos com D₃
A interface chama o mesmo produto do núcleo para cada movimento à esquerda. A fórmula lê as ações da direita para a esquerda. A identificação de vértices é consistente no guia visual, na tabela e nas classes. Os componentes usam DOM e SVG. O build integra KaTeX 0.16.22 e as fontes WOFF2 em um HTML autônomo, sem consultas externas durante a exploração.
