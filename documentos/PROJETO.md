# S3D — documentação consolidada e histórico

Autor: Douglas Corrêa Cavasso. Desenvolvido com apoio de ferramentas de IA.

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
