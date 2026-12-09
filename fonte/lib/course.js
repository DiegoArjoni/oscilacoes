// Estrutura do semestre, conforme o cronograma do plano de ensino (Fluig, 2027/1).
// etapa: 1 MHS · 2 amortecido · 3 forçado · 4 ondas · 0 integração/revisão
module.exports = {
  head: 'Oscilações e Ondas Mecânicas',
  weeks: [
    { n: 1, datas: '15 a 20/02', etapa: 1, tipo: 'T', titulo: 'Apresentação e movimento periódico', resumo: 'A disciplina; período, frequência, rotação, amplitude, fase e a senoide.',
      lab: { titulo: 'Medição de períodos e incertezas', resumo: 'Formação das equipes; medir bem um período com cronômetro e sensor.' } },
    { n: 2, datas: '22 a 27/02', etapa: 1, tipo: 'T', titulo: 'MHS: massa-mola e condições iniciais', resumo: 'Equação do MHS, frequência natural, amplitude e fase, mola vertical.',
      lab: { titulo: 'Constante elástica: método estático e dinâmico', resumo: 'k por deformação e por período; linearização T² × m.' } },
    { n: 3, datas: '01 a 06/03', etapa: 1, tipo: 'T', titulo: 'Energia e frequência natural de estruturas e máquinas', resumo: 'Energia no MHS, método da energia, rigidez equivalente, frequência natural de estruturas.',
      lab: { titulo: 'Rigidez equivalente e frequência natural de uma estrutura', resumo: 'Molas em série e em paralelo; régua em balanço como estrutura de um grau de liberdade.' } },
    { n: 4, datas: '08 a 13/03', etapa: 2, tipo: 'T', titulo: 'Oscilações amortecidas', resumo: 'Amortecimento viscoso, fator de amortecimento, regimes sub, crítico e superamortecido.',
      lab: { titulo: 'Projeto: lançamento e definição dos temas', resumo: 'Montagem da estrutura de referência no Kit Mola e primeiras medições.', projeto: true } },
    { n: 5, datas: '15 a 20/03', etapa: 2, tipo: 'T', titulo: 'Oscilações amortecidas: identificação dos parâmetros', resumo: 'Decremento logarítmico, energia dissipada, ajuste da envoltória e solução numérica.',
      lab: { titulo: 'Oscilações amortecidas: medindo o amortecimento', resumo: 'Registro do decaimento livre; envoltória, decremento e fator de amortecimento.' } },
    { n: 6, datas: '22 a 27/03', etapa: 2, tipo: 'E', titulo: 'Exercícios de MHS e oscilações amortecidas', resumo: 'Aula de exercícios: preparação para a P1.',
      lab: { titulo: 'Oscilações amortecidas: comparação e modelo numérico', resumo: 'Diferentes amortecimentos; ajuste do modelo numérico aos dados.' } },
    { n: 7, datas: '05 a 10/04', etapa: 3, tipo: 'T', titulo: 'Oscilações forçadas', resumo: 'Força harmônica sem amortecimento: regime permanente, batimento e ressonância.',
      lab: { titulo: 'Projeto: modelo de um grau de liberdade', resumo: 'Rigidez, massa efetiva e amortecimento da estrutura; modelo numérico.', projeto: true } },
    { n: 8, datas: '12 a 17/04', etapa: 3, tipo: 'T', titulo: 'Oscilações forçadas e ressonância', resumo: 'Fator de amplificação, fase, frequência de ressonância e efeito do amortecimento.',
      lab: { titulo: 'Oscilador forçado: curva de ressonância', resumo: 'Massa-mola excitada por alto-falante; amplitude em função da frequência.' } },
    { n: 9, datas: '19 a 24/04', etapa: 3, tipo: 'E', titulo: 'Exercícios de oscilações forçadas', resumo: 'Aula de exercícios sobre resposta forçada e ressonância.',
      lab: { titulo: 'Oscilador forçado: fase e amortecimento', resumo: 'Defasagem força × deslocamento e largura da curva de ressonância.' } },
    { n: 10, datas: '26/04 a 01/05', etapa: 3, tipo: 'T', titulo: 'Transmissibilidade, isolamento e desbalanceamento', resumo: 'Força transmitida, isolamento de vibrações, excitação pela base, massa rotativa desbalanceada.',
      lab: { titulo: 'Projeto: ensaio na mesa vibratória', resumo: 'Varredura de frequência na estrutura; transmissibilidade medida × modelo.', projeto: true } },
    { n: 11, datas: '03 a 08/05', etapa: 3, tipo: 'T', titulo: 'Excitação impulsiva', resumo: 'Impulso, resposta ao impulso, pulsos curtos e longos, ensaio de impacto.',
      lab: { titulo: 'Excitação impulsiva: ensaio de impacto', resumo: 'Identificar frequência natural e amortecimento a partir de uma pancada.' } },
    { n: 12, datas: '10 a 15/05', etapa: 4, tipo: 'T', titulo: 'Ondas mecânicas', resumo: 'Ondas progressivas, velocidade, energia, superposição e ondas estacionárias.',
      lab: { titulo: 'Ondas estacionárias numa corda', resumo: 'Modos de vibração, velocidade da onda e tração na corda.' } },
    { n: 13, datas: '17 a 22/05', etapa: 0, tipo: 'E', titulo: 'Exercícios integradores', resumo: 'Problemas que juntam MHS, amortecimento, resposta forçada e ondas.',
      lab: { titulo: 'Projeto: estabilização e ensaio final', resumo: 'Implementar a solução, repetir os ensaios e comparar com o modelo.', projeto: true } },
    { n: 14, datas: '24 a 29/05', etapa: 0, tipo: 'E', titulo: 'Revisão para a P2', resumo: 'Revisão de oscilações forçadas, excitação rotativa e impulsiva e ondas.',
      lab: { titulo: 'Projeto: apresentação e arguição', resumo: 'Apresentação das equipes, demonstração e arguição.', projeto: true } },
    { n: 15, datas: '07 a 12/06', etapa: 0, tipo: 'T', titulo: 'Exercícios de revisão e dúvidas', resumo: 'Semana de reserva entre a P2 e a substitutiva.',
      lab: { titulo: 'Atividades práticas complementares', resumo: 'Reposição de práticas e um desafio opcional: pêndulos acoplados.' } }
  ],
  provas: [
    { apos: 6, nome: 'P1', datas: '29/03 a 03/04', txt: 'MHS e oscilações amortecidas' },
    { apos: 14, nome: 'P2', datas: '01 a 05/06', txt: 'oscilações forçadas, excitação rotativa e impulsiva, ondas' },
    { apos: 15, nome: 'Substitutiva', datas: '14 a 19/06', txt: 'conforme o calendário acadêmico' }
  ],
  etapas: { 1: 'Movimento harmônico simples', 2: 'Movimento amortecido', 3: 'Movimento forçado', 4: 'Ondas mecânicas', 0: 'Integração e revisão' }
};
