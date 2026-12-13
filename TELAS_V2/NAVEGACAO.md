# S3D · Simula 3D — Navegação das telas V2

*Escrito pelo Claude em 16/11/2026. Protótipo de telas (HTML 1440×900), não é o programa pronto.*
Arquivos: `tela_01` a `tela_13` + `s3d.css` (visual próprio) + `s3d.js` (monta as peças 3D em CSS). Moldura comum: `../../_MOLDURA_WINDOWS/moldura.css` e `icones.js`.

## Barra de abas (igual em todas as telas)

| Aba | Destino |
|---|---|
| Início | tela_01_inicio.html |
| Circuito | tela_02_circuito.html |
| Mundo 3D | tela_03_mundo3d.html |
| Celulares | tela_04_celulares.html |
| Rastrear placas | tela_05_rastreio.html |
| Simulação × placa | tela_07_comparar.html |
| Moldes | tela_08_moldes.html |
| Grafo | tela_09_grafo.html |
| Motores e RAM | tela_10_recursos.html |
| Relatórios | tela_13_relatorio.html |
| Modo instrução | tela_12_ajuda.html |
| Configurações | tela_11_config.html |

A tela 06 (confirmação de gravação) **não tem aba**: só se chega a ela por um botão de gravar, sondar ou regravar, de propósito.

## Botões de cada tela

### tela_01_inicio — "O que você quer testar hoje?"
| Botão | Destino / ação |
|---|---|
| Cartão "Testar um circuito" → Abrir | tela_02_circuito |
| Cartão "Testar um robô em 3D" → Abrir | tela_03_mundo3d |
| Cartão "Testar um app em celulares" → Abrir | tela_04_celulares |
| Rastrear placas ligadas | tela_05_rastreio |
| Projeto recente robo_sonar.ino | tela_02_circuito |
| Projeto recente carrinho_desvia | tela_03_mundo3d |
| Projeto recente corrida_perguntas.apk | tela_04_celulares |
| Ver motores e RAM → | tela_10_recursos |
| Abrir o grafo → | tela_09_grafo |

### tela_02_circuito — bancada de circuito (3D)
| Botão | Destino / ação |
|---|---|
| Rodar / Pausar / Passo 1 ms | ação: controla o relógio único (circuito + 3D) |
| Cima / Isométrica / Lado | ação: muda a câmera da cena |
| Ferramentas laterais (Selecionar, Fios, Peças, Placa, Multímetro, Osciloscópio, Câmera, Rodar) | ação: ferramenta ativa na cena (só do modo circuito) |
| Colocar resistor de 220 Ω | ação: insere o resistor e fica na tela_02 |
| Ignorar desta vez | ação: fecha o aviso (registra no episódio) |
| por que? → | tela_09_grafo (lição "LED sem resistor") |
| Gravar na placa… | tela_06_gravar |
| Comparar com a placa | tela_07_comparar |
| Abrir molde | tela_08_moldes |
| Levar para o 3D | tela_03_mundo3d |
| A− A+ / buscar (serial) | ação: tamanho da letra e busca no registro |

### tela_03_mundo3d — mundo 3D mecânico
| Botão | Destino / ação |
|---|---|
| Rodar / Pausar | ação: relógio único |
| Ferramentas laterais (Mover, Peças 3D, Motores, Sensores, Medir, Cenas ref., Câmera, Rodar) | ação |
| Modo sensor simulado | ação: liga o eco/distância usado pela 29 · Sonar |
| Voltar ao circuito | tela_02_circuito |
| Ver relatório | tela_13_relatorio |

### tela_04_celulares — celulares simulados
| Botão | Destino / ação |
|---|---|
| Clique numa miniatura | ação: troca o celular em foco |
| Instalar nos 3 | ação: confere o processador do APK e instala (o 3º espera a fila de RAM) |
| Tirar print | ação: print no formato de quadro do OTA |
| Roteiro de toques | ação: grava/roda toques |
| Relatório | tela_13_relatorio |
| Zerar celulares (apaga tudo) | ação: apaga contas e dados de teste, volta à imagem base |

### tela_05_rastreio — rastrear placas
| Botão | Destino / ação |
|---|---|
| Escolha do modelo (Nano / Uno clone / Mega / outra) | ação: grava a escolha na identidade da placa |
| Regravar… (ESP32 sem programa válido) | tela_06_gravar |
| Sondar com autorização… | tela_06_gravar (modo varredura I²C/SPI) |
| Usar no circuito | tela_02_circuito |
| Comparar | tela_07_comparar |

### tela_06_gravar — confirmação antes de mexer na placa real (diálogo)
| Botão | Destino / ação |
|---|---|
| Gravar meu programa / Varredura I²C/SPI | ação: escolhe o modo |
| Caixa "Conferi: esta é a minha placa de teste" | obrigatória para liberar o botão |
| Cancelar | tela_02_circuito |
| Gravar e conferir | tela_13_relatorio (depois de ler de volta e conferir) |

### tela_07_comparar — simulação × placa real
| Botão | Destino / ação |
|---|---|
| Aplicar só nesta placa | ação: guarda o ajuste do relógio por placa |
| Rodar de novo | ação: roda a bateria de 8 testes |
| Relatório | tela_13_relatorio |
| Ver no grafo | tela_09_grafo |
| Trocar a placa | tela_05_rastreio |

### tela_08_moldes — moldes prontos
| Botão | Destino / ação |
|---|---|
| Filtros (Todos, Circuito, Robô 3D, Teste de app, Peças 3D) e busca | ação |
| Abrir na bancada | tela_02_circuito |
| Abrir no mundo 3D | tela_03_mundo3d |
| Licenças e créditos | tela_11_config |

### tela_09_grafo — grafo de aprendizado
| Botão | Destino / ação |
|---|---|
| Filtros (Lições, Falha → causa, Placas, Física) | ação |
| Clique num nó | ação: mostra fatos e pesos por origem |
| Ver a medição que confirmou | tela_07_comparar |

### tela_10_recursos — motores, RAM e limpeza
| Botão | Destino / ação |
|---|---|
| Ajustar nas configurações | tela_11_config |

### tela_11_config — configurações
| Botão | Destino / ação |
|---|---|
| Chaves de cada seção | ação |
| Motores e RAM | tela_10_recursos |
| Modo instrução | tela_12_ajuda |
| Salvar e voltar ao início | tela_01_inicio |

### tela_12_ajuda — modo instrução (balões sobre a bancada)
| Botão | Destino / ação |
|---|---|
| Balões 1 a 9 | ação: abre o passo a passo daquela ferramenta |
| Sair do modo instrução | tela_02_circuito |
| Ajuda dos outros modos (início) | tela_01_inicio |

### tela_13_relatorio — relatório da rodada
| Botão | Destino / ação |
|---|---|
| Exportar (.md + .log) | ação: salva o relatório e o registro da rodada |
| Nova rodada | tela_02_circuito |
| Nota ruim / ok / boa | ação: vira douglas_feedback no episódio |
| Comparação | tela_07_comparar |
| Grafo | tela_09_grafo |

## Caminhos principais
1. Circuito: 01 → 02 → (06 gravar → 13) ou (07 comparar → 09 grafo / 13).
2. Robô: 01 → 03 (ou 02 → "Levar para o 3D" → 03) → 13.
3. Celulares: 01 → 04 → 13.
4. Placa ligada: 01 → 05 → 06 (sondar/regravar), 07 (comparar) ou 02.
5. Conferido por script: 13 telas, nenhum link quebrado; toda tela recebe link de pelo menos 2 outras.
