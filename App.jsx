import { useState, useEffect, useCallback } from "react";

// ─── TRAINING DATA ────────────────────────────────────────────────────────────
const ZONES = [
  { id:"Z1", name:"Recuperação",       fc:"< 117 bpm",   pace:"> 6:30/km",    pct:"< 58%",  color:"#888780", bg:"#F1EFE8", day:"DOM / volta" },
  { id:"Z2", name:"Base Aeróbica",     fc:"117–134 bpm", pace:"5:15–6:30/km", pct:"58–75%", color:"#3B6D11", bg:"#EAF3DE", day:"SÁB / SEX" },
  { id:"Z3", name:"Aeróbico Mod.",     fc:"134–148 bpm", pace:"4:45–5:15/km", pct:"75–87%", color:"#0F6E56", bg:"#E1F5EE", day:"SEG Tempo" },
  { id:"Z4", name:"Limiar Anaeróbico", fc:"148–155 bpm", pace:"4:15–4:45/km", pct:"87–93%", color:"#185FA5", bg:"#E6F1FB", day:"QUA Intervalos" },
  { id:"Z5", name:"VO₂máx",           fc:"> 155 bpm",   pace:"< 4:15/km",    pct:"> 93%",  color:"#534AB7", bg:"#EEEDFE", day:"QUA (pico)" },
];
const TYPE_META = {
  tempo:     { label:"Tempo Run",      icon:"⏱",  color:"#0F6E56", bg:"#E1F5EE", text:"#085041" },
  intervals: { label:"Intervalados",  icon:"⚡",  color:"#185FA5", bg:"#E6F1FB", text:"#0C447C" },
  long:      { label:"Longão",        icon:"🏅",  color:"#3B6D11", bg:"#EAF3DE", text:"#27500A" },
  easy:      { label:"Corrida Fácil", icon:"🚶",  color:"#639922", bg:"#EAF3DE", text:"#3B6D11" },
  bike:      { label:"Ciclismo",      icon:"🚴",  color:"#185FA5", bg:"#E6F1FB", text:"#0C447C" },
  strength:  { label:"Força",         icon:"🏋️",  color:"#BA7517", bg:"#FAEEDA", text:"#854F0B" },
  rest:      { label:"Descanso Ativo",icon:"🌙",  color:"#5F5E5A", bg:"#F1EFE8", text:"#444441" },
};
const WEEKS = [
  { label:"Semana 1", dates:"18–24 mai", theme:"Reconexão aeróbica · Intro ao pace sub-3h", runKm:55, bikeMin:90,
    days:[
      { abbr:"SEG", date:"18/05", type:"tempo",    zone:"Z2→Z3 · FC 117–148", vol:"11 km",    title:"Tempo Run — Blocos de Ritmo Moderado",        structure:"3km aquecimento @ 5:50/km (Z2)\n5km tempo contínuo @ 4:50–5:05/km (Z3)\n3km volta progressivamente mais leve\nFC alvo no bloco: 138–148 bpm", rpe:"6–7/10", tip:"Comece a semana com qualidade controlada. O bloco de 5km em Z3 é o coração do treino — entre no ritmo gradualmente, não acelere no início." },
      { abbr:"TER", date:"19/05", type:"strength", zone:"—",                  vol:"55 min",   title:"Força Lower Body + Core",                     structure:"A) Agachamento búlgaro 3×10 cada perna\nB) Deadlift romeno 3×12\nC) Hip thrust com barra 3×15\nD) Step-up c/ joelho alto 3×10\nE) Panturrilha unilateral 3×15\nCORE: Prancha lateral 45s · Dead bug 3×8 · Bird dog 3×10\nMobilidade: flexores de quadril + tornozelos 15min", rpe:"6–7/10", tip:"Glúteos e posteriores de coxa são o motor da maratona. Excêntrico lento (3s na descida) em cada rep." },
      { abbr:"QUA", date:"20/05", type:"intervals",zone:"Z4 · FC 148–155",   vol:"10 km",    title:"Intervalados Z4 — Introdução ao Pace Sub-3h", structure:"2km aquecimento @ 5:50/km\n— SÉRIE PRINCIPAL —\n4 × 1,5km @ 4:20–4:25/km (Z4)\nRecuperação: 90s trote Z1 entre cada\n— FIM SÉRIE —\n2km volta calma @ 6:00/km", rpe:"7–8/10", tip:"Semana 1: reps de 1,5km para entrar no ritmo de prova. Pace 4:20–4:25 é o futuro ritmo de Valência." },
      { abbr:"QUI", date:"21/05", type:"bike",     zone:"Z2 · FC 117–134",   vol:"90 min",   title:"Bike Aeróbico — Recuperação Ativa",            structure:"90min pedalada contínua, terreno plano/moderado\nCadência: 85–95 rpm\nFC alvo: 120–130 bpm (Z2 suave)\nÚltimos 15min: 3×3min levemente Z3 (FC ~134)\n+ 10min volta Z1", rpe:"4–5/10", tip:"Após os intervalados de quarta, o bike é recuperação ativa. FC < 130 é mais importante que velocidade." },
      { abbr:"SEX", date:"22/05", type:"easy",     zone:"Z1–Z2 · FC < 128",  vol:"8 km",     title:"Corrida Regenerativa Pré-Longão",             structure:"8km totalmente leve e relaxado\nPace: 6:00–6:30/km\nFC < 128 bpm (Z1–Z2 baixo)\nSem ritmo, sem pressão — apenas fluir\n10min foam roller + mobilidade pós", rpe:"3–4/10", tip:"Sexta é o dia mais importante para NÃO forçar. Pernas guardadas = longão de qualidade amanhã." },
      { abbr:"SÁB", date:"23/05", type:"long",     zone:"Z2 · FC 117–134",   vol:"22 km",    title:"Longão — Treino Principal da Semana",         structure:"Aquecimento 5min caminhada\n22km constante em Z2\nPace alvo: 5:30–5:50/km\nFC: 117–134 — não ultrapassar!\nNutrição: gel no km 10\nHidratação a cada 15–20min", rpe:"5–6/10", tip:"O longão é o treino mais importante da semana — é aqui que se constrói Valência." },
      { abbr:"DOM", date:"24/05", type:"rest",     zone:"Z1 · FC < 110",     vol:"Opcional", title:"Descanso Ativo — Mobilidade & Regeneração",   structure:"Opção A: Caminhada relaxante 30–40min\nOpção B: Yoga suave 30min\nFOAM ROLLER (obrigatório): quadríceps, ITB, panturrilha, glúteos · 20min\nBanho contrastante quente/frio", rpe:"1/10", tip:"Adaptação acontece no descanso, não no treino. Domingo existe para que segunda funcione." },
    ]
  },
  { label:"Semana 2", dates:"25–31 mai", theme:"Progressão · Intervalados 2km · Longão 25km c/ ritmo", runKm:62, bikeMin:95,
    days:[
      { abbr:"SEG", date:"25/05", type:"tempo",    zone:"Z2→Z3 · FC 120–148", vol:"13 km",   title:"Tempo Run Progressivo — Bloco Mais Longo",          structure:"3km aquecimento @ 5:50/km (Z2)\n7km tempo progressivo:\n  · 2km @ 5:05/km\n  · 3km @ 4:55/km\n  · 2km @ 4:45/km\n3km volta leve @ 6:00/km", rpe:"6–7/10", tip:"O progressivo interno (5:05→4:45) simula o fim de uma maratona." },
      { abbr:"TER", date:"26/05", type:"strength", zone:"—",                  vol:"50 min",   title:"Força Upper Body + Core Anti-Rotação",              structure:"A) Remada inclinada 3×12\nB) Supino neutro 3×12\nC) Desenvolvimento 3×10\nD) Puxada pronada 3×10\nCORE: Pallof press 3×10 · Copenhagen lateral 3×8\nFarmer carry 3×20m", rpe:"6/10", tip:"Upper e core anti-rotação são o que mantém sua postura nos km 35–42 de Valência." },
      { abbr:"QUA", date:"27/05", type:"intervals",zone:"Z4 · FC 148–155",   vol:"11 km",    title:"Intervalados Z4 — Consolidação do Pace Sub-3h",     structure:"2km aquecimento @ 5:50/km\n— SÉRIE PRINCIPAL —\n4 × 2km @ 4:20–4:25/km (Z4)\nRecuperação: 90s trote Z1 entre cada\n— FIM SÉRIE —\n1km volta calma @ 6:00/km", rpe:"7–8/10", tip:"Reps sobem para 2km. Consistência entre repetições é o indicador de qualidade." },
      { abbr:"QUI", date:"28/05", type:"bike",     zone:"Z2–Z3 · FC 117–140", vol:"95 min",  title:"Bike + Core Complementar",                          structure:"BIKE 65min:\n15min aquec Z2 → 3×8min @ Z3 (FC 134–140)\nc/ 4min Z1 entre blocos → 12min volta Z1\nCORE 30min:\nPrancha dinâmica 3×45s · Bird dog complexo · Dead bug 3×10", rpe:"5–6/10", tip:"Blocos Z3 no bike elevam a carga aeróbica sem impacto." },
      { abbr:"SEX", date:"29/05", type:"easy",     zone:"Z1–Z2 · FC < 128",  vol:"9 km",     title:"Corrida Leve + Strides Pré-Longão",                 structure:"9km totalmente leve\nPace: 6:00–6:20/km\nFC < 128 bpm rigorosamente\n4×30m strides no km 7 (acelerações suaves 10–12 seg)\n10min mobilidade + foam roller pós", rpe:"3–4/10", tip:"Os 4 strides 'acordam' o sistema neuromuscular sem fatiga." },
      { abbr:"SÁB", date:"30/05", type:"long",     zone:"Z2–Z3 · FC 117–145", vol:"25 km",   title:"Longão + Ritmo — Treino de Maratona",               structure:"18km Z2 @ 5:30–5:50/km\n5km Z3 progressivo @ 5:00–4:50/km\n2km @ ritmo maratona atual 4:27/km\nNutrição: gel nos km 8, 16 e 22 (3 géis)", rpe:"6–7/10", tip:"25km com os últimos 7km progressivos. Simula os km 28–35 de Valência." },
      { abbr:"DOM", date:"31/05", type:"rest",     zone:"Z1 · FC < 110",     vol:"30–40 min", title:"Recuperação Ativa — Bike Leve ou Caminhada",        structure:"Bike muito leve Z1: 30–40min passeio\nOU Caminhada relaxante 35min\nFoam roller completo (obrigatório):\nquadríceps · ITB · panturrilha · glúteos · 25min\nBanho contrastante quente→frio→quente", rpe:"1–2/10", tip:"Após longão de 25km, domingo é SEM NEGOCIAÇÃO recuperação." },
    ]
  }
];
const PRS = [
  { label:"Maratona",     value:"3:07:21", sub:"01/03/2026" },
  { label:"Meia",         value:"1:29:20", sub:"29/03/2025" },
  { label:"10 km",        value:"41:36",   sub:"29/03/2025" },
  { label:"5 km",         value:"20:19",   sub:"30/08/2025" },
  { label:"VO₂máx",      value:"51,40",   sub:"ml/kg.min"  },
  { label:"Meta Valência",value:"Sub-3h",  sub:"06/12/2026" },
];

// ─── NUTRITION DATA (com trocas completas do original) ───────────────────────
const NUTRI_DAYS = [
  { id:"light",    label:"Corrida leve · Seg/Sex",   macros:{ carb:"280–320g", prot:"105g",     focus:"Recuperação + ferro" } },
  { id:"interval", label:"Intervalado · Qua",         macros:{ carb:"350–420g", prot:"115–125g", focus:"Alta carga de carbo + proteína reforçada" } },
  { id:"strength", label:"Musculação+Bike · Ter/Qui", macros:{ carb:"300–350g", prot:"115–125g", focus:"Síntese proteica + energia para bike" } },
  { id:"long",     label:"Longão · Sáb",              macros:{ carb:"380–420g", prot:"115–125g", focus:"Máximo glicogênio + recuperação reforçada" } },
  { id:"bike",     label:"Bike longa · Dom",           macros:{ carb:"310–360g", prot:"105g",     focus:"Energia para bike + recuperação" } },
];

const MEALS_BY_DAY = {
  light: [
    { slot:"pre", icon:"🏃", label:"Pré-treino",       time:"Antes da corrida · manhã",        iron:false, warn:false,
      main:["Banana: 1 unidade (90–100g)","Pão branco: 2 fatias (50g)","Mel: 15g"],
      tip:"Manter leve — corrida leve não exige alta carga de carboidrato.",
      swaps:[{ l:"Opção B", type:"normal", items:["Tapioca: 60g","1 banana"] },{ l:"Opção C", type:"normal", items:["Bagel pequeno","Geleia: 15g","½ banana"] },{ l:"Opção D", type:"normal", items:["Bolacha de arroz: 4 unidades","Mel: 15g","Banana: 1 unidade média"] }] },
    { slot:"pos", icon:"🔄", label:"Pós-treino",        time:"Logo após",                       iron:false, warn:true,
      main:["Whey: 30g","Banana: 1 unidade","Aveia: 60g","Morango: 100g"],
      tip:"Tomar Neutrofer longe deste horário — cálcio do whey bloqueia absorção de ferro.",
      swaps:[{ l:"Opção B", type:"normal", items:["Iogurte grego: 170g","Granola: 50g","1 banana"] },{ l:"Opção C", type:"normal", items:["3 ovos mexidos","2 fatias pão","Kiwi: 1 unidade"] }] },
    { slot:"alm", icon:"☀️", label:"Almoço",            time:"Almoço",                          iron:true,  warn:false,
      main:["Carne vermelha magra: 130–150g","Arroz: 160g cozido","Feijão: 120g","Legumes: 150g","Folhas verdes: à vontade","Limão espremido"],
      tip:"Limão sempre junto — aumenta absorção do ferro do feijão em até 3–4x.",
      swaps:[{ l:"Proteína B", type:"normal", items:["Sardinha: 150g (ferro heme)"] },{ l:"Proteína C", type:"normal", items:["Patinho · Alcatra · Maminha: 140g"] },{ l:"Expert — Fígado ★", type:"expert", items:["Fígado bovino: 100–120g","Arroz: 150g","Folhas + limão"] },{ l:"Carbo B", type:"normal", items:["Batata inglesa: 250g"] },{ l:"Carbo C", type:"normal", items:["Batata-doce: 220g"] },{ l:"Carbo D", type:"normal", items:["Macarrão cozido: 180g"] }] },
    { slot:"lan", icon:"🍎", label:"Lanche da tarde",   time:"Tarde",                           iron:false, warn:false,
      main:["Pão integral: 2 fatias","Queijo branco: 40g","Fruta: 1 unidade","Castanhas: 15g"],
      tip:null,
      swaps:[{ l:"Opção B", type:"normal", items:["Tapioca: 70g","2 ovos mexidos"] },{ l:"Opção C", type:"normal", items:["Iogurte: 170g","Granola: 40g","Morangos"] }] },
    { slot:"jan", icon:"🌙", label:"Jantar",             time:"Noite · (Sexta = pré-longão)",   iron:true,  warn:false,
      main:["Salmão ou peixe: 150g","Batata-doce: 220g","Legumes: 150g"],
      tip:"Sexta à noite: opção com massa maximiza glicogênio para o longão de sábado — reduz percepção de esforço nos km finais.",
      swaps:[{ l:"Opção B", type:"normal", items:["Frango: 150g","Arroz: 160g","Legumes"] },{ l:"Expert — Fígado 2x/sem", type:"expert", items:["Fígado bovino: 100–120g","Arroz: 150g","Folhas + limão"] },{ l:"Sexta · Pré-longão ★", type:"highlight", items:["Macarrão cozido: 200–220g","Carne vermelha magra: 130g","Molho de azeite + alho","Vegetais ao gosto","(carbo loading 12h antes do longão)"] }] },
  ],
  interval: [
    { slot:"pre", icon:"⚡", label:"Pré-treino",         time:"Antes do intervalado · manhã",   iron:false, warn:false,
      main:["Pão branco: 3 fatias","Mel: 20g","Banana: 1 unidade"],
      tip:"Meta: 60–70g carbo. HbA1c 5,5% confirma metabolismo de carbo excelente.",
      swaps:[{ l:"Opção B", type:"normal", items:["Tapioca: 80g","Mel: 20g","Banana"] },{ l:"Expert — +Beterraba", type:"expert", items:["Suco beterraba concentrado: 70–90ml","(90–120 min antes — separado do sólido)"] }] },
    { slot:"pos", icon:"🔄", label:"Pós-treino",         time:"Logo após",                      iron:false, warn:true,
      main:["Whey: 30g","Banana: 1 unidade","Aveia: 70g","Isotônico: 500ml"],
      tip:"Reposição de eletrólitos é prioritária após intervalado.",
      swaps:[{ l:"Opção B", type:"normal", items:["Iogurte: 170g","Granola: 60g","Fruta"] },{ l:"Opção C", type:"normal", items:["3 ovos","2 fatias pão + isotônico 500ml"] }] },
    { slot:"alm", icon:"☀️", label:"Almoço",             time:"Almoço",                         iron:true,  warn:false,
      main:["Carne vermelha: 150g","Arroz: 180g","Feijão: 120g","Legumes","Laranja: 1 unidade"],
      tip:"Laranja ou limão — potencializa absorção do ferro do feijão e da carne.",
      swaps:[{ l:"Proteína B", type:"normal", items:["Sardinha: 150g (ferro heme)"] },{ l:"Expert — Fígado", type:"expert", items:["Fígado bovino: 110g","Arroz: 180g","Feijão: 120g + limão"] }] },
    { slot:"lan", icon:"🍎", label:"Lanche",             time:"Tarde",                          iron:false, warn:false,
      main:["Tapioca: 70g","2 ovos mexidos","Fruta"],
      tip:null,
      swaps:[{ l:"Opção B", type:"normal", items:["Iogurte: 170g","Granola: 50g","Banana"] },{ l:"Opção C", type:"normal", items:["Pão integral: 2 fatias","Queijo branco: 40g","Fruta"] }] },
    { slot:"jan", icon:"🌙", label:"Jantar",             time:"Noite",                          iron:false, warn:false,
      main:["Peixe: 150g","Arroz: 150g","Vegetais"],
      tip:null,
      swaps:[{ l:"Opção B", type:"normal", items:["Frango: 150g","Batata-doce: 200g","Legumes"] },{ l:"Opção C", type:"normal", items:["Sardinha: 150g","Arroz: 150g","Espinafre + limão"] }] },
  ],
  strength: [
    { slot:"pre", icon:"🌅", label:"Pré-treino",           time:"Antes da musculação/bike",       iron:false, warn:false,
      main:["Banana: 1 unidade média (90–100g)","Mel: 15g"],
      tip:"Leve e rápido — ideal até 30 min antes do treino.",
      swaps:[{ l:"Opção B", type:"normal", items:["3–4 bolachas de arroz","Geleia: 15g"] },{ l:"Opção C", type:"normal", items:["1 fatia pão branco","Mel"] }] },
    { slot:"pos", icon:"🍳", label:"Café da manhã / Pós-treino", time:"Após a musculação",        iron:false, warn:false,
      main:["Ovos: 3 unidades","Aveia: 60g","Banana: 1 unidade","Morango: 100g"],
      tip:"Excelente para: recuperação muscular · glicogênio · proteína · saciedade.",
      swaps:[{ l:"Opção 2", type:"normal", items:["Iogurte grego: 170g","Granola: 50g","Banana: 1 unidade","Morangos: 100g"] },{ l:"Opção 3", type:"normal", items:["Tapioca: 70g","2 ovos","Queijo branco: 30–40g","Fruta"] }] },
    { slot:"alm", icon:"🍛", label:"Almoço",                time:"Almoço",                         iron:true,  warn:false,
      main:["Frango ou carne: 140–150g","Arroz: 160g","Lentilha: 120g","Vegetais: 150g","Folhas verdes","Limão espremido"],
      tip:"Lentilha + limão = ferro vegetal maximizado.",
      swaps:[{ l:"Proteína — Frango", type:"normal", items:["Frango: 140–150g"] },{ l:"Proteína — Patinho", type:"normal", items:["Patinho: 140–150g"] },{ l:"Proteína — Sardinha", type:"normal", items:["Sardinha: 150g (ferro heme)"] },{ l:"Proteína — Peixe", type:"normal", items:["Tilápia ou salmão: 150g"] },{ l:"Carbo — Batata inglesa", type:"normal", items:["Batata inglesa: 250g"] },{ l:"Carbo — Batata-doce", type:"normal", items:["Batata-doce: 220g"] },{ l:"Carbo — Macarrão", type:"normal", items:["Macarrão cozido: 180g"] }] },
    { slot:"lan", icon:"🍎", label:"Lanche da tarde",       time:"Tarde",                          iron:false, warn:false,
      main:["Iogurte: 170g","Granola: 40g","Fruta: 1 unidade","Castanhas: 15g"],
      tip:null,
      swaps:[{ l:"Opção 2", type:"normal", items:["Pão integral: 2 fatias","Queijo branco: 40g","Peito de peru ou frango"] },{ l:"Opção 3", type:"normal", items:["Tapioca: 70g","Pasta de amendoim: 15g","Banana"] }] },
    { slot:"jan", icon:"🍽️", label:"Jantar",               time:"Noite",                          iron:true,  warn:false,
      main:["Sardinha ou carne: 150g","Purê ou batata: 220g","Folhas verdes","Legumes: 150g"],
      tip:"Sardinha e fígado são as melhores opções para ferro heme.",
      swaps:[{ l:"Frango: 150g", type:"normal", items:["Frango: 150g"] },{ l:"Peixe: 150g", type:"normal", items:["Peixe: 150g"] },{ l:"Carbo — Arroz", type:"normal", items:["Arroz: 160g"] },{ l:"Expert — Fígado 2x/sem", type:"expert", items:["Fígado bovino: 110g","Batata: 200g","Espinafre + limão"] }] },
  ],
  long: [
    { slot:"pre", icon:"🏔️", label:"Pré-longão",        time:"2h antes de sair",               iron:false, warn:false,
      main:["Pão branco: 4 fatias","Mel ou geleia: 25g","Banana: 1 unidade","Aveia: 40g"],
      tip:"Meta: 70–100g carbo. Beterraba 90 min antes melhora economia de corrida — compensa Hb limítrofe.",
      swaps:[{ l:"Opção B", type:"normal", items:["Macarrão cozido: 200g","Azeite","Banana"] },{ l:"Expert — +Beterraba", type:"expert", items:["Suco beterraba concentrado: 70–90ml","(90–120 min antes — separado da refeição sólida)"] }] },
    { slot:"dur", icon:"▶️", label:"Durante",            time:"Em movimento",                   iron:false, warn:false,
      main:["Gel: 1 a cada 30–40 min","Isotônico: 500–750ml/hora","Eletrólitos conforme suor"],
      tip:"Meta: 60–90g carbo/hora. Com Hb 12,9 não há margem para hipoglicemia — fueling proativo.",
      swaps:[{ l:"Natural B", type:"normal", items:["Tâmara + isotônico"] },{ l:"Emergência", type:"normal", items:["Banana + água com sal"] }] },
    { slot:"pos", icon:"🔄", label:"Pós imediato",       time:"Assim que terminar",             iron:false, warn:true,
      main:["Whey: 35g","1 ovo cozido","Banana: 1 unidade","Isotônico: 500ml","Cereja azeda: 250ml"],
      tip:"35g whey + ovo = proteína máxima nessa janela crítica. Cereja azeda reduz DOMS e melhora o sono de recuperação.",
      swaps:[{ l:"Opção B", type:"normal", items:["Smoothie: whey 35g + banana + aveia + água de coco"] },{ l:"Sem whey", type:"normal", items:["Iogurte 170g + granola + banana + 1 ovo"] }] },
    { slot:"alm", icon:"☀️", label:"Almoço",             time:"Almoço · prioridade",            iron:true,  warn:false,
      main:["Carne vermelha: 150g","Arroz: 200g","Feijão: 120g","Legumes","Fruta cítrica"],
      tip:"Refeição mais calórica do dia — ferro + glicogênio + recuperação muscular.",
      swaps:[{ l:"Proteína B", type:"normal", items:["Salmão: 150g + limão (ômega-3 anti-inflamatório)"] },{ l:"Carbo B", type:"normal", items:["Batata inglesa: 300g"] }] },
    { slot:"jan", icon:"🌙", label:"Jantar",             time:"Noite",                          iron:false, warn:false,
      main:["Peixe ou salmão: 150g","Arroz ou batata: 180–220g","Vegetais"],
      tip:null,
      swaps:[{ l:"Opção B", type:"normal", items:["Frango: 150g","Macarrão: 180g","Legumes"] },{ l:"Opção C", type:"normal", items:["Omelete 3 ovos","Batata-doce: 180g","Salada"] }] },
  ],
  bike: [
    { slot:"pre", icon:"☕", label:"Café da manhã",      time:"Manhã · pré-bike",               iron:false, warn:false,
      main:["Aveia: 60g","Banana: 1 unidade","3 ovos"],
      tip:null,
      swaps:[{ l:"Opção B", type:"normal", items:["Iogurte grego: 170g","Granola: 50g","Kiwi: 1 unidade"] },{ l:"Opção C", type:"normal", items:["2 fatias pão + 2 ovos + banana"] }] },
    { slot:"dur", icon:"▶️", label:"Durante a bike",     time:"Em movimento",                   iron:false, warn:false,
      main:["Eletrólitos: conforme suor","Carboidrato leve (gel ou banana)","Água: 600–750ml/hora"],
      tip:"Goiânia — calor intenso. Não subestimar perdas de sódio e eletrólitos.",
      swaps:[{ l:"Natural B", type:"normal", items:["Tâmara + água com sal + eletrólito"] },{ l:"Bike > 90min", type:"normal", items:["Isotônico 500ml/hora"] }] },
    { slot:"alm", icon:"☀️", label:"Almoço",             time:"Almoço",                         iron:true,  warn:false,
      main:["Carne ou frango: 150g","Arroz: 160g","Feijão: 120g","Vegetais"],
      tip:"Refeição principal do dia — proteína + carbo para recuperação.",
      swaps:[{ l:"Proteína B", type:"normal", items:["Sardinha: 150g (ferro heme)"] },{ l:"Expert — Fígado", type:"expert", items:["Fígado bovino: 110g","Arroz: 160g + limão"] }] },
    { slot:"lan", icon:"🍎", label:"Lanche",             time:"Tarde",                          iron:false, warn:false,
      main:["Iogurte: 170g","Frutas variadas","Castanhas: 15g"],
      tip:null,
      swaps:[{ l:"Opção B", type:"normal", items:["Pão integral: 2 fatias","Queijo branco: 40g","Fruta"] },{ l:"Opção C", type:"normal", items:["Tapioca: 60g","1 ovo","Morango"] }] },
    { slot:"jan", icon:"🌙", label:"Jantar",             time:"Noite",                          iron:false, warn:false,
      main:["Sopa com proteína (frango ou peixe)","Legumes à vontade","Arroz: 100g (opcional)"],
      tip:"Domingo é recuperação ativa — jantar mais leve é adequado.",
      swaps:[{ l:"Opção B", type:"normal", items:["Peixe: 150g","Batata-doce: 180g","Salada"] },{ l:"Opção C", type:"normal", items:["Omelete 3 ovos","Legumes refogados"] }] },
  ],
};

const METRICS = [
  { label:"Ferritina",     val:"16,57",   sub:"ng/mL · meta ≥ 50",      cls:"alert" },
  { label:"Hemoglobina",   val:"12,9",    sub:"g/dL · baixa p/ atleta", cls:"warn"  },
  { label:"Vitamina D",    val:"45",      sub:"ng/mL · ideal 50–60",    cls:"warn"  },
  { label:"HDL",           val:"99",      sub:"mg/dL · excepcional",    cls:"good"  },
  { label:"Proteína leve", val:"105g",    sub:"Seg · Sex · Dom",        cls:""      },
  { label:"Proteína pes.", val:"115–125g",sub:"Qua · Sáb",              cls:""      },
];
const SUPPS = [
  { icon:"🌅", name:"Shot matinal",          time:"Ao acordar · pré-café",       desc:"Ativa o metabolismo. Não substituir por café puro com ferritina baixa." },
  { icon:"☕", name:"Supercoffee",            time:"20–30 min antes · após alimento", desc:"Pré-treino com cafeína. Tomar após alimento sólido — jejum + estimulante com ferritina baixa é desfavorável." },
  { icon:"💊", name:"Neutrofer (ferro)",      time:"21h–22h · com suco cítrico",  desc:"Longe de café, leite, whey e cálcio. Sempre com vitamina C. Melhor janela: antes de dormir." },
  { icon:"🥛", name:"Whey protein",           time:"Imediatamente pós-treino",    desc:"Pós-treino de musculação e bike. Cálcio do whey bloqueia ferro — mínimo 3h de distância do Neutrofer." },
  { icon:"☀️", name:"Vitamina D",             time:"1.500–2.000 UI/dia · jantar", desc:"Níveis caíram de 53 → 45 ng/mL. Para atletas, ideal 50–60. Tomar com refeição gordurosa." },
  { icon:"🌿", name:"Colágeno hidrolisado",   time:"30–60 min antes de dormir",   desc:"10g + 200mg vitamina C. No seu volume (50km/sem + bike + musculação), tendões sob alta carga." },
  { icon:"🫐", name:"Beterraba concentrada",  time:"90–120 min antes do treino intenso", desc:"70–90ml suco concentrado. Nitratos melhoram economia de corrida e compensam Hb limítrofe." },
  { icon:"🧂", name:"Sal marinho na água",    time:"Ao acordar · antes do shot",  desc:"Pitada de sal na primeira garrafinha. Goiânia: calor do cerrado amplifica perdas de sódio." },
  { icon:"🟡", name:"Cúrcuma + pimenta-do-reino", time:"No jantar · 3–4x/semana", desc:"½ colher chá de cúrcuma + pitada de pimenta. Piperina aumenta absorção da curcumina em até 20x." },
  { icon:"🍒", name:"Suco de cereja azeda",   time:"Pós-longão de sábado · com o whey", desc:"250ml tart cherry. Reduz DOMS, dano muscular e melhora sono de recuperação. Não interfere no ferro." },
];

// ─── SWAP TYPE STYLES ────────────────────────────────────────────────────────
const swapStyle = (type) => {
  if (type === "expert")    return { bg:"#E6F1FB", border:"#93c5fd", labelColor:"#0C447C", label:"⭐ Expert" };
  if (type === "highlight") return { bg:"#faf5ff", border:"#c084fc", labelColor:"#7e22ce", label:"★ Especial" };
  return { bg:"#f5f5f3", border:"#e0e0dc", labelColor:"#888", label:null };
};

// ─── TRAINING DASHBOARD ───────────────────────────────────────────────────────
function TrainingDashboard() {
  const [week, setWeek] = useState(0);
  const [selectedDay, setSelectedDay] = useState(null);
  const [done, setDone] = useState({});
  const [notes, setNotes] = useState({});
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("plan");

  useEffect(() => {
    (async () => {
      try { const d = await window.storage.get("naty_done"); if (d) setDone(JSON.parse(d.value)); } catch {}
      try { const n = await window.storage.get("naty_notes"); if (n) setNotes(JSON.parse(n.value)); } catch {}
    })();
  }, []);

  const saveData = useCallback(async (nd, nn) => {
    setSaving(true);
    try { await window.storage.set("naty_done", JSON.stringify(nd)); await window.storage.set("naty_notes", JSON.stringify(nn)); } catch {}
    setTimeout(() => setSaving(false), 800);
  }, []);

  const toggleDone = k => { const u = { ...done, [k]: !done[k] }; setDone(u); saveData(u, notes); };
  const updateNote = (k, v) => setNotes(p => ({ ...p, [k]: v }));
  const saveNote = () => saveData(done, notes);

  const cw = WEEKS[week];
  const completedCount = cw.days.filter((_, i) => done[`w${week}d${i}`]).length;
  const sw = selectedDay !== null ? cw.days[selectedDay] : null;
  const sk = selectedDay !== null ? `w${week}d${selectedDay}` : null;
  const meta = sw ? TYPE_META[sw.type] : null;

  const s = {
    card:  { background:"#f5f5f3", borderRadius:12, padding:"10px 14px" },
    border:{ border:"0.5px solid #e0e0dc", borderRadius:12 },
    label: { fontSize:10, fontWeight:600, color:"#888", textTransform:"uppercase", letterSpacing:"0.07em", margin:"0 0 3px" },
    pill:  (bg, color) => ({ fontSize:11, fontWeight:500, padding:"2px 9px", borderRadius:99, background:bg, color }),
    tab:   active => ({ background:"none", border:"none", borderBottom: active ? "2px solid #1a1a1a" : "2px solid transparent", padding:"8px 14px", cursor:"pointer", fontSize:13, fontWeight: active ? 600 : 400, color: active ? "#1a1a1a" : "#888", marginBottom:-1 }),
    btn:   active => ({ padding:"6px 14px", borderRadius:8, cursor:"pointer", fontSize:13, fontWeight:500, border: active ? "1.5px solid #1a1a1a" : "0.5px solid #ddd", background: active ? "#1a1a1a" : "#fff", color: active ? "#fff" : "#1a1a1a" }),
  };

  return (
    <div style={{ fontFamily:"system-ui,sans-serif", color:"#1a1a1a" }}>
      <div style={{ marginBottom:"1.25rem" }}>
        <p style={{ ...s.label, margin:"0 0 4px" }}>Plano de Treinamento · Maio 2026</p>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
          <div>
            <h2 style={{ fontSize:20, fontWeight:600, margin:"0 0 3px" }}>🏆 Maratona de Valência · 06/12/2026</h2>
            <p style={{ fontSize:13, color:"#666", margin:0 }}>Meta Sub-3h · Pace 4:15/km</p>
          </div>
          <div style={{ fontSize:12, color: saving ? "#3B6D11" : "#bbb", fontWeight:500 }}>{saving ? "✓ salvo" : "●"}</div>
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:"1.25rem" }}>
        {PRS.map(pr => (
          <div key={pr.label} style={s.card}>
            <p style={s.label}>{pr.label}</p>
            <p style={{ fontSize:15, fontWeight:600, margin:"0 0 1px" }}>{pr.value}</p>
            <p style={{ fontSize:11, color:"#999", margin:0 }}>{pr.sub}</p>
          </div>
        ))}
      </div>
      <div style={{ display:"flex", gap:2, marginBottom:"1rem", borderBottom:"0.5px solid #e8e8e4" }}>
        <button style={s.tab(activeTab==="plan")}  onClick={() => setActiveTab("plan")}>📅 Plano</button>
        <button style={s.tab(activeTab==="zones")} onClick={() => setActiveTab("zones")}>❤️ Zonas de FC</button>
      </div>
      {activeTab === "plan" && (<>
        <div style={{ display:"flex", gap:8, marginBottom:"1rem", alignItems:"center", flexWrap:"wrap" }}>
          {WEEKS.map((w, i) => <button key={i} style={s.btn(week===i)} onClick={() => { setWeek(i); setSelectedDay(null); }}>{w.label} · {w.dates}</button>)}
          <span style={{ fontSize:12, color:"#888", marginLeft:"auto" }}>✓ {completedCount}/7</span>
        </div>
        <div style={{ ...s.card, marginBottom:"0.75rem", display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
          <span style={{ fontSize:13, color:"#555" }}>🎯 {cw.theme}</span>
          <span style={{ marginLeft:"auto", fontSize:12, color:"#888" }}>~{cw.runKm}km · ~{cw.bikeMin}min bike</span>
        </div>
        <div style={{ height:4, background:"#eee", borderRadius:99, marginBottom:"1rem", overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${(completedCount/7)*100}%`, background:"#3B6D11", borderRadius:99, transition:"width 0.4s" }} />
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:6, marginBottom:"1.25rem" }}>
          {cw.days.map((day, i) => {
            const m = TYPE_META[day.type]; const k = `w${week}d${i}`; const isSel = selectedDay===i; const isDone = done[k];
            return (
              <button key={i} onClick={() => setSelectedDay(selectedDay===i ? null : i)} style={{ background: isSel ? "#1a1a1a" : "#fff", border: isSel ? "1.5px solid #1a1a1a" : "0.5px solid #e0e0dc", borderRadius:10, padding:"10px 4px", cursor:"pointer", textAlign:"center", position:"relative" }}>
                {isDone && <div style={{ position:"absolute", top:5, right:5, width:14, height:14, borderRadius:"50%", background:"#3B6D11", display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, color:"#fff" }}>✓</div>}
                <p style={{ fontSize:10, fontWeight:600, margin:"0 0 5px", color: isSel ? "rgba(255,255,255,0.7)" : "#888" }}>{day.abbr}</p>
                <div style={{ width:30, height:30, borderRadius:"50%", background: isSel ? "rgba(255,255,255,0.15)" : m.bg, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 5px", fontSize:15 }}>{m.icon}</div>
                <p style={{ fontSize:10, fontWeight:500, margin:"0 0 1px", color: isSel ? "#fff" : "#1a1a1a", lineHeight:1.2 }}>{day.date}</p>
                <p style={{ fontSize:9, margin:0, color: isSel ? "rgba(255,255,255,0.6)" : "#999" }}>{day.vol}</p>
              </button>
            );
          })}
        </div>
        {sw ? (
          <div style={{ ...s.border, overflow:"hidden", marginBottom:"1rem" }}>
            <div style={{ padding:"14px 16px", borderBottom:"0.5px solid #e8e8e4", display:"flex", alignItems:"center", gap:12, flexWrap:"wrap", background: meta.bg }}>
              <div style={{ width:44, height:44, borderRadius:"50%", background:"rgba(255,255,255,0.6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>{meta.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3, flexWrap:"wrap" }}>
                  <span style={s.pill(meta.bg, meta.text)}>{meta.label}</span>
                  <span style={{ fontSize:12, color:"#666" }}>{sw.date} · {sw.abbr}</span>
                </div>
                <p style={{ fontSize:15, fontWeight:600, margin:0, color: meta.text }}>{sw.title}</p>
              </div>
              <div style={{ textAlign:"right" }}>
                <p style={{ fontSize:14, fontWeight:600, margin:"0 0 2px" }}>{sw.vol}</p>
                <p style={{ fontSize:12, color:"#666", margin:0 }}>RPE {sw.rpe}</p>
              </div>
            </div>
            <div style={{ padding:"14px 16px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:14 }}>
                <span style={{ fontSize:12 }}>❤️</span>
                <span style={{ fontSize:12, color:"#555", fontWeight:500 }}>{sw.zone}</span>
              </div>
              <div style={{ marginBottom:14 }}>
                <p style={s.label}>Estrutura do treino</p>
                <div style={{ ...s.card, padding:"12px 14px" }}>
                  {sw.structure.split("\n").map((line, i) => (
                    <p key={i} style={{ fontSize:13, margin:"0 0 2px", lineHeight:1.7, color: line.startsWith("—") ? "#999" : "#1a1a1a", fontFamily: line.startsWith("—") ? "monospace" : "inherit" }}>{line}</p>
                  ))}
                </div>
              </div>
              <div style={{ borderLeft:"3px solid #e0e0dc", paddingLeft:12, marginBottom:14 }}>
                <p style={{ fontSize:11, fontWeight:600, color:"#888", margin:"0 0 4px" }}>💡 Dica da treinadora</p>
                <p style={{ fontSize:13, color:"#333", margin:0, lineHeight:1.6 }}>{sw.tip}</p>
              </div>
              <div style={{ marginBottom:14 }}>
                <p style={s.label}>✏️ Observações do treino</p>
                <textarea placeholder="Como foi? Pace real, FC, como se sentiu..." value={notes[sk] || ""} onChange={e => updateNote(sk, e.target.value)} onBlur={saveNote} rows={3}
                  style={{ width:"100%", resize:"vertical", fontSize:13, padding:"10px 12px", borderRadius:10, border:"0.5px solid #e0e0dc", background:"#fff", color:"#1a1a1a", boxSizing:"border-box", lineHeight:1.6, fontFamily:"inherit" }} />
              </div>
              <button onClick={() => toggleDone(sk)} style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 16px", borderRadius:10, cursor:"pointer", fontSize:13, fontWeight:600, width:"100%", justifyContent:"center", border: done[sk] ? "1.5px solid #3B6D11" : "0.5px solid #ddd", background: done[sk] ? "#EAF3DE" : "#fff", color: done[sk] ? "#27500A" : "#555" }}>
                {done[sk] ? "✓ Treino concluído" : "○ Marcar como concluído"}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign:"center", padding:"2rem 0", color:"#ccc", fontSize:13 }}>
            <div style={{ fontSize:28, marginBottom:8 }}>👆</div>Selecione um dia para ver os detalhes
          </div>
        )}
      </>)}
      {activeTab === "zones" && (
        <div>
          <p style={{ fontSize:13, color:"#666", margin:"0 0 1rem" }}>Zonas baseadas no Teste de Esforço · 05/05/2026 · Performance Cardio · Goiânia</p>
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:"1.5rem" }}>
            {ZONES.map(z => (
              <div key={z.id} style={{ display:"grid", gridTemplateColumns:"76px 1fr 1fr 1fr 1fr", border:"0.5px solid #e0e0dc", borderRadius:10, overflow:"hidden" }}>
                <div style={{ background:z.color, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"10px 6px" }}>
                  <span style={{ fontSize:13, fontWeight:700, color:"#fff" }}>{z.id}</span>
                  <span style={{ fontSize:9, color:"rgba(255,255,255,0.85)", textAlign:"center", lineHeight:1.3, marginTop:3 }}>{z.name}</span>
                </div>
                {[["FC",z.fc,"❤️"],["Pace",z.pace,"🏃"],["% VO₂",z.pct,"🫁"],["Dia",z.day,"📅"]].map(([lbl,val,ico]) => (
                  <div key={lbl} style={{ padding:"8px 10px", borderLeft:"0.5px solid #e8e8e4" }}>
                    <p style={{ fontSize:10, fontWeight:600, color:"#888", textTransform:"uppercase", letterSpacing:".07em", margin:"0 0 3px" }}>{ico} {lbl}</p>
                    <p style={{ fontSize:12, fontWeight:600, margin:0 }}>{val}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ background:"#f5f5f3", borderRadius:12, padding:"14px 16px" }}>
            <p style={{ fontSize:13, fontWeight:600, margin:"0 0 12px" }}>Dados do Exame</p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:10 }}>
              {[["VO₂máx","51,40 ml/kg.min"],["Aptidão (AHA)","Excelente"],["FC Máx Real","160 bpm"],["FC Máx Prevista","181 bpm"],["VT1 · FC","117 bpm · 7,9 km/h"],["VT2 · FC","150 bpm · 13,4 km/h"],["Pot. máx relativa","8,97 W/kg"],["Arritmias","Ausentes"]].map(([k,v]) => (
                <div key={k}><p style={{ fontSize:11, color:"#888", margin:"0 0 2px" }}>{k}</p><p style={{ fontSize:13, fontWeight:600, margin:0 }}>{v}</p></div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── NUTRITION DASHBOARD ──────────────────────────────────────────────────────
function NutritionDashboard() {
  const [dayIdx, setDayIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("plano");
  const [openSwaps, setOpenSwaps] = useState({});

  const day = NUTRI_DAYS[dayIdx];
  const meals = MEALS_BY_DAY[day.id] || [];
  const mcColor = cls => cls==="alert" ? "#dc2626" : cls==="warn" ? "#d97706" : cls==="good" ? "#16a34a" : "#1a1a1a";

  const s = {
    label: { fontSize:10, fontWeight:600, color:"#888", textTransform:"uppercase", letterSpacing:"0.07em", margin:"0 0 3px" },
    card:  { background:"#f5f5f3", borderRadius:12, padding:"10px 14px" },
    tab:   active => ({ background:"none", border:"none", borderBottom: active ? "2px solid #1a1a1a" : "2px solid transparent", padding:"8px 11px", cursor:"pointer", fontSize:12, fontWeight: active ? 600 : 400, color: active ? "#1a1a1a" : "#888", marginBottom:-1 }),
    dtBtn: active => ({ padding:"5px 10px", border: active ? "1.5px solid #1a1a1a" : "0.5px solid #ddd", borderRadius:8, fontSize:11, cursor:"pointer", background: active ? "#1a1a1a" : "#fff", color: active ? "#fff" : "#555", fontWeight: active ? 600 : 400 }),
  };

  const slotBg    = { pre:"#EAF3DE", pos:"#E6F1FB", alm:"#FAEEDA", lan:"#F1EFE8", jan:"#ede9fe", dur:"#fce7f3" };
  const slotColor = { pre:"#27500A", pos:"#0C447C", alm:"#633806", lan:"#444441", jan:"#6d28d9", dur:"#be185d" };

  const toggleSwap = key => setOpenSwaps(p => ({ ...p, [key]: !p[key] }));

  return (
    <div style={{ fontFamily:"system-ui,sans-serif", color:"#1a1a1a" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:"1.25rem", paddingBottom:"1rem", borderBottom:"0.5px solid #e8e8e4" }}>
        <div style={{ width:40, height:40, borderRadius:"50%", background:"#E6F1FB", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:600, fontSize:13, color:"#0C447C", flexShrink:0 }}>NG</div>
        <div style={{ flex:1 }}>
          <p style={{ fontSize:15, fontWeight:500, margin:"0 0 2px" }}>Nathalya Guimarães Gobbo</p>
          <p style={{ fontSize:11, color:"#888", margin:0 }}>39 anos · 57 kg · 1,65 m · ~50km/sem</p>
        </div>
        <div style={{ fontSize:11, padding:"4px 9px", borderRadius:8, background:"#fef2f2", color:"#dc2626", fontWeight:600 }}>⚠️ Ferritina: 16,57</div>
      </div>

      {/* Metrics */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))", gap:8, marginBottom:"1.25rem" }}>
        {METRICS.map(m => (
          <div key={m.label} style={s.card}>
            <p style={s.label}>{m.label}</p>
            <p style={{ fontSize:16, fontWeight:500, margin:"0 0 2px", color: mcColor(m.cls) }}>{m.val}</p>
            <p style={{ fontSize:10, color:"#888", margin:0 }}>{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:2, marginBottom:"1.25rem", borderBottom:"0.5px solid #e8e8e4" }}>
        {[["plano","📅 Plano"],["supp","💊 Suplementação"]].map(([id,label]) => (
          <button key={id} style={s.tab(activeTab===id)} onClick={() => setActiveTab(id)}>{label}</button>
        ))}
      </div>

      {activeTab === "plano" && (<>
        {/* Day selector */}
        <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:"1rem" }}>
          {NUTRI_DAYS.map((d, i) => (
            <button key={d.id} style={s.dtBtn(dayIdx===i)} onClick={() => { setDayIdx(i); setOpenSwaps({}); }}>{d.label}</button>
          ))}
        </div>

        {/* Macros */}
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:"1rem" }}>
          {[["Carbo", day.macros.carb],["Proteína", day.macros.prot],["Foco", day.macros.focus]].map(([k,v]) => (
            <div key={k} style={{ fontSize:11, padding:"3px 9px", borderRadius:8, background:"#f5f5f3", color:"#555" }}>
              <b style={{ color:"#1a1a1a", fontWeight:600 }}>{k}:</b> {v}
            </div>
          ))}
        </div>

        {/* Meals */}
        {meals.map((meal, mi) => {
          const swapKey = `${dayIdx}-${mi}`;
          const isOpen = !!openSwaps[swapKey];
          const bg = slotBg[meal.slot] || "#f5f5f3";
          return (
            <div key={mi} style={{ border:"0.5px solid #e0e0dc", borderRadius:12, marginBottom:10, overflow:"hidden" }}>
              {/* Meal header */}
              <div style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"12px 14px" }}>
                <div style={{ width:32, height:32, borderRadius:"50%", background:bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:15, marginTop:2 }}>{meal.icon}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:10, color:"#888", margin:"0 0 1px" }}>{meal.time}</p>
                  <p style={{ fontSize:13, fontWeight:600, margin:"0 0 4px" }}>{meal.label}</p>
                  <p style={{ fontSize:12, color:"#333", margin:"0 0 6px", lineHeight:1.6 }}>{meal.main.join(" · ")}</p>
                  <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                    {meal.iron && <span style={{ fontSize:10, padding:"2px 7px", borderRadius:6, background:"#EAF3DE", color:"#27500A" }}>🌿 Rico em ferro</span>}
                    {meal.warn && <span style={{ fontSize:10, padding:"2px 7px", borderRadius:6, background:"#FAEEDA", color:"#854F0B" }}>⚠️ Neutrofer longe</span>}
                  </div>
                </div>
                {/* Toggle button */}
                <button onClick={() => toggleSwap(swapKey)}
                  style={{ fontSize:11, padding:"4px 10px", border:"0.5px solid #ddd", borderRadius:8, cursor:"pointer", background: isOpen ? "#1a1a1a" : "transparent", color: isOpen ? "#fff" : "#666", flexShrink:0, marginTop:2, whiteSpace:"nowrap" }}>
                  {isOpen ? "▲ fechar" : "🔄 trocas"}
                </button>
              </div>

              {/* Swaps panel */}
              {isOpen && (
                <div style={{ borderTop:"0.5px solid #e8e8e4", background:"#fafaf9", padding:"12px 14px" }}>
                  <p style={{ fontSize:10, fontWeight:600, color:"#888", textTransform:"uppercase", letterSpacing:".07em", margin:"0 0 8px" }}>Opções de troca</p>
                  <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
                    {meal.swaps.map((swap, si) => {
                      const st = swapStyle(swap.type);
                      return (
                        <div key={si} style={{ background:st.bg, border:`0.5px solid ${st.border}`, borderRadius:9, padding:"9px 12px" }}>
                          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:3 }}>
                            {st.label && <span style={{ fontSize:10, padding:"1px 6px", borderRadius:4, background:"rgba(255,255,255,0.7)", color:st.labelColor, fontWeight:600 }}>{st.label}</span>}
                            <span style={{ fontSize:11, fontWeight:600, color:st.labelColor }}>{swap.l}</span>
                          </div>
                          <p style={{ fontSize:12, color:"#333", margin:0, lineHeight:1.6 }}>{swap.items.join(" · ")}</p>
                        </div>
                      );
                    })}
                  </div>
                  {/* Tip */}
                  {meal.tip && (
                    <div style={{ marginTop:10, borderLeft:"3px solid #c7d2fe", paddingLeft:10, display:"flex", gap:8, alignItems:"flex-start" }}>
                      <span style={{ fontSize:14, flexShrink:0 }}>ℹ️</span>
                      <p style={{ fontSize:12, color:"#444", margin:0, lineHeight:1.6 }}>{meal.tip}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </>)}

      {activeTab === "supp" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:10 }}>
          {SUPPS.map(s2 => (
            <div key={s2.name} style={{ border:"0.5px solid #e0e0dc", borderRadius:12, padding:"12px" }}>
              <p style={{ fontSize:13, fontWeight:500, margin:"0 0 4px", display:"flex", alignItems:"center", gap:6 }}>
                <span>{s2.icon}</span>{s2.name}
              </p>
              <p style={{ fontSize:11, color:"#666", lineHeight:1.5, margin:"0 0 6px" }}>{s2.desc}</p>
              <p style={{ fontSize:11, color:"#888", display:"flex", alignItems:"center", gap:4, margin:0 }}>🕐 {s2.time}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── HUB ─────────────────────────────────────────────────────────────────────
export default function NatalyaHub() {
  const [active, setActive] = useState("home");

  const navStyle = sel => ({
    flex:1, padding:"12px 8px", background:"none", border:"none", cursor:"pointer",
    display:"flex", flexDirection:"column", alignItems:"center", gap:4,
    borderTop: sel ? "2px solid #1a1a1a" : "2px solid transparent",
    color: sel ? "#1a1a1a" : "#aaa",
  });

  return (
    <div style={{ fontFamily:"system-ui,sans-serif", color:"#1a1a1a", maxWidth:700, margin:"0 auto", paddingBottom:70 }}>
      {/* Top bar */}
      <div style={{ position:"sticky", top:0, background:"#fff", borderBottom:"0.5px solid #e8e8e4", zIndex:50, padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <p style={{ fontSize:16, fontWeight:600, margin:0 }}>Nathalya Gobbo</p>
          <p style={{ fontSize:11, color:"#888", margin:0 }}>
            {active==="home" && "Visão geral"}
            {active==="training" && "📅 Plano de Treino"}
            {active==="nutri" && "🥗 Nutrição"}
          </p>
        </div>
        <div style={{ fontSize:12, color:"#888", background:"#f5f5f3", padding:"4px 10px", borderRadius:20 }}>🏆 Sub-3h · Valência</div>
      </div>

      <div style={{ padding:"16px" }}>
        {/* HOME */}
        {active === "home" && (
          <div>
            <div style={{ background:"#1a1a1a", borderRadius:16, padding:"20px", marginBottom:16, color:"#fff" }}>
              <p style={{ fontSize:11, color:"#888", margin:"0 0 4px", textTransform:"uppercase", letterSpacing:".07em" }}>Maratona de Valência</p>
              <p style={{ fontSize:28, fontWeight:700, margin:"0 0 2px" }}>06 · Dezembro · 2026</p>
              <p style={{ fontSize:13, color:"#aaa", margin:0 }}>Meta Sub-3h · Pace 4:15/km</p>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
              {[
                { bg:"#EAF3DE", tc:"#3B6D11", vc:"#27500A", label:"Melhor Maratona", val:"3:07:21", sub:"01/03/2026" },
                { bg:"#fef2f2", tc:"#dc2626", vc:"#dc2626", label:"Ferritina atual",  val:"16,57",  sub:"Meta ≥ 50 ng/mL" },
                { bg:"#E6F1FB", tc:"#185FA5", vc:"#0C447C", label:"VO₂máx",          val:"51,40",  sub:"ml/kg.min · Excelente" },
                { bg:"#FAEEDA", tc:"#BA7517", vc:"#854F0B", label:"Meia Maratona",   val:"1:29:20",sub:"29/03/2025" },
              ].map(c => (
                <div key={c.label} style={{ background:c.bg, borderRadius:14, padding:"16px" }}>
                  <p style={{ fontSize:11, color:c.tc, fontWeight:600, margin:"0 0 6px", textTransform:"uppercase", letterSpacing:".06em" }}>{c.label}</p>
                  <p style={{ fontSize:26, fontWeight:700, color:c.vc, margin:"0 0 2px" }}>{c.val}</p>
                  <p style={{ fontSize:11, color:c.tc, margin:0 }}>{c.sub}</p>
                </div>
              ))}
            </div>
            <p style={{ fontSize:11, fontWeight:600, color:"#888", textTransform:"uppercase", letterSpacing:".07em", margin:"0 0 8px" }}>Alertas ativos</p>
            {[
              { color:"#fef2f2", border:"#fca5a5", icon:"🔴", title:"Ferritina crítica",     desc:"16,57 ng/mL — meta mínima para atleta é 50. Neutrofer diário às 21h." },
              { color:"#fff7ed", border:"#fdba74", icon:"🟡", title:"Hemoglobina limítrofe", desc:"12,9 g/dL — borderline para intensidade de treino. Monitorar." },
              { color:"#fff7ed", border:"#fdba74", icon:"🟡", title:"Vitamina D caindo",     desc:"45 ng/mL (era 53). Suplementar 1.500–2.000 UI/dia com jantar." },
            ].map((a,i) => (
              <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"10px 12px", background:a.color, border:`0.5px solid ${a.border}`, borderRadius:10, marginBottom:8 }}>
                <span>{a.icon}</span>
                <div>
                  <p style={{ fontSize:13, fontWeight:600, margin:"0 0 2px" }}>{a.title}</p>
                  <p style={{ fontSize:12, color:"#555", margin:0, lineHeight:1.5 }}>{a.desc}</p>
                </div>
              </div>
            ))}
            <p style={{ fontSize:11, fontWeight:600, color:"#888", textTransform:"uppercase", letterSpacing:".07em", margin:"16px 0 8px" }}>Acesso rápido</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <button onClick={() => setActive("training")} style={{ background:"#1a1a1a", border:"none", borderRadius:14, padding:"16px", cursor:"pointer", textAlign:"left", color:"#fff" }}>
                <div style={{ fontSize:24, marginBottom:8 }}>📅</div>
                <p style={{ fontSize:14, fontWeight:600, margin:"0 0 2px" }}>Treino de hoje</p>
                <p style={{ fontSize:12, color:"#aaa", margin:0 }}>Ver plano semanal</p>
              </button>
              <button onClick={() => setActive("nutri")} style={{ background:"#f5f5f3", border:"0.5px solid #e0e0dc", borderRadius:14, padding:"16px", cursor:"pointer", textAlign:"left", color:"#1a1a1a" }}>
                <div style={{ fontSize:24, marginBottom:8 }}>🥗</div>
                <p style={{ fontSize:14, fontWeight:600, margin:"0 0 2px" }}>Nutrição</p>
                <p style={{ fontSize:12, color:"#888", margin:0 }}>Plano + trocas por dia</p>
              </button>
            </div>
          </div>
        )}
        {active === "training" && <TrainingDashboard />}
        {active === "nutri"    && <NutritionDashboard />}
      </div>

      {/* Bottom nav */}
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"#fff", borderTop:"0.5px solid #e8e8e4", display:"flex", zIndex:100, maxWidth:700, margin:"0 auto" }}>
        {[{ id:"home", icon:"🏠", label:"Início" },{ id:"training", icon:"📅", label:"Treino" },{ id:"nutri", icon:"🥗", label:"Nutrição" }].map(n => (
          <button key={n.id} style={navStyle(active===n.id)} onClick={() => setActive(n.id)}>
            <span style={{ fontSize:20 }}>{n.icon}</span>
            <span style={{ fontSize:10, fontWeight: active===n.id ? 600 : 400 }}>{n.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
