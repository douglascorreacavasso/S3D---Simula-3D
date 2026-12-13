# S3D — Simula 3D

![Logotipo S3D](LOGO_16NOV.png)

**Idealização e desenvolvimento: Douglas Corrêa Cavasso**, com apoio de IA.

## Português (Brasil)

As quatro interfaces experimentais incluem o botão **Como usar — passo a passo**: tutorial interativo com destaque dos controles, avanço, retorno e encerramento livre. O simulador DC também possui medições virtuais de tensão, corrente de ramo e potência.

- [Simulações numéricas experimentais](PROGRAMA/web/simulacao/index.html): DC de circuitos resistivos montados, RC parametrizado e controle térmico; sem emulação de MCU.

- [Mini-oficinas experimentais](PROGRAMA/web/oficinas/index.html): catálogo das 41 áreas, ferramentas matemáticas iniciais, sessão compartilhada e relatório. Não são 41 simuladores completos.

Bancada local de invenções tecnológicas: eletrônica, microcontroladores, construção mecânica, simulação 3D, dispositivos e aprendizagem. A ROBOFICINA é a oficina especializada em robôs; o S3D tem escopo mais amplo. O programa recebido declara reaproveitamento do núcleo comum de robótica.

**Estado: desenvolvimento / importação parcial.** O pacote PROGRAMA(1).rar foi analisado e organizado localmente. Os arquivos completos de execução ainda não estão publicados nesta revisão. O material-base de terceiros está registrado como submódulos, não como integração homologada.

- [Apresentação](index.html)
- [Oficina de circuitos experimental (editor independente, sem firmware)](PROGRAMA/web/oficina_circuitos/index.html)
- [Laboratório de projeto e saída experimental](PROGRAMA/web/projeto/index.html) — importação local, BOM, redes e relatório; não libera fabricação.
- [Documentação consolidada e homologação](documentos/PROJETO.md)
- [Desenho original](DESENHO.md)
- [Pedidos de 02/12](PEDIDOS_DO_DOUG_02DEZ.md)
- [Acervo de motores](MATERIAL_BASE/README.md)
- [Manual original](MANUAL_S3D.docx)
- [Protótipos anteriores das telas](TELAS_V2/NAVEGACAO.md)

O aplicativo usa Python, servidor local, módulos JavaScript e núcleo compartilhado `_COMUM/_NUCLEO_ROBOS`. O inicializador S3D.bat é legado e pressupõe a estrutura original de diretórios Windows. Dependências, instaladores finais e requisitos mínimos ainda não homologados. Não existe link de download de instalador aprovado nesta revisão. O aplicativo de controle Android está em código-fonte no pacote recebido, sem APK validado. Licença própria ainda não definida; respeitar licenças dos terceiros.

## English

S3D is a local technological invention workbench for electronics, microcontrollers, mechanics, 3D simulation, devices and learning. ROBOFICINA focuses specifically on robots. The received application references a shared robotics core.

**Status: development / partial import.** The received program archive was inspected and organized locally; the complete runtime files are not yet published in this revision. Third-party materials are pinned references, not validated integrations.

See the [project documentation](documentos/PROJETO.md), [original design](DESENHO.md), [technical reference library](MATERIAL_BASE/README.md) and [original manual](MANUAL_S3D.docx). The legacy Windows launcher requires a separate common core. Final installers, compatibility, minimum requirements and functional tests are pending. No verified installer download is available. Project license is not yet specified; third-party licenses apply to their respective components.
