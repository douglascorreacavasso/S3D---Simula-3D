# S3D — documentação consolidada e histórico

Autor: Douglas Corrêa Cavasso. Desenvolvido com apoio de ferramentas de IA.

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
