import prisma from "../src/lib/prisma.js";

const categories = [
  { name: "Fixação e Elementos de Máquinas", slug: "fixacao-elementos-maquinas" },
  { name: "Segurança do Trabalho", slug: "seguranca-do-trabalho" },
  { name: "Lubrificantes e Fluidos Industriais", slug: "lubrificantes-fluidos-industriais" },
  { name: "Ferramentas Manuais e Elétricas", slug: "ferramentas-manuais-eletricas" },
  { name: "Vedação, Mangueiras e Conexões", slug: "vedacao-mangueiras-conexoes" },
  { name: "Elétrica e Automação Industrial", slug: "eletrica-automacao-industrial" }
];

const brands = [
  { name: "ForjaTech", slug: "forjatech" },
  { name: "SafeGrip Pro", slug: "safegrip-pro" },
  { name: "LubriMax", slug: "lubrimax" },
  { name: "TorkPro", slug: "torkpro" },
  { name: "HidroSel", slug: "hidrosel" },
  { name: "VoltLine", slug: "voltline" }
];

const products = [
  ["Parafuso Sextavado Inox A2 M8x40", "NV-FIX-001", "Fixação e Elementos de Máquinas", "ForjaTech", "Parafuso sextavado em aço inoxidável para fixação estrutural.", "Parafuso sextavado em aço inoxidável A2, rosca métrica M8, indicado para fixação estrutural e montagem de equipamentos em ambientes com exposição à umidade e corrosão.", "FIX", ["Rosca M8 x 40mm", "Aço inoxidável A2", "Cabeça sextavada", "Acabamento natural"], "Peça", "Caixa com 200 peças", "Pedido mínimo: 1 caixa (200 peças)", "Disponível para cotação"],
  ["Porca Sextavada Inox M8", "NV-FIX-002", "Fixação e Elementos de Máquinas", "ForjaTech", "Porca sextavada inox para conjuntos parafusados.", "Porca sextavada em aço inoxidável, rosca M8, compatível com parafusos métricos padrão para montagens industriais e estruturas metálicas.", "FIX", ["Rosca M8", "Aço inoxidável", "Sextavada padrão DIN 934", "Uso estrutural e mecânico"], "Peça", "Caixa com 500 peças", "Pedido mínimo: 1 caixa (500 peças)", "Disponível para cotação"],
  ["Arruela de Pressão Zincada M10", "NV-FIX-003", "Fixação e Elementos de Máquinas", "ForjaTech", "Arruela de pressão para travamento de conjuntos parafusados.", "Arruela de pressão zincada, indicada para evitar afrouxamento de parafusos em equipamentos sujeitos a vibração contínua.", "FIX", ["Diâmetro M10", "Aço zincado", "Formato de mola", "Padrão DIN 127"], "Peça", "Pacote com 1.000 peças", "Pedido mínimo: 1 pacote", "Disponível para cotação"],
  ["Chumbador Parabolt 3/8\"", "NV-FIX-004", "Fixação e Elementos de Máquinas", "ForjaTech", "Chumbador de expansão para fixação em concreto.", "Chumbador tipo parabolt para fixação de estruturas, bases de máquinas e equipamentos diretamente em concreto e alvenaria estrutural.", "FIX", ["Bitola 3/8\"", "Aço carbono zincado", "Expansão mecânica", "Uso em concreto estrutural"], "Peça", "Caixa com 50 peças", "Pedido mínimo: 1 caixa", "Sob consulta"],
  ["Luva de Segurança Nitrílica Anticorte", "NV-EPI-005", "Segurança do Trabalho", "SafeGrip Pro", "Luva de proteção nitrílica com resistência a corte.", "Luva de segurança com revestimento nitrílico e forro anticorte, indicada para manuseio de peças metálicas, montagem e manutenção industrial.", "EPI", ["Revestimento nitrílico", "Forro anticorte nível B", "Punho elástico", "Tamanhos P, M, G e GG"], "Par", "Caixa com 12 pares", "Pedido mínimo: 1 caixa", "Disponível para cotação"],
  ["Capacete de Segurança Classe B", "NV-EPI-006", "Segurança do Trabalho", "SafeGrip Pro", "Capacete com carneira ajustável para ambientes industriais.", "Capacete de segurança classe B com carneira ajustável tipo catraca, indicado para operação em fábricas, canteiros de obra e áreas de manutenção.", "EPI", ["Classe B (baixa tensão)", "Carneira tipo catraca", "Aba frontal", "CA vigente"], "Unidade", "Unidade individual", "Pedido mínimo: 5 unidades", "Disponível para cotação"],
  ["Óculos de Proteção Antiembaçante", "NV-EPI-007", "Segurança do Trabalho", "SafeGrip Pro", "Óculos de proteção com tratamento antiembaçante.", "Óculos de segurança com lente em policarbonato e tratamento antiembaçante, indicado para operações com geração de partículas e ambientes com variação térmica.", "EPI", ["Lente em policarbonato", "Tratamento antiembaçante", "Proteção lateral integrada", "Hastes ajustáveis"], "Unidade", "Caixa com 20 unidades", "Pedido mínimo: 1 caixa", "Sob consulta"],
  ["Protetor Auricular Tipo Concha", "NV-EPI-008", "Segurança do Trabalho", "SafeGrip Pro", "Abafador de ruído para áreas de alta intensidade sonora.", "Protetor auricular tipo concha com haste ajustável, indicado para operação em áreas com ruído elevado, como linhas de produção e oficinas mecânicas.", "EPI", ["Atenuação NRR 25dB", "Haste ajustável", "Almofadas em espuma", "CA vigente"], "Par", "Caixa com 10 pares", "Pedido mínimo: 1 caixa", "Disponível para cotação"],
  ["Óleo Lubrificante Industrial ISO 68", "NV-LUB-009", "Lubrificantes e Fluidos Industriais", "LubriMax", "Óleo hidráulico e de circulação para máquinas industriais.", "Óleo lubrificante industrial ISO 68, formulado para sistemas hidráulicos e de circulação, com boa estabilidade térmica e proteção contra desgaste.", "LUB", ["Viscosidade ISO 68", "Aditivo antidesgaste", "Uso em sistemas hidráulicos", "Boa estabilidade térmica"], "Litro", "Balde de 18 litros", "Pedido mínimo: 1 balde", "Disponível para cotação"],
  ["Graxa Multiuso à Base de Lítio", "NV-LUB-010", "Lubrificantes e Fluidos Industriais", "LubriMax", "Graxa lubrificante para rolamentos e componentes móveis.", "Graxa multiuso à base de lítio, indicada para lubrificação de rolamentos, mancais e componentes móveis em equipamentos industriais.", "LUB", ["Base de lítio", "Consistência NLGI 2", "Boa resistência à água", "Uso geral industrial"], "Kg", "Balde de 15 kg", "Pedido mínimo: 1 balde", "Sob consulta"],
  ["Desengripante Industrial Spray", "NV-LUB-011", "Lubrificantes e Fluidos Industriais", "LubriMax", "Spray desengripante para peças metálicas e roscas travadas.", "Desengripante industrial em spray, com ação penetrante para liberação de roscas oxidadas e componentes metálicos travados.", "LUB", ["Frasco 300 ml", "Ação penetrante rápida", "Proteção contra corrosão", "Aplicação com canudo direcional"], "Unidade", "Caixa com 12 frascos de 300 ml", "Pedido mínimo: 1 caixa", "Disponível para cotação"],
  ["Fluido de Corte Solúvel", "NV-LUB-012", "Lubrificantes e Fluidos Industriais", "LubriMax", "Fluido de corte para usinagem e refrigeração de ferramentas.", "Fluido de corte solúvel em água, indicado para refrigeração e lubrificação em processos de usinagem, corte e furação industrial.", "LUB", ["Solúvel em água", "Ação lubrirrefrigerante", "Uso em tornos e fresas", "Proteção antioxidante"], "Litro", "Galão de 20 litros", "Pedido mínimo: 1 galão", "Disponível para cotação"],
  ["Chave Combinada Cromo-Vanádio 1/2\"", "NV-FER-013", "Ferramentas Manuais e Elétricas", "TorkPro", "Chave combinada para montagem e manutenção mecânica.", "Chave combinada em aço cromo-vanádio, com boca e estrela na mesma ferramenta, indicada para montagem e manutenção de equipamentos industriais.", "FER", ["Bitola 1/2\"", "Aço cromo-vanádio", "Boca e estrela", "Acabamento cromado"], "Unidade", "Unidade individual", "Pedido mínimo: 1 unidade", "Disponível para cotação"],
  ["Furadeira de Impacto 1/2\" 750W", "NV-FER-014", "Ferramentas Manuais e Elétricas", "TorkPro", "Furadeira de impacto para uso profissional intensivo.", "Furadeira de impacto com motor de 750W, mandril de 1/2\" e seletor de velocidade, indicada para perfuração em concreto, madeira e metal em uso profissional.", "FER", ["Potência 750W", "Mandril 1/2\"", "Função impacto", "Velocidade variável"], "Unidade", "Maleta individual", "Pedido mínimo: 1 unidade", "Sob consulta"],
  ["Esmerilhadeira Angular 4.1/2\" 850W", "NV-FER-015", "Ferramentas Manuais e Elétricas", "TorkPro", "Esmerilhadeira angular para corte e desbaste industrial.", "Esmerilhadeira angular com motor de 850W, indicada para corte, desbaste e acabamento de peças metálicas em rotinas de manutenção e produção.", "FER", ["Potência 850W", "Disco 4.1/2\"", "Proteção de segurança regulável", "Empunhadura antivibração"], "Unidade", "Caixa individual", "Pedido mínimo: 1 unidade", "Disponível para cotação"],
  ["Torquímetro Estalo 1/2\" 40-200Nm", "NV-FER-016", "Ferramentas Manuais e Elétricas", "TorkPro", "Torquímetro para aperto controlado em montagens críticas.", "Torquímetro tipo estalo com faixa de 40 a 200Nm, indicado para aperto controlado de parafusos em montagens mecânicas que exigem precisão.", "FER", ["Faixa 40-200Nm", "Encaixe 1/2\"", "Escala dupla Nm/lbf.ft", "Estojo de calibração"], "Unidade", "Estojo individual", "Pedido mínimo: 1 unidade", "Sob consulta"],
  ["Mangueira Hidráulica Trançada 3/8\"", "NV-VED-017", "Vedação, Mangueiras e Conexões", "HidroSel", "Mangueira hidráulica para sistemas de alta pressão.", "Mangueira hidráulica com trançado de aço, indicada para sistemas de alta pressão em equipamentos móveis e estacionários.", "VED", ["Bitola 3/8\"", "Trançado simples de aço", "Pressão de trabalho até 250 bar", "Uso em óleo hidráulico"], "Metro", "Rolo de 50 metros", "Pedido mínimo: 1 rolo", "Disponível para cotação"],
  ["Fita Veda Rosca PTFE 18mm", "NV-VED-018", "Vedação, Mangueiras e Conexões", "HidroSel", "Fita de vedação para conexões roscadas industriais.", "Fita veda rosca em PTFE, indicada para vedação de conexões roscadas em sistemas hidráulicos, pneumáticos e de ar comprimido.", "VED", ["Largura 18mm", "Material PTFE", "Alta densidade", "Uso em roscas até 2\""], "Unidade", "Caixa com 100 rolos", "Pedido mínimo: 1 caixa", "Disponível para cotação"],
  ["Conexão Engate Rápido 1/4\"", "NV-VED-019", "Vedação, Mangueiras e Conexões", "HidroSel", "Engate rápido para linhas de ar comprimido.", "Conexão tipo engate rápido para linhas de ar comprimido, indicada para acoplamento ágil de ferramentas pneumáticas em ambiente industrial.", "VED", ["Rosca 1/4\"", "Corpo em latão", "Acoplamento rápido", "Uso em ar comprimido"], "Peça", "Caixa com 50 peças", "Pedido mínimo: 1 caixa", "Sob consulta"],
  ["Anel de Vedação O-Ring Nitrílico", "NV-VED-020", "Vedação, Mangueiras e Conexões", "HidroSel", "O-ring para vedação de componentes hidráulicos.", "Anel de vedação O-ring em borracha nitrílica, indicado para vedação de conexões, cilindros e componentes hidráulicos e pneumáticos.", "VED", ["Material NBR", "Resistente a óleos minerais", "Diversos diâmetros disponíveis", "Uso hidráulico e pneumático"], "Peça", "Pacote com 100 peças", "Pedido mínimo: 1 pacote", "Disponível para cotação"],
  ["Disjuntor Tripolar 63A Curva C", "NV-ELE-021", "Elétrica e Automação Industrial", "VoltLine", "Disjuntor tripolar para proteção de circuitos industriais.", "Disjuntor tripolar curva C, indicado para proteção de circuitos de força em painéis elétricos industriais e quadros de distribuição.", "ELE", ["Corrente nominal 63A", "Curva C", "Tripolar", "Padrão DIN"], "Unidade", "Caixa com 6 unidades", "Pedido mínimo: 1 caixa", "Disponível para cotação"],
  ["Cabo Flexível 750V 2,5mm²", "NV-ELE-022", "Elétrica e Automação Industrial", "VoltLine", "Cabo flexível para instalações elétricas industriais.", "Cabo elétrico flexível 750V, seção 2,5mm², indicado para instalações industriais internas em painéis, máquinas e quadros de comando.", "ELE", ["Seção 2,5mm²", "Isolação 750V", "Condutor flexível classe 5", "Uso interno em painéis"], "Metro", "Rolo de 100 metros", "Pedido mínimo: 1 rolo", "Sob consulta"],
  ["Contator Tripolar 25A Bobina 220V", "NV-ELE-023", "Elétrica e Automação Industrial", "VoltLine", "Contator para acionamento de motores e cargas industriais.", "Contator tripolar com bobina 220V, indicado para acionamento e comando de motores elétricos e cargas em painéis de automação industrial.", "ELE", ["Corrente nominal 25A", "Bobina 220V CA", "Tripolar", "1 contato auxiliar NA"], "Unidade", "Unidade individual", "Pedido mínimo: 2 unidades", "Disponível para cotação"],
  ["Sensor Indutivo de Proximidade M18", "NV-ELE-024", "Elétrica e Automação Industrial", "VoltLine", "Sensor indutivo para automação e controle de processos.", "Sensor indutivo de proximidade M18, indicado para detecção de peças metálicas em linhas de produção e sistemas automatizados.", "ELE", ["Rosca M18", "Distância de sensoriamento 8mm", "Saída PNP", "Alimentação 12-24V CC"], "Unidade", "Caixa com 5 unidades", "Pedido mínimo: 1 caixa", "Sob consulta"]
];

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PROD_SEED !== "true") {
    throw new Error("Seed bloqueado em NODE_ENV=production. Use migrations idempotentes ou defina ALLOW_PROD_SEED=true explicitamente.");
  }

  const categoryMap = new Map();
  const brandMap = new Map();

  for (const category of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category
    });
    categoryMap.set(saved.name, saved);
  }

  for (const brand of brands) {
    const saved = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name },
      create: brand
    });
    brandMap.set(saved.name, saved);
  }

  const activeSkus = [];

  for (const product of products) {
    const [
      name,
      sku,
      categoryName,
      brandName,
      shortDescription,
      fullDescription,
      image,
      specifications,
      unit,
      packaging,
      minQuantity,
      availability
    ] = product;

    activeSkus.push(sku);

    const data = {
      name,
      shortDescription,
      fullDescription,
      image,
      specifications: JSON.stringify(specifications),
      unit,
      packaging,
      minQuantity,
      availability,
      active: true,
      categoryId: categoryMap.get(categoryName).id,
      brandId: brandMap.get(brandName).id
    };

    await prisma.product.upsert({
      where: { sku },
      update: data,
      create: { sku, ...data }
    });
  }

  await prisma.product.updateMany({
    where: { sku: { notIn: activeSkus } },
    data: { active: false }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
