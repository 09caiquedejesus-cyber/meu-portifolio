// Seletores principais
const menuToggle = document.querySelector("#menu-toggle");
const menuLista = document.querySelector(".nav-list");
const linksMenu = document.querySelectorAll(".nav-list a");
const siteHeader = document.querySelector("#site-header");
const secoes = document.querySelectorAll("section[id]");
const elementosRevelar = document.querySelectorAll(".reveal");

/* ==========================================================================
   1. CONTROLE DO MENU MOBILE (COM ACESSIBILIDADE E EVENTOS DE FECHAMENTO)
   ========================================================================== */

function alternarMenu() {
    const isActive = menuToggle.classList.toggle("active");
    menuLista.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", isActive ? "true" : "false");
    menuToggle.setAttribute("aria-label", isActive ? "Fechar menu" : "Abrir menu");
}

function fecharMenu() {
    menuToggle.classList.remove("active");
    menuLista.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
}

if (menuToggle && menuLista) {
    // Abrir/fechar ao clicar no botão hambúrguer
    menuToggle.addEventListener("click", alternarMenu);

    // Fechar ao clicar em qualquer link de navegação
    linksMenu.forEach((link) => {
        link.addEventListener("click", fecharMenu);
    });

    // Fechar se clicar fora do menu
    document.addEventListener("click", (evento) => {
        if (
            menuLista.classList.contains("active") &&
            !menuLista.contains(evento.target) &&
            !menuToggle.contains(evento.target)
        ) {
            fecharMenu();
        }
    });

    // Fechar com a tecla Escape
    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape" && menuLista.classList.contains("active")) {
            fecharMenu();
        }
    });
}

/* ==========================================================================
   2. HEADER DINÂMICO NO SCROLL (VIDRO FOSCO E SOMBRA)
   ========================================================================== */

function atualizarHeaderNoScroll() {
    if (!siteHeader) return;
    if (window.scrollY > 40) {
        siteHeader.classList.add("scrolled");
    } else {
        siteHeader.classList.remove("scrolled");
    }
}

/* ==========================================================================
   3. SCROLLSPY (DESTAQUE AUTOMÁTICO DO LINK ATIVO NO MENU)
   ========================================================================== */

function destacarMenuNoScroll() {
    const scrollPos = window.pageYOffset || document.documentElement.scrollTop;

    secoes.forEach((secao) => {
        const topoSecao = secao.offsetTop - 140;
        const alturaSecao = secao.offsetHeight;
        const idSecao = secao.getAttribute("id");

        if (scrollPos >= topoSecao && scrollPos < topoSecao + alturaSecao) {
            linksMenu.forEach((link) => {
                link.classList.remove("active");
                if (link.getAttribute("href") === `#${idSecao}`) {
                    link.classList.add("active");
                }
            });
        }
    });
}

// Otimização do listener de rolagem
window.addEventListener("scroll", () => {
    atualizarHeaderNoScroll();
    destacarMenuNoScroll();
}, { passive: true });

// Execução inicial ao carregar a página
atualizarHeaderNoScroll();
destacarMenuNoScroll();

/* ==========================================================================
   4. SCROLL REVEAL (ANIMAÇÕES SUAVES DE ENTRADA AO ROLAR A PÁGINA)
   ========================================================================== */

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
        (entries, observerInstance) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observerInstance.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    elementosRevelar.forEach((elemento) => {
        revealObserver.observe(elemento);
    });
} else {
    // Fallback para navegadores sem suporte
    elementosRevelar.forEach((elemento) => {
        elemento.classList.add("visible");
    });
}

/* ==========================================================================
   5. CARROSSEL DE PROJETOS NO MOBILE (SCROLL SNAP + INDICADORES)
   ========================================================================== */

const projetosContainer = document.querySelector(".container-projetos");
const projetosTrack = document.querySelector(".projetos-list");
const projetosMarkersNav = document.querySelector(".projetos-markers");
const projetosStatus = document.querySelector(".projetos-status");

if (projetosContainer && projetosTrack && projetosMarkersNav) {
    const slides = Array.from(projetosTrack.querySelectorAll(".projeto-card"));
    const mobileQuery = window.matchMedia("(max-width: 600px)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let activeIndex = 0;
    let lastSettledIndex = 0;
    let pendingTarget = null;
    let scrollRafId = null;
    let fallbackSettleTimer = null;

    // Cria um botão indicador por projeto
    const markers = slides.map((slide, index) => {
        const titulo = slide.querySelector("h3")?.textContent.trim() || `Projeto ${index + 1}`;
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", `Ir para o projeto ${index + 1}: ${titulo}`);

        button.addEventListener("click", () => {
            scrollToSlide(index);
        });

        projetosMarkersNav.appendChild(button);
        return button;
    });

    function getNearestSlideIndex() {
        const trackRect = projetosTrack.getBoundingClientRect();
        const trackCenter = trackRect.left + trackRect.width / 2;
        let nearestIndex = 0;
        let smallestDistance = Infinity;

        slides.forEach((slide, index) => {
            const slideRect = slide.getBoundingClientRect();
            const slideCenter = slideRect.left + slideRect.width / 2;
            const distance = Math.abs(slideCenter - trackCenter);
            if (distance < smallestDistance) {
                smallestDistance = distance;
                nearestIndex = index;
            }
        });

        return nearestIndex;
    }

    function updateMarkers(index) {
        if (index === activeIndex && markers[index]?.getAttribute("aria-current") === "true") {
            return;
        }
        activeIndex = index;
        markers.forEach((button, idx) => {
            if (idx === index) {
                button.setAttribute("aria-current", "true");
            } else {
                button.removeAttribute("aria-current");
            }
        });
    }

    function scrollToSlide(index) {
        const slide = slides[index];
        if (!slide) return;

        pendingTarget = index;
        updateMarkers(index);

        const trackRect = projetosTrack.getBoundingClientRect();
        const slideRect = slide.getBoundingClientRect();
        const rawDelta = (slideRect.left + slideRect.width / 2) - (trackRect.left + trackRect.width / 2);
        const maxScroll = Math.max(0, projetosTrack.scrollWidth - projetosTrack.clientWidth);
        const targetLeft = Math.min(maxScroll, Math.max(0, projetosTrack.scrollLeft + rawDelta));

        if (Math.abs(projetosTrack.scrollLeft - targetLeft) < 2) {
            pendingTarget = null;
            handleScrollSettle();
            return;
        }

        projetosTrack.scrollTo({
            left: targetLeft,
            behavior: reducedMotionQuery.matches ? "auto" : "smooth"
        });
    }

    function handleScrollSettle() {
        if (!mobileQuery.matches) return;

        const settledIndex = getNearestSlideIndex();
        pendingTarget = null;
        updateMarkers(settledIndex);

        if (settledIndex !== lastSettledIndex) {
            lastSettledIndex = settledIndex;
            if (projetosStatus) {
                const titulo = slides[settledIndex].querySelector("h3")?.textContent.trim() || `Projeto ${settledIndex + 1}`;
                projetosStatus.textContent = `Projeto ${settledIndex + 1} de ${slides.length}: ${titulo}`;
            }
        }
    }

    function syncCarouselAttributes() {
        if (mobileQuery.matches) {
            projetosContainer.setAttribute("role", "region");
            projetosContainer.setAttribute("aria-roledescription", "carousel");
            projetosContainer.setAttribute("aria-label", "Meus projetos");
            projetosTrack.setAttribute("role", "group");
            projetosTrack.setAttribute("aria-label", "Lista de projetos");
            projetosTrack.setAttribute("tabindex", "0");

            slides.forEach((slide, index) => {
                slide.setAttribute("role", "group");
                slide.setAttribute("aria-roledescription", "slide");
                slide.setAttribute("aria-label", `${index + 1} de ${slides.length}`);
            });

            const current = getNearestSlideIndex();
            activeIndex = -1;
            updateMarkers(current);
            lastSettledIndex = current;
        } else {
            projetosContainer.removeAttribute("role");
            projetosContainer.removeAttribute("aria-roledescription");
            projetosContainer.removeAttribute("aria-label");
            projetosTrack.removeAttribute("role");
            projetosTrack.removeAttribute("aria-label");
            projetosTrack.removeAttribute("tabindex");

            slides.forEach((slide) => {
                slide.removeAttribute("role");
                slide.removeAttribute("aria-roledescription");
                slide.removeAttribute("aria-label");
            });

            pendingTarget = null;
        }
    }

    const cancelPendingTarget = () => {
        pendingTarget = null;
    };

    projetosTrack.addEventListener("touchstart", cancelPendingTarget, { passive: true });
    projetosTrack.addEventListener("pointerdown", cancelPendingTarget, { passive: true });
    projetosTrack.addEventListener("wheel", cancelPendingTarget, { passive: true });

    projetosTrack.addEventListener("scroll", () => {
        if (!mobileQuery.matches) return;

        if (pendingTarget === null && scrollRafId === null) {
            scrollRafId = window.requestAnimationFrame(() => {
                scrollRafId = null;
                updateMarkers(getNearestSlideIndex());
            });
        }

        if (!("onscrollend" in window)) {
            window.clearTimeout(fallbackSettleTimer);
            fallbackSettleTimer = window.setTimeout(handleScrollSettle, 120);
        }
    }, { passive: true });

    if ("onscrollend" in window) {
        projetosTrack.addEventListener("scrollend", handleScrollSettle, { passive: true });
    }

    mobileQuery.addEventListener("change", syncCarouselAttributes);
    syncCarouselAttributes();
}
