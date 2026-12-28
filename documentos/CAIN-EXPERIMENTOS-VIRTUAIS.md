# S3D - experimentos virtuais CAIN

Implementacao consultiva sobre o S3D experimental publico d5a73f88221d99e99532d089459c5f4bf80cec68; nao incorpora os arquivos locais nao publicados de grafo/aprendizado. A edicao web e distinta do inicializador legado S3D.bat e de um aplicativo completo de robotica. Usa somente os arquivos web publicados e o lancador web ja existente em ferramentas_instalador.

Na tela Simulacoes numericas, o laboratorio opcional utiliza os motores reais rc e thermal. Oito experimentos fechados exercitam carga/descarga, constante de tempo, escala temporal, relaxacao, histerese, energia, analogia de decaimento entre dominios e composicoes. Cada um executa o motor e compara valores a formulas analiticas (incluindo a integral de energia e a curva exponencial normalizada). As sequencias devem satisfazer cobertura, precedencia, horizonte, orcamento e ausencia de etapas redundantes. O recibo JSON e reproduzido integralmente antes de exportar. Nenhum firmware, dispositivo, acesso a hardware, projeto real, instrucao de fabricacao ou alteracao de grafo; fabricationReady=false. Worker independente cancelavel. Feedback local por objetivo/seed/horizonte, no maximo 96 assinaturas, apenas ordena resultados e nao altera pesos ou memoria central.

## Prova independente, congelada
36 contextos novos (quatro familias de objetivo, horizonte 1/3/6, orcamento 60/300/1000), seeds novas, oraculo exaustivo de ordem/alcance e validacao de cada recibo. 21 contextos possiveis.
| Metodo | Sucessos otimos | Alternativas validas | Invalidas | Macros |
|---|---:|---:|---:|---:|
| Busca deterministica BFS | 20 | 42 | 0 | 0 |
| A* tipado | 17 | 34 | 0 | 0 |
| R24 opcional | 18 | 37 | 0 | 0 |

R24 superou A* neste conjunto, mas nao o baseline forte; portanto BFS permanece padrao. No grupo misto R24 produziu seis alternativas validas contra quatro do BFS, com dois contextos bem sucedidos em ambos; isso nao prova ganho geral. SHA do relatorio 95eb8aaf76756e23b7e4aef0cd1b297701788be86baf70e8b160773f932d251a. Bundle R24 byte-pin c54cf06603c864e7dbb878e14e7794f2ea9273d86d38981059ad5af43388820c. Mesmos limites externos de transicoes, unidade logica de tentativa, expansoes internas diferentes; tempo de processo nao e benchmark de hardware.

QA fonte: 18/18 novos e 15014/15014 regressao publicada da simulacao. Edge isolado mostrou 3 alternativas BFS (transferencia), 3 R24 (RC), absteve no horizonte impossivel e permitiu feedback e recibo reproduzido, sem erro JS, POST ou requisicao externa permitida. A injecao de script de antivirus na maquina foi bloqueada pelo contexto de teste, sem modificar antivirus.

## Edicao instalavel experimental
Identidade distinta S3D Simula 3D Experimental 0.1.0, app ID S3D.Simula3D.Experimental. Nenhum runtime legado inventado. O pacote serve exclusivamente PROGRAMA/web em loopback e abre janela de navegador propria usando o lancador web existente; inclui as interfaces publicadas, sem submodulos ou material-base adicional. O icone e um recorte do simbolo quadrado real de LOGO_16NOV.png (45,60 a 375,390) convertido para ICO sem redesenho. O arquivo instalador.json descreve a configuracao. Inno instala por usuario, sem auto-update, sem iniciar ou encerrar apps em instalacao; preserve o perfil dedicado do navegador ao desinstalar. A janela nativa do antigo programa e o hardware nao sao homologados por este pacote.


## Versao candidata 0.1.1 - memoria CAIN separada
O arquivo de grafo R17 foi copiado byte a byte da distribuicao R24, SHA cbce197f5fe1730c75f1cacce6e8ae876d83dc596560f00e472b8a159d7c40b5. A chave dedicada grafo-aprendizado:S3D-CAIN-R24-virtual-only guarda eventos de feedback explicito de alternativas R24 cujos recibos sao reproduzidos no worker. Pesos de acerto/erro reais do CAIN, ranking consultivo por probabilidade (objetivo/horizonte/orcamento e caminho, independente de semente), deduplicacao por recibo, sem escrita na memoria do S3D nem em outros receptores. Dados antigos de preferencia nao sao tratados como evidencias novas. Limite de 512 eventos preservados; feedback de baseline nao treina CAIN. Sem treinamento neural, integracao fisica ou promocao automatica.

## Versao candidata 0.1.2 - gerar experimento conjunto inedito

A funcao concreta oferece comparacao, contraste ou objetivo aleatorio por semente. Le o catalogo local das receitas ja verificadas e exclui os dois casos antigos conhecidos (janelas unitarias, oito amostras). Explora lacunas no espaco de configuracoes (direcao, duas janelas normalizadas e amostragem), monta o contrato R24 de quatro dimensoes e usa o planner byte-pinado para construir a receita. O receptor executa os motores numericos RC e termico, verifica curvas completas e valores finais por formulas analiticas e testa o objetivo. So apos reproducao do recibo o catalogo recebe a receita completa com recibo e chave nova (exportavel em JSON). O grafo CAIN isolado registra feedback sobre utilidade de uma receita, guiando futuras lacunas por classe estrutural mesmo em nova semente. Nao inventa nova lei fisica; novidade estritamente limitada ao catalogo virtual de configuracoes.

No fluxo normal de sequencias, o usuario pode habilitar fallback quando a busca nativa falhar para analogia. A busca nativa continua primeira, sem mudar um resultado valido. Se absteve, CAIN pode compor em um experimento conjunto carga RC e relaxacao termica comparaveis (os tres objetivos originais: carga, relaxacao e analogia), mantendo o orcamento restante. Outros objetivos sem correspondencia comprovada continuam abstidos. A funcao nao altera projeto, nao instala dispositivo nem gera projeto fisico. Sem fusao ou treino neural.

Prova congelada de 36 contextos (12 sementes novas, orcamentos 60,120,300): busca nativa horizonte 1 absteve em todos; fallback com orcamento total 60 absteve 12/12, 120 e 300 validaram 12/12 cada, sem exceder o limite. O espaco de acoes recebeu um experimento conjunto novo; nao e prova de superioridade do algoritmo. [Recibo](PROOF-CAIN-CONFIG-0.1.2.json).
