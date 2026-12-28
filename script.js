/* ==========================================================================
   SAGAR HALALLI - PORTFOLIO INTERACTIVITY & ANIMATIONS (VANILLA JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SYSTEM_DARK = window.matchMedia('(prefers-color-scheme: dark)');

    // ADD: paste your Formspree (or similar) form URL here to receive messages directly.
    // Leave it empty and the contact form opens the visitor's email app instead.
    const CONTACT = { email: 'sagarhalalli38@gmail.com', endpoint: 'https://formspree.io/f/mbgyqdko' };

    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* --------------------------------------------------------------------------
       1. LOADING SCREEN
       -------------------------------------------------------------------------- */
    const loadingScreen = document.getElementById('loading-screen');
    const progressBar = document.getElementById('loading-progress');
    const progressPercent = document.getElementById('progress-percent');
    const startedAt = performance.now();
    let shown = 0;
    let finished = false;
    let tick = null;

    function finishLoading() {
        if (finished) return;
        finished = true;
        if (tick) clearInterval(tick);
        if (progressBar) progressBar.style.width = '100%';
        if (progressPercent) progressPercent.textContent = '100%';
        setTimeout(() => {
            if (loadingScreen) loadingScreen.classList.add('fade-out');
        }, REDUCE_MOTION ? 0 : 180);
    }

    if (REDUCE_MOTION) {
        finishLoading();
    } else {
        tick = setInterval(() => {
            shown = Math.min(shown + 14, 92);
            if (progressBar) progressBar.style.width = shown + '%';
            if (progressPercent) progressPercent.textContent = shown + '%';
        }, 55);

        const onLoaded = () => setTimeout(finishLoading, Math.max(0, 500 - (performance.now() - startedAt)));
        if (document.readyState === 'complete') onLoaded();
        else window.addEventListener('load', onLoaded, { once: true });
        setTimeout(finishLoading, 3200);
    }

    /* --------------------------------------------------------------------------
       2. COLOR SCHEME TOGGLE (system default + persistent override)
       -------------------------------------------------------------------------- */
    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    const themeToggleBtn = document.getElementById('theme-toggle');

    function getStoredScheme() {
        try {
            const val = localStorage.getItem('color-scheme');
            return (val === 'light' || val === 'dark') ? val : null;
        } catch {
            return null;
        }
    }

    function getRenderedScheme() {
        return getStoredScheme() ?? (SYSTEM_DARK.matches ? 'dark' : 'light');
    }

    function applyScheme(stored) {
        if (colorSchemeMeta) colorSchemeMeta.content = stored ?? 'light dark';
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const target = getRenderedScheme() === 'dark' ? 'light' : 'dark';
            const systemScheme = SYSTEM_DARK.matches ? 'dark' : 'light';
            const nextStored = target === systemScheme ? null : target;
            try {
                if (nextStored) localStorage.setItem('color-scheme', nextStored);
                else localStorage.removeItem('color-scheme');
            } catch {
                // Ignore storage errors (e.g. blocked site data)
            }
            applyScheme(nextStored);
        });
    }

    window.addEventListener('storage', (e) => {
        if (e.key === 'color-scheme') applyScheme(getStoredScheme());
    });

    /* --------------------------------------------------------------------------
       3. PARTICLE BACKGROUND
       -------------------------------------------------------------------------- */
    const canvas = document.getElementById('particle-canvas');
    if (canvas && !REDUCE_MOTION) {
        const ctx = canvas.getContext('2d');
        const mouse = { x: -999, y: -999 };
        let particles = [];
        let raf = 0;

        const setup = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            const count = Math.min(72, Math.floor((canvas.width * canvas.height) / 18000));
            particles = Array.from({ length: count }, () => ({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.55,
                vy: (Math.random() - 0.5) * 0.55,
                r: Math.random() * 1.8 + 0.9
            }));
        };

        setup();
        window.addEventListener('resize', setup, { passive: true });
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        }, { passive: true });

        const frame = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (const p of particles) {
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
                const dx = p.x - mouse.x;
                const dy = p.y - mouse.y;
                if (dx * dx + dy * dy < 16900) {
                    p.x += dx > 0 ? 1.6 : -1.6;
                    p.y += dy > 0 ? 1.6 : -1.6;
                }
                p.x += p.vx;
                p.y += p.vy;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(168, 85, 247, 0.34)';
                ctx.fill();
            }
            for (let a = 0; a < particles.length; a++) {
                for (let b = a + 1; b < particles.length; b++) {
                    const dx = particles[a].x - particles[b].x;
                    const dy = particles[a].y - particles[b].y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < 12000) {
                        ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - distSq / 12000) * 0.14})`;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        };

        const loop = () => {
            frame();
            raf = requestAnimationFrame(loop);
        };

        document.addEventListener('visibilitychange', () => {
            cancelAnimationFrame(raf);
            if (!document.hidden) loop();
        });
        loop();
    }

    /* --------------------------------------------------------------------------
       4. CURSOR SPOTLIGHT
       -------------------------------------------------------------------------- */
    const spotlight = document.getElementById('cursor-spotlight');
    if (spotlight && !REDUCE_MOTION && window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('mousemove', (e) => {
            spotlight.style.left = `${e.clientX}px`;
            spotlight.style.top = `${e.clientY}px`;
        }, { passive: true });
    }

    /* --------------------------------------------------------------------------
       5. HERO TYPING ANIMATION
       -------------------------------------------------------------------------- */
    const typingText = document.getElementById('typing-text');
    if (typingText && !REDUCE_MOTION) {
        const phrases = [
            'Python Developer',
            'Aspiring Data Analyst',
            'C / C++ Programmer',
            'DSA Problem Solver',
            'Tech Enthusiast'
        ];
        let phraseIndex = 0;
        let charIndex = phrases[0].length;
        let isDeleting = true;

        function typeLoop() {
            const currentPhrase = phrases[phraseIndex];
            let delay = 90;

            if (isDeleting) {
                charIndex--;
                typingText.textContent = currentPhrase.substring(0, charIndex);
                delay = 45;
            } else {
                charIndex++;
                typingText.textContent = currentPhrase.substring(0, charIndex);
                delay = 85;
            }

            if (!isDeleting && charIndex === currentPhrase.length) {
                isDeleting = true;
                delay = 1900;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                delay = 380;
            }

            setTimeout(typeLoop, delay);
        }

        setTimeout(typeLoop, 1800);
    }

    /* --------------------------------------------------------------------------
       6. NAVBAR, SCROLL PROGRESS, BACK TO TOP & MOBILE DRAWER
       -------------------------------------------------------------------------- */
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger-menu');
    const navMenu = document.getElementById('nav-menu');
    const navBackdrop = document.getElementById('nav-backdrop');
    const navLinks = document.querySelectorAll('.nav-link');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');

    function setMobileMenu(open) {
        if (!hamburger || !navMenu) return;
        hamburger.classList.toggle('active', open);
        navMenu.classList.toggle('active', open);
        hamburger.setAttribute('aria-expanded', String(open));
        if (navBackdrop) navBackdrop.hidden = !open;
    }

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            setMobileMenu(!navMenu.classList.contains('active'));
        });
        navLinks.forEach((link) => link.addEventListener('click', () => setMobileMenu(false)));
        if (navBackdrop) navBackdrop.addEventListener('click', () => setMobileMenu(false));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                setMobileMenu(false);
                hamburger.focus();
            }
        });
    }

    function updateScrollUI() {
        const y = window.scrollY;
        if (navbar) navbar.classList.toggle('scrolled', y > 40);
        if (backToTopBtn) backToTopBtn.classList.toggle('visible', y > 420);
        if (scrollProgress) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
            scrollProgress.style.transform = `scaleX(${ratio})`;
        }
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
        });
    }

    /* Active section spy */
    const sections = document.querySelectorAll('section[id]');
    if ('IntersectionObserver' in window) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = '#' + entry.target.id;
                    navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === id));
                }
            });
        }, { rootMargin: '-42% 0px -52% 0px' });
        sections.forEach((s) => navObserver.observe(s));
    }

    /* --------------------------------------------------------------------------
       7. SCROLL REVEAL & SKILL BAR ANIMATIONS
       -------------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal');
    if (!REDUCE_MOTION && 'IntersectionObserver' in window) {
        revealEls.forEach((el) => el.classList.add('reveal-init'));
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
        revealEls.forEach((el) => revealObserver.observe(el));

        const skillsSection = document.getElementById('skills');
        if (skillsSection) {
            skillsSection.classList.add('skills-animate');
            const barObserver = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        skillsSection.classList.add('bars-visible');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15 });
            barObserver.observe(skillsSection);
        }
    }

    /* --------------------------------------------------------------------------
       8. UNIFORM EASED STAT COUNTERS
       -------------------------------------------------------------------------- */
    const statsSection = document.querySelector('.stats-grid');
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersStarted = false;

    function animateCounters() {
        const duration = 1200;
        const start = performance.now();
        const targets = Array.from(statNumbers, (el) => parseInt(el.dataset.target || '0', 10));

        function step(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            statNumbers.forEach((el, i) => {
                el.textContent = String(Math.round(targets[i] * eased));
            });
            if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    if (statsSection && statNumbers.length && !REDUCE_MOTION && 'IntersectionObserver' in window) {
        const statsObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    animateCounters();
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        statsObserver.observe(statsSection);
    }

    /* --------------------------------------------------------------------------
       9. PROJECT CATEGORY FILTER
       -------------------------------------------------------------------------- */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('#projects-grid .project-card');

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';
            filterButtons.forEach((b) => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });
            projectCards.forEach((card) => {
                const categories = (card.dataset.category || '').split(/\s+/);
                const match = filter === 'all' || categories.includes(filter);
                card.hidden = !match;
                if (match && card.classList.contains('reveal-init')) {
                    card.classList.add('is-visible');
                }
            });
        });
    });

    /* --------------------------------------------------------------------------
       10. TOAST & COPY BUTTONS (Code Snippet + Email)
       -------------------------------------------------------------------------- */
    const toast = document.getElementById('toast');
    let toastTimer = null;

    function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
    }

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            return false;
        }
    }

    const copyCodeBtn = document.getElementById('copy-code-btn');
    const heroCodeEl = document.getElementById('hero-code-snippet');
    if (copyCodeBtn && heroCodeEl) {
        copyCodeBtn.addEventListener('click', async () => {
            const ok = await copyText(heroCodeEl.textContent.trim());
            const label = copyCodeBtn.querySelector('span');
            if (ok) {
                if (label) label.textContent = 'Copied';
                showToast('Code snippet copied');
                setTimeout(() => { if (label) label.textContent = 'Copy'; }, 1600);
            } else {
                showToast('Could not copy automatically');
            }
        });
    }

    const copyEmailBtn = document.getElementById('copy-email-btn');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.dataset.email || CONTACT.email;
            const ok = await copyText(email);
            showToast(ok ? `Copied ${email}` : 'Could not copy email');
        });
    }

    /* --------------------------------------------------------------------------
       11. DSA SUMMARY COUNTS (always synced with cards)
       -------------------------------------------------------------------------- */
    const countMastered = document.getElementById('count-mastered');
    const countLearning = document.getElementById('count-learning');
    const countActive = document.getElementById('count-active');
    if (countMastered) countMastered.textContent = String(document.querySelectorAll('.dsa-tag.mastered').length);
    if (countLearning) countLearning.textContent = String(document.querySelectorAll('.dsa-tag.learning').length);
    if (countActive) countActive.textContent = String(document.querySelectorAll('.dsa-tag.active').length);

    /* Hide GitHub chart wrapper cleanly if external chart fails to load */
    const githubChartImg = document.getElementById('github-chart-img');
    if (githubChartImg) {
        githubChartImg.addEventListener('error', () => {
            const wrapper = githubChartImg.closest('.github-contribution-wrapper');
            if (wrapper) wrapper.hidden = true;
        });
    }

    /* --------------------------------------------------------------------------
       12. LIGHT-DISMISS FALLBACK FOR NATIVE <dialog closedby="any">
       -------------------------------------------------------------------------- */
    if (!('closedBy' in HTMLDialogElement.prototype)) {
        const outside = (e, dialog) => {
            const r = dialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
            let pressedOutside = false;
            dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
            dialog.addEventListener('pointerup', (e) => {
                if (pressedOutside && outside(e, dialog)) dialog.close();
            });
        });
    }

    /* --------------------------------------------------------------------------
       13. CONTACT FORM VALIDATION & NATIVE NOTIFICATION DIALOG
       -------------------------------------------------------------------------- */
    const notificationModal = document.getElementById('notification-modal');
    const modalIcon = document.getElementById('modal-icon');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');

    function showModal(title, text, isError = false) {
        if (!notificationModal || !modalTitle || !modalMessage) return;
        modalTitle.textContent = title;
        modalMessage.textContent = text;
        if (modalIcon) {
            modalIcon.classList.toggle('is-error', isError);
            modalIcon.innerHTML = isError
                ? '<i class="fa-solid fa-circle-exclamation"></i>'
                : '<i class="fa-solid fa-circle-check"></i>';
        }
        if (typeof notificationModal.showModal === 'function') {
            notificationModal.showModal();
        }
    }

    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');

    async function sendMessage({ name, email, message }) {
        if (CONTACT.endpoint) {
            if (submitBtn) submitBtn.disabled = true;
            try {
                const res = await fetch(CONTACT.endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({ name, email, message })
                });
                if (!res.ok) throw new Error('Request failed');
                showModal('Message sent', 'Thanks for reaching out. I will reply soon.');
                if (contactForm) contactForm.reset();
            } catch {
                showModal('Could not send', `Something went wrong. Please email me directly at ${CONTACT.email}.`, true);
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        } else {
            const body = encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`);
            window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Portfolio message from ' + name)}&body=${body}`;
            showModal('Almost there', 'Your email app should open with your message filled in. Press send there to deliver it.');
        }
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const messageInput = document.getElementById('message');
            const nameError = document.getElementById('name-error');
            const emailError = document.getElementById('email-error');
            const messageError = document.getElementById('message-error');

            const nameOk = Boolean(nameInput && nameInput.value.trim());
            const emailOk = Boolean(emailInput && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim()));
            const msgOk = Boolean(messageInput && messageInput.value.trim());

            if (nameError) nameError.classList.toggle('show-error', !nameOk);
            if (nameInput) nameInput.setAttribute('aria-invalid', String(!nameOk));

            if (emailError) emailError.classList.toggle('show-error', !emailOk);
            if (emailInput) emailInput.setAttribute('aria-invalid', String(!emailOk));

            if (messageError) messageError.classList.toggle('show-error', !msgOk);
            if (messageInput) messageInput.setAttribute('aria-invalid', String(!msgOk));

            if (!nameOk && nameInput) return nameInput.focus();
            if (!emailOk && emailInput) return emailInput.focus();
            if (!msgOk && messageInput) return messageInput.focus();

            sendMessage({
                name: nameInput.value.trim(),
                email: emailInput.value.trim(),
                message: messageInput.value.trim()
            });
        });
    }

    /* --------------------------------------------------------------------------
       14. CERTIFICATE GALLERY PREVIEW (4 Slots, supports images & PDFs)
       -------------------------------------------------------------------------- */
    const certModal = document.getElementById('certificate-preview-modal');
    const certTitle = document.getElementById('certificate-preview-title');
    const certFrame = document.getElementById('certificate-preview-frame');
    const certImage = document.getElementById('certificate-preview-image');
    const certEmpty = document.getElementById('certificate-preview-empty');
    const certOpenLink = document.getElementById('certificate-open-link');

    function isSafeCertUrl(url) {
        if (!url) return false;
        const lowered = url.trim().toLowerCase();
        return !(lowered.startsWith('javascript:') || lowered.startsWith('data:'));
    }

    function isImageFile(url) {
        return /\.(png|jpe?g|webp|gif|svg)(\?|#|$)/i.test(url);
    }

    if (certModal) {
        certModal.addEventListener('close', () => {
            if (certFrame) certFrame.removeAttribute('src');
            if (certImage) certImage.removeAttribute('src');
        });
    }

    document.querySelectorAll('.certificate-tile').forEach((tile) => {
        const rawFile = (tile.dataset.certFile || '').trim();
        const safeFile = isSafeCertUrl(rawFile) ? rawFile : '';
        const statusEl = tile.querySelector('.certificate-tile-status');

        if (safeFile) {
            tile.classList.add('has-file');
            if (statusEl) statusEl.textContent = 'Available';
        }

        tile.addEventListener('click', () => {
            if (!certModal || !certTitle || !certEmpty) return;

            const title = tile.dataset.certTitle || 'Certificate Preview';
            certTitle.textContent = title;

            if (certFrame) {
                certFrame.removeAttribute('src');
                certFrame.hidden = true;
            }
            if (certImage) {
                certImage.removeAttribute('src');
                certImage.hidden = true;
            }
            if (certOpenLink) {
                certOpenLink.removeAttribute('href');
                certOpenLink.hidden = true;
            }

            if (safeFile) {
                certEmpty.hidden = true;
                if (certOpenLink) {
                    certOpenLink.href = safeFile;
                    certOpenLink.hidden = false;
                }
                if (isImageFile(safeFile) && certImage) {
                    certImage.src = safeFile;
                    certImage.alt = title;
                    certImage.hidden = false;
                } else if (certFrame) {
                    certFrame.src = safeFile;
                    certFrame.hidden = false;
                }
            } else {
                certEmpty.hidden = false;
            }

            if (typeof certModal.showModal === 'function') {
                certModal.showModal();
            }
        });
    });
});
