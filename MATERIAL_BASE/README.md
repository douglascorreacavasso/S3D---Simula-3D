# MATERIAL_BASE — acervo técnico S3D
Importação de 13/12/2026 do MATERIAL_BASE.rar (SHA-256 em manifest.json). O arquivo aninhado github.rar continha cinco projetos; 5.344 arquivos também apareciam fora dele, todos idênticos por SHA-256. Não se deve duplicar as cópias. A pasta abaixo organiza os projetos pelos seus usos, mantendo os commits de origem e suas licenças.

| Pasta | Uso candidato | Licença principal |
|---|---|---|
| fisica_2d/box2d | física rígida 2D e restrições | MIT |
| fisica_2d/matter-js | física 2D para interfaces web | MIT |
| fisica_3d/box3d | física rígida 3D | MIT |
| renderizacao/piccolo | referência de arquitetura e renderização | MIT |
| referencias_copyleft/logisim-evolution | lógica digital, referência isolada | GPL-3.0 |

Os cinco projetos são acervos de terceiros, não funcionalidades implementadas do S3D. Licenças principais foram conferidas no pacote; dependências e recursos internos ainda exigem auditoria. O material original informa que não passou por antivírus. Não executar nem compilar até verificar. Não incorporar código copyleft sem avaliar obrigações. Não baixar modelos de IA para este acervo.

## Recuperação local
Os submódulos apontam para as revisões registradas no material recebido. Na raiz do clone:
```sh
git submodule update --init -- MATERIAL_BASE/fisica_2d/box2d MATERIAL_BASE/fisica_2d/matter-js MATERIAL_BASE/fisica_3d/box3d MATERIAL_BASE/renderizacao/piccolo MATERIAL_BASE/referencias_copyleft/logisim-evolution
```
Os links de ZIP fixados em manifest.json são alternativa. Os hashes de inventário referem-se às cópias extraídas do RAR; não foram verificados contra downloads upstream. Nenhum motor foi compilado, executado ou integrado. melonJS aparece apenas como referência, porque estava em outro projeto.

## Direção de arquitetura
S3D: bancada universal de invenções, circuitos, dispositivos, mecânica, firmware e simulação 3D. ROBOFICINA: construção e comportamento de robôs especializados. Planejar uma única API compartilhada de placas Arduino/ESP32, firmware, circuito, sensores, atuadores e física; adaptadores de cada aplicativo. Evitar duplicação, manter as versões anteriores e testar regressões. A plataforma comum é proposta, não implementação existente.
