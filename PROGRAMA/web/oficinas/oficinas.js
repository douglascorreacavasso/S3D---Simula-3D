function workshopCore(C,P,rows){
 const f=(key,label,unit,value,min=0,max=1e9)=>({key,label,unit,value,min,max});
 const tools={
 E04:{title:"Divisor resistivo ideal",note:"Modelo DC de dois resistores em série; não resolve automaticamente o circuito desenhado.",fields:[f("v","Fonte","V",5,0,1000),f("r1","R1","Ω",1000,0.001),f("r2","R2","Ω",2000,0.001)],calc:({v,r1,r2})=>({currentA:v/(r1+r2),outputV:v*r2/(r1+r2),powerW:v*v/(r1+r2)})},
 E05:{title:"Portas lógicas",note:"Entradas booleanas ideais, sem propagação temporal.",fields:[f("a","Entrada A","0/1",1,0,1),f("b","Entrada B","0/1",0,0,1)],calc:({a,b})=>{if(![0,1].includes(a)||![0,1].includes(b))throw Error("Use 0 ou 1.");return {AND:a&b,OR:a|b,XOR:a^b,NAND:1-(a&b),NOR:1-(a|b),NOT_A:1-a}}},
 E09:{title:"Lei de Ohm e potência",note:"Resistor ideal, sem instrumento conectado à montagem.",fields:[f("v","Tensão","V",5,0,1000),f("r","Resistência","Ω",330,0.001)],calc:({v,r})=>({currentA:v/r,powerW:v*v/r})},
 F01:{title:"Queda livre ideal",note:"Queda a partir do repouso, sem arrasto; não é motor 3D.",fields:[f("h","Altura","m",10,0,1e5),f("g","Gravidade","m/s²",9.81,0.001,100)],calc:({h,g})=>({timeS:Math.sqrt(2*h/g),impactSpeedMps:Math.sqrt(2*g*h)})},
 F02:{title:"Transmissão por engrenagens",note:"Par ideal, redução e eficiência constante; sem colisões ou dinâmica.",fields:[f("rpm","Rotação de entrada","rpm",1200),f("torque","Torque de entrada","N·m",1),f("z1","Dentes motriz","",12,1,1000),f("z2","Dentes movida","",36,1,1000),f("eff","Eficiência","0–1",0.9,0,1)],calc:({rpm,torque,z1,z2,eff})=>{if(!Number.isInteger(z1)||!Number.isInteger(z2))throw Error("Dentes inteiros.");return {outputRpm:rpm*z1/z2,outputTorqueNm:torque*z2/z1*eff,ratio:z2/z1}}},
 F03:{title:"Distância entre eixos",note:"Engrenagens cilíndricas externas, perfil padrão sem correção.",fields:[f("m","Módulo","mm",1,0.01,100),f("z1","Dentes 1","",12,1,1000),f("z2","Dentes 2","",24,1,1000)],calc:({m,z1,z2})=>{if(!Number.isInteger(z1)||!Number.isInteger(z2))throw Error("Dentes inteiros.");return {centerDistanceMm:m*(z1+z2)/2,pitchDiameter1Mm:m*z1,pitchDiameter2Mm:m*z2}}},
 F04:{title:"Conversão ADC ideal",note:"Quantização unipolar ideal, saturação; não reproduz ADC de um chip.",fields:[f("v","Entrada","V",2.5,0,100),f("ref","Referência","V",5,0.001,100),f("bits","Resolução","bits",10,1,24)],calc:({v,ref,bits})=>{if(!Number.isInteger(bits))throw Error("Bits inteiros.");return {code:Math.min(2**bits-1,Math.floor(v/ref*2**bits)),lsbV:ref/2**bits}}},
 F06:{title:"Dimensões internas da carcaça",note:"Caixa retangular e folga por lado; sem CAD ou teste de interferência.",fields:[f("w","Largura da placa","mm",68,0.1),f("l","Comprimento","mm",53,0.1),f("h","Altura ocupada","mm",15,0.1),f("c","Folga por lado","mm",2),f("t","Parede","mm",2,0.1)],calc:({w,l,h,c,t})=>({innerWmm:w+2*c,innerLmm:l+2*c,innerHmm:h+2*c,outerWmm:w+2*(c+t),outerLmm:l+2*(c+t),outerHmm:h+2*(c+t)})},
 F07:{title:"Cilindro hidráulico ideal",note:"Curso de avanço, sem haste, perdas ou compressibilidade.",fields:[f("p","Pressão","bar",5),f("d","Diâmetro","mm",20,0.1),f("q","Vazão","L/min",1)],calc:({p,d,q})=>{const area=Math.PI*(d/2000)**2;return {forceN:p*1e5*area,speedMps:q/60000/area}}},
 F08:{title:"Rede térmica estacionária",note:"Uma resistência térmica equivalente, sem CFD ou transientes.",fields:[f("ambient","Ambiente","°C",25,-100,200),f("p","Potência dissipada","W",2),f("r","Resistência térmica","K/W",15,0.001)],calc:({ambient,p,r})=>({temperatureC:ambient+p*r,riseK:p*r})},
 F09:{title:"Massa e tensão axial",note:"Barra uniforme e carga axial, sem concentração de tensões ou FEA.",fields:[f("l","Comprimento","mm",100,0.1),f("a","Seção","mm²",20,0.001),f("rho","Densidade","kg/m³",2700,0.001),f("force","Força","N",100)],calc:({l,a,rho,force})=>({massKg:l*a*1e-9*rho,stressMPa:force/a})},
 A01:{title:"Controle por histerese",note:"Um passo de controle de aquecimento, com estado anterior; não é PLC.",fields:[f("temp","Temperatura","°C",24,-100,200),f("set","Alvo","°C",25,-100,200),f("band","Meia banda","°C",1,0.001,100),f("prev","Estado anterior","0/1",0,0,1)],calc:({temp,set,band,prev})=>{if(![0,1].includes(prev))throw Error("Estado 0 ou 1.");return {heater:temp<=set-band?1:temp>=set+band?0:prev}}},
 A04:{title:"Irrigação por volume",note:"Vazão constante, sem perdas; não controla equipamento.",fields:[f("q","Vazão","L/min",2,0.001),f("volume","Volume por ciclo","L",10),f("n","Ciclos por dia","",2,0,10000)],calc:({q,volume,n})=>{if(!Number.isInteger(n))throw Error("Ciclos inteiros.");return {durationMin:volume/q,dailyLiters:volume*n}}},
 A05:{title:"Tempo de transferência ideal",note:"Tempo de serialização e latência unidirecional; sem retransmissão.",fields:[f("bytes","Carga útil","bytes",1024),f("rate","Taxa","bit/s",115200,1),f("lat","Latência","ms",10)],calc:({bytes,rate,lat})=>({serializationMs:bytes*8000/rate,totalMs:bytes*8000/rate+lat})},
 D03:{title:"Duração de quadro UART",note:"UART 8N1, sem pausas entre bytes; não captura tráfego.",fields:[f("bytes","Bytes","",20,0,1e6),f("baud","Taxa","baud",9600,1)],calc:({bytes,baud})=>{if(!Number.isInteger(bytes))throw Error("Bytes inteiros.");return {frameBits:bytes*10,durationMs:bytes*10000/baud}}},
 D05:{title:"Perda em espaço livre",note:"Modelo ideal de propagação no campo distante, sem obstáculos.",fields:[f("freq","Frequência","MHz",2400,1,1e6),f("dist","Distância","m",10,0.01,1e8)],calc:({freq,dist})=>({lossDb:20*Math.log10(4*Math.PI*dist*freq*1e6/299792458)})},
 D06:{title:"Filtro RC passa-baixas",note:"Resposta em frequência de primeira ordem, fonte e carga ideais.",fields:[f("r","R","Ω",1000,0.001),f("c","C","µF",0.1,0.000001),f("freq","Frequência","Hz",1000)],calc:({r,c,freq})=>({cutoffHz:1/(2*Math.PI*r*c*1e-6),gain:1/Math.hypot(1,2*Math.PI*freq*r*c*1e-6)})},
 D07:{title:"Iluminância de fonte pontual",note:"Incidência normal, intensidade fixa, sem reflexos.",fields:[f("cd","Intensidade","cd",10),f("d","Distância","m",1,0.001)],calc:({cd,d})=>({illuminanceLux:cd/d**2})},
 P01:{title:"Orçamento de potência DC",note:"Carga constante e eficiência especificada; estimativa ideal.",fields:[f("v","Saída","V",5),f("i","Corrente","A",1),f("eff","Eficiência","0–1",0.85,0.001,1)],calc:({v,i,eff})=>({outputW:v*i,inputW:v*i/eff,lossW:v*i*(1/eff-1)})},
 P02:{title:"Autonomia estimada",note:"Capacidade nominal, tensão e consumo constantes; não modela química.",fields:[f("ah","Capacidade","Ah",2),f("v","Tensão","V",5,0.001),f("w","Consumo","W",1,0.001),f("eff","Fração utilizável","0–1",0.8,0,1)],calc:({ah,v,w,eff})=>({usableWh:ah*v*eff,runtimeHours:ah*v*eff/w})},
 P03:{title:"Balanço solar diário",note:"Horas de sol pleno equivalentes e fator agregado; sem meteorologia.",fields:[f("wp","Potência nominal","Wp",100),f("sun","Horas de sol pleno","h",4,0,24),f("eff","Fator de aproveitamento","0–1",0.75,0,1),f("load","Consumo diário","Wh",200)],calc:({wp,sun,eff,load})=>({generationWh:wp*sun*eff,balanceWh:wp*sun*eff-load})},
 T04:{title:"Estimativa manual de custos",note:"Preço médio informado pelo usuário; não consulta mercado.",fields:[f("unit","Preço médio por peça","R$",2),f("extra","Custos adicionais","R$",10)],calc:({unit,extra},project)=>({parts:project.circuit.parts.length,estimatedBRL:project.circuit.parts.length*unit+extra})}
 };
 const existing={E01:"editor",E02:"editor",E07:"editor",T02:"connections",T05:"lesson"};
 const registry=rows.map(r=>({...r,status:tools[r.id]?"calculation":existing[r.id]?"partial":"planned",route:existing[r.id]||null,tool:tools[r.id]?{title:tools[r.id].title,note:tools[r.id].note,fields:tools[r.id].fields}:null}));
 function run(id,inputs,project){if(typeof id!=="string"||!Object.hasOwn(tools,id))throw Error("Motor desta oficina ainda não disponível.");const t=tools[id],p=P.read(project),normalized={};if(!inputs||typeof inputs!=="object"||Array.isArray(inputs)||Object.keys(inputs).length!==t.fields.length)throw Error("Parâmetros inválidos.");for(const field of t.fields){const v=inputs[field.key];if(!Object.hasOwn(inputs,field.key)||typeof v!=="number"||!Number.isFinite(v)||v<field.min||v>field.max)throw Error("Valor inválido: "+field.label);normalized[field.key]=v;}const result=t.calc(normalized,p);if(Object.values(result).some(v=>typeof v!=="number"||!Number.isFinite(v)))throw Error("Resultado não finito.");return {workshop:id,model:"idealized-v1",inputs:normalized,result,limitations:t.note};}
 function newSession(project){return {format:"s3d.workbench",version:1,project:P.read(project),runs:[]};}
 function readSession(value){if(!value||value.format!=="s3d.workbench"||value.version!==1||!Array.isArray(value.runs)||value.runs.length>200||Object.keys(value).some(k=>!["format","version","project","runs"].includes(k)))throw Error("Sessão inválida.");const s=newSession(value.project);for(const r of value.runs){if(!r||typeof r.workshop!=="string"||r.model!=="idealized-v1"||Object.keys(r).some(k=>!["workshop","model","inputs","result","limitations"].includes(k)))throw Error("Registro inválido.");const actual=run(r.workshop,r.inputs,s.project);if(!r.result||typeof r.result!=="object"||Array.isArray(r.result)||Object.keys(actual.result).length!==Object.keys(r.result).length||Object.keys(actual.result).some(k=>!Object.hasOwn(r.result,k)||typeof r.result[k]!=="number"||!Number.isFinite(r.result[k])||r.result[k]!==actual.result[k]))throw Error("Resultado incompatível; preserve o arquivo original.");s.runs.push(actual);}return s;}
 function append(s,id,inputs){if(s.runs.length>=200)throw Error("Limite de 200 registros; exporte uma nova sessão.");s.runs.push(run(id,inputs,s.project));return s.runs[s.runs.length-1];}
 function report(session){const s=readSession(session);return {format:"s3d.workbench-report",version:1,project:P.outputs(s.project),runs:s.runs,coverage:registry.map(({id,status})=>({id,status})),fabricationReady:false};}
 const links=[
 {from:"E04",out:"powerW",to:"F08",input:"p",unit:"W"},
 {from:"E04",out:"powerW",to:"P02",input:"w",unit:"W"},
 {from:"E09",out:"powerW",to:"F08",input:"p",unit:"W"},
 {from:"P01",out:"inputW",to:"P02",input:"w",unit:"W"},
 {from:"P01",out:"lossW",to:"F08",input:"p",unit:"W"},
 {from:"D03",out:"durationMs",to:"A05",input:"lat",unit:"ms",note:"Use apenas se este tempo for uma parcela adicional da latência; não conte duas vezes a serialização."}
 ];
 function transfer(session,index,target,field,inputs){if(!Number.isInteger(index)||index<0)throw Error("Índice de registro inválido.");const s=readSession(session),r=s.runs[index];if(!r)throw Error("Registro de origem inexistente.");const link=links.find(l=>l.from===r.workshop&&l.to===target&&l.input===field);if(!link)throw Error("Transferência não compatível.");const next={...inputs,[field]:r.result[link.out]};run(target,next,s.project);return {inputs:next,link:{...link},sourceIndex:index};}
 return {registry,run,newSession,readSession,append,report,links,transfer};
}
const S3D_WORKSHOPS=[
  {
    "id": "E01",
    "name": "Eletrônica / Arduino e MCU",
    "priority": "P1",
    "goal": "Montagem com fios, pinagem oficial, bibliotecas, compilação e depuração; Blink, botão, PWM, UART e I2C comparados ao hardware."
  },
  {
    "id": "E02",
    "name": "Eletrônica / protoboard livre",
    "priority": "P1",
    "goal": "Encaixe nos furos, trilhos, fios coloridos, múltiplas placas ou nenhuma; continuidade real do modelo e curto reconhecido."
  },
  {
    "id": "E03",
    "name": "Eletrônica / esquemáticos",
    "priority": "P1",
    "goal": "Símbolos, etiquetas, redes, hierarquia e ERC; ida/volta protoboard-esquema sem perda de netlist."
  },
  {
    "id": "E04",
    "name": "Eletrônica / analógica",
    "priority": "P1",
    "goal": "DC, AC, transitório, varredura e tolerância; divisor e RC comparados à teoria e referência SPICE."
  },
  {
    "id": "E05",
    "name": "Eletrônica / lógica digital",
    "priority": "P1",
    "goal": "Portas, flip-flops, contadores, memória, clocks; tabela-verdade e sequência esperadas."
  },
  {
    "id": "E06",
    "name": "Eletrônica / PCB",
    "priority": "P2",
    "goal": "Contorno, camadas, footprints, vias, trilhas, ERC/DRC e Gerber/Excellon; abrir exportação no KiCad e conferir redes."
  },
  {
    "id": "E07",
    "name": "Eletrônica / criação de peças e placas",
    "priority": "P1",
    "goal": "Pinos, símbolo, desenho, footprint, 3D, datasheet e modelo separados; peça própria salva/reutilizada."
  },
  {
    "id": "E08",
    "name": "Eletrônica / programação de chips",
    "priority": "P2",
    "goal": "Perfis AVR, ARM, ESP, RP2040 etc. com suporte declarado por periférico; compilar para alvo correto e conferir memória/firmware."
  },
  {
    "id": "E09",
    "name": "Eletrônica / instrumentos",
    "priority": "P1",
    "goal": "Multímetro, fonte, osciloscópio, gerador, analisador lógico, serial; sinais calculados pelo motor, unidades e erros medidos."
  },
  {
    "id": "E10",
    "name": "Eletrônica / bancada de reparo",
    "priority": "P2",
    "goal": "Identificar componentes por foto, marcar hipótese, continuidade medida com instrumento autorizado, roteiro e relatório; reconstrução de placa conhecida com incertezas."
  },
  {
    "id": "E11",
    "name": "Eletrônica / soldagem e montagem",
    "priority": "P2",
    "goal": "Sequência de montagem, polaridade, footprint e inspeção virtual; detectar componente invertido e peça ausente."
  },
  {
    "id": "E12",
    "name": "Eletrônica / FPGA e chips digitais",
    "priority": "P3",
    "goal": "HDL, síntese e simulação de lógica; contador Verilog com testbench; não prometer fabricação de silício."
  },
  {
    "id": "F01",
    "name": "Física e mecânica / mesa universal 3D",
    "priority": "P1",
    "goal": "Gravidade, atrito, colisão, massa, articulações; queda livre e pêndulo de referência, pause/step/reset."
  },
  {
    "id": "F02",
    "name": "Física e mecânica / eletromecânica",
    "priority": "P2",
    "goal": "Motores, servos, relés, correias, polias, engrenagens; medir RPM, torque, energia e acoplamento elétrico."
  },
  {
    "id": "F03",
    "name": "Física e mecânica / Lego Technic e construção modular",
    "priority": "P2",
    "goal": "Biblioteca por encaixe/dimensão, restrições e lista de peças; eixo e par de engrenagens montados sem interpenetração."
  },
  {
    "id": "F04",
    "name": "Física e mecânica / sensores e atuadores",
    "priority": "P2",
    "goal": "Distância, temperatura, luz, IMU, encoder, fim de curso, ruído e calibração; sensor virtual alimenta firmware em circuito fechado."
  },
  {
    "id": "F05",
    "name": "Física e mecânica / robôs e drones",
    "priority": "P2",
    "goal": "Testar dispositivos no ambiente geral; passar projetos especializados à ROBOFICINA; evitar duplicar estúdio robótico."
  },
  {
    "id": "F06",
    "name": "Física e mecânica / carcaça e montagem 3D",
    "priority": "P2",
    "goal": "Medidas, encaixes, suportes, furos, folgas e interferência PCB; STEP/STL para SCAN3D/Mesa 3D quando compatível."
  },
  {
    "id": "F07",
    "name": "Física e mecânica / hidráulica e pneumática",
    "priority": "P3",
    "goal": "Válvulas, bombas, cilindros, reservatórios e modelos 1D; comparar vazão e pressão com referência."
  },
  {
    "id": "F08",
    "name": "Física e mecânica / térmica e refrigeração",
    "priority": "P3",
    "goal": "Dissipação, ventilação e rede térmica concentrada; curva térmica de potência conhecida, sem fingir CFD."
  },
  {
    "id": "F09",
    "name": "Física e mecânica / materiais e esforços",
    "priority": "P3",
    "goal": "Massa, resistência e deformação aproximada com unidades; teste de viga e integração externa quando exigir elementos finitos."
  },
  {
    "id": "A01",
    "name": "Automação / lógica de controle",
    "priority": "P2",
    "goal": "Regras, máquinas de estado, temporização, PID e gráficos; controle de temperatura simulado e análise de estabilidade."
  },
  {
    "id": "A02",
    "name": "Automação / IoT e painéis",
    "priority": "P2",
    "goal": "MQTT local, fluxos, dashboards, alarmes, registros; sensor virtual publica e atuador reage em ambiente isolado."
  },
  {
    "id": "A03",
    "name": "Automação / PLC e fábrica",
    "priority": "P3",
    "goal": "Ladder, esteiras, sensores, contadores e intertravamentos virtuais; separar peças em esteira por sinal de sensor."
  },
  {
    "id": "A04",
    "name": "Automação / casa e agricultura",
    "priority": "P2",
    "goal": "Iluminação, irrigação, ventilação, calendário, falhas de sensores; irrigação automática com cenário reproduzível."
  },
  {
    "id": "A05",
    "name": "Automação / sistemas distribuídos e redes",
    "priority": "P3",
    "goal": "Topologias, latência, perda, quedas e reconexão; comparar entrega de mensagens em cenários controlados."
  },
  {
    "id": "D01",
    "name": "Dispositivos / Android virtual",
    "priority": "P2",
    "goal": "Perfis AVD, APK de teste autorizado, sensores e redes; três instâncias executam app de teste sem misturar dados; limite por RAM."
  },
  {
    "id": "D02",
    "name": "Dispositivos / controle remoto e HMI",
    "priority": "P2",
    "goal": "Botões, joysticks, telemetria, USB/BLE/Wi-Fi em dispositivos próprios; pareamento explícito e parada de segurança."
  },
  {
    "id": "D03",
    "name": "Dispositivos / laboratório de interfaces e barramentos",
    "priority": "P2",
    "goal": "UART, SPI, I2C, CAN, USB conforme suporte; registrar e decodificar tráfego de bancada autorizado."
  },
  {
    "id": "D04",
    "name": "Dispositivos / hardware real (HIL)",
    "priority": "P2",
    "goal": "Detecção passiva USB, VID/PID, porta, perfis, consentimento para gravação; firmware aciona ambiente virtual com limites. Não energizar placa desconhecida."
  },
  {
    "id": "D05",
    "name": "Dispositivos / rádio e RF",
    "priority": "P3",
    "goal": "Modelos de canal, atenuação e antenas com solvers dedicados; comunicação simulada dentro de ambiente autorizado."
  },
  {
    "id": "D06",
    "name": "Dispositivos / áudio e sinais",
    "priority": "P2",
    "goal": "Osciladores, filtros, amplificadores de baixa tensão, microfone e alto-falante modelados; resposta em frequência verificável; exemplo do megafone."
  },
  {
    "id": "D07",
    "name": "Dispositivos / iluminação e óptica",
    "priority": "P3",
    "goal": "LED, fotodiodo, lentes e sensores; geometria aproximada inicialmente; validar intensidade/distância."
  },
  {
    "id": "P01",
    "name": "Energia / fontes e distribuição DC",
    "priority": "P2",
    "goal": "Reguladores, conversores, potência, perdas, orçamento e polaridade; balanço de potência."
  },
  {
    "id": "P02",
    "name": "Energia / baterias e autonomia",
    "priority": "P2",
    "goal": "Carga, consumo, estado de carga e cenários; descarga comparada a modelo documentado; não certificar baterias reais."
  },
  {
    "id": "P03",
    "name": "Energia / solar e armazenamento",
    "priority": "P3",
    "goal": "Irradiação, perfil de carga, conversão e armazenamento; balanço energético diário com premissas declaradas."
  },
  {
    "id": "T01",
    "name": "Laboratório / experimentos e comparação",
    "priority": "P1",
    "goal": "Parâmetros, tolerâncias, cenários determinísticos, medição, gráficos, repetição e comparação; reprodução com semente e versão."
  },
  {
    "id": "T02",
    "name": "Laboratório / diagnóstico e falhas simuladas",
    "priority": "P2",
    "goal": "Circuito aberto, curto virtual, sensor travado, queda de tensão e comunicação perdida; detectar falha conhecida com evidência."
  },
  {
    "id": "T03",
    "name": "Laboratório / oficina de invenções assistida",
    "priority": "P2",
    "goal": "Do objetivo ao circuito, lista de peças, dimensões, alternativas e hipóteses; aprovação humana e verificação pelos motores."
  },
  {
    "id": "T04",
    "name": "Laboratório / fabricação e custos",
    "priority": "P2",
    "goal": "BOM, estoque pessoal, substituição por limites, estimativa por preços datados, exportação de modelos e arquivos PCB; não duplicar fatiador."
  },
  {
    "id": "T05",
    "name": "Laboratório / modo aula",
    "priority": "P1",
    "goal": "Aulas interativas com as ferramentas reais, progressão, explicação de erro e exercícios; avaliação de circuito e resultado."
  }
];
if(typeof module!=='undefined')module.exports={workshopCore,S3D_WORKSHOPS};
