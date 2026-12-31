const itens = document.querySelectorAll('.reveal');
const menu = document.querySelector('.menu');
const botaoMenu = document.querySelector('.menu-toggle');
const botaoTopo = document.querySelector('.voltar-topo');

function revelarElemento(item){
  item.classList.add('ativo');
}

if('IntersectionObserver' in window){
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if(entrada.isIntersecting){
        revelarElemento(entrada.target);
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold:0, rootMargin:'0px 0px -40px 0px' });

  itens.forEach(item => observador.observe(item));
}else{
  itens.forEach(revelarElemento);
}

function definirEstadoMenu(aberto){
  if(!menu || !botaoMenu) return;
  menu.classList.toggle('aberto', aberto);
  botaoMenu.classList.toggle('ativo', aberto);
  botaoMenu.setAttribute('aria-expanded', aberto ? 'true' : 'false');
  botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
}

function alternarMenu(){
  const aberto = menu.classList.toggle('aberto');
  definirEstadoMenu(aberto);
}

if(botaoMenu && menu){
  botaoMenu.addEventListener('click', alternarMenu);

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      definirEstadoMenu(false);
    });
  });

  document.addEventListener('click', evento => {
    if(menu.classList.contains('aberto') && !evento.target.closest('.topo')){
      definirEstadoMenu(false);
    }
  });

  window.addEventListener('keydown', evento => {
    if(evento.key === 'Escape' && menu.classList.contains('aberto')){
      definirEstadoMenu(false);
      botaoMenu.focus();
    }
  });

  window.addEventListener('resize', () => {
    if(window.innerWidth > 900) definirEstadoMenu(false);
  }, { passive:true });
}

function controlarBotaoTopo(){
  if(!botaoTopo) return;
  botaoTopo.classList.toggle('visivel', window.scrollY > 500);
}

window.addEventListener('scroll', controlarBotaoTopo, { passive:true });
window.addEventListener('load', controlarBotaoTopo);

const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

const lightbox = document.querySelector('.lightbox');
const fotoAmpliacao = lightbox?.querySelector('.foto-ampliacao');
const lightboxImagem = fotoAmpliacao?.querySelector('img');
const lightboxLegenda = lightbox?.querySelector('p');
const lightboxFechar = lightbox?.querySelector('.lightbox-fechar');
const lightboxAnterior = lightbox?.querySelector('.lightbox-anterior');
const lightboxProximo = lightbox?.querySelector('.lightbox-proximo');
const lightboxContador = lightbox?.querySelector('.lightbox-contador');
const lightboxMiniaturas = lightbox?.querySelector('.lightbox-miniaturas');
let ultimoFoco = null;
let imagensAbertas = [];
let imagemAtual = 0;
let toqueInicial = null;

const galeriasProdutos = {
  'livros-de-memorias': [
    {src:'img/produtos/livro-memorias-frente.webp',alt:'Capa frontal azul de livro de memórias personalizado com fotografia',legenda:'Capa personalizada · acabamento Wire-O e elástico'},
    {src:'img/produtos/livro-memorias-verso.webp',alt:'Contracapa azul do livro de memórias com mensagem e elástico',legenda:'Contracapa personalizada · detalhes do acabamento'},
    {src:'img/produtos/livro-memorias-anuncio.webp',alt:'Arte de divulgação de livros de memórias personalizados em azul e rosa',legenda:'Exemplos de personalização · arte de divulgação',referencia:true}
  ],
 'cartoes-visita': [
  {src:'img/produtos/cartoes.webp',alt:'Exemplos de cartões de visita',legenda:'Cartões de visita · imagem ilustrativa',referencia:true},
  {src:'img/cartoes-visita-foto-1-v66.webp',alt:'Cartões de visita Art Brother Novembro Azul em detalhe',legenda:'Cartões de Visita — Detalhes da Produção'},
  {src:'img/cartoes-visita-foto-2-v66.webp',alt:'Conjunto de cartões de visita Art Brother Novembro Azul',legenda:'Cartões de Visita — Frente e Verso'}
 ],
  'blocos-de-notas': [{src:'img/produtos/blocos.webp',alt:'Bloco de ordem de serviço e bloco com capa kraft',legenda:'Blocos de notas · imagem ilustrativa'}],
  'livros-cadernos-wire-o': [
    {src:'img/produtos/wire-o-fundo-claro.webp',alt:'Livros impressos com encadernação Wire-O em fundo claro',legenda:'Livros Wire-O · imagem ilustrativa',referencia:true},
    {src:'img/produtos/wire-o.webp',alt:'Livros impressos com encadernação Wire-O',legenda:'Livros impressos com acabamento Wire-O'},
    {src:'img/livros-cadernos-wire-o-1.webp',alt:'Livros e cadernos na bancada da Art Brother',legenda:'Livros e cadernos Wire-O na bancada da gráfica'},
    {src:'img/livros-cadernos-wire-o-2.webp',alt:'Livros e cadernos personalizados expostos na Art Brother',legenda:'Livros e Cadernos Personalizados Wire-O — Produção Art Brother'}
  ],
  'planner-2027': [
    {src:'img/produtos/planner-2027.jpg', alt:'Capa com folhagem dourada, elástico e Wire-O', legenda:'Planner 2027 · exemplo de capa enviada pela cliente'},
    {src:'img/produtos/planner-miolo.jpg', alt:'Páginas internas do planner', legenda:'Miolo escolhido pela cliente'},
    {src:'img/produtos/planner-wire.jpg', alt:'Detalhe dos anéis brancos de metal', legenda:'Acabamento em Wire-O'}
  ],
  'kits-festa': [
    {src:'img/galeria/festas-eventos-kit-completo.webp', alt:'Caixas e rótulos em tema neon', legenda:'Kit personalizado para festa'},
    {src:'img/galeria/festas-eventos-kits-adesivos.webp', alt:'Adesivos e rótulos do kit', legenda:'Adesivos e rótulos combinando com o tema'}
  ],
  'agenda-2027': [{ src:'img/produtos/agenda.webp', alt:'Agenda 2027 com capa personalizada', legenda:'Agenda 2027 · imagem ilustrativa' }],
  'livro-colorir': [
    { src:'img/produtos/bobzinho.webp', alt:'Arte colorida de Bobzinho e sua turma', legenda:'Arte da capa de Bobzinho e sua turma' },
    { src:'img/galeria/bobzinho.webp', alt:'Capa do Livrinho de Colorir Bobzinho', legenda:'Capa do Livrinho de Colorir Bobzinho' },
    { src:'img/galeria/bobzinho-praia.webp', alt:'Livrinho de colorir com Bobzinho na praia', legenda:'Bobzinho na Praia' },
    { src:'img/galeria/bobzinho-aniversario.webp', alt:'Livrinho de colorir com a festa do Bobzinho', legenda:'Festa do Bobzinho' },
    { src:'img/galeria/bobzinho-arte.webp', alt:'Livrinho de colorir com Bobzinho fazendo arte', legenda:'Bobzinho Criativo' }
  ],
  'festas-eventos': [
    { src:'img/produtos/caixas-fundo-claro.webp', alt:'Caixas para festa em tons lilás sobre fundo claro', legenda:'Caixas personalizadas · imagem ilustrativa', referencia:true },
    { src:'img/produtos/caixas.webp', alt:'Caixas de festa em tons pastel com laços lilás', legenda:'Caixinhas de festa com laços lilás' },
    { src:'img/galeria/festas-eventos-caixas-milk.webp', alt:'Caixas Milk e personalizados para festa neon', legenda:'Caixas Milk para festa neon' },
    { src:'img/galeria/festas-eventos-kits-adesivos.webp', alt:'Kit de caixas, adesivos e rótulos personalizados para festa neon', legenda:'Adesivos e rótulos do kit neon' },
    { src:'img/galeria/festas-eventos-kit-completo.webp', alt:'Kit completo de personalizados para festa neon', legenda:'Conjunto de personalizados para festa neon' },
    { src:'img/galeria/caixas-festa-personalizadas-1.webp', alt:'Caixas personalizadas para festa com tema de ursinho e mel', legenda:'Caixinhas de ursinho na bancada da gráfica' },
    { src:'img/galeria/caixas-festa-personalizadas-2.webp', alt:'Conjunto de caixas personalizadas em tons de amarelo', legenda:'Detalhe do conjunto de caixinhas de ursinho' },
    { src:'img/produtos/pulseiras.webp', alt:'Pulseiras personalizadas e cartelas para aniversário', legenda:'Pulseiras e cartelas de aniversário' }
  ],
  'cadernetas-pet': [
    { src:'img/cadernetas-pet.webp', alt:'Modelos de cadernetas de saúde e vacinação para pets', legenda:'Modelos de Cadernetas Pet' },
    { src:'img/galeria/caderneta-pet-cachorro-macho.webp', alt:'Caderneta de vacinação para cachorro macho', legenda:'Caderneta para Cachorro — Macho' },
    { src:'img/galeria/caderneta-pet-cachorro-femea.webp', alt:'Caderneta de vacinação para cachorro fêmea', legenda:'Caderneta para Cachorro — Fêmea' },
    { src:'img/galeria/caderneta-pet-passaro.webp', alt:'Caderneta de saúde e cuidados para pássaro', legenda:'Caderneta para Pássaro' },
    { src:'img/galeria/caderneta-pet-gato-macho.webp', alt:'Caderneta de saúde para gato macho', legenda:'Caderneta para Gato — Macho' },
    { src:'img/galeria/caderneta-pet-gato-femea.webp', alt:'Caderneta de saúde para gato fêmea', legenda:'Caderneta para Gato — Fêmea' }
  ],
  'fotografias': [
    {src:'img/produtos/fotografias.webp',alt:'Exemplos de impressões fotográficas',legenda:'Impressão fotográfica · imagem ilustrativa'},
    {src:'img/galeria/impressao-fotografias.webp',alt:'Arte com exemplos de fotografias e molduras',legenda:'Formatos de impressão e opções de molduras'}
  ],
  'polaroids': [
    {src:'img/produtos/polaroids.webp',alt:'Exemplos de fotos no estilo Polaroid',legenda:'Fotos estilo Polaroid · imagem ilustrativa'},
    {src:'img/galeria/impressao-polaroids.webp',alt:'Arte com exemplos de fotos no estilo Polaroid',legenda:'Modelos de fotos estilo Polaroid'}
  ],
  'cadernos-personalizados': [
    { src:'img/produtos/cadernos.webp', alt:'Coleção com oito cadernos personalizados', legenda:'Coleção de cadernos com capas personalizadas' },
    { src:'img/galeria/caderno-personalizado-professora.webp', alt:'Caderno floral lilás personalizado para professora', legenda:'Caderno floral personalizado para professora' },
    { src:'img/produtos/apostilas.webp', alt:'Caderno de escala personalizado para empresa', legenda:'Caderno de escala para equipe' },
    { src:'img/galeria/cadernos-personalizados-anuncio.webp', alt:'Arte com exemplo de caderno floral personalizado', legenda:'Caderno floral rosa · arte de divulgação', referencia:true }
  ],
  'apostilas-encadernacao': [
    { src:'img/produtos/apostilas.webp', alt:'Caderno de escala empresarial com encadernação', legenda:'Caderno de escala encadernado' },
    { src:'img/galeria/encadernacao-seguranca.webp', alt:'Guia de segurança do trabalho encadernado com espiral', legenda:'Guia de segurança do trabalho com encadernação em espiral' }
  ],
  'livretos-panfletos': [
    { src:'img/produtos/livretos.webp', alt:'Livreto infantil impresso com um baú na capa', legenda:'Livreto infantil grampeado' },
    { src:'img/produtos/panfletos.webp', alt:'Pilha de panfletos impressos e embalados', legenda:'Panfletos impressos e embalados na gráfica' }
  ],
  'adesivos-rotulos': [
    { src:'img/produtos/adesivos.webp', alt:'Frasco e pote com etiquetas e rótulos personalizados', legenda:'Adesivos, tags e rótulos · imagem ilustrativa', referencia:true },
    { src:'img/galeria/adesivos-cortados.webp', alt:'Rótulos, adesivos cortados e tags impressos para kit de festa', legenda:'Adesivos cortados e rótulos personalizados' },
    { src:'img/galeria/festas-eventos-kit-completo.webp', alt:'Detalhe de personalização com etiquetas no kit neon', legenda:'Adesivos aplicados nas peças do kit neon' }
  ],
  'placas-personalizadas': [
    { src:'img/placa-com-foto.webp', alt:'Placa de acrílico com fotografia e base preta', legenda:'Placa de acrílico personalizada com foto' },
    { src:'img/galeria/galeria03.webp', alt:'Placa personalizada com fotografia sobre a bancada da gráfica', legenda:'Placa com foto na bancada da Art Brother' },
    { src:'img/placa-pix.webp', alt:'Placa personalizada de balcão com QR Code', legenda:'Placa Pix de balcão' }
  ],
  'topos-de-bolo': [
    { src:'img/produtos/topos.webp', alt:'Conjunto de modelos de topo de bolo em papel', legenda:'Modelos de topos de bolo · imagem ilustrativa' },
    { src:'img/galeria/topo-de-bolo.webp', alt:'Topo de bolo personalizado com tema musical', legenda:'Topo de bolo com tema musical · imagem tratada' },
    { src:'img/galeria/galeria07.webp', alt:'Arte com topo de bolo de corações e casal', legenda:'Topo de bolo com corações · referência de modelo' }
  ]
};

const recortesDeFoto = {
  "cadernos.webp": "colecao-de-cadernos",
  "apostilas.webp": "capa-de-apostila",
  "livretos.webp": "capa-de-livreto",
  "panfletos.webp": "impressos-do-panfleto",
  "pulseiras.webp": "conjunto-de-pulseiras"
};

function aplicarFoto(img, src) {
  const nome = new URL(src, document.baseURI).pathname.split('/').pop();
  const recorte = recortesDeFoto[nome];
  if (recorte) img.dataset.recorte = recorte;
  else delete img.dataset.recorte;
  img.src = src;
}

function mostrarImagemLightbox(indice){
  if(!imagensAbertas.length || !lightboxImagem || !lightboxLegenda) return;
  imagemAtual = (indice + imagensAbertas.length) % imagensAbertas.length;
  const imagem = imagensAbertas[imagemAtual];
  aplicarFoto(lightboxImagem, imagem.src);
  lightboxImagem.alt = imagem.alt;
  lightboxLegenda.textContent = imagem.legenda;
  if(lightboxContador){
    lightboxContador.textContent = imagensAbertas.length > 1 ? `${imagemAtual + 1} de ${imagensAbertas.length}` : '';
  }
  lightboxMiniaturas?.querySelectorAll('button').forEach((botao, i) => {
    botao.classList.toggle('ativo', i === imagemAtual);
    botao.setAttribute('aria-current', i === imagemAtual ? 'true' : 'false');
  });
  lightboxMiniaturas?.querySelector('.ativo')?.scrollIntoView({block:'nearest', inline:'nearest'});
}

function montarMiniaturas(){
  if(!lightboxMiniaturas) return;
  lightboxMiniaturas.replaceChildren();
  imagensAbertas.forEach((imagem, i) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.setAttribute('aria-label', `Mostrar imagem ${i + 1}. ${imagem.legenda}`);
    const miniatura = document.createElement('img');
    miniatura.loading = 'lazy';
    miniatura.decoding = 'async';
    aplicarFoto(miniatura, imagem.src);
    miniatura.alt = '';
    botao.appendChild(miniatura);
    botao.addEventListener('click', () => mostrarImagemLightbox(i));
    lightboxMiniaturas.appendChild(botao);
  });
}

function abrirGaleria(imagens, focoOrigem, indiceInicial = 0){
  if(!lightbox || !imagens?.length) return;
  ultimoFoco = focoOrigem || document.activeElement;
  imagensAbertas = imagens;
  toqueInicial = null;
  const temVarias = imagens.length > 1;
  lightboxAnterior?.toggleAttribute('hidden', !temVarias);
  lightboxProximo?.toggleAttribute('hidden', !temVarias);
  if(lightboxMiniaturas) lightboxMiniaturas.hidden = !temVarias;
  if(temVarias) montarMiniaturas();
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelectorAll('body > header, body > main, body > footer, body > a, body > button').forEach(el => el.inert = true);
  mostrarImagemLightbox(indiceInicial);
  lightboxFechar?.focus();
}

function abrirLightbox(botao){
  const imagem = botao.querySelector('img');
  const legenda = botao.dataset.legenda || botao.closest('figure')?.querySelector('figcaption')?.textContent || imagem?.alt || 'Imagem ampliada';
  if(!imagem) return;
  abrirGaleria([{ src:imagem.src, alt:imagem.alt, legenda }], botao);
}

function fecharLightbox(){
  if(!lightbox) return;
  lightbox.hidden = true;
  document.body.style.overflow = '';
  document.querySelectorAll('[inert]').forEach(el => el.inert = false);
  if(lightboxImagem) lightboxImagem.removeAttribute('src');
  lightboxMiniaturas?.replaceChildren();
  imagensAbertas = [];
  ultimoFoco?.focus?.();
}

document.querySelectorAll('.abrir-lightbox').forEach(botao => {
  botao.addEventListener('click', () => abrirLightbox(botao));
});
document.querySelectorAll('.abrir-galeria-produto').forEach(botao => {
  const galeria = galeriasProdutos[botao.dataset.galeria];
  if(!galeria?.length) return;
  const imagens = botao.hasAttribute('data-trabalhos') ? galeria.filter(imagem => !imagem.referencia) : galeria;
  const capa = botao.querySelector('img')?.getAttribute('src');
  const indiceInicial = Math.max(0, imagens.findIndex(imagem => imagem.src === capa));
  const contagem = botao.querySelector('.trabalho-contagem');
  if(contagem) contagem.textContent = `Ver ${imagens.length} fotos`;
  botao.setAttribute('aria-haspopup', 'dialog');
  botao.addEventListener('click', () => abrirGaleria(imagens, botao, indiceInicial));
});
lightboxAnterior?.addEventListener('click', () => mostrarImagemLightbox(imagemAtual - 1));
lightboxProximo?.addEventListener('click', () => mostrarImagemLightbox(imagemAtual + 1));
lightboxFechar?.addEventListener('click', fecharLightbox);
lightbox?.addEventListener('click', evento => {
  if(evento.target === lightbox) fecharLightbox();
});
window.addEventListener('keydown', evento => {
  if(!lightbox || lightbox.hidden) return;
  if(evento.key === 'Tab'){
    const controles = [...lightbox.querySelectorAll('button')].filter(el => !el.hidden && el.getClientRects().length);
    const primeiro = controles[0], ultimo = controles.at(-1);
    if(evento.shiftKey && document.activeElement === primeiro){evento.preventDefault();ultimo?.focus();}
    else if(!evento.shiftKey && document.activeElement === ultimo){evento.preventDefault();primeiro?.focus();}
  }
  if(evento.key === 'Escape') fecharLightbox();
  if(evento.key === 'ArrowLeft' && imagensAbertas.length > 1) mostrarImagemLightbox(imagemAtual - 1);
  if(evento.key === 'ArrowRight' && imagensAbertas.length > 1) mostrarImagemLightbox(imagemAtual + 1);
});
fotoAmpliacao?.addEventListener('touchstart', evento => {
  toqueInicial = evento.changedTouches[0];
}, { passive:true });
fotoAmpliacao?.addEventListener('touchend', evento => {
  const inicio = toqueInicial;
  toqueInicial = null;
  const fim = evento.changedTouches[0];
  if(!inicio || !fim || imagensAbertas.length < 2) return;
  const horizontal = fim.clientX - inicio.clientX;
  const vertical = fim.clientY - inicio.clientY;
  if(Math.abs(horizontal) > 45 && Math.abs(horizontal) > Math.abs(vertical)){
    mostrarImagemLightbox(imagemAtual + (horizontal < 0 ? 1 : -1));
  }
}, { passive:true });

const botaoCompartilhar = document.querySelector('.botao-compartilhar');
const botaoFavorito = document.querySelector('.botao-favorito');

function mostrarAviso(mensagem){
  let aviso = document.querySelector('.aviso-site');
  if(!aviso){
    aviso = document.createElement('div');
    aviso.className = 'aviso-site';
    aviso.setAttribute('role', 'status');
    aviso.setAttribute('aria-live', 'polite');
    document.body.appendChild(aviso);
  }
  aviso.textContent = mensagem;
  aviso.classList.add('visivel');
  clearTimeout(mostrarAviso.tempo);
  mostrarAviso.tempo = setTimeout(() => aviso.classList.remove('visivel'), 5200);
}

function compartilharSite(){
  const titulo = 'ART Brother Soluções Gráficas';
  const texto = 'Conheça a ART Brother: impressões, cadernos personalizados, placas Pix, chaveiros, fotos e personalizados em Betim-MG.';
  const url = 'https://artbrother.com.br/';

  if(navigator.share){
    navigator.share({ title:titulo, text:texto, url }).catch(() => {});
    return;
  }

  const mensagem = encodeURIComponent(`${texto}\n${url}`);
  window.open(`https://wa.me/?text=${mensagem}`, '_blank', 'noopener');
}

function orientarFavorito(){
  const isMac = navigator.platform.toUpperCase().includes('MAC');
  const atalho = isMac ? 'Command + D' : 'Ctrl + D';
  mostrarAviso(`Para adicionar este site aos favoritos, pressione ${atalho}. No celular, toque no menu do navegador e escolha “Adicionar à tela inicial” ou “Adicionar aos favoritos”.`);
}

botaoCompartilhar?.addEventListener('click', compartilharSite);
botaoFavorito?.addEventListener('click', orientarFavorito);


// ===== PWA: registro do service worker e botão instalar aplicativo =====
const botaoInstalarApp = document.querySelector('.botao-instalar-app');
let eventoInstalacaoPWA = null;

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js', {updateViaCache:'none'}).catch(error => console.warn('Não foi possível ativar o modo offline.', error));
  });
}

window.addEventListener('beforeinstallprompt', evento => {
  evento.preventDefault();
  eventoInstalacaoPWA = evento;
  if (botaoInstalarApp) botaoInstalarApp.hidden = false;
});

botaoInstalarApp?.addEventListener('click', async () => {
  if (!eventoInstalacaoPWA) {
    mostrarAviso('No celular, abra o menu do navegador e escolha “Adicionar à tela inicial” para instalar o app da ART Brother.');
    return;
  }
  eventoInstalacaoPWA.prompt();
  await eventoInstalacaoPWA.userChoice.catch(() => null);
  eventoInstalacaoPWA = null;
  botaoInstalarApp.hidden = true;
});

window.addEventListener('appinstalled', () => {
  eventoInstalacaoPWA = null;
  if (botaoInstalarApp) botaoInstalarApp.hidden = true;
  mostrarAviso('App da ART Brother instalado com sucesso!');
});

// Atendimento: escolha entre os dois números, preservando a mensagem do produto.
const seletorWhatsApp = document.createElement('dialog');
seletorWhatsApp.className = 'whatsapp-dialog';
seletorWhatsApp.setAttribute('aria-labelledby','titulo-whatsapp');
seletorWhatsApp.innerHTML = `<button class="dialog-fechar" type="button" aria-label="Fechar escolha de atendimento">×</button><h2 id="titulo-whatsapp">Fale com nossas vendas</h2><p>Os dois números atendem orçamentos e encomendas. Escolha onde deseja conversar.</p><a class="whatsapp-opcao" data-numero="5531987167190" target="_blank" rel="noopener"><strong>Vendas 1</strong><span>(31) 98716-7190</span></a><a class="whatsapp-opcao" data-numero="5531985093019" target="_blank" rel="noopener"><strong>Vendas 2</strong><span>(31) 98509-3019</span></a>`;
document.body.appendChild(seletorWhatsApp);
seletorWhatsApp.querySelector('button').addEventListener('click',()=>seletorWhatsApp.close());
seletorWhatsApp.addEventListener('click',event=>{if(event.target===seletorWhatsApp){const r=seletorWhatsApp.getBoundingClientRect();if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)seletorWhatsApp.close();}});
document.querySelectorAll('a[href^="https://wa.me/5531987167190"]:not([data-whatsapp-direto])').forEach(link=>{
 link.addEventListener('click',event=>{
  if(typeof seletorWhatsApp.showModal!=='function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
  event.preventDefault();
  const mensagem=new URL(link.href).searchParams.get('text') || 'Olá! Gostaria de um orçamento.';
  seletorWhatsApp.querySelectorAll('[data-numero]').forEach(opcao=>{opcao.href='https://wa.me/'+opcao.dataset.numero+'?text='+encodeURIComponent(mensagem);});
  seletorWhatsApp.showModal();
 });
});
botaoTopo?.addEventListener('click',()=>window.scrollTo({top:0,behavior:movimentoReduzido.matches?'auto':'smooth'}));


const atalhoOrcamento = document.querySelector('.orcamento-fixo');
const areasOrcamento = [document.querySelector('.abertura-acoes'), document.querySelector('#contato .contato-botoes')];
if (atalhoOrcamento && 'IntersectionObserver' in window) {
  const visiveis = new Set();
  const observadorOrcamento = new IntersectionObserver(entradas => {
    entradas.forEach(({target, isIntersecting}) => {
      if (isIntersecting) visiveis.add(target);
      else visiveis.delete(target);
    });
    atalhoOrcamento.hidden = visiveis.size > 0;
  }, {threshold: 0.15});
  areasOrcamento.filter(Boolean).forEach(area => observadorOrcamento.observe(area));
}
