# Oscilações e Ondas Mecânicas — kits de aula (Mauá, 2027)

Páginas publicadas pelo GitHub Pages: `index.html` lista as aulas.

- `aulaNN.html`: kit da aula (conteúdo, apostila A4, slides, exercícios). Arquivo único, abre em qualquer navegador.
- `pdf/`: apostilas em PDF.
- `fonte/`: código-fonte. Cada aula fica em `fonte/aNN/` (conteudo, apostila, slides, livro, novos); `fonte/lib/` tem o estilo, os simuladores e as figuras.
  Para regerar: `cd fonte && PUBLIC=1 node build.js a01 a02 a03` (precisa de Node e do pacote `katex`).

Versão pública: a aba de exercícios do livro traz só número, resposta e resolução; os enunciados ficam no livro.
