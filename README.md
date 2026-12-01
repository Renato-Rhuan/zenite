# Zênite Motors — Template de Site para Concessionárias Premium

Site institucional completo (HTML5 + CSS3 + JavaScript puro) pensado para ser
vendido/licenciado como solução de site para concessionárias de veículos
premium e seminovos de alto padrão. "Zênite Motors" é uma marca fictícia
criada para este template — troque por qualquer concessionária real seguindo
o guia abaixo.

## Estrutura de arquivos

```
zenite-motors/
├── index.html              → toda a estrutura semântica do site (10 seções)
├── css/
│   └── style.css           → design system (cores, tipografia, layout, animações)
├── js/
│   ├── data.js              → CAMADA DE DADOS (config da loja, estoque, depoimentos)
│   ├── script.js            → interatividade (filtros, simulador, carrossel...)
│   ├── motion.js            → animações GSAP: hero, seção fixa (pin), reveals
│   └── vendor/              → GSAP + ScrollTrigger (local, sem CDN)
├── assets/
│   ├── icons/favicon.svg     → ícone de marca (monograma "Z")
│   └── images/                → ilustrações vetoriais originais (hero-bg, car-placeholder, step-*.svg)
└── README.md
```

## Como customizar para uma concessionária real

### 1. Identidade e contatos — `js/data.js`
Tudo que é específico da loja vive no objeto `DEALERSHIP_CONFIG`: nome,
telefone, WhatsApp, e-mail, endereço, horário de atendimento e redes sociais.
Altere apenas esse objeto e o site inteiro (header, footer, botão flutuante
de WhatsApp, formulário, JSON-LD de SEO) é atualizado automaticamente pelo
JavaScript em `initDealershipInfo()`.

### 2. Estoque de veículos — `js/data.js`
O array `VEHICLES` representa o estoque. Cada item já está modelado como uma
linha de tabela de banco de dados (`id`, `marca`, `modelo`, `ano`, `km`,
`preco`, `specs`...). Marque `destaque: true` no veículo que deve aparecer
na seção "Veículo em Destaque".

### 3. Fotos reais
Os cards de veículo e as seções "Destaque" e "Sobre" usam ilustrações
vetoriais originais como placeholder (`assets/images/*.svg`), já preparadas
com `loading="lazy"`. Basta trocar o `src` desses `<img>` por fotos reais
(`.jpg`/`.webp`) — o layout (proporção 16:10, recorte diagonal) já está
ajustado para fotos de veículos em estúdio ou pátio.

#### Imagem de fundo do hero
O hero usa `assets/images/hero-bg.svg` (cena de showroom original). Para uma
foto real: salve como `assets/images/hero-bg.jpg` (mínimo 1920×1080, de
preferência com o carro no lado direito e espaço livre à esquerda para o
texto) e troque o `src` da `<img>` dentro de `.hero-bg` no `index.html`.
O gradiente escuro por cima (`.hero-bg::after` no CSS) garante a leitura do
texto; ajuste a posição do recorte em `.hero-bg img { object-position }`.

#### Imagens da seção "Da escolha à chave na mão"
São 4 arquivos `assets/images/step-*.svg` (proporção 4:3). Podem ser trocados
por fotos reais da operação (showroom, inspeção, entrega) mantendo o mesmo
nome ou ajustando o `src` em cada `.journey-step`.

### 4. Mapa
O `<iframe>` de Localização (seção Contato) usa a busca por endereço do
Google Maps sem necessidade de chave de API. Troque o texto após `q=` na
URL do `src` pelo endereço real da loja.

### 5. Cores e tipografia
Todos os tokens de design estão centralizados no topo de `css/style.css`,
dentro de `:root`. Trocar `--cobalt` (cor de destaque) já reflete em botões,
links, ícones e gráficos do simulador.

## Preparado para back-end (próximos passos de integração)

O arquivo `js/data.js` foi desenhado para ser substituído, campo a campo, por
chamadas reais a uma API/banco de dados sem alterar o restante do projeto.
Procure pelos comentários `TODO BACKEND` em:

- `js/data.js` → trocar os arrays estáticos por `fetch('/api/veiculos')`,
  `fetch('/api/depoimentos')`, `fetch('/api/financiamento/taxas')`.
- `js/script.js` → função `initContactForm()`, trocar o envio simulado por
  um `POST` real para `/api/contato`.

Como o restante do código (renderização de cards, filtros, simulador,
carrossel) já consome essas variáveis e não acessa o array diretamente em
múltiplos lugares, a troca por dados assíncronos exige apenas envolver a
inicialização (`DOMContentLoaded`) em uma função `async` que aguarda as
respostas da API antes de chamar os módulos de renderização.

## Multi-concessionária (white label)

Para usar o mesmo template em uma rede com várias lojas, crie um objeto de
configuração por loja (ex: `DEALERSHIP_CONFIG_FILIAL_SUL`) e um pequeno
roteador que escolhe a configuração certa a partir de um parâmetro (slug da
URL, subdomínio, etc.) antes de chamar `initDealershipInfo()`. O HTML não
precisa de nenhuma alteração — é o motivo de todo conteúdo dinâmico estar
centralizado em `data.js`.

## Funcionalidades incluídas

- Header fixo com menu responsivo e menu mobile animado
- Hero fullscreen com imagem de fundo, parallax na rolagem, título revelado linha a linha e contadores animados
- Seção fixa "Da escolha à chave na mão": a rolagem trava, 4 etapas entram uma a uma e depois a página continua
- Cards de diferenciais (garantia, procedência, financiamento, atendimento)
- Catálogo de veículos com filtro por marca, faixa de preço e busca por modelo
- Modal de detalhes do veículo com link direto para WhatsApp
- Seção de veículo em destaque
- Simulador de financiamento (Tabela Price) com cálculo em tempo real
- Carrossel de depoimentos com avaliação em estrelas, autoplay e navegação
- Seção institucional (história, missão, visão e valores)
- Formulário de contato com validação client-side
- Mapa do Google incorporado sem necessidade de chave de API
- Botão flutuante de WhatsApp e botão "Voltar ao topo"
- Modo claro/escuro com persistência em `localStorage`
- Lazy loading de imagens (`loading="lazy"`)
- Animações GSAP + ScrollTrigger com respeito a `prefers-reduced-motion`
  (sem GSAP ou com movimento reduzido, o site continua completo e estático)
- SEO básico: meta description, Open Graph, dados estruturados (JSON-LD)

## Observação sobre marcas de veículos citadas

Os nomes de marcas e modelos usados no estoque de exemplo (BMW, Audi,
Mercedes-Benz, Porsche, Volvo, Land Rover) servem apenas para demonstrar como
o catálogo funcionaria em uma concessionária multimarcas real — nenhuma logo,
imagem ou material protegido dessas marcas foi utilizado; apenas texto. Ao
publicar o site, recomenda-se confirmar com cada fabricante as diretrizes
locais de uso de marca, caso a concessionária seja autorizada.

## Compatibilidade

Testado mentalmente contra os principais navegadores modernos (recursos
usados: `color-mix()`, `clip-path`, `IntersectionObserver`, `backdrop-filter`
com `-webkit-` para Safari). Para navegadores muito antigos, os efeitos
visuais degradam graciosamente sem quebrar o layout.

## Animações (GSAP + ScrollTrigger) — `js/motion.js`

| Onde | O que acontece |
|---|---|
| Hero | Imagem "assenta" (zoom), título sobe linha a linha, textos e números entram em sequência. Ao rolar: imagem faz parallax e o conteúdo sobe e some |
| `.reveal` | Elementos entram em cascata (em lote) ao aparecer na tela |
| `[data-slide]` | A imagem do veículo em destaque "chega" da esquerda enquanto a seção sobe |
| `#jornada` | **Seção fixa (pin)**: a rolagem trava por ~3,2 telas; as etapas trocam (texto sai/entra, imagem com wipe, fatos em cascata, linha de telemetria se desenha). Ao final, a página segue normalmente |

**Ajustes rápidos** (em `js/motion.js`):
- Duração do pin: `end: () => "+=" + window.innerHeight * N * 0.8` (aumente `0.8` para uma seção mais "longa").
- Suavidade da rolagem: `scrub: 0.6` (maior = mais "arrastado"; `true` = colado na rolagem).
- Quantidade de etapas: adicione/remova `<li class="journey-step">` no `index.html` **e** o botão correspondente em `.journey-rail`, e ajuste os 4 pulsos do `<path>` em `.journey-telemetry` (um pulso a cada fronteira de etapa) e `grid-template-columns: repeat(4, 1fr)` em `.journey-rail`.
- Conteúdo das etapas: edite o texto direto no HTML (título, parágrafo, 3 "fatos").

**Acessibilidade e fallback:** com `prefers-reduced-motion: reduce`, ou se os arquivos do GSAP não carregarem, a jornada vira uma lista simples de 4 etapas (imagem + texto) e nada fica escondido. A barra de etapas só aparece no modo fixo e é navegável por teclado.

**Licença do GSAP:** os arquivos em `js/vendor/` são o GSAP 3.15.1 (licença "no charge" da GreenSock/Webflow, <https://gsap.com/standard-license>). Como este projeto é um template para revenda, leia os termos para confirmar que o seu uso comercial se enquadra.
