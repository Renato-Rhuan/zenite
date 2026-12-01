/* ============================================================
   DATA.JS
   Camada de dados do site.
   ------------------------------------------------------------
   Tudo aqui é estático (mock) de propósito: o objetivo é que,
   no futuro, cada bloco possa ser substituído por uma chamada
   real a uma API/banco de dados sem tocar no restante do código.

   Pontos de integração futura (procure por "TODO BACKEND"):
   - DEALERSHIP_CONFIG  -> GET /api/concessionaria/:slug
   - VEHICLES           -> GET /api/veiculos?marca=&precoMax=&modelo=
   - TESTIMONIALS        -> GET /api/depoimentos
   - FINANCING_RATES     -> GET /api/financiamento/taxas

   Estrutura pensada para multi-concessionária: basta criar um
   novo objeto de configuração (ex: DEALERSHIP_CONFIG_FILIAL_2)
   e apontar o site para ele, ou buscar a config certa via slug
   da URL (?loja=campinas, por exemplo).
   ============================================================ */

const DEALERSHIP_CONFIG = {
  slug: "zenite-matriz",
  name: "Zênite Motors",
  shortName: "Zênite",
  tagline: "O ponto mais alto da experiência automotiva",
  phone: "+55 17 99100-2030",
  phoneDisplay: "(17) 99100-2030",
  whatsapp: "5517991002030",
  email: "contato@zenitemotors.com.br",
  address: "Av. das Palmeiras, 1840 — Jardim Bela Vista, São José do Rio Preto - SP",
  mapsQuery: "Avenida das Palmeiras 1840 São José do Rio Preto SP",
  hours: [
    { day: "Segunda a Sexta", time: "08:30 — 19:00" },
    { day: "Sábado", time: "09:00 — 14:00" },
    { day: "Domingo", time: "Fechado" }
  ],
  social: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    youtube: "https://youtube.com/",
    linkedin: "https://linkedin.com/"
  }
};

/* TODO BACKEND: substituir por fetch('/api/veiculos') e remover este array.
   Os campos abaixo foram desenhados para mapear 1:1 com colunas de uma
   tabela "veiculos" num banco relacional (id, marca, modelo, ano, km, preco...). */
const VEHICLES = [
  {
    id: "v-001",
    marca: "BMW",
    modelo: "320i M Sport",
    versao: "2.0 Turbo Flex",
    ano: 2023,
    km: 12500,
    preco: 289900,
    cor: "Preto Carbono",
    cambio: "Automático 8 marchas",
    combustivel: "Flex",
    destaque: true,
    badge: "Garantia de fábrica",
    imagem: "assets/images/BMW.jpg",
    specs: { potencia: "184 cv", torque: "30,6 kgfm", consumo: "9,8 km/l", aceleracao: "7,1s (0-100km/h)" },
    descricao: "Único dono, revisões em concessionária autorizada, pacote M Sport com rodas de 19 polegadas e bancos esportivos em couro."
  },
  {
    id: "v-002",
    marca: "Audi",
    modelo: "Q5 Prestige",
    versao: "2.0 TFSI Quattro",
    ano: 2022,
    km: 28400,
    preco: 312500,
    cor: "Branco Glaciar",
    cambio: "Automático S tronic",
    combustivel: "Gasolina",
    destaque: false,
    badge: "Procedência verificada",
    imagem: "assets/images/Audi SQ5 (2025 - US spec).jpg",
    specs: { potencia: "249 cv", torque: "37,2 kgfm", consumo: "8,4 km/l", aceleracao: "6,3s (0-100km/h)" },
    descricao: "Tração integral Quattro, teto panorâmico, sistema de som Bang & Olufsen e assistente de permanência em faixa."
  },
  {
    id: "v-003",
    marca: "Mercedes-Benz",
    modelo: "C 300 AMG Line",
    versao: "2.0 Turbo",
    ano: 2023,
    km: 9800,
    preco: 354900,
    cor: "Cinza Selenita",
    cambio: "Automático 9G-Tronic",
    combustivel: "Gasolina",
    destaque: false,
    badge: "Seminovo premium",
    imagem: "assets/images/download (3).jpg",
    specs: { potencia: "258 cv", torque: "37,7 kgfm", consumo: "9,1 km/l", aceleracao: "6,0s (0-100km/h)" },
    descricao: "Pacote AMG Line, bancos com ventilação, central multimídia MBUX com tela de 11,9 polegadas."
  },
  {
    id: "v-004",
    marca: "Porsche",
    modelo: "Macan",
    versao: "2.0 Turbo AWD",
    ano: 2021,
    km: 41200,
    preco: 398000,
    cor: "Azul Maui",
    cambio: "Automático PDK",
    combustivel: "Gasolina",
    destaque: false,
    badge: "Revisado",
    imagem: "assets/images/2025 Porsche Macan Turbo.jpg",
    specs: { potencia: "265 cv", torque: "40,8 kgfm", consumo: "8,0 km/l", aceleracao: "6,4s (0-100km/h)" },
    descricao: "Suspensão pneumática opcional, freios de alto desempenho e acabamento interno em couro Club."
  },
  {
    id: "v-005",
    marca: "Volvo",
    modelo: "XC60 Inscription",
    versao: "2.0 T5 AWD",
    ano: 2022,
    km: 33700,
    preco: 287400,
    cor: "Preto Onyx",
    cambio: "Automático 8 marchas",
    combustivel: "Gasolina",
    destaque: false,
    badge: "Garantia estendida",
    imagem: "assets/images/2018 XC60 Inscription.jpg",
    specs: { potencia: "250 cv", torque: "35,7 kgfm", consumo: "9,5 km/l", aceleracao: "7,2s (0-100km/h)" },
    descricao: "Pacote completo de segurança Volvo, bancos em couro Nappa e painel digital de 12,3 polegadas."
  },
  {
    id: "v-006",
    marca: "BMW",
    modelo: "X1 sDrive20i",
    versao: "2.0 Turbo GP",
    ano: 2023,
    km: 15600,
    preco: 274900,
    cor: "Cinza Mineral",
    cambio: "Automático Steptronic",
    combustivel: "Gasolina",
    destaque: false,
    badge: "Garantia de fábrica",
    imagem: "assets/images/Wheelsage.jpg",
    specs: { potencia: "178 cv", torque: "28,6 kgfm", consumo: "10,2 km/l", aceleracao: "8,3s (0-100km/h)" },
    descricao: "Versão recém-lançada, baixa quilometragem, ainda dentro do período de garantia de fábrica."
  },
  {
    id: "v-007",
    marca: "Land Rover",
    modelo: "Range Rover Evoque",
    versao: "2.0 P250 SE",
    ano: 2021,
    km: 38900,
    preco: 269900,
    cor: "Branco Fuji",
    cambio: "Automático 9 marchas",
    combustivel: "Gasolina",
    destaque: false,
    badge: "Seminovo premium",
    imagem: "assets/images/download (4).jpg",
    specs: { potencia: "250 cv", torque: "36,7 kgfm", consumo: "8,9 km/l", aceleracao: "7,8s (0-100km/h)" },
    descricao: "Visual marcante, tração integral inteligente e central multimídia com tela flutuante de 11,4 polegadas."
  },
  {
    id: "v-008",
    marca: "Audi",
    modelo: "A4 Performance",
    versao: "2.0 TFSI",
    ano: 2020,
    km: 52300,
    preco: 198500,
    cor: "Vermelho Tango",
    cambio: "Automático S tronic",
    combustivel: "Gasolina",
    destaque: false,
    badge: "Abaixo da tabela",
    imagem: "assets/images/VMR V718 _ Audi S4 _ VMRWheels_com.jpg",
    specs: { potencia: "190 cv", torque: "32,6 kgfm", consumo: "9,7 km/l", aceleracao: "7,3s (0-100km/h)" },
    descricao: "Excelente custo de oportunidade dentro da linha premium, pneus novos e revisão recém-feita."
  }
];

/* TODO BACKEND: substituir por fetch('/api/depoimentos') */
const TESTIMONIALS = [
  {
    id: "t-1",
    nome: "Renata Acedo",
    cidade: "São José do Rio Preto, SP",
    nota: 5,
    texto: "Comprei meu primeiro carro premium na Zênite e o processo foi transparente do início ao fim. O laudo de procedência me deu segurança para decidir sem pressa."
  },
  {
    id: "t-2",
    nome: "Marcelo Tognon",
    cidade: "Catanduva, SP",
    nota: 5,
    texto: "Equipe técnica explicou cada detalhe do veículo, sem aquele discurso de vendedor apressado. Voltei para a revisão e o atendimento se manteve no mesmo nível."
  },
  {
    id: "t-3",
    nome: "Beatriz Hsu",
    cidade: "Votuporanga, SP",
    nota: 4,
    texto: "Simulação de financiamento direto no site me ajudou a chegar na loja já com clareza de orçamento. Pequenos ajustes na entrega, mas resolvidos rápido."
  },
  {
    id: "t-4",
    nome: "Felipe Andriotti",
    cidade: "Bebedouro, SP",
    nota: 5,
    texto: "Troquei de carro pela Zênite há dois anos e a garantia estendida realmente foi usada sem burocracia quando precisei. Isso pesa muito na decisão de voltar."
  }
];

/* Espelha o que viria de /api/financiamento/taxas no futuro */
const FINANCING_RATES = {
  taxaMensal: 0.0149, // 1,49% a.m. — referência exibida no simulador
  prazosMeses: [12, 24, 36, 48, 60],
  entradaMinimaPercentual: 0.2
};

/* Marcas usadas para popular o filtro de estoque dinamicamente
   (evita hardcode duplicado no HTML) */
const BRANDS = [...new Set(VEHICLES.map((v) => v.marca))].sort();
