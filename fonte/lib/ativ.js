// v2 · atividades didáticas por aula: preparação (antes da aula), testes conceituais
// (instrução por pares: votar, discutir, votar de novo) e aplicações em Civil e Mecânica.
// ct: { q, o: [opções], ok: índice da correta, why: explicação }
module.exports = {
1: {
  pre: ['Assista a um vídeo curto de MHS (bibliografia) e anote: o que é período e o que é frequência?', 'Um ponto gira num círculo com velocidade angular constante. Como varia a sombra dele numa parede?'],
  ct: [
    { q: 'O período de um massa-mola é 0,50 s. Qual é a frequência angular?', o: ['2,0 rad/s', '4π rad/s ≈ 12,6 rad/s', '0,50 rad/s', 'π rad/s'], ok: 1, why: 'ω = 2π/T = 2π/0,50 = 4π rad/s. A frequência em hertz é f = 1/T = 2,0 Hz; confundir f com ω é o erro mais comum.' },
    { q: 'Num MHS, em que ponto a aceleração é máxima?', o: ['Na posição de equilíbrio', 'Nos extremos, onde a velocidade é zero', 'Em qualquer ponto: é constante', 'No meio do caminho entre o equilíbrio e o extremo'], ok: 1, why: 'a = −ω²x: o módulo é máximo onde |x| é máximo. No equilíbrio a velocidade é máxima e a aceleração é zero.' }],
  apl: { civil: 'Vibração de lajes e passarelas sob pedestres; frequência de prédios.', mec: 'Rotação de eixos e motores (rpm ↔ Hz); vibração de painéis.' } },
2: {
  pre: ['Revise a 2ª lei de Newton aplicada a um bloco preso a uma mola.', 'Se você dobrar a massa pendurada numa mola, o período aumenta, diminui ou fica igual? Por quanto?'],
  ct: [
    { q: 'Um bloco oscila numa mola com amplitude A. Se a amplitude dobrar, o período…', o: ['dobra', 'cai pela metade', 'não muda', 'aumenta √2 vezes'], ok: 2, why: 'T = 2π√(m/k) não depende da amplitude: é o isocronismo do MHS. O que dobra é a velocidade máxima.' },
    { q: 'Em t = 0, o bloco está em x₀ > 0 movendo-se para a esquerda (v₀ < 0). Com x = A sen(ω₀t + θ₀), θ₀ está em qual quadrante?', o: ['1º (0 a π/2)', '2º (π/2 a π)', '3º (π a 3π/2)', '4º (3π/2 a 2π)'], ok: 1, why: 'x₀ = A sen θ₀ > 0 exige seno positivo; v₀ = Aω₀ cos θ₀ < 0 exige cosseno negativo: 2º quadrante.' }],
  apl: { civil: 'Massa sobre apoios elásticos; caixas d’água elevadas.', mec: 'Suspensão de veículos; coxins de motor.' } },
3: {
  pre: ['Uma prancha cede 2 cm quando você sobe nela. Sem calcular k, estime a frequência com que ela balança.', 'Duas molas iguais em série ficam mais rígidas ou mais flexíveis que uma só?'],
  ct: [
    { q: 'Duas molas iguais, de rigidez k, ligadas em série sustentam uma massa m. A frequência natural, comparada à de uma mola só, é…', o: ['√2 vezes maior', 'igual', '√2 vezes menor', '2 vezes menor'], ok: 2, why: 'Em série, k_eq = k/2. Como ω = √(k/m), a frequência cai √2 vezes.' },
    { q: 'Uma estrutura cede 4 mm sob o próprio peso. A frequência natural é aproximadamente…', o: ['2 Hz', '4 Hz', '8 Hz', '16 Hz'], ok: 2, why: 'f ≈ 15,8/√δ[mm] = 15,8/2 ≈ 7,9 Hz. Quanto mais a estrutura cede, mais baixa a frequência.' }],
  apl: { civil: 'Rigidez lateral de pórticos; contraventamentos; frequência de vigas.', mec: 'Molas em série e paralelo em suspensões; eixos em flexão e torção.' } },
4: {
  pre: ['Empurre uma porta com fechador hidráulico: ela oscila antes de fechar? O que isso diz sobre o amortecimento?', 'Revise a solução de equações do tipo y′ = −ay.'],
  ct: [
    { q: 'Um amortecedor de carro está gasto (menos amortecimento). Depois de um buraco, a carroceria…', o: ['volta mais rápido, sem oscilar', 'oscila mais vezes antes de parar', 'oscila com frequência bem maior', 'fica sem frequência definida'], ok: 1, why: 'Com ζ menor o decaimento é mais lento: mais ciclos visíveis. A frequência amortecida quase não muda para ζ pequeno.' },
    { q: 'Qual regime volta mais rápido ao equilíbrio, sem passar dele, partindo do repouso?', o: ['Subamortecido', 'Crítico', 'Superamortecido', 'Todos levam o mesmo tempo'], ok: 1, why: 'O amortecimento crítico é o mais rápido sem ultrapassar o equilíbrio. Por isso fechadores de porta e ponteiros de instrumentos são projetados perto dele.' }],
  apl: { civil: 'Amortecedores viscosos em edifícios e pontes estaiadas.', mec: 'Amortecedores automotivos; fechadores de porta; instrumentos de medida.' } },
5: {
  pre: ['Num registro de vibração, a amplitude cai de 10 para 5 mm em 4 ciclos. Que grandeza você calcularia com isso?', 'Revise logaritmo natural e ajuste de reta (mínimos quadrados) numa planilha.'],
  ct: [
    { q: 'Os picos de um registro caem de 8 → 4 → 2 → 1 mm a cada ciclo. O gráfico de ln(pico) × tempo é…', o: ['uma reta decrescente', 'uma parábola', 'uma exponencial', 'constante'], ok: 0, why: 'Envoltória exponencial ⇒ ln(pico) é linear no tempo, com inclinação −γ. Uma reta em ln(pico) indica amortecimento viscoso.' },
    { q: 'Outro registro mostra picos 10 → 8 → 6 → 4 mm. Que tipo de dissipação domina?', o: ['Viscosa (proporcional à velocidade)', 'Atrito seco (constante)', 'Arrasto quadrático', 'Nenhuma'], ok: 1, why: 'Queda constante por ciclo (envoltória linear) é a marca do atrito seco (Coulomb).' }],
  apl: { civil: 'Ensaios dinâmicos de passarelas e pontes para medir ζ.', mec: 'Monitoramento de condição de máquinas; manutenção preditiva.' } },
6: {
  pre: ['Liste as fórmulas das aulas 1 a 5 que você acha que vai precisar na P1.', 'Escolha um exercício que você errou e escreva qual foi o erro.'],
  ct: [
    { q: 'ζ = 0,05. Quantos ciclos, aproximadamente, para a amplitude cair à metade?', o: ['1', '2', '≈ 2,2', '≈ 10'], ok: 2, why: 'δ ≈ 2πζ = 0,314; n = ln 2/δ ≈ 2,2 ciclos.' },
    { q: 'Qual combinação NÃO altera a frequência natural ω₀ = √(k/m)?', o: ['Dobrar k e dobrar m', 'Dobrar k', 'Dobrar m', 'Reduzir k à metade'], ok: 0, why: 'A razão k/m fica igual, então ω₀ não muda.' }],
  apl: { civil: 'Verificação de conforto em pisos (frequência mínima).', mec: 'Escolha de coxins e molas para equipamentos.' } },
7: {
  pre: ['Empurre uma criança num balanço: em que momento do ciclo você deve empurrar para ela ir mais alto?', 'Revise a identidade sen a + sen b = 2 sen((a+b)/2) cos((a−b)/2).'],
  ct: [
    { q: 'Sem amortecimento, uma força harmônica com ω bem acima de ω₀ produz um movimento que, em relação à força, está…', o: ['em fase', 'adiantado de 90°', 'em oposição de fase', 'atrasado de 90°'], ok: 2, why: 'Para r > 1, A = (F₀/k)/(1 − r²) é negativo: o movimento está a 180° da força. A massa “manda”.' },
    { q: 'Dois diapasões de 440 Hz e 444 Hz soam juntos. Quantos batimentos por segundo?', o: ['2', '4', '442', '884'], ok: 1, why: 'f_bat = |f₁ − f₂| = 4 Hz.' }],
  apl: { civil: 'Ressonância de pisos de academias e arquibancadas.', mec: 'Máquinas operando perto da frequência natural; afinação por batimentos.' } },
8: {
  pre: ['Por que um copo de cristal pode quebrar com a voz de um cantor, mas um copo de plástico não?', 'Revise a soma de vetores girantes (fasores) da aula 1.'],
  ct: [
    { q: 'Na ressonância (r = 1) com amortecimento, a força aplicada está em fase com…', o: ['o deslocamento', 'a velocidade', 'a aceleração', 'nada: a fase é aleatória'], ok: 1, why: 'φ = 90° em r = 1: o deslocamento atrasa 90°, então a velocidade fica em fase com a força. É quando a força entrega o máximo de potência.' },
    { q: 'Se ζ for reduzido à metade, o pico de ressonância…', o: ['cai pela metade', 'fica igual', 'dobra', 'quadruplica'], ok: 2, why: 'M_máx ≈ 1/(2ζ): metade do ζ, o dobro do pico. A curva também fica mais estreita.' }],
  apl: { civil: 'Ponte de Tacoma, Millennium Bridge; pisos sob atividades rítmicas.', mec: 'Ressonância em eixos e rotores; curvas de resposta em ensaios.' } },
9: {
  pre: ['Traga o seu formulário das aulas 7 e 8 numa folha.', 'Escreva com suas palavras a diferença entre ω₀, ω_d, ω_R e ω_F.'],
  ct: [
    { q: 'Uma curva de ressonância tem pico em 10 Hz e meia potência em 9,8 e 10,2 Hz. ζ vale…', o: ['0,01', '0,02', '0,04', '0,2'], ok: 1, why: 'ζ ≈ (f₂ − f₁)/(2f₀) = 0,4/20 = 0,02.' },
    { q: 'Para r ≪ 1, a amplitude é aproximadamente…', o: ['F₀/k (resposta quase estática)', 'F₀/(mω²)', 'F₀/(bω)', 'zero'], ok: 0, why: 'Em baixa frequência a mola “manda”: X ≈ F₀/k. Em alta, a massa: X ≈ F₀/(mω²). Na ressonância, o amortecimento: X ≈ F₀/(bω₀).' }],
  apl: { civil: 'Identificação de ζ de estruturas por varredura.', mec: 'Ensaios de varredura em bancada.' } },
10: {
  pre: ['Por que máquinas de lavar ficam sobre pés de borracha, e não presas direto ao piso?', 'Um carro passa por uma estrada ondulada. Onde está a “força” que faz o carro vibrar?'],
  ct: [
    { q: 'Uma máquina opera em r = 3 sobre coxins. Trocar os coxins por outros com MAIS amortecimento faz a força no piso…', o: ['diminuir', 'aumentar', 'não mudar', 'cair a zero'], ok: 1, why: 'Acima de r = √2, o termo 2ζr no numerador da transmissibilidade cresce com ζ: o isolamento piora. Amortecimento ajuda só perto da ressonância (na partida).' },
    { q: 'Para isolar uma máquina, a frequência natural do conjunto sobre os apoios deve ser…', o: ['bem maior que a de operação', 'igual à de operação', 'bem menor que a de operação', 'irrelevante'], ok: 2, why: 'Isolamento exige r = f_op/f_n > √2; na prática r ≥ 2,5 a 3, ou seja, apoios macios.' }],
  apl: { civil: 'Isolamento sísmico de base; equipamentos sobre lajes; AMS em edifícios altos.', mec: 'Coxins de motores e compressores; balanceamento de rotores; sensores de vibração.' } },
11: {
  pre: ['Por que é perigoso largar uma carga de uma vez sobre uma prateleira, mesmo sem velocidade?', 'Revise o teorema do impulso: I = ∫F dt = Δp.'],
  ct: [
    { q: 'Uma carga F₀ é colocada de repente (sem velocidade) sobre uma mola. A deformação máxima é…', o: ['F₀/k', '2F₀/k', 'F₀/(2k)', 'depende da massa'], ok: 1, why: 'Carga súbita: x = (F₀/k)(1 − cos ω₀t), máximo 2F₀/k. O dobro da deflexão estática.' },
    { q: 'Num ensaio de impacto, trocar o martelo de ponta de aço por um de ponta de borracha…', o: ['excita frequências mais altas', 'excita só as frequências mais baixas', 'não muda nada', 'impede a medição'], ok: 1, why: 'Ponta macia alonga o golpe; um pulso de duração t_d excita bem só até cerca de 1/t_d.' }],
  apl: { civil: 'Impacto de veículos em pilares; cravação de estacas; explosões.', mec: 'Ensaio de impacto (análise modal); choque em embalagens; martelos e prensas.' } },
12: {
  pre: ['Numa corda de violão, o que muda quando você aperta a tarraxa? E quando pressiona a corda numa casa?', 'Revise derivadas parciais: ∂y/∂x e ∂y/∂t de y = A sen(kx − ωt).'],
  ct: [
    { q: 'Você dobra a frequência com que sacode a ponta de uma corda (mesma tração). A velocidade da onda…', o: ['dobra', 'cai pela metade', 'não muda; o comprimento de onda cai pela metade', 'não muda; o comprimento de onda dobra'], ok: 2, why: 'v = √(T/μ) depende só do meio. Como v = λf, dobrar f divide λ por 2.' },
    { q: 'Quadruplicar a tração de uma corda fixa nas pontas faz a frequência fundamental…', o: ['quadruplicar', 'dobrar', 'não mudar', 'cair pela metade'], ok: 1, why: 'f₁ = (1/2L)√(T/μ): f ∝ √T.' }],
  apl: { civil: 'Estais e cabos de pontes; vibração de linhas de transmissão.', mec: 'Cordas, correias e cabos tracionados; propagação em barras e eixos.' } },
13: {
  pre: ['Releia o critério do projeto (X/X_b ≤ 2 na faixa do sismo) e escreva, em uma frase, a estratégia da sua equipe.', 'Para a sua estrutura, quais grandezas já foram medidas e quais faltam?'],
  ct: [
    { q: 'Uma estrutura com f_n = 2 Hz e um sismo com energia entre 1,5 e 4 Hz. Qual mudança, sozinha, tira a estrutura da faixa?', o: ['Dobrar a massa', 'Quadruplicar a rigidez (f_n → 4 Hz)', 'Multiplicar a rigidez por 9 (f_n → 6 Hz)', 'Dobrar o amortecimento'], ok: 2, why: 'f_n ∝ √k: k × 9 leva a 6 Hz, fora da faixa. k × 4 leva a 4 Hz, ainda na borda. Dobrar m baixa f_n para 1,4 Hz, ainda perto. Amortecer reduz o pico, mas não tira da faixa.' },
    { q: 'Num prédio de dois pavimentos, quantas frequências naturais existem?', o: ['Uma', 'Duas', 'Três', 'Infinitas'], ok: 1, why: 'Dois graus de liberdade (um por pavimento, só translação) ⇒ dois modos e duas frequências naturais.' }],
  apl: { civil: 'Projeto sismorresistente; escolha entre enrijecer, amortecer e isolar.', mec: 'Projeto de bases de máquinas; absorvedores dinâmicos.' } },
14: {
  pre: ['Faça a lista de verificação da aula e marque os itens em que você ainda tem dúvida.', 'Resolva o simulado em 100 minutos antes de olhar o gabarito.'],
  ct: [
    { q: 'Uma máquina desbalanceada gira muito acima da ressonância. A amplitude tende a…', o: ['zero', 'm₀e/M', 'infinito', 'F₀/k'], ok: 1, why: 'r²M → 1 para r ≫ 1: X → m₀e/M. O centro de massa do conjunto fica parado.' },
    { q: 'Na expressão y = 0,02 sen(5x + 100t), a onda se propaga…', o: ['para +x a 20 m/s', 'para −x a 20 m/s', 'para +x a 500 m/s', 'para −x a 0,05 m/s'], ok: 1, why: 'Sinais iguais entre kx e ωt ⇒ sentido −x; v = ω/k = 100/5 = 20 m/s.' }],
  apl: { civil: 'Revisão integrada: estruturas sob vento, sismo e pedestres.', mec: 'Revisão integrada: máquinas, isolamento e balanceamento.' } },
15: {
  pre: ['Traga as dúvidas que sobraram das provas e do projeto.', 'Pense num sistema real com duas massas acopladas e descreva como ele poderia vibrar.'],
  ct: [
    { q: 'Dois pêndulos iguais acoplados por uma mola. No modo em que oscilam em fase, a mola…', o: ['estica e comprime muito', 'não se deforma', 'fica sempre esticada', 'faz a frequência dobrar'], ok: 1, why: 'Em fase, a distância entre eles não muda: a mola não trabalha e ω = √(g/L), como um pêndulo isolado.' },
    { q: 'Qual é a ideia central que liga todo o semestre?', o: ['Toda vibração é amortecida', 'Massa, rigidez e amortecimento definem a resposta; a ressonância é a condição a evitar ou controlar', 'Ondas e vibrações não têm relação', 'Basta conhecer a força aplicada'], ok: 1, why: 'm, k e b (ou ζ) definem ω₀ e a curva de resposta; o projeto consiste em posicionar ω₀ e ζ em relação à excitação.' }],
  apl: { civil: 'Dinâmica das estruturas: vários pavimentos, modos e espectros.', mec: 'Vibrações de máquinas com vários graus de liberdade; análise modal.' } },
};
