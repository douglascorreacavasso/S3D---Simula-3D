# 21 – S3D – Simula 3D

*Pasta criada pelo Claude em 13/11/2026. Texto do Douglas copiado do documento "LISTA DESENVOLVER DOMINGO" (v5) sem mudar palavras; o resto é organização e sugestão.*

**Estado:** projeto novo

## Regras
- Vale o processo geral: ver `00 - LEIA-ME.md` na pasta de cima.
- Simular vários celulares de modelos diferentes ao mesmo tempo.
- Usar moldes prontos do GitHub combinados com aprendizado de máquina.

## Fluxo da ideia (sugestão)
![fluxo da ideia](fluxo_ideia.png)

## Descrição do Douglas

*[+] Descrição do Douglas*
21- S3D, simula 3D. Mundo simulado mecânico de movimento para Arduino, Androids, simuladores celulares e placas de circuitos. Basicamente é uma área ali que pode simular um mini mundinho focado para Arduinos e tal, construção de robozinhos, etc. Simulação de celulares, ele simula tipo... Ele pode simular ali um sistema, na verdade a parte de celulares é para simular tipo... É literalmente eu abrir uma conta tipo do AliExpress em um modelo celular qualquer que simula até uma localização fake para o celular só para fazer algum teste específico. Instalação de algum objetivo específico nesse modelo celular simulado, esse é o objetivo, tá? Eu posso rodar até múltiplos celulares ao mesmo tempo, de modelos diferentes para testar algum aplicativo que seja de jogos em grupo. Aí eu instalo nos 3 dispositivos o mesmo programa, por assim dizer. Entendeu? Esse é o objetivo dele, só para deixar claro. Também, além da questão de simulação dos circuitos, ele faz a simulação dos circuitos detalhadamente usando projetos abertos de simuladores de circuitos, placas, circuitos e chips, etc. Reprogramação e blá blá blá. Arduino, a mesma coisa, com vários exemplos e moldes já preparados, já prefeitos, extraídos de vários sites e modelos de GitHub, tudo combinado com aprendizado de máquina para otimizar ainda mais. Com o sistema de rastreio de dispositivos já conectados, onde ele faz um rastreio, manda um pulso de energia, tenta falar com a placa e tenta analisar e entender tudo que está conectado nela e faz parte dela.

## Pesquisas (internet e GitHub)

- SimulIDE (GPL-3.0): simulador de circuitos em tempo real com Arduino (Uno, Nano, Leonardo), PIC e AVR, com editor de código e depurador.
- simavr: motor de simulação de AVR (o mesmo que roda por baixo do SimulIDE), bom para testes automáticos.
- redroid (remote-android): vários Androids ao mesmo tempo em contêineres Docker, um por porta. Atende o teste de jogo em grupo com vários "celulares".
- docker-android (budtmo/docker-android): emuladores Android em Docker controlados pelo navegador, com Appium para testes.
- Renode (Antmicro): simula placas inteiras e firmware de microcontroladores (não apareceu na busca, conferir).

## Próximos passos (processo geral)
1. Pesquisa completa (net + GitHub) e mimetismo das ferramentas.
2. Desenho da arquitetura detalhada nesta pasta.
3. Bancadas de ataque (50 mil/15 agentes; 1 milhão de cenários; 100 mil/30 agentes) ou as do projeto.
4. Revisão final e entrega para teste do Douglas.