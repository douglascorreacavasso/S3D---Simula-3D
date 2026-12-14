function tourState(length){
 if(!Number.isInteger(length)||length<1)throw Error("Tutorial vazio.");
 let index=0,active=false;
 return {open(){index=0;active=true;return this.state()},next(){if(active){if(index===length-1)active=false;else index++;}return this.state()},back(){if(active&&index>0)index--;return this.state()},close(){active=false;return this.state()},state(){return {index,active,length,first:index===0,last:index===length-1}}};
}
function mountS3DTour(steps,doc= document,win=window){
 const trigger=doc.getElementById("s3d-guide");if(!trigger||!Array.isArray(steps)||!steps.length)return;
 const state=tourState(steps.length),panel=doc.createElement("section");panel.id="s3d-tour-panel";panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","false");panel.setAttribute("aria-labelledby","s3d-tour-title");
 const make=(tag,id,text,parent=panel)=>{const e=doc.createElement(tag);if(id)e.id=id;if(text)e.textContent=text;parent.append(e);return e};
 const header=make("div",null,null);header.className="s3d-tour-head";
 const counter=make("span",null,null,header),close=make("button",null,"Fechar ×",header);close.type="button";close.title="Fechar instruções a qualquer momento (Esc)";
 const progress=make("progress",null,null);progress.max=steps.length;progress.setAttribute("aria-label","Progresso do tutorial");
 const title=make("h2","s3d-tour-title",null);title.tabIndex=-1;
 const desc=make("p",null,null);desc.setAttribute("aria-live","polite");
 const hint=make("p",null,null);hint.className="s3d-tour-hint";
 const nav=make("div",null,null);nav.className="s3d-tour-nav";
 const back=make("button",null,"← Voltar",nav),next=make("button",null,"Avançar →",nav),finish=make("button",null,"Finalizar",nav);
 for(const b of [back,next,finish])b.type="button";
 back.title="Voltar à explicação anterior";next.title="Avançar sem precisar executar a etapa";finish.title="Encerrar tutorial imediatamente";
 const arrow=doc.createElement("div");arrow.className="s3d-tour-arrow";arrow.setAttribute("aria-hidden","true");arrow.hidden=true;
 doc.body.append(panel,arrow);trigger.setAttribute("aria-controls",panel.id);trigger.setAttribute("aria-expanded","false");
 let target=null,returnFocus=null,raf=0;
 function unmark(){if(target)target.classList.remove("s3d-tour-target");target=null;arrow.hidden=true;}
 function visible(el){return el&&el.isConnected&&el.getClientRects().length>0&&win.getComputedStyle(el).visibility!=="hidden";}
 function point(){
  if(!state.state().active)return;
  const el=doc.getElementById(steps[state.state().index][0]);
  if(el!==target){unmark();if(visible(el)){target=el;target.classList.add("s3d-tour-target");}}
  if(!visible(target)){unmark();hint.textContent="O controle pode depender da oficina ou do modo selecionado. Siga a explicação ou avance.";panel.style.top="";panel.style.bottom="12px";return;}
  hint.textContent="O controle destacado está indicado na tela. Você pode utilizá-lo ou avançar sem executar.";
  const r=target.getBoundingClientRect(),vh=win.innerHeight,vw=win.innerWidth,ph=panel.offsetHeight||240;
  const spaceAbove=Math.max(0,r.top),spaceBelow=Math.max(0,vh-r.bottom);
  const top=spaceAbove>spaceBelow&&spaceAbove>=Math.min(ph+16,vh*.45);
  panel.style.top=top?"12px":"";panel.style.bottom=top?"":"12px";
  const y=r.top>=26?r.top-22:r.bottom+5;
  if(r.bottom<0||r.top>vh||r.right<0||r.left>vw||y<0||y+20>vh){arrow.hidden=true;return;}
  arrow.style.left=Math.max(8,Math.min(vw-28,r.left+Math.min(r.width/2,60)-10))+"px";arrow.style.top=y+"px";arrow.textContent=r.top>=26?"▼":"▲";arrow.hidden=false;
 }
 function schedule(){if(!state.state().active||raf)return;raf=win.requestAnimationFrame(()=>{raf=0;point()});}
 function render(s,focus=true){
  unmark();if(!s.active){panel.hidden=true;trigger.setAttribute("aria-expanded","false");if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;return;}
  panel.hidden=false;trigger.setAttribute("aria-expanded","true");
  const [id,heading,body]=steps[s.index];counter.textContent="Etapa "+(s.index+1)+" de "+s.length;progress.value=s.index+1;title.textContent=heading;desc.textContent=body;back.disabled=s.first;next.textContent=s.last?"Concluir ✓":"Avançar →";
  const el=doc.getElementById(id);if(visible(el)){target=el;target.classList.add("s3d-tour-target");el.scrollIntoView({block:"center",inline:"nearest",behavior:"auto"});}
  point();if(focus)title.focus({preventScroll:true});schedule();
 }
 function stop(){render(state.close(),false);}
 trigger.addEventListener("click",()=>{if(state.state().active){stop();return;}returnFocus=trigger;render(state.open());});
 close.addEventListener("click",stop);finish.addEventListener("click",stop);
 back.addEventListener("click",()=>render(state.back()));next.addEventListener("click",()=>render(state.next()));
 doc.addEventListener("keydown",e=>{if(!state.state().active)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();stop();}else if(panel.contains(doc.activeElement)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){e.preventDefault();render(e.key==="ArrowRight"?state.next():state.back());}},true);
 win.addEventListener("resize",schedule);doc.addEventListener("scroll",schedule,true);
 if(typeof win.MutationObserver==="function"){const observer=new win.MutationObserver(records=>{if(state.state().active&&records.some(r=>r.target!==arrow&&!panel.contains(r.target)))schedule();});observer.observe(doc.body,{subtree:true,attributes:true,attributeFilter:["hidden"]});}
 doc.addEventListener("click",()=>{if(state.state().active)schedule();});doc.addEventListener("change",()=>{if(state.state().active)schedule();});
 return {state,stop};
}
const S3D_GUIDES={
  "oficina_circuitos": [
    [
      "blank",
      "Comece uma montagem",
      "Use Em branco para criar um circuito sem placa obrigatória. Se houver um trabalho atual, exporte-o antes. O tutorial não altera seu projeto."
    ],
    [
      "example",
      "Experimente um projeto pronto",
      "O exemplo Arduino coloca a placa, a protoboard, um resistor e um LED. É uma montagem de referência; o firmware ainda não é executado."
    ],
    [
      "search",
      "Encontre componentes",
      "Digite Arduino, resistor, fonte ou outro nome. Escolha a peça no catálogo e clique em um espaço vazio da bancada para posicioná-la."
    ],
    [
      "canvas",
      "Monte e conecte",
      "Arraste uma peça pelo corpo para mover. Clique em um terminal e depois em outro para criar um fio. Clique num fio para removê-lo. Esc cancela a ligação em andamento."
    ],
    [
      "customName",
      "Crie uma peça ou placa própria",
      "Informe o nome e os pinos separados por vírgulas, como VCC,GND,OUT. Use Adicionar próprio e posicione a peça. O componente será conectável, mas não ganha um modelo elétrico automaticamente."
    ],
    [
      "value",
      "Edite propriedades",
      "Selecione uma peça e altere o campo de valor. Para simular um resistor, use por exemplo 1 kΩ; para uma fonte, 5 V."
    ],
    [
      "undo",
      "Corrija sua montagem",
      "Use Desfazer para recuperar a alteração anterior. Excluir peça remove também seus fios. Salve versões importantes antes de substituir a montagem."
    ],
    [
      "warnings",
      "Confira as redes e alertas",
      "O motor verifica conectividade e alguns curtos diretos. Ausência de aviso não comprova funcionamento nem segurança."
    ],
    [
      "sketch",
      "Escreva o programa da placa",
      "Digite o sketch Arduino. Nesta versão ele é armazenado no projeto, mas não compilado, emulado ou enviado a uma placa física."
    ],
    [
      "save",
      "Guarde seu trabalho",
      "Salvar JSON exporta a montagem. Importar JSON recupera o arquivo. Exporte antes de fechar a página."
    ],
    [
      "shared",
      "Continue nas outras oficinas",
      "Exporte o projeto S3D e importe-o no laboratório, nas mini-oficinas ou no simulador. Para DC, utilize fontes, resistores, protoboards, LEDs, diodos e botões; Arduino ainda não é suportado pelo solver."
    ],
    [
      "netlist",
      "Exporte as conexões",
      "Exportar redes salva a netlist lógica e os alertas. Não é arquivo de fabricação de PCB."
    ]
  ],
  "projeto": [
    [
      "file",
      "Importe uma invenção",
      "Carregue o JSON da oficina de circuitos ou use Abrir exemplo. Novo projeto vazio permite começar sem componentes."
    ],
    [
      "name",
      "Identifique o projeto",
      "Digite um nome significativo. Ele será usado na próxima exportação."
    ],
    [
      "metrics",
      "Veja o resumo",
      "Confira quantidades de peças, fios, redes e linhas da lista de materiais. Os dados vêm da montagem importada."
    ],
    [
      "tparts",
      "Inspecione os componentes",
      "Clique na aba Componentes para ver a BOM, os valores, quantidades e referências. A lista é lógica; não contém códigos comerciais validados."
    ],
    [
      "tnets",
      "Investigue as conexões",
      "Clique em Conexões para examinar redes e alertas. Não confunda a conectividade com simulação elétrica completa."
    ],
    [
      "tfirmware",
      "Confira o código",
      "A aba Firmware exibe o sketch armazenado. Ele ainda não é compilado ou emulado aqui."
    ],
    [
      "tout",
      "Gere os arquivos de saída",
      "Abra Saída para salvar projeto, circuito, BOM CSV, redes JSON, relatório ou sketch INO. Os arquivos ainda não liberam fabricação."
    ],
    [
      "file",
      "Retome o projeto",
      "Importe um arquivo salvo para continuar. Para modificar fisicamente a montagem, abra a oficina de circuitos e importe o projeto exportado."
    ]
  ],
  "oficinas": [
    [
      "file",
      "Inicie uma sessão de experiências",
      "Importe um circuito, projeto S3D ou sessão de oficinas. Exemplo carrega uma montagem de referência; Novo vazio inicia sem peças."
    ],
    [
      "search",
      "Encontre a oficina",
      "Busque pelo nome ou código. A central contém as 41 áreas cadastradas."
    ],
    [
      "group",
      "Filtre por especialidade",
      "Escolha Eletrônica, Física e mecânica, Automação, Dispositivos, Energia ou Laboratório."
    ],
    [
      "list",
      "Escolha uma ferramenta",
      "Clique na oficina desejada. Cálculo idealizado possui ferramenta matemática; Parcial aponta para um recurso existente; Planejada não possui motor disponível."
    ],
    [
      "goal",
      "Entenda o objetivo e os limites",
      "Leia a finalidade completa e a situação atual da oficina. Não trate cálculos simplificados como simulações completas."
    ],
    [
      "tool",
      "Faça uma experiência",
      "Escolha uma oficina com cálculo, como E04, divisor resistivo. Preencha os parâmetros nas unidades mostradas e clique em Calcular e registrar. Se este painel estiver oculto, selecione uma oficina com cálculo."
    ],
    [
      "transferBox",
      "Use resultados de outra oficina",
      "Quando existir uma transferência compatível, escolha a origem e clique em Transferir valor. Exemplo: potência calculada em E04 para F08. Se não houver resultado compatível, o painel fica oculto."
    ],
    [
      "history",
      "Acompanhe os experimentos",
      "O histórico lista resultados calculados na sessão. Para preservar também as experiências, salve a sessão completa, não apenas o circuito."
    ],
    [
      "save",
      "Salve a sessão",
      "Exporte o JSON de sessão e reimporte para continuar. Os resultados são recalculados e conferidos na importação."
    ],
    [
      "report",
      "Gere a saída consolidada",
      "Exporte relatório com componentes, resultados, cobertura das oficinas e limitações. Nenhum cálculo isolado certifica fabricação."
    ],
    [
      "circuit",
      "Retorne à montagem",
      "Exportar projeto cria um JSON compatível com o editor e o laboratório; as experiências ficam no arquivo de sessão separado."
    ]
  ],
  "simulacao": [
    [
      "mode",
      "Escolha o modelo",
      "DC e Transiente RLC/motor usam a montagem de componentes suportados; RC parametrizado e térmico são independentes. Não há emulação de Arduino nesta bancada."
    ],
    [
      "demo",
      "Experimente um circuito DC",
      "Selecione DC e clique no exemplo sem Arduino. A montagem tem uma fonte de 5 V e resistores de 1 kΩ e 2 kΩ. Se estiver em outro modelo, volte a DC para encontrar o botão."
    ],
    [
      "file",
      "Importe seu próprio circuito",
      "Com DC selecionado, importe o JSON exportado da oficina de circuitos. Use fontes ideais, resistores, protoboard, LEDs, diodos e botões com valores válidos; outros componentes serão recusados."
    ],
    [
      "run",
      "Execute a simulação",
      "Clique em Simular. O solver calcula tensões, correntes e potências, e verifica balanço de potência. Erros são exibidos no status."
    ],
    [
      "result",
      "Interprete o resultado",
      "Tensões são relativas à referência indicada; corrente positiva segue a ordem dos terminais e potência negativa significa fornecimento. O divisor de exemplo produz cerca de 3,33 V no segundo resistor."
    ],
    [
      "s3d-meter",
      "Meça com o voltímetro virtual",
      "Depois de simular DC, selecione os dois terminais. O resultado é a tensão da ponta vermelha menos a preta. Também é possível inspecionar corrente e potência por componente. Se o painel estiver oculto, execute uma simulação DC válida."
    ],
    [
      "mode",
      "Experimente RC parametrizado",
      "Escolha Carga/descarga RC por parâmetros, ou clique em Exemplo RC/RLC montado para simular a rede com capacitores e indutores inicialmente sem energia. Ajuste duração e intervalos, clique em Simular e compare passos menores."
    ],
    [
      "mode",
      "Experimente o controle térmico",
      "Escolha Controle térmico. Ajuste ambiente, alvo, potência, capacidade, resistência térmica e passo; simule para observar a temperatura e o consumo."
    ],
    [
      "plot",
      "Leia os gráficos",
      "Após simular RC, RLC, motor DC ou térmico, o gráfico mostra a série temporal. No exemplo motor DC, selecione rpm, ângulo em radianos, torque ou energia. Ative PID com encoder virtual para perseguir uma velocidade alvo e compare encoder_rpm, pid_errorRpm e pid_command; ajuste os ganhos. Alternativamente, ative PWM para variar o ciclo ativo da fonte e inverter a direção em um intervalo escolhido. A tensão desligada é zero, não circuito aberto. Ative a transmissão opcional, informe dentes, inércia e carga de saída e simule novamente. O exemplo destinos segue pontos X/Z por realimentação da pose ideal, com planejamento geométrico opcional de desvios. A linha tracejada é a rota planejada; a linha contínua é a trajetória calculada. A frenagem opcional mantém prioridade. O exemplo robô diferencial permite programar sequências de comandos independentes das duas fontes (fim do intervalo; esquerda; direita) e calcula trajetória de dois motores e permite exportar posições em mm (Y para cima, Z para frente). O exemplo LiDAR registra retornos em 360 graus, mostra pontos da última leitura e exporta a nuvem planar em mm. Construir mapa acumula evidências dos raios em células livres, ocupadas e conflitantes; células não observadas continuam desconhecidas. Não faz SLAM. Ative o cenário para adicionar obstáculos retangulares e medir três direções; os contatos são diagnósticos nas amostras. Ative a varredura para investigar os arcos entre amostras; os trechos inconclusivos não são tratados como livres. O exemplo frenagem usa a distância do corpo ao cenário para travar os dois comandos em 0 V; a inércia permanece e a prevenção de colisão não é garantida. Não simula contato com o solo. O painel Movimento calculado permite percorrer amostras, reproduzir e pausar os eixos; não é uma simulação física 3D."
    ],
    [
      "save",
      "Exporte seus resultados",
      "Salvar resultado cria JSON com entradas e resultados. Salvar série CSV exporta as amostras de RC ou térmico. Nenhum arquivo representa homologação física."
    ]
  ]
};
if(typeof module!=='undefined')module.exports={tourState,mountS3DTour,S3D_GUIDES};
