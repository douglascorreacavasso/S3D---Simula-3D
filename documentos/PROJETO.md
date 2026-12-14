# S3D — documentação consolidada e histórico

Autor: Douglas Corrêa Cavasso. Desenvolvido com apoio de ferramentas de IA.

## 2026-12-14 — mapa de ocupação por evidências LiDAR
- Grade esparsa no plano X/Z, resolução 5 mm a 10 m, índices por piso inclusive coordenadas negativas. Percorre células atravessadas por raios com DDA; retorno marca célula terminal ocupada, ausência de retorno marca célula terminal livre observada. Mantém contagens de evidência livre/ocupada; conflito explícito, ausência = desconhecido. O mapa usa exclusivamente leituras e pose conhecida, não lê a geometria dos obstáculos. Limites de 100.000 células e dois milhões de visitas; falha explícita em vez de mapa parcial.
- Visualização Canvas da execução completa, exportação JSON versionada, legenda e contagens. Não muda movimento, não é SLAM nem garante espaço livre físico. Exemplo: {"cellM":0.05,"scans":51,"rays":3672,"counts":{"free":7153,"occupied":1,"conflict":16,"observed":7170,"unknownWithinBounds":1740},"visits":177239,"completed":true}.
- 3011 novos testes e 19541 regressões selecionadas aprovados. HTML inspecionado estaticamente; sem navegador real, hardware ou física 3D. Relatório PROGRAMA/testes/resultados/ocupacao.json.

## 2026-12-14 — LiDAR planar virtual
- Varredura ideal de 360 graus, 8–180 raios equiangulares, intervalo de leitura configurável, origem e final incluídos. Limite de 36.000 raios por execução. Distância ao primeiro obstáculo conhecido, indicador de retorno separado da distância máxima. Pose real da simulação, sem ruído, reflexão ou altura; não há localização estimada, SLAM, mapa de ocupação ou replanejamento.
- Interface mostra pontos amarelos da última leitura até o cursor temporal. JSON completo registra leituras; exportação separada de retornos em mm, Y para cima, Z para frente (s3d.lidar-points v1). Sem retorno não vira ponto; não há deduplicação. O LiDAR não altera os comandos, a trajetória ou frenagem. Demonstração: {"scans":51,"rayCount":3672,"hitCount":338,"exportedPoints":338,"completed":true,"contacts":0,"uncertain":0}.
- 4511 testes novos aprovados, 23447 regressões selecionadas aprovadas; geometria analítica, rotação, translação, exportação, limites e preservação do solver. HTML inspecionado estaticamente; sem navegador real, hardware ou física 3D. Relatório PROGRAMA/testes/resultados/lidar.json.

## 2026-12-14 — planejamento geométrico de rotas
- Grafo de visibilidade com Dijkstra sobre vértices externos de retângulos expandidos pelo raio do corpo, margem extra e tolerância de chegada. Origem e destinos dentro das regiões expandidas são recusados. Até 16 obstáculos, 8 destinos e 256 pontos de rota; falha explícita se o grafo conservador não encontrar caminho. Não é planejamento completo para obstáculos sobrepostos, nem garante seguimento físico. Rota calculada antes da execução, sem replanejamento dinâmico.
- Integra os pontos planejados ao controlador existente, preserva frenagem e varredura. Relatório distingue destinos originais, pontos intermediários, comprimento planejado, trajetória efetiva e contatos. Exemplo de desvio: {"completed":true,"plannedPoints":[{"xM":-0.41600000000000004,"zM":0.003999999999999949},{"xM":-0.41600000000000004,"zM":0.796},{"xM":0,"zM":0.95}],"plannedLengthM":1.6516091310213312,"goalsReached":1,"actualDistanceM":1.6579478871345497,"finalErrorM":0.00648181162115149,"sampledContacts":0,"sweepContacts":0,"uncertain":0,"minClearanceM":0.18478709105879823,"brakeTriggered":false}. Linha tracejada = plano; linha contínua = trajetória simulada.
- Primeira edição falhou na compilação por aspas, corrigida antes de publicar. 3009 testes novos aprovados e 22445 regressões selecionadas aprovadas. HTML verificado estaticamente, sem navegador real, hardware ou física 3D. Relatório PROGRAMA/testes/resultados/planejamento_rota.json.

## 2026-12-14 — navegação por destinos
- Modo alternativo à sequência manual: 1 a 32 destinos X/Z, tolerância e velocidade desejada. Realimentação da pose anterior, controle proporcional de distância/orientação, estimativa de ganho estacionário por motor (inclui polaridade e fator de roda), normalização de comandos. Usa fontes dedicadas e solver eletromecânico existente. Destino alcançado quando posição amostrada entra na tolerância; ao final aplica 0 V, sem congelar a inércia. Frenagem por proximidade mantém prioridade. Sem planejamento de desvios, localização física ou garantia de chegada/parada.
- Exemplo em cenário livre, visualização de destinos e progresso, exportação de comandos e resultados. Evidência calculada: {"completed":true,"reached":[{"index":1,"observedAtS":2.25},{"index":2,"observedAtS":4.47}],"finalX":0.24390143106163553,"finalZ":0.6441089819680925,"finalErrorM":0.008479188436887298}.
- Primeira tentativa de edição falhou na compilação por aspas; nenhum commit publicado naquela tentativa. Correção aplicada. 6010 testes novos aprovados, 22445 regressões selecionadas aprovadas; HTML inspecionado estaticamente, sem navegador, hardware ou física 3D. Relatório PROGRAMA/testes/resultados/navegacao.json.

## 2026-12-14 — varredura adaptativa entre amostras
- Diagnóstico opcional do arco cinemático do robô entre dois estados. Usa distância exata ponto-retângulo menos raio do disco, e limite de deslocamento pelo comprimento de meio arco. Subdivide quando a margem não permite excluir contato. Até 63 avaliações de pontos médios e duas extremidades por intervalo, profundidade 20; margem numérica conservadora. Estado 0 livre no modelo, 1 testemunha de contato, 2 inconclusivo. Contabiliza intervalos e primeira testemunha (não instante exato de primeiro contato). Não altera o solver, a trajetória ou a frenagem. A aproximação interpola incrementos angulares, não dinâmica contínua nem colisões de malha 3D.
- Interface, exportação JSON/CSV e tutorial atualizados. Cenário sintético de passo grosseiro: {"sampledContacts":0,"sweep":{"clear":1,"contact":1,"uncertain":0,"evaluations":6,"firstContactInterval":1,"firstWitnessS":0.25,"firstUncertainInterval":null,"method":"adaptive-arc-distance-bound","midpointBudget":63,"statusCodes":{"0":"clear-within-model","1":"contact-witness","2":"unresolved"},"changesMotion":false,"physicalCollision":false},"obstacles":[{"minX":-0.1,"maxX":0.1,"minZ":0.08758267716535433,"maxZ":0.08958267716535433}],"dtS":0.5}. Sem contato nas extremidades mas contato encontrado no arco. Não há garantia de segurança; inconclusivo não significa livre.
- 6011 novos testes aprovados e 25439 regressões selecionadas. HTML inspecionado estaticamente; sem navegador real, hardware ou física de contato. Evidência PROGRAMA/testes/resultados/varredura.json.

## 2026-12-14 — frenagem automática por proximidade
- Opção para robô com cenário e duas fontes dedicadas: usa a distância geométrica entre disco e obstáculo na amostra anterior, com margem menor que alcance. No primeiro acionamento, trava os dois comandos em 0 V até o fim da execução; preserva corrente, inércia e trajetória calculada. Registra instante observado, primeiro intervalo de frenagem, quantidade de intervalos, comandos solicitados/aplicados e realimentação. Não é exclusivamente baseado nos três raios; não é sensor físico, sistema de segurança ou garantia contra colisão. A detecção de contato continua amostrada.
- Exemplo comparativo de aproximação retilínea, configurado para reproduzir com/sem a opção, sem alterar os modelos anteriores. Resultado calculado: {"on":{"trigger":{"observedAtS":1.0150000000000001,"firstBrakeInterval":204,"clearanceM":0.19924946535366286},"firstContactS":null,"minClearanceM":0.07267399727114274,"finalZ":0.5373260027288572},"off":{"firstContactS":1.395,"minClearanceM":-0.09,"finalZ":1.4599311573199114}}.
- 2407 novos testes aprovados, 27041 regressões selecionadas aprovadas; validação temporal, equivalência a comandos manuais, rejeições e inércia. HTML inspecionado estaticamente, sem navegador real, hardware ou física 3D. Evidência PROGRAMA/testes/resultados/frenagem.json.

## 2026-12-14 — cenário, sensores e diagnóstico de contato
- Até 64 obstáculos retangulares no plano X/Z, três raios ideais (frente, esquerda, direita) a partir do centro, alcance configurável e indicador de retorno distinto do valor máximo. Corpo aproximado por disco, distância mínima limitada ao alcance, contato amostrado (inclusive t=0), primeiro contato e contagem de amostras. Cenário e leituras em JSON/CSV; vista superior com obstáculos e indicador de contato sincronizado ao cursor.
- Não é sensor físico, mapa de ocupação inferido, navegação autônoma ou colisão contínua. Não altera movimento, não evita atravessar obstáculos e pode perder contatos entre amostras. Raio do corpo e cenário didáticos.
- 6010 novos testes aprovados, 21031 regressões selecionadas aprovadas. Comparação analítica de raios, translação, rotação, distância, contatos iniciais e preservação da trajetória. HTML inspecionado estaticamente, sem navegador real/hardware. Evidência PROGRAMA/testes/resultados/sensores_robo.json.

## 2026-12-14 — comandos independentes das rodas
- Controle opcional de duas fontes dedicadas diretamente ligadas aos motores do robô diferencial, pares de nós distintos, comandos assinados de -1 a +1 por até 32 segmentos de intervalos inteiros crescentes. Cada comando altera a tensão média ideal da fonte no solver, não apenas a animação. Sequência de exemplo com curva, inversão e frenagem elétrica ideal. Exporta comandos, tensões, segmento, trajetória e parâmetros. Mantém modos anteriores; exclusão mútua com PWM manual e PID individual. Não é controle de velocidade, ponte H física ou navegação autônoma. Sem detecção de colisão ou contato com solo.
- 4010 novos testes aprovados, 25035 regressões selecionadas aprovadas. Comparação de recorrências dos dois motores, sequência, trajetória e entradas inválidas. HTML verificado estaticamente; sem navegador, hardware ou núcleo físico 3D. Evidência PROGRAMA/testes/resultados/rodas.json.

## 2026-12-14 — robô diferencial e exportação de trajetória
- Exemplo de dois motores DC e duas fontes com referência comum. Cinemática diferencial por incremento angular dos eixos calculados, raio, bitola e fatores assinados roda/motor. Integração por arco com limite estável para linha reta; X direita, Y cima, Z frente, yaw positivo em Y. Trajetória X/Z, distância percorrida pelo centro e orientação, vista superior SVG sincronizada com cursor dos eixos. Exporta JSON próprio s3d.robot-trajectory v1 em mm, com origem t=0 e ângulo Y em radianos; não é formato homologado/importador do motor 3D.
- Sem força de contato, escorregamento, colisão, massa translacional ou carga das rodas refletida no circuito; fatores independentes da transmissão opcional (relativos ao eixo motor). Controle manual/PID anterior continua limitado a uma fonte por execução. Configuração didática, sem fabricação.
- 4007 testes novos aprovados, 21028 regressões selecionadas aprovadas. Testes analíticos de arco, subdivisão, rotação, exportação e validação. HTML inspecionado estaticamente, sem navegador real/hardware ou integração física 3D. Evidência PROGRAMA/testes/resultados/robo_diferencial.json.

## 2026-12-13 — encoder virtual e controle PID de velocidade
- Controle opcional em malha fechada: contagem incremental quantizada do eixo motor, velocidade por diferença de contagens, amostra anterior como realimentação, PID discreto com derivada na medida, integração condicional anti-windup e saída limitada a ±1. Fonte ideal de tensão média bidirecional, alternativa mutuamente exclusiva ao PWM manual. Alvo positivo ou negativo, resolução de encoder e ganhos configuráveis. Séries de contagem, posição, velocidade, erro, comando, tensão e integral, exportação JSON/CSV, combinação com transmissão. Estado inicial zero.
- Não garante estabilidade para qualquer ganho, carga, alvo ou passo; resolução de encoder e discretização afetam resposta. Não modela quadratura elétrica, ruído, driver, firmware, corrente de bateria ou ponte H física. Encoder no eixo motor, não na saída da transmissão. Modelo anterior preservado quando PID desativado.
- 4009 novos testes aprovados; 52046 regressões selecionadas aprovadas. Comparação de recorrência independente do controlador e planta, quantização, saturação e seguimento no exemplo. HTML analisado estaticamente, sem navegador, SPICE ou hardware. Relatório PROGRAMA/testes/resultados/pid.json.

## 2026-12-13 — PWM ideal e inversão programada
- Controle opcional de uma fonte existente no transiente, ciclo ativo 0–100%, 4–1000 intervalos por período, polaridade inicial e inversão após intervalo escolhido. Frequência derivada do passo; tensão média do intervalo preserva duração do pulso inclusive bordas fracionárias. Série registra tensão comandada e fração ativa, com gráficos/CSV, parâmetros no relatório JSON e combinação com transmissão. Sem PWM configurado mantém comportamento anterior.
- Fonte ideal de quatro quadrantes, desligado = 0 V (não roda livre em circuito aberto). Não é ponte H, não calcula corrente real da bateria, perdas de comutação, EMI ou comportamento de MOSFET. Comparar passos menores; frequência e ondulação dependem da resolução. Sem firmware ou hardware.
- 4008 novos testes aprovados; 48038 regressões selecionadas aprovadas. Verificações de ciclo ativo, inversão, recorrência eletromecânica independente e transmissão. HTML verificado estaticamente, sem navegador ou SPICE. Relatório PROGRAMA/testes/resultados/pwm.json.

## 2026-12-13 — transmissão eletromecânica ideal e visualização de eixos
- Transmissão opcional de um par externo, acoplada a um motor selecionado. Relação n=Zsaída/Zentrada; ângulo e velocidade de saída = -entrada/n; inércia e carga viscosa refletidas = valor/n². O solver recalcula corrente, posição e torque com a carga refletida, não apenas a animação. Série inclui rotação, ângulo, torque de transmissão, energia cinética e potência viscosa de saída. Configuração em JSON e séries CSV; modelo anterior preservado quando não configurado. Par ideal sem perdas, folga, perfil de dente, limite de torque ou colisão. Potência/energia do motor incluem carga refletida; não somar novamente a saída.
- Painel esquemático SVG usa os ângulos calculados, com seleção de motor, cursor temporal, reprodução e pausa. Não é renderização física 3D. Sem alteração no núcleo original.
- 4006 testes novos aprovados, 44032 regressões aprovadas. Comparação independente de recorrência acoplada, cinemática, potência e entradas inválidas. HTML analisado estaticamente; reprodução ainda não testada em navegador real, nem SPICE/hardware. Relatório PROGRAMA/testes/resultados/transmissao.json.

## 2026-12-13 — motor DC acoplado à rede elétrica
- Motor DC de dois terminais no transiente: R, L, K (mesma constante SI de torque e força contraeletromotriz), J, B e D (carga viscosa). Modelo linear acoplado por Euler implícito, corrente, rotação, posição angular, torque, força contraeletromotriz, energia armazenada e potência da carga. Verifica KCL e balanço energético discreto, incluindo dissipação numérica. Exemplo integrado ao circuito; valores configuráveis no editor; gráfico e CSV por grandeza. Sem alterar identificadores dos modelos RC/RLC anteriores. Não simula transmissão, contato, carga constante, atrito seco, saturação ou movimento de uma malha 3D. Valores padrão didáticos, não ficha técnica comercial.
- Primeira tentativa: 5/9005 testes passaram; os parâmetros aleatórios extrapolaram o limite de 100 caracteres do editor. Fixtures arredondadas a cinco algarismos significativos, preservando o limite. Bateria final: 9005 novos testes aprovados, 50031 regressões selecionadas. Comparação com sistema 2×2 independente, inversão de polaridade e carga viscosa. HTML verificado sintaticamente, sem execução visual, hardware ou SPICE independente. Relatório PROGRAMA/testes/resultados/motor_dc.json. Integração física 3D e MCU seguem pendentes.

## 2026-12-13 — extensão RL/RLC e seleção de curvas
- Catálogo recebe indutor de dois terminais (10 mH padrão). Solver transiente usa modelo companheiro Norton por Euler implícito, estado de corrente inicial zero, energia L I²/2, tensão e corrente por intervalo. RC mantém identificador anterior; RL/RLC tem identificador distinto. Até 16 elementos reativos, 32 incógnitas e 1.000 intervalos. Exemplo RLC série; seleção de tensão/corrente/energia por componente no gráfico e CSV de todas as curvas. Sem saturação, resistência parasita, acoplamento magnético ou semicondutores no transiente. Amortecimento numérico explícito; passo menor para investigar convergência. Sem certificação.
- 8004 novos testes aprovados; 142027 regressões selecionadas aprovadas. Comparação com solução discreta RL e recorrência independente RLC, teste de oscilação e limites. Interface inspecionada estaticamente, não homologada em navegador; nenhum teste com SPICE/hardware. Relatório PROGRAMA/testes/resultados/rlc.json. Núcleo físico e emulação MCU seguem pendentes.

## 2026-12-13 — transiente RC conectado à montagem
- Novo modelo de rede RC por análise nodal modificada e Euler implícito, sem substituir o DC ou o RC analítico. Importa o projeto existente com fontes DC em degrau, resistores, capacitores, botões fixos e protoboard. Limites: 16 capacitores, 32 incógnitas e 1.000 intervalos. Capacitores inicialmente descarregados; primeira amostra em dt. Aceita F, mF, uF, µF, μF, nF e pF. Rejeita componentes sem modelo, fontes em curto, redes desconectadas e sistemas singulares. Calcula tensão, corrente, energia armazenada por capacitor, últimos resultados de ramos/redes e resíduo KCL.
- Exemplo RC montado; escolha Transiente RC, duração e intervalos; gráfico do primeiro capacitor e exportação CSV com todos os capacitores, JSON com projeto e parâmetros. Tutorial atualizado. Importação assíncrona protegida contra resultado atrasado sobrescrever exemplo mais recente. Interface apenas inspecionada estaticamente.
- Referência técnica: https://qucs.github.io/tech/node26.html (modelo companheiro do capacitor). Método de primeira ordem e passo fixo: comparar resultados com passos menores; não resolve impulso ideal, ESR, semicondutores no transiente, indutores, firmware ou hardware. Não libera fabricação.
- 12009 novos testes aprovados: série/paralelo de capacitores, RC simples, comparação com solução discreta, convergência e validações. Reexecução sobre commit publicado b3461ffda43dcf5691d5553633419870982b7396: 150045 verificações aprovadas, incluindo a nova suíte e regressões selecionadas. Sem navegador real ou SPICE independente. Evidências em PROGRAMA/testes/resultados/transiente_rc.json. Núcleo original continua pendente.

## 2026-12-13 — robustez adicional da triagem
- Caso degenerado de face colapsada em ponto reproduzido: era classificado como contato possível em vez de indeterminado; corrigido o cálculo de qualidade para denominador zero. Exportação JSON mantém campos originais na raiz e acrescenta triagem/correção opcionalmente, preservando consumidores anteriores. Bateria atual: 20007 novos testes aprovados; 65012 regressões de malhas aprovadas. Sem teste visual ou validação independente.

## 2026-12-13 — triagem de contatos de superfícies
- Inspetor STL: triagem opcional por AABB (varredura no eixo X) e eixos separadores SAT, inclusive coplanares, para pares de faces sem vértices compartilhados. Contabiliza pares, contatos possíveis, degeneração incerta, limite de execução e até 100 pares de índices de faces (base 1). Limite padrão 100.000 comparações na varredura. Resultado sempre parcial: pares adjacentes excluídos; aproximação numérica, sem teste de contenção ou espessura. Não corrige interseções e não libera fabricação. Referência de projeto: https://doc.cgal.org/latest/Polygon_mesh_processing/ (biblioteca não incorporada).
- Relatório exportado agora inclui diagnóstico original, triagem opcional e resultado da correção, quando disponíveis; original preservado. Tutorial atualizado.
- 20.007 novos testes aprovados, 0 falhas; casos sintéticos de cruzamento, coplanaridade, separação, transformação, limite e degeneração. Não houve execução em navegador nem teste de malhas reais. Evidência: PROGRAMA/testes/resultados/intersecoes.json.

## 2026-12-13 — semicondutores DC e correção conservadora de malhas
- Solver DC expandido sem substituir o modelo resistivo: LED/diodo por segmentos lineares, fuga de 1 GΩ, inclinação em condução equivalente a 10 Ω, limiar numérico configurável; padrões aproximados Vermelho = 2 V e 1N4148 = 0,7 V. Botão com valor Aberto (1 GΩ) ou Fechado (0,01 Ω). Iterações com limite e detecção de ciclos; não publica resultado parcial sem convergência. Sem ruptura reversa, temperatura, brilho, modelos comerciais validados, firmware ou SPICE independente. Exemplo LED, instrumentos compatíveis e tutorial revisado. Testes: 15.004 novos aprovados, regressões selecionadas 123.032 aprovadas.
- Inspetor STL prepara cópia separada: remoção de duplicatas exatas e faces degeneradas, recálculo de normais, tentativa de orientação consistente entre faces vizinhas. Pula orientação quando não manifold ou conflito de orientabilidade; não determina orientação global de cascas/cavidades. Diagnóstico antes/depois; exportação ASCII em outro arquivo, limitada a 20 MiB. Não fecha buracos, não corrige autointerseção ou espessura e não libera fabricação. Original preservado.
- Testes de reparo: 15003 aprovados; regressão de malhas: 50009 aprovados. Testes V8 isolados, casos sintéticos; HTML analisado sintaticamente. Não houve teste visual, hardware, malhas reais do motor original, emulação Arduino ou instalador.
- Evidências: PROGRAMA/testes/resultados/semicondutores.json e PROGRAMA/testes/resultados/reparo_malhas.json. Preservadas as oficinas existentes; núcleo compartilhado continua pendente.

## 2026-12-13 — inspeção de superfícies 3D e recuperação local
- [Inspetor STL](../PROGRAMA/web/malhas/index.html) independente do motor físico original: ASCII padrão/binário, limite 20 MiB/100 mil triângulos, união por coordenadas exatamente iguais, faces degeneradas/duplicadas, arestas abertas/não manifold, vértices não manifold, conflitos de orientação, normais declaradas opostas/zero, componentes conexos por aresta, dimensões, área, volume assinado diagnóstico por componente quando topologia fechada. Relatório JSON, exemplo e tutorial de quatro etapas. Arquivo original intacto. Não verifica autointerseção, quase-degeneração, espessura, tolerância de soldagem, colisão física ou fabricação. Referências: https://doc.cgal.org/latest/PMP_Mesh_repair/index.html e https://trimesh.org/formats.html. Não incorpora bibliotecas externas.
- Editor: cópia local manual de duas gerações (atual/anterior), restauração explícita com confirmação, validação antes de gravar, falha de armazenamento tratada sem apagar a cópia anterior. Não é salvamento automático; depende de localStorage, pode ser indisponível em file: ou ser apagado pelo navegador; exportação JSON permanece necessária. Referência: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage.
- Evidências: 50.009 verificações de malhas aprovadas (50.000 casos paramétricos + 9 específicos); primeira tentativa 50.005/50.006, falha por TextEncoder ausente no V8 isolado, leitura ASCII e fixture revisadas. 5004 testes de recuperação aprovados, incluindo armazenamento simulado, quota e corrupção. Sem teste visual, malhas reais, instalação ou hardware. A integração com núcleo físico/Arduino original permanece pendente.
- Preservadas as 41 oficinas e alterações concorrentes dos protótipos TELAS_V2. Nenhuma promessa de certificação ou homologação.

## 2026-12-13 — auditoria aprofundada de 100.000 cenários
- Seis problemas reproduzidos antes da correção: CSV omitia pinagens próprias; RC perdia tensão final pequena por cancelamento numérico; parser aceitava valor não textual; parser aceitava tipo desconhecido; movimentação aceitava NaN; importação descartava campos não reconhecidos de registros de sessão. CSV recebe coluna adicional de pinagem e registros incompatíveis são recusados. RC usa ponderação exponencial e corrente analítica.
- Melhorias: pinagem visível na tabela BOM, diagnóstico de sobreposição de caixas gráficas 2D (não colisão física nem validação de malha), arraste vinculado ao ponteiro que iniciou a operação. Não bloquear sobreposição intencional.
- Testes: 100.000 novos cenários aprovados, zero falhas, dez grupos de 10.000, repetidos sobre código publicado; 88.260 verificações anteriores reexecutadas e aprovadas antes da publicação. [Suíte](../PROGRAMA/testes/teste_auditoria_100000.cjs) e [resultado](../PROGRAMA/testes/resultados/auditoria_100000.json). Verificação estática das duas interfaces alteradas. Não equivalem a cem mil alterações de código ou auditoria integral do programa.
- Pesquisa cruzada: OWASP validação de entradas e CSV; MDN pointer events e coordenadas SVG; ngspice convergência e SpiceSharp MNA. Links no relatório. Não houve execução de SPICE independente nem de navegador. O núcleo compartilhado e programa desktop original permanecem pendentes, assim como malhas 3D, firmware, segurança completa, instalação e homologação física.

## 2026-12-13 — auditoria de regressão e robustez
- Cinco defeitos identificados na versão anterior: BOM agrupava componentes próprios com pinagens diferentes; importação de sessão dependia da ordem das chaves JSON; identificador de oficina aceitava array por coerção; voltímetro aceitava tensão textual por coerção; montagem importada podia ultrapassar o viewBox horizontal. Corrigidos com testes específicos. A lista de materiais JSON inclui pinagem para componentes próprios. A suspeita de pino fora do corpo do Uno não se confirmou; dimensões originais preservadas.
- Melhorias adicionais: catálogo congelado, chave de fio serializada sem concatenação ambígua, validação de índice de transferência, geometria centralizada e limites de movimentação, viewBox estável durante arraste, tratamento de perda de captura, desfazer de edição de sketch, download com elemento anexado, atualização do destaque do tutorial quando alvos ficam visíveis/ocultos, foco retorna ao botão. Mudanças da interface verificadas por inspeção estática e teste de funções de geometria; sem homologação visual.
- [Auditoria](../PROGRAMA/testes/teste_auditoria.cjs): 5010 verificações aprovadas, 0 falhas, incluindo 5.000 cenários paramétricos de geometria e BOM. Regressões anteriores: 83250 aprovadas. [Evidências](../PROGRAMA/testes/resultados/auditoria.json). Testes V8 isolados; cinco páginas com scripts analisados e 41 alvos do tutorial conferidos. Não são testes de navegador, hardware ou instalador.
- Pendências conhecidas: integração do aplicativo original e núcleo compartilhado, emulação de firmware, PCB, modelos de semicondutores, homologação desktop, segurança e testes independentes. Não liberar fabricação. Sem novos simuladores ou oficinas nesta rodada; foco em estabilidade e preservação.

## 2026-12-13 — tutorial interativo e instrumentos DC
- Botão **Como usar — passo a passo** nas quatro interfaces experimentais publicadas (circuitos, laboratório, mini-oficinas, simulação). 41 etapas: destaque do controle real, seta, deslocamento até o alvo, contador, progresso, Voltar, Avançar, Concluir, Finalizar, Fechar e Esc. Abre quando solicitado, não executa comandos nem altera a montagem. Painel não modal; alvos ocultos recebem explicação contextual. Setas do teclado dentro do tutorial; foco retornado ao sair. Português. Navegação/visual ainda não homologada em navegador. Módulo compartilhado em PROGRAMA/web/ajuda.
- Instrumento virtual DC: selecionar ponta vermelha e preta entre terminais resolvidos, medir diferença de potencial; consultar corrente e potência de um ramo já calculado. Não simula carga do voltímetro ou ligação de amperímetro. Limpa resultados quando o modelo/projeto muda.
- Proteção contra perda de sketch em projetos sem componentes; confirmação na substituição por importação do editor; restauração do nome no desfazer e nome padrão ao iniciar montagem. Alterações de interface verificadas estaticamente, não executadas em DOM real.
- Testes novos: 8018 aprovados, 0 falhas; 5.000 sequências de navegação da máquina de estados (20 ações cada), 3.000 cenários de medição paramétrica e verificações específicas. Regressões: 75232 aprovadas. V8 isolado; não comprova interface, hardware, instaladores ou programa original completo. Relatório em PROGRAMA/testes/resultados/tutorial.json.
- O núcleo original _NUCLEO_ROBOS e a importação completa do aplicativo desktop continuam pendentes. Não declarar homologação integral.

## 2026-12-13 — melhoria do motor de simulação
- [Simulador experimental](../PROGRAMA/web/simulacao/index.html): primeira solução elétrica DC baseada nas redes da montagem (análise nodal modificada, fontes de tensão ideais e resistores; protoboard como conexão). Calcula tensão por rede, corrente e potência de cada ramo, com referência no terminal negativo da primeira fonte. Verifica resíduos e balanço de potência, rejeita fontes em curto, modelos não suportados, sistemas singulares e ramos flutuantes; limite de 150 incógnitas. Não é SPICE completo. A fonte DC e resistores podem ser montados sem Arduino no editor e importados via JSON.
- RC ideal: série temporal de carga/descarga, constante de tempo e corrente; parâmetros fornecidos pelo usuário, não derivados do circuito. Controle térmico: modelo concentrado de primeira ordem com histerese discreta, série de temperatura, estado do aquecedor e energia. Não é firmware, CFD nem motor 3D.
- Nova página acessível pelo editor, laboratório, central de oficinas e INDEX. Gráficos de séries temporais, exportação JSON com entradas e resultados, CSV numérico. Nenhuma simulação libera fabricação.
- [Testes](../PROGRAMA/testes/teste_simulacao.cjs) e [relatório](../PROGRAMA/testes/resultados/simulacao.json): 15.014 aprovados na rodada final, incluindo 5.000 circuitos série, 5.000 paralelo e 5.000 casos RC; 14 verificações específicas. Primeira tentativa: 1 teste incorreto de pinagem (esperava aceitar ':' proibido), corrigido para verificar a rejeição. Regressões reexecutadas: 12 + 50.000 + 10.206 aprovadas. Ambiente V8 isolado, sem instrumentação de hardware, SPICE independente ou execução visual. Preservados os módulos anteriores. Interface submetida a verificações estáticas, ainda não homologada em navegador.
- Pendências: núcleo compartilhado e programa original completo, expansão do solver a semicondutores e sinais mistos, compilação/emulação Arduino, acoplamento com física 3D, PCB, instaladores e testes reais conforme protocolo. Não apresentar como produto final.
 
## 2026-12-13 — agregação inicial das 41 mini-oficinas
- [Central de oficinas](../PROGRAMA/web/oficinas/index.html): seis áreas pesquisáveis, 41 registros da matriz já existente. 22 ferramentas matemáticas idealizadas, cinco áreas parcialmente atendidas por editor, diagnóstico de redes ou exercício de conectividade, 14 planejadas. Não são 41 simuladores. Os cálculos são independentes do circuito exceto a estimativa manual de custo, que usa a quantidade de peças; nenhum solver SPICE, emulador Arduino, Android, CAD ou motor 3D foi instalado.
- Sessão `s3d.workbench` v1 contém projeto legado/compartilhado e até 200 registros de cálculos. Importação revalida e recalcula resultados, rejeitando inconsistências; exporta sessão, projeto compatível e relatório com lista de materiais, limitações e estado de fabricação falso. A comunicação é por arquivos, com transferências manuais declaradas entre seis pares de saídas e entradas compatíveis (potência em W e tempo em ms). Não é co-simulação temporal; transferência não registra vínculo persistente. Projeto exportado separadamente não inclui as experiências; salvar sessão para preservá-las.
- Ferramentas: divisor, lógica, Ohm, queda livre, engrenagens, distância entre eixos, ADC, dimensões de caixa, cilindro, térmica, massa/tensão, histerese, irrigação, transferência de dados, UART, RF, RC, iluminância, potência, autonomia, solar, custos. Hipóteses e limites exibidos na interface.
- Testes: [suíte](../PROGRAMA/testes/teste_oficinas.cjs) e [resultado](../PROGRAMA/testes/resultados/oficinas.json): 10206 verificações executadas em V8, 10206 aprovadas e 0 reprovadas, incluindo 10.000 cenários paramétricos (divisor e bateria), verificações de referência dos modelos, entradas inválidas, sessão e transferência. Verificação estática da interface; sem execução visual ou homologação desktop. Os resultados anteriores continuam preservados.
- Referências adicionais consultadas: [FMI 3.0.2](https://fmi-standard.org/docs/3.0.2/) (algoritmo de co-simulação externo ao padrão) e [Android AVD](https://developer.android.com/studio/run/managing-avds) (perfis e imagens de sistema). Não instalar ou declarar compatibilidade sem testar. Próxima prioridade: recuperar núcleo comum e integrar fonte completa; validar UI, simulação elétrica e firmware reais, mantendo as 14 especializações em planejamento até ter motores adequados.

## 2026-12-13 — integração inicial, pesquisa aprofundada e 50.000 cenários

### Implementação e evidências
- Dois defeitos reproduzidos no núcleo anterior: tipo de componente informado como array passava na validação e quebrava as ligações internas (protoboard com 100 redes individuais); array de pinos esparso também passava. Corrigidos por validação explícita de string e inspeção de todos os índices.
- Novo contrato de arquivo `s3d.project` versão 1: nome + circuito legado versão 1, importação/exportação bidirecional sem substituir formato anterior. Versões ou campos de envelope não reconhecidos são rejeitados explicitamente. Não é ainda o modelo completo de co-simulação.
- [Laboratório experimental](../PROGRAMA/web/projeto/index.html) com quatro abas funcionais por dados: Componentes (BOM), Conexões (netlist/alertas), Firmware (fonte armazenada) e Saída (JSON de projeto, JSON legado, CSV, redes, relatório, INO não compilado). Oficina de circuitos aceita ambos formatos e exporta para laboratório. Intercâmbio por arquivo local, não barramento em tempo real. A lista de materiais é lógica; não inclui preços, MPN verificados ou footprints. A exportação CSV escapa fórmulas iniciais.
- [Suíte](../PROGRAMA/testes/teste_integracao_50000.cjs) e [resultado](../PROGRAMA/testes/resultados/integracao_50000.json): 50.000 cenários sintéticos realmente executados em runtime JavaScript V8 isolado, 10 grupos de 5.000, zero falhas após correções; 12 testes anteriores também aprovados. Comparação de redes com algoritmo independente de busca em grafo (BFS/DFS via pilha). A semente é registrada, cenários podem repetir; não são 50 mil melhorias distintas, agentes ou testes de sistema inteiro. HTML: scripts analisados sintaticamente e verificação de IDs por inspeção automatizada, sem navegador. Não há regressão funcional completa, teste de hardware, instaladores ou solver validado.

### Pesquisa adicional e decisões
| Fonte primária | Decisão de engenharia |
|---|---|
| [Wokwi: hardware](https://docs.wokwi.com/getting-started/supported-hardware), [chips](https://docs.wokwi.com/chips-api/getting-started), [analógico](https://docs.wokwi.com/chips-api/analog), [diagramas](https://docs.wokwi.com/diagram-format) | Identidades de peças, pinagem validada, adaptadores por arquitetura e modelos extensíveis. Não depender de simulador digital para eletrônica analógica. |
| [Arduino CLI: compilação](https://arduino.github.io/arduino-cli/latest/commands/arduino-cli_compile/) | Perfil FQBN + versão do core e bibliotecas fixadas; artefato e diagnóstico separados de upload físico. |
| [KiCad 10: esquema](https://docs.kicad.org/10.0/en/eeschema/eeschema.html), [PCB](https://docs.kicad.org/master/en/pcbnew/pcbnew.html), [licença da biblioteca](https://github.com/KiCad/kicad-footprints/blob/master/LICENSE.md) | Separar símbolo, footprint e modelo; preservar netlist; validar ERC/DRC em ferramenta externa; cumprir licenças de redistribuição. |
| [ngspice/XSPICE](https://ngspice.sourceforge.io/xspice.html) | Solver analógico/misto com eventos digitais, critérios de convergência e tratamento de nós flutuantes. |
| [Renode/HDL](https://renode.readthedocs.io/en/latest/advanced/co-simulating-with-an-hdl-simulator.html) | Co-simulação por periférico, adaptadores e testes de interrupções; não duplicar emulador existente. |
| [FMI 3](https://fmi-standard.org/docs/3.0/) | Relógios, passos, eventos e retorno antecipado; algoritmo orquestrador e rollback precisam ser implementados e testados. |
| [Gazebo Sensors](https://gazebosim.org/libs/sensors/), [SDFormat](https://sdformat.org/) | Sensor como modelo com unidade, frequência, pose, ruído e calibração; cena e física separadas. |
| [Android: controles](https://developer.android.com/studio/run/emulator-extended-controls), [snapshots](https://developer.android.com/studio/run/emulator-snapshots) | Perfis AVD isolados, snapshots vinculados à versão, limite de instâncias e recursos; somente testes autorizados. |
| [PyBaMM: parâmetros](https://docs.pybamm.org/en/stable/source/api/parameters/parameter_sets.html) | Energia começa por balanço simples; modelos de bateria avançados apenas com parâmetros adequados e validação. |

### Desenho de navegação e desenvolvimento
Manter as 41 mini-oficinas da matriz anterior, organizadas em seis grupos. Barra principal proposta: Projetos, Eletrônica, Mundo 3D/Mecânica, Automação, Dispositivos, Energia, Laboratório/Saída, Ajuda. Biblioteca e inspeção são painéis comuns. Abas contextuais de cada grupo, sem 41 botões permanentes; preservar as 11 abas do programa original após recuperar código. Somente revelar ferramentas efetivamente disponíveis, e distinguir o catálogo de planos. Fluxo de projeto: selecionar modelo ou começar vazio → montar/editar → validar conexões → compilar (se houver MCU) → simular → instrumentar → testar cenários → projetar fabricação → saída. O usuário pode pular oficinas não necessárias.

| Etapa / interface proposta | Entrada | Produz / encaminha |
|---|---|---|
| Biblioteca e criação de peças | datasheet, símbolo, pinagem, footprint, modelo, licença | catálogo versionado + IDs de definição |
| Arduino, protoboard e esquema | projeto, definições, terminais | componentes instanciados, fios, netlist compartilhada |
| Firmware e chips | MCU, perfil, código, bibliotecas | log, binário, mapa de memória, capacidades de emulação |
| Circuitos e instrumentos | netlist, modelos, fontes, condições iniciais | séries de tensão/corrente, eventos, diagnóstico, estado de convergência |
| Mesa 3D e eletromecânica | corpos, unidades, colisores, interfaces elétricas/mecânicas | pose, velocidade, torque, leituras dos sensores |
| Automação e IoT | estados, sinais, tópicos, regras | comandos, alarmes, tráfego e histórico |
| Dispositivos Android e HIL | perfis, permissões, porta, contrato de mensagens | telemetria e eventos identificados por origem; hardware somente após confirmação |
| Energia e áudio | potência, consumo, temperatura, sinais | curvas, balanço e estimativas com premissas |
| PCB e carcaça | netlist, footprints, requisitos dimensionais | ERC/DRC, trilhas, STEP/STL, Gerber/Excellon se validados |
| Laboratório/saída | cenário, versão, evidências e artefatos | relatório, BOM, arquivos de construção, manual, manifesto e estado de liberação |

### Contrato futuro entre oficinas (não implementado)
- Projeto mestre: identificador persistente, versão de esquema, revisão, entidades, relações, referências de recursos, parâmetros SI, versões de motores, cenários, evidências, artefatos. IDs de projeto/peças devem ser estáveis entre exclusão, undo e reimportação; o núcleo legado ainda reutiliza IDs removidos, portanto não usar esses IDs para vínculos persistentes entre domínios até migrar com testes.
- Adaptadores declarativos por tipo de porta: elétrica (tensão/corrente), digital (nível/impedância), barramento (protocolo/tempo), mecânica (pose/torque/velocidade), térmica (temperatura/fluxo), mensagem (schema/origem). Recusar tipos, unidades e direções incompatíveis; nunca conectar só pelo nome. Cada evento leva tempo lógico, sequência, origem e revisão. Não usar relógio de UI como relógio físico.
- Orquestrador: inicializar modelos → verificar capacidades → negociar passo → avançar motores → trocar sinais → detectar evento/convergência → checkpoint/rollback quando suportado → publicar medições; pause/step/reset com estado reproduzível. Para HIL, não aplicar rollback ao equipamento real. Falha de motor interrompe ou degrada explicitamente; não preencher lacunas com valores inventados.
- Camada de arquivos: salvamento atômico, backup, migração reversível, caminho relativo e hash de artefato. Cada exportação carrega revisão, origem, versões, resultados, limitações e categoria (documentação, simulação, fabricação). Arquivo de fabricação só após requisitos aplicáveis e validação externa; não misturar saída gráfica e fabricação.
- Integrações SCAN3D/Mesa 3D/MECANIKA/ROBOFICINA: contratos de troca de arquivo ou API local versionados; não mover dados automaticamente, não duplicar motores; recuperar núcleo comum antes de integrar. Carregamento por demanda, sandbox para modelos importados, autorização para hardware, sem energizar circuitos desconhecidos.

### Prioridades e critérios
G0 recuperar núcleo e fonte integral, CI e regressão; G1 consolidar fluxo do projeto e biblioteca, IDs estáveis, modelo de conexão, fiel protoboard e ferramentas reais; G2 solver DC/AC/transitório e firmware com referência numérica e placa real; G3 relógio de co-simulação, sensores, motores e cena; G4 PCB, geometria e fabricação com verificação independente; G5 IoT, Android e HIL; G6 especializações (energia, áudio, térmica, hidráulica, FPGA/RF) mediante necessidade. Primeiro circuito de aceitação: iluminação sem Arduino; segundo: Blink e botão; terceiro: ventilação automatizada com circuito, motor e sensor; quarto: megafone com carcaça e BOM; quinto: PCB exportada. Nenhuma etapa de planejamento constitui prova de funcionamento. Compatibilidade desktop e instalação seguem pendentes.

## 2026-12-13 — pesquisa cruzada de expansão: laboratório de invenções e mini-oficinas

**Natureza:** levantamento e arquitetura propostos, não implementação ou homologação. Consulta às documentações públicas abaixo em 13/12/2026, cruzada com DESENHO.md, PEDIDOS_DO_DOUG_02DEZ.md, MATERIAL_BASE/manifest.json e a oficina experimental publicada. Sem instalações ou novos motores nesta etapa.

### Decisão de escopo
S3D é uma bancada universal para inventar, conectar, testar e fabricar dispositivos tecnológicos; ROBOFICINA especializa robótica, MECANIKA especializa mecanismos, SCAN3D digitalização e Mesa 3D fabricação. Não substituir esses produtos. Arduino é opção, não pré-requisito. Uma invenção pode começar em qualquer oficina e passar às demais no mesmo projeto. Não criar uma aba vazia para cada tema; grupos com mini-oficinas e ferramentas contextuais. Preservar as 11 abas existentes no pacote original e seus dados; migração somente após inventário executável. Nomes e prioridades abaixo são propostas.

### Diagnóstico de partida
- Oficina experimental: 17 tipos fixos mais definição livre, fios, redes, JSON, sketch armazenado, sem emulação/solver/PCB. Limites atuais 200 componentes, 500 fios, 100 pinos por componente; coordenadas limitadas. 12 testes anteriores de modelo, não de navegador. Não declarar catálogo universal pronto.
- Arquivo original: módulos catálogo, foto, aulas, placas, construção, Lego, mesa e worker. Importação integral e núcleo _COMUM/_NUCLEO_ROBOS continuam pendentes; suíte anterior bloqueada. Acervo Box2D, Matter.js, Box3D, Piccolo e Logisim Evolution é referência fixada, não integração.
- Prioridade P0: recuperar núcleo, tornar build reproduzível, publicar fonte completa sem dados pessoais, testar execução e regressão; inventariar dependências/licenças/versões. Não substituir motor existente sem medir.

### Matriz de mini-oficinas
P1 = núcleo de construção; P2 = integração e uso aplicado; P3 = expansão especializada condicionada à utilidade, maturidade e recursos.

| ID | Grupo / mini-oficina | Prioridade | Entrega funcional e teste mínimo |
|---|---|---|---|
| E01 | Eletrônica / Arduino e MCU | P1 | Montagem com fios, pinagem oficial, bibliotecas, compilação e depuração; Blink, botão, PWM, UART e I2C comparados ao hardware. |
| E02 | Eletrônica / protoboard livre | P1 | Encaixe nos furos, trilhos, fios coloridos, múltiplas placas ou nenhuma; continuidade real do modelo e curto reconhecido. |
| E03 | Eletrônica / esquemáticos | P1 | Símbolos, etiquetas, redes, hierarquia e ERC; ida/volta protoboard-esquema sem perda de netlist. |
| E04 | Eletrônica / analógica | P1 | DC, AC, transitório, varredura e tolerância; divisor e RC comparados à teoria e referência SPICE. |
| E05 | Eletrônica / lógica digital | P1 | Portas, flip-flops, contadores, memória, clocks; tabela-verdade e sequência esperadas. |
| E06 | Eletrônica / PCB | P2 | Contorno, camadas, footprints, vias, trilhas, ERC/DRC e Gerber/Excellon; abrir exportação no KiCad e conferir redes. |
| E07 | Eletrônica / criação de peças e placas | P1 | Pinos, símbolo, desenho, footprint, 3D, datasheet e modelo separados; peça própria salva/reutilizada. |
| E08 | Eletrônica / programação de chips | P2 | Perfis AVR, ARM, ESP, RP2040 etc. com suporte declarado por periférico; compilar para alvo correto e conferir memória/firmware. |
| E09 | Eletrônica / instrumentos | P1 | Multímetro, fonte, osciloscópio, gerador, analisador lógico, serial; sinais calculados pelo motor, unidades e erros medidos. |
| E10 | Eletrônica / bancada de reparo | P2 | Identificar componentes por foto, marcar hipótese, continuidade medida com instrumento autorizado, roteiro e relatório; reconstrução de placa conhecida com incertezas. |
| E11 | Eletrônica / soldagem e montagem | P2 | Sequência de montagem, polaridade, footprint e inspeção virtual; detectar componente invertido e peça ausente. |
| E12 | Eletrônica / FPGA e chips digitais | P3 | HDL, síntese e simulação de lógica; contador Verilog com testbench; não prometer fabricação de silício. |
| F01 | Física e mecânica / mesa universal 3D | P1 | Gravidade, atrito, colisão, massa, articulações; queda livre e pêndulo de referência, pause/step/reset. |
| F02 | Física e mecânica / eletromecânica | P2 | Motores, servos, relés, correias, polias, engrenagens; medir RPM, torque, energia e acoplamento elétrico. |
| F03 | Física e mecânica / Lego Technic e construção modular | P2 | Biblioteca por encaixe/dimensão, restrições e lista de peças; eixo e par de engrenagens montados sem interpenetração. |
| F04 | Física e mecânica / sensores e atuadores | P2 | Distância, temperatura, luz, IMU, encoder, fim de curso, ruído e calibração; sensor virtual alimenta firmware em circuito fechado. |
| F05 | Física e mecânica / robôs e drones | P2 | Testar dispositivos no ambiente geral; passar projetos especializados à ROBOFICINA; evitar duplicar estúdio robótico. |
| F06 | Física e mecânica / carcaça e montagem 3D | P2 | Medidas, encaixes, suportes, furos, folgas e interferência PCB; STEP/STL para SCAN3D/Mesa 3D quando compatível. |
| F07 | Física e mecânica / hidráulica e pneumática | P3 | Válvulas, bombas, cilindros, reservatórios e modelos 1D; comparar vazão e pressão com referência. |
| F08 | Física e mecânica / térmica e refrigeração | P3 | Dissipação, ventilação e rede térmica concentrada; curva térmica de potência conhecida, sem fingir CFD. |
| F09 | Física e mecânica / materiais e esforços | P3 | Massa, resistência e deformação aproximada com unidades; teste de viga e integração externa quando exigir elementos finitos. |
| A01 | Automação / lógica de controle | P2 | Regras, máquinas de estado, temporização, PID e gráficos; controle de temperatura simulado e análise de estabilidade. |
| A02 | Automação / IoT e painéis | P2 | MQTT local, fluxos, dashboards, alarmes, registros; sensor virtual publica e atuador reage em ambiente isolado. |
| A03 | Automação / PLC e fábrica | P3 | Ladder, esteiras, sensores, contadores e intertravamentos virtuais; separar peças em esteira por sinal de sensor. |
| A04 | Automação / casa e agricultura | P2 | Iluminação, irrigação, ventilação, calendário, falhas de sensores; irrigação automática com cenário reproduzível. |
| A05 | Automação / sistemas distribuídos e redes | P3 | Topologias, latência, perda, quedas e reconexão; comparar entrega de mensagens em cenários controlados. |
| D01 | Dispositivos / Android virtual | P2 | Perfis AVD, APK de teste autorizado, sensores e redes; três instâncias executam app de teste sem misturar dados; limite por RAM. |
| D02 | Dispositivos / controle remoto e HMI | P2 | Botões, joysticks, telemetria, USB/BLE/Wi-Fi em dispositivos próprios; pareamento explícito e parada de segurança. |
| D03 | Dispositivos / laboratório de interfaces e barramentos | P2 | UART, SPI, I2C, CAN, USB conforme suporte; registrar e decodificar tráfego de bancada autorizado. |
| D04 | Dispositivos / hardware real (HIL) | P2 | Detecção passiva USB, VID/PID, porta, perfis, consentimento para gravação; firmware aciona ambiente virtual com limites. Não energizar placa desconhecida. |
| D05 | Dispositivos / rádio e RF | P3 | Modelos de canal, atenuação e antenas com solvers dedicados; comunicação simulada dentro de ambiente autorizado. |
| D06 | Dispositivos / áudio e sinais | P2 | Osciladores, filtros, amplificadores de baixa tensão, microfone e alto-falante modelados; resposta em frequência verificável; exemplo do megafone. |
| D07 | Dispositivos / iluminação e óptica | P3 | LED, fotodiodo, lentes e sensores; geometria aproximada inicialmente; validar intensidade/distância. |
| P01 | Energia / fontes e distribuição DC | P2 | Reguladores, conversores, potência, perdas, orçamento e polaridade; balanço de potência. |
| P02 | Energia / baterias e autonomia | P2 | Carga, consumo, estado de carga e cenários; descarga comparada a modelo documentado; não certificar baterias reais. |
| P03 | Energia / solar e armazenamento | P3 | Irradiação, perfil de carga, conversão e armazenamento; balanço energético diário com premissas declaradas. |
| T01 | Laboratório / experimentos e comparação | P1 | Parâmetros, tolerâncias, cenários determinísticos, medição, gráficos, repetição e comparação; reprodução com semente e versão. |
| T02 | Laboratório / diagnóstico e falhas simuladas | P2 | Circuito aberto, curto virtual, sensor travado, queda de tensão e comunicação perdida; detectar falha conhecida com evidência. |
| T03 | Laboratório / oficina de invenções assistida | P2 | Do objetivo ao circuito, lista de peças, dimensões, alternativas e hipóteses; aprovação humana e verificação pelos motores. |
| T04 | Laboratório / fabricação e custos | P2 | BOM, estoque pessoal, substituição por limites, estimativa por preços datados, exportação de modelos e arquivos PCB; não duplicar fatiador. |
| T05 | Laboratório / modo aula | P1 | Aulas interativas com as ferramentas reais, progressão, explicação de erro e exercícios; avaliação de circuito e resultado. |

### Referências cruzadas (fontes primárias e candidatas)
- Tinkercad Circuits: https://www.tinkercad.com/circuits — montagem visual e programação didática; não descrevê-lo como exclusivamente Arduino.
- Wokwi: https://docs.wokwi.com/getting-started/supported-hardware e https://docs.wokwi.com/chips-api/getting-started — lista de hardware e extensão de chips; não presumir simulação de qualquer placa ou reutilização do serviço.
- Fritzing: https://fritzing.org/learning/get-started e https://fritzing.org/learning/get-started/part-creator — vistas físicas, esquema, PCB e peças próprias.
- KiCad: https://docs.kicad.org/10.0/en/introduction/introduction.html e https://klc.kicad.org/ — verificações, simulação, bibliotecas e fabricação; licença individual antes de importar.
- ngspice: https://ngspice.sourceforge.io/presentation.html e Qucs-S: https://qucs-s-help.readthedocs.io/en/latest/welcome/what-is-qucs-s.html — circuitos mistos e análise paramétrica; RF exige modelo adequado.
- Arduino CLI: https://arduino.github.io/arduino-cli/latest/getting-started/ — compilação, seleção de alvo e upload controlado.
- Renode: https://antmicro.com/platforms/renode/ e ESP QEMU: https://docs.zephyrproject.org/latest/boards/espressif/common/qemu.html — emulação por perfil/periférico; Wi-Fi/BLE não presumidos.
- Logisim Evolution: https://github.com/logisim-evolution/logisim-evolution — ensino de lógica; referência já existente. Avaliar licença.
- PulseView: https://sigrok.org/wiki/PulseView — captura e análise de sinais; referência de interface/instrumentação.
- Webots: https://www.cyberbotics.com/doc/guide/sensors e Gazebo: https://gazebosim.org/libs/sim/ — sensores, ruído e extensibilidade em cenários físicos.
- FreeCAD: https://www.freecad.org/features/ — modelagem paramétrica e formatos de intercâmbio; integrar em vez de duplicar CAD completo.
- Modelica: https://build.openmodelica.org/Documentation/Modelica.html e FMI: https://fmi-standard.org/docs/3.0.2/ — domínios físicos e interfaces de co-simulação; FMI não fornece o algoritmo orquestrador.
- Android Emulator: https://developer.android.com/studio/run/managing-avds e https://developer.android.com/studio/run/emulator-extended-controls — AVD, controles e sensores, com limitações reais do ambiente.
- Node-RED: https://nodered.org/docs/developing-flows/flow-structure — fluxos de automação e módulos reutilizáveis.
- Factory I/O: https://docs.factoryio.com/ — automação industrial 3D como referência comercial, não motor redistribuível.
- ns-3: https://www2.nsnam.org/about/what-is-ns-3/ — simulação discreta de redes.
- PyBaMM: https://docs.pybamm.org/en/stable/index.html — modelagem de baterias avançada opcional.
- openEMS: https://www.openems.de/ — eletromagnetismo FDTD, somente se houver necessidade e validação.
- PlatformIO: https://docs.platformio.org/en/stable/advanced/unit-testing/index.html — testes de firmware local e em hardware.

### Arquitetura e melhorias transversais
Um documento de projeto versionado, com IDs persistentes de componentes, redes, firmware, corpos físicos, cenários, medições, fontes e artefatos; separar parâmetros, visualização e estado do motor. Não fundir indiscriminadamente formatos proprietários. Adaptadores para legado JSON, SPICE, KiCad, STEP/STL e barramentos. Catálogo local pesquisável por função, código e encapsulamento; registrar origem, revisão, licença, datasheet, pinagem, tensões, tolerância, símbolo, footprint, geometria e modelo. Classificar cada peça: visual, conectável, aproximada, validada; somente habilitar simulação quando existir modelo compatível. Nunca afirmar cobertura literal de todos os componentes do mercado.

Motor de circuitos analógico/digital + firmware + física + eventos de rede com relógio lógico, sincronização de passos, amostragem, interpolação quando justificável, tratamento de convergência e estados de falha. Separar atualização visual e simulação; registrar versão, unidade SI, precisão e limites. FMI candidato futuro, não dependência obrigatória. Reaproveitar núcleo compartilhado antes de qualquer escolha; não usar simultaneamente dois solvers da mesma finalidade sem motivo. Gerenciar motores e bibliotecas sob demanda; quotas e isolamento de Android e compilação; operação offline por padrão, download explícito de dependências verificadas. Controle de recursos, logs locais, cancelamento, snapshots, autosave, migração e rollback. Interface PT/EN, tooltips, teclado, zoom, modo aula e simples/avançado. Não anunciar botão sem implementação; páginas de apresentação são distintas do app local.

Segurança: diagnóstico apenas em hardware autorizado, sem aplicar pulso de energia a placa desconhecida. Upload de firmware e acesso a portas com confirmação, limites e backup quando possível. APKs e localização sintética apenas em ambientes de teste autorizados, sem rastreio oculto ou contorno de controles de terceiros. Arquivos de bibliotecas/modelos importados não executam scripts automaticamente. Auditoria de licenças e dependências; não copiar identidade visual de concorrentes. Não tratar simulação como certificação elétrica ou fabricação segura.

### Sequência de homologação
G0: recuperar fonte/núcleo e verificar versão, build e regressões. G1: fluxo mínimo E01/E02/E03/E07/E09 — LED e botão, guardar/reabrir; conexão e firmware efetivos. G2: circuito analógico independente, testes de lógica e instrumentos medidos. G3: integrar mesa 3D, sensor/atuador e placa, repetir cenários. G4: PCB, carcaça, BOM e exportação validados com ferramentas independentes. G5: automação/IoT, Android e HIL autorizados; testar carga e isolamento. G6: módulos P3 apenas após uso demonstrado e testes de referência. Em cada gate: testar regressões, UI real, acessibilidade, PT/EN, instalação/atualização nos SO declarados, desempenho, segurança, logs e documentação conforme protocolo.

Projetos de aceitação integrados: 1) luz automática sem MCU; 2) LED e botão Arduino; 3) controlador de ventilação com sensor e motor virtual; 4) megafone com circuito, áudio e carcaça; 5) placa própria de baixa tensão com BOM/DRC; 6) irrigação IoT simulada; 7) três Androids de teste comandando um dispositivo autorizado; 8) esteira automatizada. Medir resultados reais, não quantidade inventada de ciclos.

**Resultado da rodada:** pesquisa e planejamento concluídos no escopo acima. Nenhuma oficina adicional foi implementada; não há novo instalador nem homologação funcional. As propostas P3 são opcionais e não devem atrasar o núcleo.

## 2026-12-13 — oficina de circuitos experimental: mimetismo funcional e levantamento
A oficina deverá ser utilizável sem robô, inclusive sem microcontrolador. As referências são de comportamento e fluxo, não cópia de código ou identidade comercial.

| Referência | Recurso a reproduzir com implementação própria |
|---|---|
| [Tinkercad Circuits](https://www.tinkercad.com/circuits) | Montagem por componentes visuais, fios, protoboard, exemplos e aprendizagem |
| [Wokwi](https://docs.wokwi.com/) | Firmware, depuração, monitor serial e extensão de chips; suporte analógico limitado ([documentação](https://docs.wokwi.com/chips-api/analog)) |
| [SimulIDE](https://simulide.com/p/) | Interação em tempo real, instrumentos e edição/depuração de firmware |
| [Fritzing](https://fritzing.org/learning/get-started) | Vistas protoboard, esquemático e PCB de um projeto |
| [KiCad](https://www.kicad.org/discover/spice/) | Esquemático, biblioteca, simulação SPICE e projeto de placas |
| [Arduino CLI](https://docs.arduino.cc/arduino-cli/) | Gerenciadores, compilação real e detecção de placas |
| [ngspice](https://ngspice.sourceforge.io/index.html) | Motor analógico e misto |
| [AVR8js](https://github.com/wokwi/avr8js) | Candidato a emulação AVR, comparar com núcleo comum antes de adotar |

### Inventário do programa recebido
Reaproveitar dados_catalogo.js (catálogo descritivo), foto.js (reconstrução assistida, não automática exata), aulas.js (aulas), abas_servidor.js (placa conectada), construir.js (receitas e modelos), mesa.js/sim_worker.js (simulação robótica dependente do núcleo). A interface recebida não possui uma bancada livre dedicada de conexão pin-to-pin. Não substituir esses módulos nem duplicar o motor AVR compartilhado.

### Implementação desta revisão
[Oficina experimental](../PROGRAMA/web/oficina_circuitos/index.html): editor autônomo, sem dependência do núcleo externo, com Arduino Uno R3 (pinagem lógica), protoboard simplificada de dez colunas, catálogo inicial de 17 tipos predefinidos (incluindo placa e protoboard) e definição personalizada, fios, movimentação, edição de valor, exclusão, desfazer, exportação/importação JSON e exportação de redes. Permite projeto sem Arduino. Redes da protoboard e aliases do Uno calculados; alerta de curto direto entre alimentações e terra, não validação elétrica geral. O sketch é armazenado, não compilado ou executado. Desenhos próprios simplificados, sem escala real; não há encaixe físico de terminais, PCB, editor esquemático profissional nem solver. Não substitui a aplicação principal. Interface em português; inglês e tutorial completo pendentes.
[Testes reproduzíveis](../PROGRAMA/testes/teste_oficina_circuitos.cjs): 12 verificações do modelo executadas em runtime JavaScript do conector, 12 aprovadas; o núcleo testado foi posteriormente extraído byte a byte para core.js, compartilhado entre interface e suíte. Ajustado limite vertical de movimentação por inspeção, ainda sem teste visual; não houve execução em navegador, teste de UI, regressão da aplicação completa ou teste em hardware.

### Melhorias priorizadas / critérios de aceitação
1. Recuperar o núcleo comum, importar o programa original completo e integrar a oficina como uma aba sem perder funcionalidades. Comparar o emulador e compilador existentes com AVR8js e Arduino CLI; não criar duplicação. Aceite: aplicação e oficina abrem juntas e suíte anterior funciona.
2. Montagem visual fiel: Uno/Nano/Mega/Micro/LilyPad com pinagem conforme datasheets, componentes dimensionais, arrastar/encaixar em furos, múltiplas placas, alimentação, zoom, rotas e desfazer/refazer; biblioteca do catálogo existente com busca por fabricante, encapsulamento e modelo. Aceite: circuito Blink e botão montados com pinos corretos; importação/exportação sem perda.
3. Simulação de firmware: toolchain local e perfil de placa versionado; execução de binário por arquitetura, GPIO, interrupções, temporizadores, ADC/PWM, UART/I2C/SPI, depuração. Aceite: Blink, PWM, botão, UART e I2C comparados com resultados esperados e placa real. ESP32/ARM/RP2040 somente com adaptadores e modelos homologados.
4. Circuitos independentes: resistores, diodos, capacitores, fontes, transistores, amplificadores e portas; ngspice ou motor existente validado, integração digital/analógica com passos de tempo definidos. Aceite: divisores, RC e circuito sem MCU comparados a cálculo e referência. Proteção: avisos de limites, não prometer diagnóstico de hardware real.
5. Catálogo extensível: separar identidade, símbolo, footprint, modelo 3D, pinagem, datasheet, licença e modelo de simulação. Importar bibliotecas licenciadas e modelos SPICE; criar componente/placa próprios. Estados: desenho somente, conectável, modelo aproximado, modelo validado. Nunca apresentar todo componente como simulável.
6. Instrumentos: multímetro virtual, osciloscópio, analisador lógico, fonte, monitor serial. Aceite: valores e sinais obtidos do solver/emulador, não animações fixas.
7. PCB do zero: esquemático, mapeamento símbolo/footprint, contorno, camadas, trilhas, vias, ERC/DRC, BOM e exportação KiCad/Gerber/Excellon. Não misturar desenho gráfico com PCB fabricável. Aceite: placa simples exportada e verificada por ferramenta independente.
8. Co-simulação com mesa 3D e ROBOFICINA: pinos e barramentos acoplados a motores/sensores, tempo sincronizado, telemetria. Aceite: firmware controla motor virtual e recebe sensor da cena. Mesmo núcleo e contratos; interfaces específicas.
9. Modo aula, documentação e entrega: exercícios guiados com feedback real, traduções PT/EN, tooltips, acessibilidade, capturas reais, testes e instaladores conforme protocolo. Segurança, licenças e dependências revisadas antes de distribuir.

Nenhum novo motor externo instalado; licenças e compatibilidade exigem revisão. Não homologado como produto final.

## 2026-12-13 — importação do programa (versão interna declarada 1.0)
Estado: **não homologado; publicação parcial**. O pacote PROGRAMA(1).rar foi extraído e verificado localmente. Este commit publica a organização, o diagnóstico e a apresentação, não os 64 arquivos do pacote preparado, porque o ambiente do arquivo não possui transporte autenticado para o GitHub. O conector de escrita recebe conteúdo textual, mas não um arquivo local. Não houve alteração nos motores ou na aplicação anterior.

### Objetivo
Laboratório universal de invenções: desenvolver, programar, simular e preparar tecnologias para fabricação. Robótica é um caso de uso. ROBOFICINA mantém a especialização em robôs e pode reutilizar os motores, sem duplicar a plataforma Arduino.

### Inventário recebido
71 arquivos regulares extraídos com CRC correspondente ao RAR.
- main.py (1): servidor/API; classe S3D, registro, relatórios, placas, integração GitHub e modelagem.
- web (23): 11 abas, aula, tour, mesa 3D, worker, modelos de robôs, catálogo, foto de circuito, construção, Lego, controle.
- android_controle (8): Gradle, manifesto e classes Java. APK não fornecido.
- ferramentas (3): geração de manual, carcaça e leitura de placa.
- testes (4): teste da mesa e resolvedor de módulos.
- docs (13): imagens de interface recebidas, sem nova captura em execução.
- SAIDA (16): modelos do megafone em DXF/OBJ/PLY/STL/visor JSON, receita, ficha, três imagens duplicadas e relatório de uso.
- DADOS (3): progresso e registro de atividade.

Organização local: manter caminhos relativos em PROGRAMA/ para preservar referências e o S3D.bat existente. 64 arquivos preservados byte a byte no pacote de importação; 3 capturas duplicadas (SHA-256 idêntico) conservadas uma vez em docs/prints; 4 arquivos de dados e relatório de uso separados em backup privado. Os originais continuam no RAR. Não publicar logs de usuário nem sobrescrever dados existentes.

### Dependências e bloqueios
O programa importa nucleo_app.py de _COMUM/_NUCLEO_ROBOS e usa módulos /nucleo/oficina_*.js, Three.js e renderização compartilhada. O núcleo não acompanha o RAR. O resolvedor de testes aponta para E:/PROJETOS/_COMUM/_NUCLEO_ROBOS/web/. A modelagem usa ambiente Python externo e integra SCAN3D e Impressora 3D via caminhos locais. PowerShell/COM são específicos do Windows. O Android exige ferramentas de build; a localização em segundo plano exige revisão de permissões, consentimento, segurança e proteção dos dados. As rotinas Git do aplicativo merecem revisão de conflitos e publicação segura em repositório existente. Modelos e circuito do megafone não foram verificados para fabricação ou uso elétrico.

### Homologação da importação
| Verificação | Resultado |
|---|---|
| Integridade de 71 arquivos (CRC) | APROVADO |
| 30 verificações estáticas: 18 JS, 4 MJS, 3 Python, 4 JSON, 1 XML | APROVADO |
| Execução da suíte da mesa (Node 22.16.0) | REPROVADO: ERR_MODULE_NOT_FOUND, oficina_compilador.js externo |
| Funcionalidades, regressões, interface em execução | NÃO TESTADO |
| Placas, Bluetooth, Android, modelagem e fabricação | NÃO TESTADO |
| Segurança, antivírus e licenças transitivas | NÃO TESTADO |
| Instaladores Windows, Linux, macOS, atualização, rollback | NÃO TESTADO |
| Publicação do código completo do novo pacote | NÃO TESTADO / não realizada |
| Interface da apresentação em navegadores reais | NÃO TESTADO |

Os testes estáticos não demonstram funcionamento. Nenhum binário aprovado foi gerado. O protocolo exige aprovação de todos os requisitos aplicáveis antes de considerar o produto final.

SHA-256 do RAR: `357da62dd78b9a54641f551688ca8b1311b212161885ba7464fea01ba269d8d8`.

### Próxima etapa
Importar os 64 arquivos organizados, recuperar e fixar versão compatível do núcleo compartilhado, revisar caminhos e segurança sem remover funcionalidades, executar testes de simulação, validar interfaces e integrações, então construir e homologar instaladores reais. Separar os motores reutilizáveis da interface específica de cada programa.

## 2026-12-13 — acervo de referências
[MATERIAL_BASE](../MATERIAL_BASE/README.md): Box2D, Matter.js, Box3D, Piccolo e Logisim Evolution como submódulos fixados. Integração não homologada.

## 2026-12-02 — requisitos registrados
[Pedidos de 02/12](../PEDIDOS_DO_DOUG_02DEZ.md), [manual original](../MANUAL_S3D.docx).

## 2026-11 — concepção
[Desenho](../DESENHO.md), [estado](../ESTADO.md), [integração do motor 3D](../LIGACAO_MOTOR3D.md), [protótipos](../TELAS_V2/NAVEGACAO.md).
