# S3D · Simula 3D — Pesquisa para o desenho V2

*Claude, 16/11/2026. Pesquisa na internet mais funda que a de 12–13/11. Cada item diz o que muda no desenho.*
*Limite: as buscas planejadas sobre o simavr (traço VCD/gdb) e o Webots não rodaram porque o limite de buscas da sessão acabou; o que está dito sobre o simavr vem da documentação do PlatformIO e da pesquisa antiga.*

## 1. Simuladores de placa (circuito)

| Fonte | O que aprendi | Efeito no desenho |
|---|---|---|
| [Wokwi — modo offline](https://docs.wokwi.com/vscode/offline-mode) e [preços](https://wokwi.com/pricing) | O Wokwi para VS Code precisa de internet; offline só no plano pago (Pro). Uso pessoal é grátis, comercial é pago. | Wokwi fica fora do núcleo, só como link externo opcional (tela 11). |
| [avr8js (GitHub)](https://github.com/wokwi/avr8js) | O Uno do Wokwi é simulado por uma biblioteca de AVR em JavaScript. | Referência de como simular AVR leve; o S3D usa o simavr em processo separado. |
| [avr8sharp (GitHub)](https://github.com/PyMCU/avr8sharp) | Emulador de AVR em C# com presets de placa (Uno). | Alternativa se o simavr não servir no Windows. |
| [PlatformIO + simavr](https://docs.platformio.org/en/latest/advanced/unit-testing/simulators/simavr.html) | O PlatformIO roda testes do Uno dentro do simavr. | Confirma o simavr como motor da Versão 1 (Uno, AVR). |
| [Renode — integração Arduino](https://renode.readthedocs.io/en/latest/host-integration/arduino.html) | O Renode cobre placas Arm (Nano 33 BLE, Uno R4), não o Uno R3 (AVR). | Renode sai da Versão 1; só serviria para placas Arm no futuro. |
| [SimulIDE — notícias](https://simulide.com/p/news/) | Versão estável 1.1.0-SR2; GPLv3; Uno, Mega e Nano. | Fica como programa opcional aberto por fora (GPL não embutido). |
| [Espressif — QEMU](https://docs.espressif.com/projects/esp-idf/en/v5.4-beta1/esp32/api-guides/tools/qemu.html) e [relato de uso](https://purge12.github.io/blog/emulating-esp-firmware-on-qemu/) | O QEMU da Espressif emula CPU, memória e só alguns periféricos; GPIO é parcial. | ESP32 vira Etapa 2, com prazo próprio, e a tela não promete pinos que o QEMU não tem. |
| [ngspice — XSPICE](https://ngspice.sourceforge.io/xspice.html) | Simulador misto analógico/digital, licença BSD-3, usado pelo KiCad. | Motor "sob pedido" para a parte analógica (filtros, divisores). |

## 2. Mercado (concorrentes)

| Fonte | O que aprendi | Efeito no desenho |
|---|---|---|
| [All3DP — melhores simuladores de Arduino](https://all3dp.com/2/best-arduino-simulators-online-offline/) | Wokwi, Tinkercad, SimulIDE e outros; nenhum junta circuito, mecânica 3D e celulares. | Confirma o espaço do S3D, mas como 3 modos separados. |
| [Tinkercad Circuits — primeira impressão](https://www.norwegiancreations.com/2018/11/a-first-impression-of-tinkercad-circuits/) | Bom para iniciante, editor simples, poucas bibliotecas, tempo nem sempre igual à placa. | Avisos de ligação errada em linguagem simples (ponto forte a copiar) e bateria de tempo (fraqueza a corrigir). |

## 3. Física do mundo 3D

| Fonte | O que aprendi | Efeito no desenho |
|---|---|---|
| [Comparação de simuladores para robótica (arXiv 2103.04616)](https://arxiv.org/pdf/2103.04616) | MuJoCo aparece como o mais preciso e rápido para robótica; PyBullet atrás. | Motor de física: MuJoCo no processador. |
| [MuJoCo no PyPI](https://pypi.org/project/mujoco/) | Licença Apache-2.0, mantido pelo Google DeepMind. | Pode ir junto do programa, com crédito (tela 11). |

## 4. Celulares simulados

| Fonte | O que aprendi | Efeito no desenho |
|---|---|---|
| [Aceleração do emulador Android](https://developer.android.com/studio/run/emulator-acceleration) | No Windows precisa de virtualização ligada no BIOS e da Plataforma de Hipervisor (WHPX); `-accel-check` confere. | Verificador do PC antes de ligar (tela 04). |
| [Console do emulador (geo fix)](https://developer.android.com/studio/run/emulator-console) | `adb -s <serial> emu geo fix <long> <lat>` cria um local falso por emulador. | Localização de teste por celular, sem app de terceiros. |
| [Apps ARM no emulador x86](https://android-developers.googleblog.com/2020/03/run-arm-apps-on-android-emulator.html) | Imagens x86 traduzem apps ARM, só para desenvolvimento e teste, não para serviço hospedado. | Tela mostra o processador do APK e o aviso de uso. |
| [redroid — issue binderfs](https://github.com/remote-android/redroid-doc/issues/899) e [redroid no WSL2](https://github.com/remote-android/redroid-doc/issues/859) | redroid precisa de binder; no WSL2 só com núcleo recompilado, e imagens novas brigam com binderfs. | redroid marcado "indisponível neste PC"; caminho padrão é o emulador oficial, um por vez. |
| [Núcleo do WSL2 (Microsoft)](https://github.com/microsoft/WSL2-Linux-Kernel) | O núcleo é público e pode ser recompilado, mas isso é trabalho fora do S3D. | Fica como teste de viabilidade de 1 dia, não como passo 1. |
| [Play Integrity — vereditos](https://developer.android.com/google/play/integrity/verdict) | Emulador comum não passa na integridade do aparelho. | Lojas, bancos e WhatsApp marcados "não simulável aqui"; só apps do doug. |

## 5. Rastreio de placas pela USB

| Fonte | O que aprendi | Efeito no desenho |
|---|---|---|
| [Ficha do CH340](https://mikrocontroller.net/attachment/542518/CH340_USB_UART.pdf) | ID padrão 1A86:7523. | Placa com CH340 aparece como "desconhecida, escolha". |
| [Fórum Arduino — detecção por VID/PID](https://forum.arduino.cc/t/i-dont-have-elecrow-crowpanel-7-0p/1293026) | Pares genéricos (CH340, CP2102) não identificam a placa. | Identidade = VID/PID + número de série + assinatura do chip, nunca a porta. |
| [Arduino — reinício automático pelo DTR](https://arduino.cc/playground/Main/DisablingAutoResetOnSerialConnection/) e [fórum sobre DTR](https://forum.arduino.cc/t/how-to-disable-serial-reset-software-way-by-disabling-dtr-on-linux-and-mac/269091) | Abrir a porta reinicia o Uno; dá para abrir sem DTR em alguns programas. | Rastreio passivo por padrão; para só ler, abre sem DTR/RTS; para comparar, reinicia os dois juntos. |

## 6. Referência visual (vídeos do Facebook, só leitura)
Do catálogo de 15/11 (`resumos_dos_videos.json`): cubo autoequilibrante com ESP32, dois braços robóticos passando bolinha, manipulador paralelo esférico, máquina de Chebyshev e o carrossel 3D em CSS (reprodução `carrossel_3d_cartoes`). Deles saíram as cenas com `transform-style: preserve-3d`: caixas de 5 faces, cilindros de 18 lados, rodas de motor TT, braço de 3 juntas, cone do sonar e chão em grade.
