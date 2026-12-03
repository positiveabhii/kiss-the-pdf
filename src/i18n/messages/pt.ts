import type { LocalePack } from "./en";

/** Brazilian Portuguese (pt-BR). Keys and {placeholders} must match en.ts. */

// Answers shared by several tool FAQs.
const free = {
  question: "Esta ferramenta é gratuita?",
  answer: "Sim. É totalmente gratuita, sem cadastro, sem marca d'água e sem limite diário de uso.",
};
const privacy = {
  question: "Meus arquivos são enviados para algum servidor?",
  answer:
    "Não. Todo o processamento acontece no seu navegador, no seu próprio aparelho. O arquivo não é enviado nem armazenado em nenhum servidor.",
};
const sizeLimit = {
  question: "Existe limite de tamanho de arquivo?",
  answer:
    "Não há limite imposto por servidor, porque o processamento é local. Na prática, o limite depende da memória disponível no seu aparelho.",
};
const mobile = {
  question: "Funciona no celular?",
  answer:
    "Sim. Funciona nos navegadores modernos de celular e tablet. Arquivos muito grandes costumam ser processados com mais folga no computador.",
};
const download = { name: "Baixe o resultado", text: "Baixe o novo arquivo. Ele é gerado no seu aparelho e salvo direto nos seus downloads." };

const pack: LocalePack = {
  messages: {
    "common.local": "Local",
    "common.close": "Fechar",
    "common.cancel": "Cancelar",
    "common.contact": "Contato",
    "common.blog": "Blog",
    "common.guides": "Guias",
    "common.docs": "Docs",
    "common.coffee": "Me pague um café",
    "common.allTools": "Todas as ferramentas",
    "common.tools": "Ferramentas",

    "category.Organization": "Organização",
    "category.Pages": "Páginas",
    "category.Convert": "Conversão",
    "category.Edit": "Edição",
    "category.Security": "Segurança",
    "category.Forms": "Formulários",
    "category.Enhancement": "Aprimoramento",
    "category.Reading": "Leitura",
    "category.AI": "IA",
    "category.Design": "Design",
    "category.Developer": "Desenvolvedor",
    "category.Data": "Dados",
    "category.Business": "Negócios",
    "category.Utilities": "Utilitários",
    "category.Fonts": "Fontes",
    "category.Text": "Texto",
    "category.Social": "Redes sociais",
    "categoryLabel.Organization": "Organizar",
    "categoryLabel.Pages": "Páginas",
    "categoryLabel.Convert": "Converter",
    "categoryLabel.Edit": "Editar",
    "categoryLabel.Security": "Segurança",
    "categoryLabel.Forms": "Formulários",
    "categoryLabel.Enhancement": "Aprimorar",
    "categoryLabel.Reading": "Ler",
    "categoryLabel.AI": "IA",
    "categoryLabel.Design": "Design",
    "categoryLabel.Developer": "Dev",
    "categoryLabel.Data": "Dados",
    "categoryLabel.Business": "Negócios",
    "categoryLabel.Utilities": "Utilitários",
    "categoryLabel.Fonts": "Fontes",
    "categoryLabel.Text": "Texto",
    "categoryLabel.Social": "Social",

    "lang.label": "Idioma",
    "lang.available": "Esta página está disponível em {language}.",
    "lang.view": "Ver em {language}",
    "lang.dismiss": "Dispensar",

    "header.dashboard": "Painel",
    "header.compare": "Comparar",
    "header.hintSearch": "buscar",
    "header.hintOpen": "abrir um arquivo",
    "header.hintPaste": "colar",
    "header.localTitle": "Todas as ferramentas rodam neste navegador. Nada é enviado.",
    "header.documentation": "Documentação",

    "shell.openSidebar": "Abrir menu lateral",
    "shell.closeSidebar": "Fechar menu lateral",
    "shell.expandSidebar": "Expandir menu lateral",
    "shell.collapseSidebar": "Recolher menu lateral",
    "sidebar.searchTools": "Buscar ferramentas",
    "sidebar.searchTitle": "Buscar (⌘K)",
    "sidebar.searchEverything": "Buscar em tudo",
    "sidebar.home": "Início",
    "sidebar.recent": "Recentes",
    "sidebar.favorites": "Favoritos",
    "sidebar.toolCategories": "Categorias de ferramentas",
    "sidebar.groupTitle": "{category} · {count} ferramentas",
    "sidebar.groupLabel": "Ferramentas de {category}",
    "sidebar.allCount": "Todas as {count} →",
    "ai.button": "IA",
    "ai.settings": "Configurações de IA",
    "ai.connect": "Conectar",
    "ai.connectedTo": "Conectado a {provider}",
    "ai.notConnected": "Não conectado: adicione sua própria chave de IA",
    "sidebar.aiTools": "Ferramentas de IA",

    "search.placeholder": "Buscar entre {count} ferramentas…",
    "search.close": "Fechar busca",
    "search.empty": "Nenhuma ferramenta corresponde a “{query}”.",
    "search.hint": "↑↓ para mover · ↵ para abrir",
    "search.count": "{count} ferramentas",

    "tool.about": "Sobre {name}",
    "tool.faqHeading": "Perguntas frequentes",
    "tool.related": "Ferramentas relacionadas",
    "tool.localTitle": "Esta ferramenta roda no seu navegador. Nada é enviado.",
    "tool.status": "Roda neste navegador · nada é enviado",
    "tool.favAdd": "Adicionar {name} aos favoritos",
    "tool.favRemove": "Remover {name} dos favoritos",
    "tool.favAddTitle": "Adicionar aos favoritos",
    "tool.favRemoveTitle": "Remover dos favoritos",
    "tool.relatedMenu": "Relacionadas",
    "tool.guide": "Guia passo a passo",
    "tool.infoLabel": "Sobre esta ferramenta e perguntas frequentes",
    "tool.infoButton": "Sobre a ferramenta e FAQ",
    "tool.breadcrumbHome": "Início",

    "drop.subtitleOne": "Arraste e solte um arquivo aqui ou clique para procurar",
    "drop.subtitleMany": "Arraste e solte os arquivos aqui ou clique para procurar",
    "drop.chooseFile": "Escolher arquivo",
    "drop.chooseFiles": "Escolher arquivos",
    "drop.private": "Nada sai deste aparelho",
    "drop.youllGet": "Você recebe",

    "simple.uploadTitle": "Selecione um arquivo PDF",
    "simple.opening": "Abrindo…",
    "simple.batchSubtitle": "Solte um PDF — ou vários, ou uma pasta, para aplicar as mesmas configurações a todos",
    "simple.formats": "PDF · Processado localmente no seu navegador",
    "simple.notPdf": "\"{name}\" não é um PDF.",
    "simple.encrypted": "Este PDF está protegido por senha.",
    "simple.openFailed": "Não foi possível abrir este arquivo.",
    "simple.runFailed": "Algo deu errado: {message}",
    "doc.metaOne": "{size} · {count} página",
    "doc.metaMany": "{size} · {count} páginas",
    "doc.replace": "Trocar",
    "doc.remove": "Remover",
    "processing.default": "Processando…",
    "processing.page": "Processando página {current} de {total}",
    "processing.working": "Trabalhando no seu aparelho…",

    "result.done": "Pronto!",
    "result.ready": "Pronto",
    "result.download": "Baixar {type}",
    "result.downloadGeneric": "Baixar arquivo",
    "result.downloadShort": "Baixar",
    "result.downloadNamed": "Baixar {fileName}",
    "result.downloadAll": "Baixar tudo (ZIP)",
    "result.preparingZip": "Preparando ZIP…",
    "result.filesOne": "{count} arquivo · {size}",
    "result.filesMany": "{count} arquivos · {size}",
    "result.preview": "Visualizar {fileName} em uma nova aba",
    "result.startOver": "Processar outro arquivo",
    "result.footer": "Criado no seu aparelho · nada foi enviado",

    "home.metaTitle": "KissThePDF (KissPDF) – Ferramentas de PDF e Online Grátis",
    "home.metaDescription": "Ferramentas de PDF grátis e também faturas, fontes, JSON, QR codes e calculadoras, tudo no seu navegador. Junte, comprima e assine PDFs sem upload nem cadastro.",
    "home.eyebrow": "KissThePDF · roda no seu navegador",
    "home.freeTools": "{count} ferramentas grátis",
    // Display-size words must stay short: "ferramentas" alone is wider than the hero column.
    "home.h1a": "Toda ferramenta",
    "home.h1b": "que você precisa.",
    "home.h1c": "Tudo em",
    "home.h1d": "um só lugar.",
    "home.lead": "Comece pelo kit de PDF pelo qual somos conhecidos (juntar, comprimir, assinar, converter) e depois gere uma fatura, encontre uma fonte grátis, formate JSON ou calcule a parcela de um empréstimo.",
    "home.leadStrong": "Tudo roda direto no seu próprio aparelho",
    "home.leadEnd": ", então seus arquivos e dados nunca saem dele. Grátis, sem conta, sem marca d'água.",
    "home.browse": "Ver todas as ferramentas",
    "home.statCategories": "Categorias",
    "home.statUploads": "Uploads",
    "home.whatYouGet": "O que você recebe",
    "home.outCompress": "4,2 MB → 980 KB",
    "home.outRedact": "Removido e verificado",
    "home.outMerge": "3 arquivos → 1 PDF",
    "home.outAi": "Respostas com páginas",
    "home.outPassword": "20 caracteres · muito forte",
    "home.outJson": "Formatado e validado",
    "home.newOnBlog": "Novidades no blog",
    "home.allArticles": "Todos os artigos",
    "home.findYourTools": "Ferramentas para o seu trabalho",
    "home.outInvoice": "Fatura com impostos · PDF",
    "home.outFonts": "3 parecidas e grátis",
    "home.ucEyebrow": "Casos de uso",
    "home.ucHeading": "Feito para",
    "home.ucHeadingAccent": "o seu trabalho.",
    "home.ucLead": "Esqueça as listas de recursos. Escolha o que você está fazendo e vá direto ao resultado, feito no seu próprio aparelho.",
    "home.uc.students.title": "Para estudantes",
    "home.uc.students.blurb": "Notas, redações e envios de inscrição resolvidos antes do prazo.",
    "home.uc.students.o1": "Converter o CGPA em porcentagem",
    "home.uc.students.o2": "Conferir o limite de palavras da redação",
    "home.uc.students.o3": "Juntar digitalizações de trabalhos em um PDF",
    "home.uc.students.o4": "Reduzir um arquivo de inscrição para menos de 100 KB",
    "home.uc.students.o5": "Estudar em blocos de foco de 25 minutos",
    "home.uc.students.more": "Ferramentas grátis para estudantes",
    "home.uc.business.title": "Freelancers e pequenas empresas",
    "home.uc.business.blurb": "Faça orçamentos, cobre e receba sem assinatura.",
    "home.uc.business.o1": "Baixar uma fatura com GST em PDF",
    "home.uc.business.o2": "Enviar um orçamento profissional ao cliente",
    "home.uc.business.o3": "Receber com o seu QR code UPI",
    "home.uc.business.o4": "Conferir a margem de lucro antes de orçar",
    "home.uc.business.o5": "Calcular o valor-hora de que você precisa",
    "home.uc.business.more": "15 ferramentas para freelancers",
    "home.uc.developers.title": "Desenvolvedores",
    "home.uc.developers.blurb": "Depure dados de API sem colar segredos em um servidor.",
    "home.uc.developers.o1": "Formatar e validar JSON bagunçado",
    "home.uc.developers.o2": "Testar uma regex com dados reais",
    "home.uc.developers.o3": "Decodificar um JWT localmente",
    "home.uc.developers.o4": "Transformar um comando cURL em fetch ou Python",
    "home.uc.developers.o5": "Converter uma exportação CSV em JSON",
    "home.uc.developers.more": "Todas as ferramentas de desenvolvimento",
    "home.uc.creators.title": "Designers e criadores",
    "home.uc.creators.blurb": "Fontes, cores e recursos para a sua marca, de uso livre.",
    "home.uc.creators.o1": "Fontes grátis parecidas com a Gotham",
    "home.uc.creators.o2": "Baixar fontes grátis para uso comercial",
    "home.uc.creators.o3": "Criar um gradiente e copiar o CSS",
    "home.uc.creators.o4": "Gerar um conjunto de favicons a partir do logo",
    "home.uc.creators.o5": "Escrever texto estiloso para a bio do Instagram",
    "home.uc.creators.more": "Ver as fontes grátis",
    "home.uc.privacy.title": "Privacidade e segurança",
    "home.uc.privacy.blurb": "Proteja o que você compartilha antes que saia do aparelho.",
    "home.uc.privacy.o1": "Criptografar um arquivo antes de enviar",
    "home.uc.privacy.o2": "Remover a localização das fotos",
    "home.uc.privacy.o3": "Ocultar nomes e números de um PDF",
    "home.uc.privacy.o4": "Criar uma senha ou frase-senha forte",
    "home.uc.privacy.o5": "Conferir o checksum SHA-256 de um download",
    "home.uc.privacy.more": "Todas as ferramentas de segurança",
    "home.uc.everyday.title": "Dia a dia",
    "home.uc.everyday.blurb": "Respostas rápidas sobre dinheiro, datas, unidades e casa.",
    "home.uc.everyday.o1": "Calcular a parcela do empréstimo",
    "home.uc.everyday.o2": "Converter quilômetros, quilos e °F",
    "home.uc.everyday.o3": "Achar um horário de reunião entre fusos",
    "home.uc.everyday.o4": "Contar os dias úteis até um prazo",
    "home.uc.everyday.o5": "Criar um QR code de Wi-Fi para visitas",
    "home.uc.everyday.more": "Todas as utilidades do dia a dia",
    "home.pdfEyebrow": "Onde tudo começou",
    "home.pdfHeading": "O kit de PDF",
    "home.pdfLead": "Junte, comprima, edite, assine, converta, proteja e leia PDFs sem enviá-los. Ainda o coração do KissThePDF.",
    "home.pdfTools": "ferramentas de PDF",
    "home.pdfByCategory": "PDF por tarefa",
    "home.catGridEyebrow": "Navegue por categoria",
    "home.catGridHeading": "{count} categorias",
    "home.catGridLead": "{count} ferramentas grátis em uma só caixa. Abra uma categoria para ver todas as ferramentas dela.",
    "home.catCount": "{count} ferramentas",

    "udrop.badge": "Solte qualquer arquivo",
    "udrop.choose": "Escolher um arquivo",
    "udrop.title": "Solte um PDF",
    "udrop.subtitle": "ou uma imagem. Mostramos as ferramentas que servem.",
    "udrop.paste": "Colar",
    "udrop.unsupported": "Esse tipo de arquivo não é aceito aqui. Solte um PDF ou uma imagem.",
    "udrop.files": "{count} arquivos",
    "udrop.pickOne": "Escolha uma ferramenta. Seu arquivo abre nela na hora.",
    "udrop.pickMany": "Escolha uma ferramenta. Seus arquivos abrem nela na hora.",
    "udrop.clear": "Remover arquivo",

    "home.quickActions": "Ações rápidas",
    "home.allToolsArrow": "Todas as ferramentas →",
    "home.start.badge": "{count} ferramentas grátis · no seu navegador",
    "home.start.titleBefore": "O que você vai",
    "home.start.titleWord": "criar",
    "home.start.titleAfter": "hoje?",
    "home.start.sub": "PDFs, faturas, fontes, código, dados e muito mais. Grátis, privado e direto no seu navegador.",
    "home.start.tabTools": "Todas as ferramentas",
    "home.start.tabFonts": "Fontes grátis",
    "home.start.tabAi": "Ferramentas de IA",
    "home.start.tabGuides": "Guias",
    "home.start.searchPlaceholder": "Pesquise {count} ferramentas: juntar PDF, fatura, JSON…",
    "home.start.searchLabel": "Pesquisar todas as ferramentas",
    "home.start.searchEmpty": "Nenhuma ferramenta corresponde a “{q}”. Tente uma palavra mais curta.",
    "home.start.startHere": "Comece por aqui",
    "home.start.more": "Mais",
    "home.start.scrollLeft": "Rolar para a esquerda",
    "home.start.scrollRight": "Rolar para a direita",
    "home.start.continueTitle": "Continue de onde parou",
    "home.start.popularTitle": "Populares agora",
    "home.start.favoritesTitle": "Seus favoritos",
    "home.start.seeAll": "Ver tudo",
    "home.start.recentMeta": "Aberta recentemente",
    "home.start.popularMeta": "Popular",
    "home.recentTools": "Ferramentas recentes",
    "home.clear": "Limpar",
    "home.recentEmptyTitle": "Nada por aqui ainda",
    "home.recentEmptyText":
      "As ferramentas que você abrir aparecem aqui para você continuar de onde parou. Só os nomes das ferramentas são guardados, neste navegador.",
    "home.yourTools": "Suas ferramentas",
    "home.favEmptyTitle": "Fixe suas favoritas",
    "home.favEmptyText": "Toque na estrela de qualquer ferramenta para mantê-la aqui. Os favoritos ficam salvos neste navegador.",
    "home.curated": "Seleção",
    "home.mostUsed": "Mais usadas",
    "home.mostUsedText": "As ferramentas que as pessoas usam todos os dias, escolhidas a dedo por nós.",

    "home.catHeading.Organization": "Organizar PDFs",
    "home.catHeading.Pages": "Ferramentas de página",
    "home.catHeading.Convert": "Converter",
    "home.catHeading.Edit": "Editar e anotar",
    "home.catHeading.Security": "Segurança",
    "home.catHeading.Forms": "Formulários e assinatura",
    "home.catHeading.Enhancement": "Aprimorar",
    "home.catHeading.Reading": "Ler e comprimir",
    "home.catHeading.AI": "Ferramentas de IA",
    "home.catHeading.Design": "Ferramentas de design",
    "home.catHeading.Developer": "Ferramentas para devs",
    "home.catHeading.Data": "Dados e CSV",
    "home.catHeading.Business": "Negócios",
    "home.catHeading.Utilities": "Utilitários do dia a dia",
    "home.catHeading.Fonts": "Fontes grátis",
    "home.catHeading.Text": "Ferramentas de texto",
    "home.catHeading.Social": "Ferramentas para redes sociais",
    "home.catBlurb.Organization": "Junte, divida, reordene e extraia páginas dos seus documentos.",
    "home.catBlurb.Pages": "Gire, recorte, redimensione e corrija páginas individuais.",
    "home.catBlurb.Convert": "Transforme PDFs em imagens e texto, e imagens em PDFs.",
    "home.catBlurb.Edit": "Adicione texto, destaques, desenhos, formas e comentários.",
    "home.catBlurb.Security": "Oculte dados, proteja, desbloqueie e defina permissões.",
    "home.catBlurb.Forms": "Assine, preencha e crie formulários preenchíveis.",
    "home.catBlurb.Enhancement": "Números de página, marcas d'água, cabeçalhos e marcadores.",
    "home.catBlurb.Reading": "Veja, apresente, pesquise, compare e comprima PDFs, ou converse com um usando sua chave de IA.",
    "home.catBlurb.AI": "Converse, resuma, pesquise e compare usando sua própria chave de IA.",
    "home.catBlurb.Design": "Cores, gradientes, geradores de CSS, SVG e favicons.",
    "home.catBlurb.Developer": "Formatadores, codificadores, conversores e geradores de código.",
    "home.catBlurb.Data": "Limpe, analise, crie gráficos e converta CSV e JSON.",
    "home.catBlurb.Business": "Faturas, recibos, orçamentos e calculadoras de negócios.",
    "home.catBlurb.Utilities": "Calculadoras, conversores, QR codes, timers e mais.",
    "home.catBlurb.Fonts": "Baixe fontes gratuitas de licença aberta e encontre alternativas grátis a fontes premium.",
    "home.catBlurb.Text": "Conte, limpe, converta, compare e reescreva textos.",
    "home.catBlurb.Social": "Legendas, hashtags, bios, prévias de posts e tamanhos de imagem para cada rede.",
    "home.catAll": "Todas as {count} ferramentas · {label}",
    "home.open": "Abrir",

    "privacy.eyebrow": "Como funciona",
    "privacy.heading": "Seus arquivos. Seu aparelho.",
    "privacy.headingAccent": "Nenhum outro lugar.",
    "privacy.lead": "A maioria das ferramentas online envia seu arquivo ou texto, processa nos servidores delas e promete apagar depois. O KissThePDF pula o upload, então não há nada para apagar.",
    "privacy.step1Title": "Escolha uma ferramenta e solte o arquivo",
    "privacy.step1Text": "Escolha na caixa de ferramentas ou pesquise. Seu PDF, foto, CSV ou texto é aberto pelo navegador, do mesmo jeito que ele abre uma página.",
    "privacy.step2Title": "Seu aparelho faz o trabalho",
    "privacy.step2Text": "pdf.js, pdf-lib, qpdf em WebAssembly e o próprio Web Crypto do navegador rodam no seu processador. Nenhum servidor vê o arquivo.",
    "privacy.step3Title": "Baixe o resultado",
    "privacy.step3Text": "O PDF, a imagem, a fonte ou o código é criado na memória e salvo direto nos seus downloads. Fechou a aba, acabou.",
    "privacy.network":
      "Não precisa acreditar na nossa palavra: abra a aba Rede do navegador enquanto uma ferramenta roda. Seu arquivo nunca aparece.",
    "privacy.cta": "Como funciona por dentro",

    "faq.eyebrow": "Perguntas",
    "faq.heading": "Respostas",
    "faq.headingAccent": "diretas.",
    "faq.lead": "Ainda com dúvidas? A documentação explica como cada ferramenta funciona, e o blog fala de faturas, fontes, privacidade e comparações honestas.",
    "faq.full": "FAQ completo →",
    "faq.blog": "Ler o blog →",
    "faq.q1": "O KissThePDF é gratuito?",
    "faq.a1": "Sim. Todas as ferramentas são grátis: PDF, geradores de fatura e recibo, fontes, ferramentas de desenvolvimento e dados, calculadoras e conversores. Sem assinatura, sem paywall, sem marca d'água e sem limite diário.",
    "faq.q2": "Preciso criar uma conta?",
    "faq.a2": "Não. Não há cadastro nem login. Abra uma ferramenta e comece. Ferramentas recentes, favoritas e dados da empresa salvos ficam só no seu navegador.",
    "faq.q3": "Meus arquivos são enviados?",
    "faq.a3": "Não. Todas as ferramentas processam arquivos e textos no seu navegador, e nada é enviado a um servidor do KissThePDF. As ferramentas de IA opcionais são a exceção, por design: elas enviam o documento do seu navegador direto ao provedor de IA que você escolher, com a sua própria chave de API.",
    "faq.q4": "O que mais dá para fazer além de PDF?",
    "faq.a4": "Muita coisa. Gerar faturas, orçamentos e recibos em PDF, baixar fontes grátis e achar alternativas gratuitas a fontes pagas, formatar JSON e testar regex, limpar arquivos CSV, criptografar arquivos, remover a localização de fotos e usar calculadoras, conversores de unidades, QR codes e timers.",
    "faq.q5": "Dá para fazer nota fiscal brasileira aqui?",
    "faq.a5": "Não. O gerador de faturas cria faturas, recibos e orçamentos em PDF no navegador, inclusive faturas GST para a Índia, mas não emite NF-e nem documentos fiscais registrados na Receita. Use-o para cobranças e propostas simples.",
    "faq.q6": "As fontes podem ser usadas comercialmente?",
    "faq.a6": "As fontes da biblioteca são publicadas sob licenças abertas, a maioria pela SIL Open Font License e algumas pela Apache 2.0, que permitem uso comercial em designs, sites e documentos. Cada página de fonte mostra a licença.",
    "faq.q7": "O KissThePDF funciona no celular?",
    "faq.a7": "Sim. Funciona nos navegadores modernos de Android e iPhone. PDFs muito grandes e lotes pesados rodam melhor em um computador com mais memória.",
    "faq.q8": "Dá para usar offline?",
    "faq.a8": "Depois que a página de uma ferramenta carrega, muitas continuam funcionando sem conexão, porque o trabalho acontece no seu aparelho. O suporte offline completo não é garantido para todas.",
    "faq.q9": "Existe limite de tamanho de arquivo?",
    "faq.a9": "Não há limite no servidor, porque nada é enviado. O limite prático é a memória do seu aparelho; a maioria dos celulares e computadores lida bem com PDFs, fotos e CSVs do dia a dia.",
    "faq.q10": "Vocês rastreiam o que eu faço?",
    "faq.a10": "O site usa o Google Analytics para contar visitas às páginas. Ele nunca vê seus arquivos, o texto que você digita ou os resultados que você baixa, porque eles não saem do seu navegador.",

    "footer.home": "Página inicial do KissThePDF",
    "footer.tagline": "Ferramentas grátis de PDF, negócios, design, desenvolvimento e dia a dia que rodam inteiramente no seu navegador. Sem upload, sem conta, sem marca d'água.",
    "footer.colPopular": "Ferramentas populares",
    "footer.colConvert": "Converter",
    "footer.colMore": "Além do PDF",
    "footer.colLearn": "Aprender",
    "footer.colCompare": "Comparar",
    "footer.colProject": "Projeto",
    "footer.guides": "Guias passo a passo",
    "footer.documentation": "Documentação",
    "footer.faq": "FAQ",
    "footer.howItWorks": "Como funciona",
    "footer.alternative": "Alternativa ao {name}",
    "footer.email": "E-mail",
    "footer.architecture": "Arquitetura",
    "footer.privacy": "Privacidade",
    "footer.security": "Segurança",
    "footer.govtExamTools": "Ferramentas para concursos da Índia",
    "footer.rights": "© 2026 KissThePDF · Todos os direitos reservados",
    "footer.made": "Feito para quem prefere não enviar seus documentos para a internet.",
  },

  tools: {
    "merge-pdf": {
      name: "Juntar PDF",
      description: "Combine vários arquivos PDF em um único documento.",
      seoTitle: "Juntar PDF Online Grátis – Sem Upload",
      seoDescription:
        "Junte vários PDFs em um só arquivo em segundos e arraste para definir a ordem. Grátis, sem cadastro e sem upload: tudo roda no seu navegador.",
      h1: "Juntar PDF online grátis",
      intro:
        "Junte relatórios, contratos, extratos e digitalizações em um único PDF organizado. Adicione os arquivos, arraste-os para a ordem desejada e gere o documento final em segundos. A união é feita no seu navegador, no seu próprio aparelho, então seus arquivos não são enviados a nenhum servidor. Não há cadastro, marca d'água nem limite de uso.",
      howTo: {
        title: "Como juntar arquivos PDF",
        steps: [
          { name: "Adicione os PDFs", text: "Selecione ou arraste para a área de envio todos os arquivos que você quer juntar." },
          { name: "Defina a ordem", text: "Arraste os arquivos para cima ou para baixo até ficarem na sequência desejada." },
          { name: "Junte e baixe", text: "Clique no botão para juntar e baixe o PDF único gerado no seu aparelho." },
        ],
      },
      faqs: [
        {
          question: "Há limite de tamanho ou de páginas para juntar PDFs?",
          answer: "Não. O KissThePDF não impõe limite artificial de tamanho ou de páginas. O limite prático é a memória do seu aparelho.",
        },
        {
          question: "Posso juntar PDFs protegidos por senha?",
          answer: "Se o PDF pede senha para abrir, remova a senha antes com a ferramenta Remover senha de PDF e depois faça a união.",
        },
        {
          question: "Posso juntar imagens com PDFs?",
          answer: "Converta as imagens em PDF antes, com a ferramenta Imagens para PDF, e depois junte os arquivos.",
        },
        privacy,
      ],
    },
    "split-pdf": {
      name: "Dividir PDF",
      description: "Separe páginas ou intervalos de páginas de um PDF em arquivos independentes.",
      seoTitle: "Dividir PDF Online Grátis – Sem Upload",
      seoDescription:
        "Divida um PDF em páginas avulsas ou em intervalos como 1-3, 5, 7-10. Grátis, sem cadastro e sem upload: o arquivo é processado no seu navegador.",
      h1: "Dividir PDF online grátis",
      intro:
        "Separe um PDF grande em arquivos menores: extraia intervalos específicos (como 1-5, 8 e 12-16) ou transforme cada página em um PDF próprio. As páginas são copiadas como estão, sem recompressão, então texto, imagens e links mantêm a qualidade original. Tudo acontece no seu navegador, sem envio de arquivos, sem cadastro e sem marca d'água.",
      howTo: {
        title: "Como dividir um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Arraste o documento para a ferramenta Dividir PDF ou selecione-o no seu aparelho." },
          { name: "Defina os intervalos", text: "Informe os intervalos de páginas (por exemplo, 1-3, 5, 7-10) ou escolha separar todas as páginas." },
          { name: "Divida e baixe", text: "Clique para dividir e baixe as partes separadamente ou em um arquivo ZIP." },
        ],
      },
      faqs: [
        {
          question: "Como escrevo os intervalos de páginas?",
          answer: "Use vírgulas e hifens, por exemplo 1-4, 7, 9-12. Você pode extrair páginas avulsas ou vários trechos de uma vez.",
        },
        {
          question: "Dividir o PDF reduz a qualidade?",
          answer: "Não. As páginas são extraídas exatamente como estão no arquivo original, com texto, imagens e formatação preservados.",
        },
        sizeLimit,
        privacy,
      ],
    },
    "compress-pdf": {
      name: "Comprimir PDF",
      description: "Reduza o tamanho do arquivo mantendo a melhor qualidade possível.",
      seoTitle: "Comprimir PDF Online Grátis – Sem Upload",
      seoDescription:
        "Reduza o tamanho do PDF para enviar por e-mail, com três níveis de compressão. Grátis, sem cadastro e sem upload: funciona direto no navegador.",
      h1: "Comprimir PDF online grátis",
      intro:
        "Diminua o tamanho de PDFs pesados para enviar por e-mail ou cumprir o limite de upload de portais e formulários. A ferramenta otimiza a estrutura interna do arquivo e as imagens, e mostra o tamanho antes e depois para você comparar. A compressão roda no seu navegador, então documentos pessoais e financeiros não saem do seu aparelho. Sem cadastro, sem marca d'água e sem limite diário.",
      howTo: {
        title: "Como comprimir um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Solte o arquivo na ferramenta Comprimir PDF." },
          { name: "Escolha o nível de compressão", text: "Selecione o equilíbrio entre tamanho e qualidade que atende ao seu caso." },
          { name: "Comprima e baixe", text: "Clique para comprimir, confira a economia de tamanho e baixe o arquivo otimizado." },
        ],
      },
      faqs: [
        {
          question: "Quanto o arquivo pode diminuir?",
          answer:
            "Depende do conteúdo. PDFs com imagens digitalizadas em alta resolução costumam diminuir bastante; arquivos que já estão otimizados diminuem pouco.",
        },
        {
          question: "A compressão deixa o texto borrado?",
          answer: "Não. O texto vetorial do PDF não perde nitidez. A redução vem da otimização da estrutura do arquivo e das imagens.",
        },
        sizeLimit,
        privacy,
      ],
    },
    "pdf-to-jpg": {
      name: "PDF para JPG",
      description: "Converta páginas de PDF em imagens JPG de alta qualidade.",
      seoTitle: "Converter PDF em JPG Online Grátis – Sem Upload",
      seoDescription:
        "Transforme cada página do PDF em uma imagem JPG de alta qualidade e baixe na hora. Grátis, sem cadastro e sem upload: a conversão roda no navegador.",
      h1: "Converter PDF em JPG online grátis",
      intro:
        "Transforme cada página do seu PDF em uma imagem JPG pronta para compartilhar, colar em apresentações ou enviar por mensagem. A conversão é feita no seu navegador, então o documento não é enviado a nenhum servidor. É grátis, sem cadastro e sem marca d'água.",
      howTo: {
        title: "Como converter PDF em JPG",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta." },
          { name: "Ajuste as opções", text: "Escolha as opções de conversão disponíveis, como a qualidade das imagens." },
          { name: "Converta e baixe", text: "Clique para converter e baixe as imagens JPG geradas no seu aparelho." },
        ],
      },
      faqs: [free, privacy, mobile],
    },
    "jpg-to-pdf": {
      name: "JPG para PDF",
      description: "Converta imagens JPG em um único documento PDF.",
      seoTitle: "Converter JPG em PDF Online Grátis – Sem Upload",
      seoDescription:
        "Converta fotos JPG e JPEG em um único PDF, sem marca d'água. Grátis, sem cadastro e sem upload: suas imagens ficam no navegador e nunca são enviadas.",
      h1: "Converter JPG em PDF online grátis",
      intro:
        "Reúna fotos e digitalizações em JPG em um único PDF. Adicione as imagens, coloque-as na ordem certa, escolha o tamanho da página (A4, Carta ou ajustado à imagem) e a orientação, e baixe o documento. As imagens são processadas no seu navegador e nunca são enviadas a um servidor.",
      howTo: {
        title: "Como converter JPG em PDF",
        steps: [
          { name: "Adicione as imagens", text: "Selecione os arquivos JPG ou JPEG, ou arraste-os para a ferramenta." },
          { name: "Organize e ajuste", text: "Coloque as imagens em ordem e escolha o tamanho e a orientação da página." },
          { name: "Converta e baixe", text: "Clique para converter e baixe o PDF com uma página para cada imagem." },
        ],
      },
      faqs: [
        free,
        {
          question: "A qualidade das fotos é reduzida?",
          answer: "Não. As imagens JPEG comuns são incorporadas ao PDF como estão, sem nova compressão.",
        },
        privacy,
      ],
    },
    "images-to-pdf": {
      name: "Imagens para PDF",
      description: "Junte várias imagens de qualquer formato em um único PDF.",
      seoTitle: "Converter Imagem em PDF Grátis – Sem Upload",
      seoDescription:
        "Junte imagens JPG, PNG e WebP em um único PDF em poucos cliques. Grátis, sem cadastro e sem upload: as imagens são processadas no seu navegador.",
      h1: "Converter imagem em PDF online grátis",
      intro:
        "Combine imagens JPG, PNG, WebP, GIF, BMP, TIFF ou SVG em um único PDF, com uma página por imagem e na ordem que você definir. Ajuste o tamanho da página, a orientação e as margens antes de converter. Tudo é processado no seu navegador: as imagens não saem do seu aparelho.",
      howTo: {
        title: "Como converter imagens em PDF",
        steps: [
          { name: "Adicione as imagens", text: "Selecione ou arraste as imagens, mesmo que sejam de formatos diferentes." },
          { name: "Organize e ajuste", text: "Defina a ordem das imagens, o tamanho da página, a orientação e as margens." },
          { name: "Converta e baixe", text: "Clique para converter e baixe um PDF com uma página para cada imagem." },
        ],
      },
      faqs: [
        {
          question: "Quais formatos de imagem são aceitos?",
          answer: "JPG, PNG, WebP, GIF, BMP, TIFF e SVG. Você pode misturar formatos no mesmo PDF.",
        },
        free,
        privacy,
      ],
    },
    "pdf-to-word": {
      name: "PDF para Word",
      description: "Converta um PDF em um documento Word (.docx) editável, com títulos, listas e imagens.",
      seoTitle: "Converter PDF em Word Grátis – Sem Upload",
      seoDescription:
        "Converta PDF em Word (.docx) editável com texto, títulos, listas e imagens; tabelas viram texto simples. Grátis, sem cadastro e sem upload, no navegador.",
      h1: "Converter PDF em Word (.docx) online grátis",
      intro:
        "Transforme um PDF em um documento Word que você pode editar. O conversor lê o texto de cada página e o reconstrói em parágrafos de verdade: textos maiores viram títulos, negrito e itálico são mantidos e as listas viram listas do Word. Você pode incluir as imagens e escolher todas as páginas ou um intervalo. O resultado é uma aproximação editável, não uma cópia exata: páginas com várias colunas, tabelas e formulários saem como parágrafos simples e as fontes são trocadas por uma fonte padrão. PDFs digitalizados não têm texto para converter; nesse caso, use antes a ferramenta OCR de PDF. Tudo roda no seu navegador e o arquivo nunca é enviado.",
      howTo: {
        title: "Como converter PDF em Word",
        steps: [
          { name: "Adicione o PDF", text: "Solte o PDF na ferramenta PDF para Word." },
          { name: "Escolha as opções", text: "Defina as páginas que serão convertidas e se as imagens devem ser incluídas." },
          { name: "Converta e baixe", text: "Clique para converter, leia o resumo do que foi convertido e baixe o arquivo .docx." },
        ],
      },
      faqs: [
        {
          question: "O arquivo Word fica idêntico ao PDF?",
          answer:
            "Não. Texto, títulos, negrito, itálico, listas simples e imagens são reconstruídos para você editar, mas o layout é aproximado. Páginas com várias colunas, tabelas e formulários viram parágrafos simples e as fontes são substituídas por uma fonte padrão.",
        },
        {
          question: "Funciona com PDFs digitalizados?",
          answer:
            "Não diretamente. Páginas digitalizadas são imagens sem camada de texto, então não há o que converter, e a ferramenta avisa em vez de entregar um documento vazio. Passe o arquivo antes pela ferramenta OCR de PDF e converta o PDF pesquisável gerado.",
        },
        {
          question: "Quais programas abrem o resultado?",
          answer: "O download é um arquivo .docx padrão, que abre no Microsoft Word, LibreOffice Writer, Google Docs e Apple Pages.",
        },
        {
          question: "Meu PDF é enviado para algum servidor?",
          answer: "Não. O PDF é lido e o arquivo Word é montado no seu navegador, então o documento nunca sai do seu aparelho.",
        },
      ],
    },
    "ocr-pdf": {
      name: "OCR de PDF",
      description: "Torne um PDF digitalizado pesquisável e copiável com OCR que roda no seu navegador.",
      seoTitle: "OCR de PDF Online Grátis – Sem Upload",
      seoDescription:
        "Deixe PDFs digitalizados pesquisáveis e copiáveis com OCR em 8 idiomas, incluindo português. Grátis, sem cadastro e sem upload: roda no navegador.",
      h1: "OCR de PDF: torne pesquisável um PDF digitalizado",
      intro:
        "Torne pesquisável um PDF digitalizado. O OCR lê o texto de cada página e o adiciona como uma camada invisível exatamente sobre as palavras: as páginas continuam com a mesma aparência, mas agora você pode pesquisar, selecionar e copiar. Você também recebe o texto reconhecido em um arquivo .txt. Escolha um ou mais idiomas: inglês, hindi, espanhol, francês, alemão, português, indonésio ou italiano. O reconhecimento roda no seu navegador com o motor Tesseract, então o documento não é enviado. Só o motor de OCR e os arquivos dos idiomas escolhidos são baixados, e o navegador os guarda para a próxima vez.",
      howTo: {
        title: "Como fazer OCR em um PDF digitalizado",
        steps: [
          { name: "Adicione o PDF", text: "Solte o PDF digitalizado na ferramenta OCR de PDF." },
          { name: "Escolha os idiomas", text: "Marque os idiomas que aparecem no documento. Páginas que já têm texto são puladas, a menos que você force o OCR." },
          { name: "Execute o OCR e baixe", text: "Inicie o reconhecimento, aguarde a leitura de cada página e baixe o PDF pesquisável ou o arquivo de texto." },
        ],
      },
      faqs: [
        {
          question: "Meu documento digitalizado é enviado?",
          answer:
            "Não. As páginas são lidas no seu navegador e o PDF nunca sai do seu aparelho. Os únicos downloads são o motor de OCR e os arquivos dos idiomas que você selecionar.",
        },
        {
          question: "Quais idiomas são reconhecidos?",
          answer: "Inglês, hindi, espanhol, francês, alemão, português, indonésio e italiano. Você pode selecionar mais de um para documentos mistos.",
        },
        {
          question: "O OCR muda a aparência do PDF?",
          answer: "Não. As páginas originais são mantidas. As palavras reconhecidas são adicionadas como texto invisível nas mesmas posições.",
        },
        {
          question: "Qual é a precisão?",
          answer:
            "Digitalizações limpas e retas de texto impresso são bem reconhecidas. Imagens borradas ou tortas, letras muito pequenas e manuscritos geram erros. A ferramenta indica as páginas difíceis de ler; confira nomes e números antes de confiar neles.",
        },
      ],
    },
    "edit-pdf": {
      name: "Editar PDF",
      description: "Editor de PDF interativo para adicionar texto, desenhos, formas e anotações.",
      seoTitle: "Editar PDF Online Grátis – Sem Upload",
      seoDescription:
        "Edite PDFs adicionando texto, formas, desenhos, destaques e notas. Grátis, sem cadastro e sem upload: o editor funciona direto no seu navegador.",
      h1: "Editar PDF online grátis",
      intro:
        "Edite PDFs online com um conjunto completo de ferramentas de marcação: adicione caixas de texto, imagens, formas (retângulos, círculos, setas e linhas), desenhos à mão livre, destaques, tachados e notas. Diferente dos editores em nuvem, que guardam seus arquivos em servidores de terceiros, aqui todas as alterações são feitas no seu navegador. Contratos, formulários e documentos pessoais ficam no seu aparelho. Sem cadastro, sem marca d'água e sem limite de uso.",
      howTo: {
        title: "Como editar um PDF online",
        steps: [
          { name: "Adicione o PDF", text: "Arraste o documento para o editor ou selecione-o no seu aparelho." },
          { name: "Escolha uma ferramenta", text: "Selecione na barra de ferramentas o que quer adicionar: texto, formas, caneta, marca-texto, imagem ou notas." },
          { name: "Faça as edições", text: "Clique ou arraste na página para inserir o conteúdo e ajuste fontes e cores." },
          { name: "Salve e baixe", text: "Salve o PDF editado e baixe o arquivo para o seu aparelho." },
        ],
      },
      faqs: [
        {
          question: "O KissThePDF é realmente gratuito e sem limites?",
          answer: "Sim. Não há planos pagos, cotas diárias de uso nem inserção de marca d'água.",
        },
        {
          question: "Posso adicionar texto novo e personalizar a fonte?",
          answer: "Sim. Você pode colocar caixas de texto em qualquer ponto do documento e ajustar fonte, tamanho, cor e alinhamento.",
        },
        {
          question: "Meus PDFs são enviados a algum servidor de terceiros?",
          answer: "Não. O editor roda inteiramente no seu navegador. Seus documentos nunca são enviados, registrados ou compartilhados.",
        },
        {
          question: "Quais navegadores são compatíveis?",
          answer: "Chrome, Safari, Firefox, Edge e os navegadores modernos de celular, no Windows, macOS, Linux, iOS e Android.",
        },
      ],
    },
    "rotate-pdf": {
      name: "Girar PDF",
      description: "Gire páginas individuais ou o documento inteiro.",
      seoTitle: "Girar PDF Online Grátis – Sem Upload",
      seoDescription:
        "Gire páginas individuais ou o PDF inteiro vendo a pré-visualização e salve o arquivo corrigido. Grátis, sem cadastro e sem upload, no navegador.",
      h1: "Girar PDF online grátis",
      intro:
        "Corrija páginas que ficaram de lado ou de cabeça para baixo. Veja a pré-visualização das páginas, gire só as que precisam ou o documento inteiro e salve o arquivo corrigido. A rotação é feita no seu navegador, sem enviar o PDF a nenhum servidor, sem cadastro e sem marca d'água.",
      howTo: {
        title: "Como girar páginas de um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta Girar PDF." },
          { name: "Gire as páginas", text: "Gire páginas individuais ou todas de uma vez, acompanhando a pré-visualização." },
          download,
        ],
      },
      faqs: [
        {
          question: "Posso girar apenas algumas páginas?",
          answer: "Sim. Você pode girar páginas individuais ou aplicar a rotação ao documento inteiro.",
        },
        free,
        privacy,
      ],
    },
    "delete-pdf-pages": {
      name: "Excluir páginas",
      description: "Remova páginas indesejadas do seu PDF com segurança.",
      seoTitle: "Excluir Páginas de PDF Grátis – Sem Upload",
      seoDescription:
        "Selecione e exclua as páginas que você não quer no PDF e baixe o arquivo limpo. Grátis, sem cadastro e sem upload: tudo roda no seu navegador.",
      h1: "Excluir páginas de PDF online grátis",
      intro:
        "Remova páginas em branco, repetidas ou que você não quer compartilhar. Selecione as páginas que devem sair e baixe um novo PDF só com o restante. O arquivo original não é alterado e nada é enviado: o processamento acontece no seu navegador.",
      howTo: {
        title: "Como excluir páginas de um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta Excluir páginas." },
          { name: "Selecione as páginas", text: "Marque as páginas que você quer remover do documento." },
          download,
        ],
      },
      faqs: [
        {
          question: "O arquivo original é modificado?",
          answer: "Não. A ferramenta gera um novo PDF sem as páginas removidas. O arquivo original no seu aparelho continua intacto.",
        },
        free,
        privacy,
      ],
    },
    "extract-pdf-pages": {
      name: "Extrair páginas",
      description: "Crie um novo PDF contendo apenas as páginas selecionadas.",
      seoTitle: "Extrair Páginas de PDF Grátis – Sem Upload",
      seoDescription:
        "Extraia só as páginas que você escolher e salve tudo em um novo PDF. Grátis, sem cadastro e sem upload: o arquivo é processado no seu navegador.",
      h1: "Extrair páginas de PDF online grátis",
      intro:
        "Guarde só as páginas de que você precisa. Clique nas miniaturas das páginas desejadas ou digite os números (por exemplo, 1-3, 7) e baixe um novo PDF apenas com elas. As páginas são copiadas sem perda de qualidade e o arquivo é processado no seu navegador, sem envio.",
      howTo: {
        title: "Como extrair páginas de um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta Extrair páginas." },
          { name: "Escolha as páginas", text: "Clique nas miniaturas das páginas desejadas ou digite os números, como 1-3, 7." },
          { name: "Extraia e baixe", text: "Clique para extrair e baixe um novo PDF que contém apenas essas páginas." },
        ],
      },
      faqs: [
        {
          question: "Qual é a diferença entre extrair e dividir?",
          answer: "Extrair cria um único PDF com as páginas escolhidas. Dividir separa o documento em vários arquivos.",
        },
        free,
        privacy,
      ],
    },
    "organize-pdf": {
      name: "Organizar PDF",
      description: "Gerenciador de páginas completo para reordenar, excluir, girar e duplicar páginas.",
      seoTitle: "Organizar PDF Online Grátis – Sem Upload",
      seoDescription:
        "Reordene, gire, duplique e exclua páginas de PDF em um único gerenciador visual. Grátis, sem cadastro e sem upload: roda direto no navegador.",
      h1: "Organizar PDF online grátis",
      intro:
        "Arrume um PDF inteiro em uma única tela. Veja todas as páginas em miniatura e reordene, gire, duplique ou exclua o que for preciso antes de salvar. O documento é processado no seu navegador, sem envio a servidores, sem cadastro e sem marca d'água.",
      howTo: {
        title: "Como organizar as páginas de um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta Organizar PDF." },
          { name: "Arrume as páginas", text: "Reordene, gire, duplique ou exclua páginas usando as miniaturas." },
          download,
        ],
      },
      faqs: [
        {
          question: "O que posso fazer com as páginas?",
          answer: "Reordenar, girar, duplicar e excluir páginas, tudo na mesma tela, antes de salvar o novo PDF.",
        },
        free,
        privacy,
      ],
    },
    "reorder-pages": {
      name: "Reordenar páginas",
      description: "Reorganize as páginas do PDF em qualquer sequência.",
      seoTitle: "Reordenar Páginas de PDF Grátis – Sem Upload",
      seoDescription:
        "Mude a ordem das páginas do PDF arrastando e soltando e baixe o resultado. Grátis, sem cadastro e sem upload: o arquivo não sai do seu navegador.",
      h1: "Reordenar páginas de PDF online grátis",
      intro:
        "Coloque as páginas do seu PDF na ordem certa. Arraste as miniaturas até a sequência desejada e baixe o documento reorganizado. O conteúdo das páginas não é alterado e o arquivo é processado no seu navegador, sem envio e sem cadastro.",
      howTo: {
        title: "Como reordenar as páginas de um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta Reordenar páginas." },
          { name: "Arraste as páginas", text: "Arraste e solte as páginas até que fiquem na sequência desejada." },
          download,
        ],
      },
      faqs: [
        {
          question: "Reordenar altera o conteúdo das páginas?",
          answer: "Não. Só a ordem muda. Texto, imagens e formatação de cada página continuam iguais.",
        },
        free,
        privacy,
      ],
    },
    "protect-pdf": {
      name: "Proteger PDF",
      description: "Proteja seu PDF com senha de abertura e senha de proprietário.",
      seoTitle: "Proteger PDF com Senha Grátis – Sem Upload",
      seoDescription:
        "Coloque senha no PDF para controlar quem pode abrir ou alterar o arquivo. Grátis, sem cadastro e sem upload: a criptografia é feita no navegador.",
      h1: "Proteger PDF com senha online grátis",
      intro:
        "Coloque uma senha no seu PDF para que só quem a conhece consiga abrir o arquivo. Digite a senha, confirme e baixe uma cópia criptografada com AES-256. A criptografia é feita no seu navegador, então nem o documento nem a senha são enviados a um servidor. Guarde bem a senha: sem ela, o arquivo não abre.",
      howTo: {
        title: "Como proteger um PDF com senha",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta Proteger PDF." },
          { name: "Defina a senha", text: "Digite a senha de abertura e repita-a no campo de confirmação." },
          { name: "Proteja e baixe", text: "Clique para proteger e baixe a cópia que só abre com essa senha." },
        ],
      },
      faqs: [
        {
          question: "Qual criptografia é usada?",
          answer: "O arquivo é criptografado com AES-256. Depois de criptografar, a ferramenta reabre o arquivo para confirmar que a senha funciona.",
        },
        {
          question: "E se eu esquecer a senha?",
          answer: "Não há como recuperá-la: o KissThePDF não guarda sua senha nem seu arquivo. Mantenha a senha em um lugar seguro.",
        },
        free,
        privacy,
      ],
    },
    "remove-pdf-password": {
      name: "Remover senha de PDF",
      description: "Remova a proteção por senha de PDFs que você tem autorização para abrir.",
      seoTitle: "Remover Senha de PDF Online Grátis – Sem Upload",
      seoDescription:
        "Desbloqueie PDFs com senha que você tem autorização para abrir e salve uma cópia sem restrições. Grátis, sem cadastro e sem upload, no navegador.",
      h1: "Remover senha de PDF online grátis",
      intro:
        "Salve uma cópia sem senha de um PDF que você tem autorização para abrir. Adicione o arquivo, digite a senha de abertura (ou a senha de proprietário) e baixe a cópia desbloqueada. É preciso conhecer a senha: a ferramenta não quebra senhas. Se o arquivo só tem restrições e abre sem senha, elas são removidas sem pedir nada. Tudo roda no seu navegador.",
      howTo: {
        title: "Como remover a senha de um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo protegido ou arraste-o para a ferramenta." },
          { name: "Digite a senha", text: "Informe a senha com que o arquivo abre ou a senha de proprietário." },
          { name: "Remova e baixe", text: "Clique para remover a senha e baixe a cópia sem proteção." },
        ],
      },
      faqs: [
        {
          question: "Preciso saber a senha?",
          answer: "Sim, quando o arquivo pede senha para abrir. A ferramenta não descobre nem quebra senhas; ela serve para arquivos que você tem autorização para abrir.",
        },
        {
          question: "E se o PDF abre sem senha, mas tem restrições?",
          answer: "Nesse caso, as restrições (como impressão ou cópia bloqueadas) são removidas sem pedir senha.",
        },
        free,
        privacy,
      ],
    },
    "page-numbers": {
      name: "Numerar páginas",
      description: "Adicione números de página personalizáveis na margem superior ou inferior.",
      seoTitle: "Numerar Páginas de PDF Grátis – Sem Upload",
      seoDescription:
        "Numere as páginas do PDF escolhendo posição, fonte e formato dos números. Grátis, sem cadastro e sem upload: o arquivo é processado no navegador.",
      h1: "Numerar páginas de PDF online grátis",
      intro:
        "Numere as páginas de relatórios, trabalhos e contratos em poucos cliques. Escolha a posição, a fonte e o formato dos números e baixe o PDF numerado. O arquivo é processado no seu navegador, sem envio, sem cadastro e sem marca d'água.",
      howTo: {
        title: "Como numerar as páginas de um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta Numerar páginas." },
          { name: "Ajuste a numeração", text: "Escolha a posição, a fonte e o formato dos números." },
          download,
        ],
      },
      faqs: [
        {
          question: "Posso escolher onde os números aparecem?",
          answer: "Sim. Você define a posição na margem superior ou inferior, além da fonte e do formato da numeração.",
        },
        free,
        privacy,
      ],
    },
    "watermark-pdf": {
      name: "Marca d'água em PDF",
      description: "Adicione marcas d'água de texto ou imagem às páginas do PDF.",
      seoTitle: "Marca d'Água em PDF Online Grátis – Sem Upload",
      seoDescription:
        "Coloque marca d'água de texto ou a imagem do seu logotipo nas páginas do PDF. Grátis, sem cadastro e sem upload: tudo é feito no seu navegador.",
      h1: "Colocar marca d'água em PDF online grátis",
      intro:
        "Identifique seus documentos com um texto como “Confidencial” ou “Rascunho”, ou com a imagem do seu logotipo. Adicione o PDF, configure a marca d'água e baixe o resultado. O KissThePDF não coloca marca própria nos seus arquivos: só aparece a que você definir. O processamento acontece no seu navegador, sem envio do arquivo.",
      howTo: {
        title: "Como colocar marca d'água em um PDF",
        steps: [
          { name: "Adicione o PDF", text: "Selecione o arquivo ou arraste-o para a ferramenta." },
          { name: "Configure a marca d'água", text: "Digite o texto ou escolha uma imagem e ajuste a aparência como preferir." },
          download,
        ],
      },
      faqs: [
        {
          question: "Posso usar meu logotipo como marca d'água?",
          answer: "Sim. Além de texto, você pode aplicar uma imagem, como o logotipo da sua empresa.",
        },
        free,
        privacy,
      ],
    },
  },
};

export default pack;
