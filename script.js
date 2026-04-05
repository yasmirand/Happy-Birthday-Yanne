/* ============================================================
   script.js — Site de Aniversário da Yanne
   Contém: confetes, revelação por scroll, scroll suave e surpresa final
============================================================ */

// ─── 1. SCROLL SUAVE para links âncoras ─────────────────────
document.querySelectorAll('a.scroll-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const alvo = document.querySelector(link.getAttribute('href'));
    if (alvo) {
      alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── 2. REVELAÇÃO POR SCROLL (Intersection Observer) ─────────
const revelarElem = () => {
  const elementos = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Pequeno delay para elementos dentro de uma mesma seção
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,       // aparece quando 12% do elemento está visível
    rootMargin: '0px 0px -40px 0px'
  });

  elementos.forEach(el => observer.observe(el));
};

revelarElem();

// ─── 3. SURPRESA FINAL ───────────────────────────────────────
/**
 * Chamada pelo botão "Tem mais uma coisa…".
 * Revela a seção #surpresa com animação e dispara mais confetes.
 */
function mostrarSurpresa() {
  const secao = document.getElementById('surpresa');
  const btn   = document.getElementById('btn-surpresa');

  if (!secao) return;

  // Desabilita o botão para evitar duplo clique
  btn.disabled = true;
  btn.textContent = '✨ Olha só…';

  // Remove a classe hidden e faz scroll suave
  secao.classList.remove('hidden');

  // Pequeno atraso para o browser registrar a exibição antes do scroll
  requestAnimationFrame(() => {
    setTimeout(() => {
      secao.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Ativa os elementos .reveal dentro da surpresa
      secao.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
      // Dispara confetes comemorativos
      dispararConfetes(250);
    }, 80);
  });
}

// ─── 4. CONFETES ─────────────────────────────────────────────
/**
 * Sistema de confetes em canvas puro (sem libs externas).
 * Paleta de cores baseada na identidade do site.
 */
const canvas  = document.getElementById('confetti-canvas');
const ctx     = canvas.getContext('2d');

let particulas = [];
let rodandoAnim = false;
let frameAnim   = null;

// Paleta de cores do site
const CORES = [
  '#c9a7e8', // lilás
  '#f4a7c0', // rosa
  '#fde68a', // amarelo
  '#9b6ec8', // roxo
  '#ffffff',  // branco
  '#f8d7ea', // rosa claríssimo
];

// Formas possíveis dos confetes
const FORMAS = ['circle', 'square', 'ribbon'];

class Particula {
  constructor() { this.reset(true); }

  reset(inicio = false) {
    this.x      = Math.random() * canvas.width;
    this.y      = inicio ? Math.random() * -canvas.height : -20;
    this.tamanho = 6 + Math.random() * 10;
    this.velX   = (Math.random() - 0.5) * 2.5;
    this.velY   = 2 + Math.random() * 4;
    this.rot    = Math.random() * Math.PI * 2;
    this.rotVel = (Math.random() - 0.5) * 0.15;
    this.cor    = CORES[Math.floor(Math.random() * CORES.length)];
    this.forma  = FORMAS[Math.floor(Math.random() * FORMAS.length)];
    this.opac   = 0.8 + Math.random() * 0.2;
    this.vida   = 0;
    this.vidaMax = 180 + Math.random() * 120; // frames
  }

  atualizar() {
    this.x   += this.velX;
    this.y   += this.velY;
    this.rot += this.rotVel;
    this.vida++;

    // Leve resistência do ar
    this.velX *= 0.99;
    this.velY  = Math.min(this.velY * 1.005, 9);

    // Fade out no final da vida
    if (this.vida > this.vidaMax * 0.75) {
      this.opac = Math.max(0, this.opac - 0.015);
    }
  }

  desenhar() {
    ctx.save();
    ctx.globalAlpha = this.opac;
    ctx.fillStyle   = this.cor;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);

    switch (this.forma) {
      case 'circle':
        ctx.beginPath();
        ctx.arc(0, 0, this.tamanho / 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'square':
        ctx.fillRect(-this.tamanho / 2, -this.tamanho / 2, this.tamanho, this.tamanho);
        break;
      case 'ribbon':
        ctx.fillRect(-this.tamanho / 2, -this.tamanho / 4, this.tamanho, this.tamanho / 2);
        break;
    }

    ctx.restore();
  }

  morreu() {
    return this.vida >= this.vidaMax || this.y > canvas.height + 30;
  }
}

function redimensionarCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
redimensionarCanvas();
window.addEventListener('resize', redimensionarCanvas);

function animarLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particulas = particulas.filter(p => !p.morreu());
  particulas.forEach(p => { p.atualizar(); p.desenhar(); });

  if (particulas.length > 0) {
    frameAnim = requestAnimationFrame(animarLoop);
  } else {
    cancelAnimationFrame(frameAnim);
    rodandoAnim = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

/**
 * Dispara confetes.
 * @param {number} quantidade — número de partículas a adicionar (padrão: 120)
 */
function dispararConfetes(quantidade = 120) {
  for (let i = 0; i < quantidade; i++) {
    particulas.push(new Particula());
  }
  if (!rodandoAnim) {
    rodandoAnim = true;
    animarLoop();
  }
}

// ─── 5. CONFETES INICIAIS ──────────────────────────────────
// Dispara confetes após 1 segundo do carregamento da página
window.addEventListener('load', () => {
  setTimeout(() => dispararConfetes(120), 1000);
});

// ─── 6. CONFETES AO ROLAR PARA NOVA SEÇÃO ─────────────────
// Dispara confetes sutis quando o usuário chega em seções importantes
const secoesFestivas = ['#carta', '#mensagem-final'];
const jaCelebrou = new Set();

const obsSecoes = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !jaCelebrou.has(entry.target.id)) {
      jaCelebrou.add(entry.target.id);
      dispararConfetes(60); // confetes sutis
    }
  });
}, { threshold: 0.35 });

secoesFestivas.forEach(sel => {
  const el = document.querySelector(sel);
  if (el) obsSecoes.observe(el);
});

// ─── 7. ENVELOPE — ABRIR CARTA ────────────────────────────
let envelopeJaAberto = false;

function abrirEnvelope() {
  if (envelopeJaAberto) return;
  envelopeJaAberto = true;

  const env   = document.getElementById('envelope');
  const carta = document.getElementById('carta-wrapper');

  // Etapa 1: abre o envelope (aba vira para trás + carta sobe)
  env.classList.add('aberto');

  // Confetes sutis no momento de abrir
  dispararConfetes(70);

  // Etapa 2: revela o texto da carta após a animação terminar
  setTimeout(() => {
    carta.classList.add('visivel');
    carta.removeAttribute('aria-hidden');

    setTimeout(() => {
      carta.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  }, 1100);
}

// Suporte a teclado (Enter / Espaço)
document.getElementById('envelope')?.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirEnvelope(); }
});

// ─── 8. EFEITO PARALLAX SUAVE no hero ──────────────────────
const hero = document.getElementById('hero');
if (hero) {
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      // Move o conteúdo hero levemente para cima ao rolar
      const conteudo = hero.querySelector('.hero-content');
      if (conteudo) {
        conteudo.style.transform = `translateY(${scrollY * 0.25}px)`;
      }
    }
  }, { passive: true });
}

// ─── 9. HIGHLIGHT de músicas ───────────────────────────────
// ─── MINI PLAYER ───────────────────────────────────────────
const mpAudio  = document.getElementById('mp-audio');
const mpPlayer = document.getElementById('mini-player');
const mpCover  = document.getElementById('mp-cover');
const mpTitle  = document.getElementById('mp-title');
const mpArtist = document.getElementById('mp-artist');
const mpBtn    = document.getElementById('mp-btn');

function tocarMusica(btn) {
  const item    = btn.closest('.song-item');
  const preview = item.dataset.preview;
  const cover   = item.dataset.cover;
  const title   = item.querySelector('.song-title').textContent;
  const artist  = item.querySelector('.song-artist').textContent;

  // Atualiza info do player
  mpCover.src     = cover  || '';
  mpCover.style.display = cover ? 'block' : 'none';
  mpTitle.textContent   = title;
  mpArtist.textContent  = artist;

  if (preview) {
    // Se já está tocando essa música, pausa/retoma
    if (mpAudio.src.includes(encodeURIComponent(preview).slice(0,30)) && !mpAudio.paused) {
      mpAudio.pause();
      mpBtn.textContent = '▶';
    } else {
      mpAudio.src = preview;
      mpAudio.play();
      mpBtn.textContent = '⏸';
    }
  } else {
    mpAudio.src = '';
    mpBtn.textContent = '▶';
  }

  // Destaca a música ativa
  document.querySelectorAll('.song-item').forEach(el => el.classList.remove('tocando'));
  item.classList.add('tocando');

  // Mostra o player e faz scroll até ele
  mpPlayer.classList.add('ativo');
  mpPlayer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function togglePlay() {
  if (!mpAudio.src) return;
  if (mpAudio.paused) { mpAudio.play(); mpBtn.textContent = '⏸'; }
  else                { mpAudio.pause(); mpBtn.textContent = '▶'; }
}

// Quando a música termina
mpAudio.addEventListener('ended', () => { mpBtn.textContent = '▶'; });
document.head.appendChild(estiloPlaying);