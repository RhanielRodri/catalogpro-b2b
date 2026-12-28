INSERT INTO "Category" ("name", "slug", "createdAt", "updatedAt") VALUES
  ('Fixação e Elementos de Máquinas', 'fixacao-elementos-maquinas', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Segurança do Trabalho', 'seguranca-do-trabalho', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Lubrificantes e Fluidos Industriais', 'lubrificantes-fluidos-industriais', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Ferramentas Manuais e Elétricas', 'ferramentas-manuais-eletricas', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Vedação, Mangueiras e Conexões', 'vedacao-mangueiras-conexoes', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Elétrica e Automação Industrial', 'eletrica-automacao-industrial', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "updatedAt" = CURRENT_TIMESTAMP;

INSERT INTO "Brand" ("name", "slug", "createdAt", "updatedAt") VALUES
  ('ForjaTech', 'forjatech', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('SafeGrip Pro', 'safegrip-pro', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('LubriMax', 'lubrimax', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('TorkPro', 'torkpro', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('HidroSel', 'hidrosel', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('VoltLine', 'voltline', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "updatedAt" = CURRENT_TIMESTAMP;

WITH novera_products (
  "name", "sku", "categorySlug", "brandSlug", "shortDescription", "fullDescription",
  "image", "specifications", "unit", "packaging", "minQuantity", "availability"
) AS (
  VALUES
    ('Parafuso Sextavado Inox A2 M8x40', 'NV-FIX-001', 'fixacao-elementos-maquinas', 'forjatech',
     'Parafuso sextavado em aço inoxidável para fixação estrutural.',
     'Parafuso sextavado em aço inoxidável A2, rosca métrica M8, indicado para fixação estrutural e montagem de equipamentos em ambientes com exposição à umidade e corrosão.',
     'FIX', '["Rosca M8 x 40mm","Aço inoxidável A2","Cabeça sextavada","Acabamento natural"]',
     'Peça', 'Caixa com 200 peças', 'Pedido mínimo: 1 caixa (200 peças)', 'Disponível para cotação'),

    ('Porca Sextavada Inox M8', 'NV-FIX-002', 'fixacao-elementos-maquinas', 'forjatech',
     'Porca sextavada inox para conjuntos parafusados.',
     'Porca sextavada em aço inoxidável, rosca M8, compatível com parafusos métricos padrão para montagens industriais e estruturas metálicas.',
     'FIX', '["Rosca M8","Aço inoxidável","Sextavada padrão DIN 934","Uso estrutural e mecânico"]',
     'Peça', 'Caixa com 500 peças', 'Pedido mínimo: 1 caixa (500 peças)', 'Disponível para cotação'),

    ('Arruela de Pressão Zincada M10', 'NV-FIX-003', 'fixacao-elementos-maquinas', 'forjatech',
     'Arruela de pressão para travamento de conjuntos parafusados.',
     'Arruela de pressão zincada, indicada para evitar afrouxamento de parafusos em equipamentos sujeitos a vibração contínua.',
     'FIX', '["Diâmetro M10","Aço zincado","Formato de mola","Padrão DIN 127"]',
     'Peça', 'Pacote com 1.000 peças', 'Pedido mínimo: 1 pacote', 'Disponível para cotação'),

    ('Chumbador Parabolt 3/8"', 'NV-FIX-004', 'fixacao-elementos-maquinas', 'forjatech',
     'Chumbador de expansão para fixação em concreto.',
     'Chumbador tipo parabolt para fixação de estruturas, bases de máquinas e equipamentos diretamente em concreto e alvenaria estrutural.',
     'FIX', '["Bitola 3/8\"","Aço carbono zincado","Expansão mecânica","Uso em concreto estrutural"]',
     'Peça', 'Caixa com 50 peças', 'Pedido mínimo: 1 caixa', 'Sob consulta'),

    ('Luva de Segurança Nitrílica Anticorte', 'NV-EPI-005', 'seguranca-do-trabalho', 'safegrip-pro',
     'Luva de proteção nitrílica com resistência a corte.',
     'Luva de segurança com revestimento nitrílico e forro anticorte, indicada para manuseio de peças metálicas, montagem e manutenção industrial.',
     'EPI', '["Revestimento nitrílico","Forro anticorte nível B","Punho elástico","Tamanhos P, M, G e GG"]',
     'Par', 'Caixa com 12 pares', 'Pedido mínimo: 1 caixa', 'Disponível para cotação'),

    ('Capacete de Segurança Classe B', 'NV-EPI-006', 'seguranca-do-trabalho', 'safegrip-pro',
     'Capacete com carneira ajustável para ambientes industriais.',
     'Capacete de segurança classe B com carneira ajustável tipo catraca, indicado para operação em fábricas, canteiros de obra e áreas de manutenção.',
     'EPI', '["Classe B (baixa tensão)","Carneira tipo catraca","Aba frontal","CA vigente"]',
     'Unidade', 'Unidade individual', 'Pedido mínimo: 5 unidades', 'Disponível para cotação'),

    ('Óculos de Proteção Antiembaçante', 'NV-EPI-007', 'seguranca-do-trabalho', 'safegrip-pro',
     'Óculos de proteção com tratamento antiembaçante.',
     'Óculos de segurança com lente em policarbonato e tratamento antiembaçante, indicado para operações com geração de partículas e ambientes com variação térmica.',
     'EPI', '["Lente em policarbonato","Tratamento antiembaçante","Proteção lateral integrada","Hastes ajustáveis"]',
     'Unidade', 'Caixa com 20 unidades', 'Pedido mínimo: 1 caixa', 'Sob consulta'),

    ('Protetor Auricular Tipo Concha', 'NV-EPI-008', 'seguranca-do-trabalho', 'safegrip-pro',
     'Abafador de ruído para áreas de alta intensidade sonora.',
     'Protetor auricular tipo concha com haste ajustável, indicado para operação em áreas com ruído elevado, como linhas de produção e oficinas mecânicas.',
     'EPI', '["Atenuação NRR 25dB","Haste ajustável","Almofadas em espuma","CA vigente"]',
     'Par', 'Caixa com 10 pares', 'Pedido mínimo: 1 caixa', 'Disponível para cotação'),

    ('Óleo Lubrificante Industrial ISO 68', 'NV-LUB-009', 'lubrificantes-fluidos-industriais', 'lubrimax',
     'Óleo hidráulico e de circulação para máquinas industriais.',
     'Óleo lubrificante industrial ISO 68, formulado para sistemas hidráulicos e de circulação, com boa estabilidade térmica e proteção contra desgaste.',
     'LUB', '["Viscosidade ISO 68","Aditivo antidesgaste","Uso em sistemas hidráulicos","Boa estabilidade térmica"]',
     'Litro', 'Balde de 18 litros', 'Pedido mínimo: 1 balde', 'Disponível para cotação'),

    ('Graxa Multiuso à Base de Lítio', 'NV-LUB-010', 'lubrificantes-fluidos-industriais', 'lubrimax',
     'Graxa lubrificante para rolamentos e componentes móveis.',
     'Graxa multiuso à base de lítio, indicada para lubrificação de rolamentos, mancais e componentes móveis em equipamentos industriais.',
     'LUB', '["Base de lítio","Consistência NLGI 2","Boa resistência à água","Uso geral industrial"]',
     'Kg', 'Balde de 15 kg', 'Pedido mínimo: 1 balde', 'Sob consulta'),

    ('Desengripante Industrial Spray', 'NV-LUB-011', 'lubrificantes-fluidos-industriais', 'lubrimax',
     'Spray desengripante para peças metálicas e roscas travadas.',
     'Desengripante industrial em spray, com ação penetrante para liberação de roscas oxidadas e componentes metálicos travados.',
     'LUB', '["Frasco 300 ml","Ação penetrante rápida","Proteção contra corrosão","Aplicação com canudo direcional"]',
     'Unidade', 'Caixa com 12 frascos de 300 ml', 'Pedido mínimo: 1 caixa', 'Disponível para cotação'),

    ('Fluido de Corte Solúvel', 'NV-LUB-012', 'lubrificantes-fluidos-industriais', 'lubrimax',
     'Fluido de corte para usinagem e refrigeração de ferramentas.',
     'Fluido de corte solúvel em água, indicado para refrigeração e lubrificação em processos de usinagem, corte e furação industrial.',
     'LUB', '["Solúvel em água","Ação lubrirrefrigerante","Uso em tornos e fresas","Proteção antioxidante"]',
     'Litro', 'Galão de 20 litros', 'Pedido mínimo: 1 galão', 'Disponível para cotação'),

    ('Chave Combinada Cromo-Vanádio 1/2"', 'NV-FER-013', 'ferramentas-manuais-eletricas', 'torkpro',
     'Chave combinada para montagem e manutenção mecânica.',
     'Chave combinada em aço cromo-vanádio, com boca e estrela na mesma ferramenta, indicada para montagem e manutenção de equipamentos industriais.',
     'FER', '["Bitola 1/2\"","Aço cromo-vanádio","Boca e estrela","Acabamento cromado"]',
     'Unidade', 'Unidade individual', 'Pedido mínimo: 1 unidade', 'Disponível para cotação'),

    ('Furadeira de Impacto 1/2" 750W', 'NV-FER-014', 'ferramentas-manuais-eletricas', 'torkpro',
     'Furadeira de impacto para uso profissional intensivo.',
     'Furadeira de impacto com motor de 750W, mandril de 1/2" e seletor de velocidade, indicada para perfuração em concreto, madeira e metal em uso profissional.',
     'FER', '["Potência 750W","Mandril 1/2\"","Função impacto","Velocidade variável"]',
     'Unidade', 'Maleta individual', 'Pedido mínimo: 1 unidade', 'Sob consulta'),

    ('Esmerilhadeira Angular 4.1/2" 850W', 'NV-FER-015', 'ferramentas-manuais-eletricas', 'torkpro',
     'Esmerilhadeira angular para corte e desbaste industrial.',
     'Esmerilhadeira angular com motor de 850W, indicada para corte, desbaste e acabamento de peças metálicas em rotinas de manutenção e produção.',
     'FER', '["Potência 850W","Disco 4.1/2\"","Proteção de segurança regulável","Empunhadura antivibração"]',
     'Unidade', 'Caixa individual', 'Pedido mínimo: 1 unidade', 'Disponível para cotação'),

    ('Torquímetro Estalo 1/2" 40-200Nm', 'NV-FER-016', 'ferramentas-manuais-eletricas', 'torkpro',
     'Torquímetro para aperto controlado em montagens críticas.',
     'Torquímetro tipo estalo com faixa de 40 a 200Nm, indicado para aperto controlado de parafusos em montagens mecânicas que exigem precisão.',
     'FER', '["Faixa 40-200Nm","Encaixe 1/2\"","Escala dupla Nm/lbf.ft","Estojo de calibração"]',
     'Unidade', 'Estojo individual', 'Pedido mínimo: 1 unidade', 'Sob consulta'),

    ('Mangueira Hidráulica Trançada 3/8"', 'NV-VED-017', 'vedacao-mangueiras-conexoes', 'hidrosel',
     'Mangueira hidráulica para sistemas de alta pressão.',
     'Mangueira hidráulica com trançado de aço, indicada para sistemas de alta pressão em equipamentos móveis e estacionários.',
     'VED', '["Bitola 3/8\"","Trançado simples de aço","Pressão de trabalho até 250 bar","Uso em óleo hidráulico"]',
     'Metro', 'Rolo de 50 metros', 'Pedido mínimo: 1 rolo', 'Disponível para cotação'),

    ('Fita Veda Rosca PTFE 18mm', 'NV-VED-018', 'vedacao-mangueiras-conexoes', 'hidrosel',
     'Fita de vedação para conexões roscadas industriais.',
     'Fita veda rosca em PTFE, indicada para vedação de conexões roscadas em sistemas hidráulicos, pneumáticos e de ar comprimido.',
     'VED', '["Largura 18mm","Material PTFE","Alta densidade","Uso em roscas até 2\""]',
     'Unidade', 'Caixa com 100 rolos', 'Pedido mínimo: 1 caixa', 'Disponível para cotação'),

    ('Conexão Engate Rápido 1/4"', 'NV-VED-019', 'vedacao-mangueiras-conexoes', 'hidrosel',
     'Engate rápido para linhas de ar comprimido.',
     'Conexão tipo engate rápido para linhas de ar comprimido, indicada para acoplamento ágil de ferramentas pneumáticas em ambiente industrial.',
     'VED', '["Rosca 1/4\"","Corpo em latão","Acoplamento rápido","Uso em ar comprimido"]',
     'Peça', 'Caixa com 50 peças', 'Pedido mínimo: 1 caixa', 'Sob consulta'),

    ('Anel de Vedação O-Ring Nitrílico', 'NV-VED-020', 'vedacao-mangueiras-conexoes', 'hidrosel',
     'O-ring para vedação de componentes hidráulicos.',
     'Anel de vedação O-ring em borracha nitrílica, indicado para vedação de conexões, cilindros e componentes hidráulicos e pneumáticos.',
     'VED', '["Material NBR","Resistente a óleos minerais","Diversos diâmetros disponíveis","Uso hidráulico e pneumático"]',
     'Peça', 'Pacote com 100 peças', 'Pedido mínimo: 1 pacote', 'Disponível para cotação'),

    ('Disjuntor Tripolar 63A Curva C', 'NV-ELE-021', 'eletrica-automacao-industrial', 'voltline',
     'Disjuntor tripolar para proteção de circuitos industriais.',
     'Disjuntor tripolar curva C, indicado para proteção de circuitos de força em painéis elétricos industriais e quadros de distribuição.',
     'ELE', '["Corrente nominal 63A","Curva C","Tripolar","Padrão DIN"]',
     'Unidade', 'Caixa com 6 unidades', 'Pedido mínimo: 1 caixa', 'Disponível para cotação'),

    ('Cabo Flexível 750V 2,5mm²', 'NV-ELE-022', 'eletrica-automacao-industrial', 'voltline',
     'Cabo flexível para instalações elétricas industriais.',
     'Cabo elétrico flexível 750V, seção 2,5mm², indicado para instalações industriais internas em painéis, máquinas e quadros de comando.',
     'ELE', '["Seção 2,5mm²","Isolação 750V","Condutor flexível classe 5","Uso interno em painéis"]',
     'Metro', 'Rolo de 100 metros', 'Pedido mínimo: 1 rolo', 'Sob consulta'),

    ('Contator Tripolar 25A Bobina 220V', 'NV-ELE-023', 'eletrica-automacao-industrial', 'voltline',
     'Contator para acionamento de motores e cargas industriais.',
     'Contator tripolar com bobina 220V, indicado para acionamento e comando de motores elétricos e cargas em painéis de automação industrial.',
     'ELE', '["Corrente nominal 25A","Bobina 220V CA","Tripolar","1 contato auxiliar NA"]',
     'Unidade', 'Unidade individual', 'Pedido mínimo: 2 unidades', 'Disponível para cotação'),

    ('Sensor Indutivo de Proximidade M18', 'NV-ELE-024', 'eletrica-automacao-industrial', 'voltline',
     'Sensor indutivo para automação e controle de processos.',
     'Sensor indutivo de proximidade M18, indicado para detecção de peças metálicas em linhas de produção e sistemas automatizados.',
     'ELE', '["Rosca M18","Distância de sensoriamento 8mm","Saída PNP","Alimentação 12-24V CC"]',
     'Unidade', 'Caixa com 5 unidades', 'Pedido mínimo: 1 caixa', 'Sob consulta')
)
INSERT INTO "Product" (
  "name", "sku", "shortDescription", "fullDescription", "image", "specifications",
  "unit", "packaging", "minQuantity", "availability", "active",
  "categoryId", "brandId", "createdAt", "updatedAt"
)
SELECT
  np."name",
  np."sku",
  np."shortDescription",
  np."fullDescription",
  np."image",
  np."specifications",
  np."unit",
  np."packaging",
  np."minQuantity",
  np."availability",
  true,
  c."id",
  b."id",
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM novera_products np
JOIN "Category" c ON c."slug" = np."categorySlug"
JOIN "Brand" b ON b."slug" = np."brandSlug"
ON CONFLICT ("sku") DO UPDATE SET
  "name" = EXCLUDED."name",
  "shortDescription" = EXCLUDED."shortDescription",
  "fullDescription" = EXCLUDED."fullDescription",
  "image" = EXCLUDED."image",
  "specifications" = EXCLUDED."specifications",
  "unit" = EXCLUDED."unit",
  "packaging" = EXCLUDED."packaging",
  "minQuantity" = EXCLUDED."minQuantity",
  "availability" = EXCLUDED."availability",
  "active" = true,
  "categoryId" = EXCLUDED."categoryId",
  "brandId" = EXCLUDED."brandId",
  "updatedAt" = CURRENT_TIMESTAMP;

UPDATE "Product"
SET "active" = false, "updatedAt" = CURRENT_TIMESTAMP
WHERE "sku" NOT IN (
  'NV-FIX-001', 'NV-FIX-002', 'NV-FIX-003', 'NV-FIX-004',
  'NV-EPI-005', 'NV-EPI-006', 'NV-EPI-007', 'NV-EPI-008',
  'NV-LUB-009', 'NV-LUB-010', 'NV-LUB-011', 'NV-LUB-012',
  'NV-FER-013', 'NV-FER-014', 'NV-FER-015', 'NV-FER-016',
  'NV-VED-017', 'NV-VED-018', 'NV-VED-019', 'NV-VED-020',
  'NV-ELE-021', 'NV-ELE-022', 'NV-ELE-023', 'NV-ELE-024'
);
