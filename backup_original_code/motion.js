/* ==========================================================================
   SFI WEST BENGAL — SITEWIDE MOTION GRAPHICS, NAVBAR & THEME ENGINE
   Ambient Constellation Canvas • Orbital Hero SVG • Liquid Hover Pill
   Hover + Click Mega-Menu • Auto Scroll-Reveals (Hero -> Footer, All Pages)
   ========================================================================== */
(function () {
    'use strict';

    const isFinePointer = window.matchMedia &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let sfActiveScroll = false;

    // ----------------------------------------------------------------------
    // 0. SILKY MOMENTUM SMOOTH SCROLL (Lenis-style desktop wheel + anchors)
    // ----------------------------------------------------------------------
    function initSmoothScroll() {
        if (!isFinePointer) return;
        let currentY = window.scrollY || window.pageYOffset || 0;
        let targetY = currentY;
        let rafId = null;
        let isAnimating = false;

        function maxScroll() {
            return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        }

        function step() {
            const diff = targetY - currentY;
            if (Math.abs(diff) < 0.45) {
                currentY = targetY;
                window.scrollTo(0, currentY);
                isAnimating = false;
                sfActiveScroll = false;
                rafId = null;
                return;
            }
            currentY += diff * 0.115;
            window.scrollTo(0, currentY);
            rafId = requestAnimationFrame(step);
        }

        function startLoop() {
            if (!isAnimating) {
                isAnimating = true;
                sfActiveScroll = true;
                currentY = window.scrollY || window.pageYOffset || 0;
                rafId = requestAnimationFrame(step);
            }
        }

        window.addEventListener('wheel', (e) => {
            if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
            if (document.body.classList.contains('sf-menu-open') || document.body.classList.contains('press-modal-open')) return;
            if (e.target && e.target.closest('.modal.show, textarea, select, iframe, .sf-mega-inner')) return;

            // Normalize wheel delta (line vs pixel)
            let delta = e.deltaY;
            if (e.deltaMode === 1) delta *= 36;
            else if (e.deltaMode === 2) delta *= window.innerHeight;

            // Skip tiny native trackpad micro-deltas (< 10px) so trackpads keep native inertia
            if (Math.abs(delta) < 12 && e.deltaMode === 0) return;

            e.preventDefault();
            if (!isAnimating) {
                currentY = window.scrollY || window.pageYOffset || 0;
                targetY = currentY;
            }
            targetY = Math.min(maxScroll(), Math.max(0, targetY + delta));
            startLoop();
        }, { passive: false });

        // Sync if user drags scrollbar or uses keyboard
        window.addEventListener('scroll', () => {
            if (!isAnimating) {
                const y = window.scrollY || window.pageYOffset || 0;
                currentY = y;
                targetY = y;
            }
        }, { passive: true });

        // Smooth anchor links (#chap-02, #doc-reader, etc.)
        document.addEventListener('click', (e) => {
            const a = e.target.closest('a[href^="#"]');
            if (!a) return;
            const hash = a.getAttribute('href');
            if (!hash || hash === '#') return;
            const target = document.querySelector(hash);
            if (!target) return;
            e.preventDefault();
            const top = target.getBoundingClientRect().top + (window.scrollY || 0) - 90;
            targetY = Math.min(maxScroll(), Math.max(0, top));
            startLoop();
        });

        // Expose smooth scroll helper for hero tabs & back-to-top
        window.__sfScrollTo = (y) => {
            targetY = Math.min(maxScroll(), Math.max(0, y));
            startLoop();
        };
    }

    // ----------------------------------------------------------------------
    // 1. UNIFIED THEME MANAGEMENT (Dark & Light)
    // ----------------------------------------------------------------------
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem('theme', theme); } catch (e) {}
        const icon = document.getElementById('themeIcon');
        if (icon) {
            icon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
        }
    }

    function initThemeToggle() {
        const saved = (function () {
            try { return localStorage.getItem('theme') || 'dark'; } catch (e) { return 'dark'; }
        })();
        applyTheme(saved);

        document.addEventListener('click', (e) => {
            const btn = e.target.closest('#themeToggle, [data-sf-theme-toggle]');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            applyTheme(current === 'dark' ? 'light' : 'dark');
        }, true);

        // Guard against legacy inline scripts overwriting #themeIcon classes
        const icon = document.getElementById('themeIcon');
        if (icon && 'MutationObserver' in window) {
            const mo = new MutationObserver(() => {
                const t = document.documentElement.getAttribute('data-theme') || 'dark';
                const desired = t === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
                if (icon.className !== desired) icon.className = desired;
            });
            mo.observe(icon, { attributes: true, attributeFilter: ['class'] });
        }
    }

    // ----------------------------------------------------------------------
    // 2. AMBIENT MOTION GRAPHICS (Constellation Canvas + Aurora Orbs)
    // ----------------------------------------------------------------------
    function initAmbientMotion() {
        if (!document.querySelector('.sf-ambient-orbs')) {
            const orbs = document.createElement('div');
            orbs.className = 'sf-ambient-orbs';
            orbs.setAttribute('aria-hidden', 'true');
            orbs.innerHTML = '<div class="sf-orb sf-orb-1"></div><div class="sf-orb sf-orb-2"></div>';
            document.body.prepend(orbs);
        }

        if (document.getElementById('sfMotionBg')) return;
        const canvas = document.createElement('canvas');
        canvas.id = 'sfMotionBg';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.prepend(canvas);

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let nodes = [];
        let animId = null;
        const mouse = { x: -9999, y: -9999, active: false };
        const count = window.innerWidth < 768 ? 14 : 26;
        const maxDist = window.innerWidth < 768 ? 120 : 155;

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.38,
                vy: (Math.random() - 0.5) * 0.38,
                r: Math.random() * 1.7 + 1.0
            }));
        }

        function draw() {
            if (document.hidden || sfActiveScroll) {
                animId = requestAnimationFrame(draw);
                return;
            }
            ctx.clearRect(0, 0, width, height);

            const isLight = document.documentElement.getAttribute('data-theme') === 'light';
            const rgb = isLight ? '212,27,23' : '255,66,70';
            const nodeAlpha = isLight ? 0.34 : 0.45;
            const lineAlphaMax = isLight ? 0.16 : 0.22;

            for (let i = 0; i < nodes.length; i++) {
                const p = nodes[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < -10) p.x = width + 10;
                else if (p.x > width + 10) p.x = -10;
                if (p.y < -10) p.y = height + 10;
                else if (p.y > height + 10) p.y = -10;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb},${nodeAlpha})`;
                ctx.fill();

                for (let j = i + 1; j < nodes.length; j++) {
                    const q = nodes[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < maxDist) {
                        const alpha = (1 - dist / maxDist) * lineAlphaMax;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }

                if (mouse.active) {
                    const dx = p.x - mouse.x;
                    const dy = p.y - mouse.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 170) {
                        const alpha = (1 - dist / 170) * (isLight ? 0.26 : 0.38);
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }

            animId = requestAnimationFrame(draw);
        }

        resize();
        window.addEventListener('resize', resize, { passive: true });
        if (isFinePointer) {
            window.addEventListener('mousemove', (e) => {
                mouse.x = e.clientX;
                mouse.y = e.clientY;
                mouse.active = true;
            }, { passive: true });
            document.addEventListener('mouseleave', () => { mouse.active = false; });
        }

        draw();
    }

    // ----------------------------------------------------------------------
    // 3. FLOATING GLASS NAVBAR + LIQUID SLIDING PILL + HOVER/CLICK MEGA-MENU
    // ----------------------------------------------------------------------
    function initNavbar() {
        const nav = document.getElementById('sfNav');
        if (!nav) return;

        const linksWrap = nav.querySelector('.sf-nav-links');
        const hl = nav.querySelector('.sf-nl-hl');
        const megaPanels = Array.from(nav.querySelectorAll('.sf-mega-panel'));
        const megaTriggers = Array.from(nav.querySelectorAll('[data-sf-mega]'));
        const navLinks = Array.from(nav.querySelectorAll('.sf-nav-link'));
        const burger = document.getElementById('sfBurger');
        const mmenu = document.getElementById('sfMobileMenu');

        if (linksWrap && hl) {
            linksWrap.classList.add('has-js-pill');
        }

        // Highlight current route across desktop nav, mega-menu panels, and mobile overlay
        const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
        navLinks.forEach((link) => {
            const href = (link.getAttribute('href') || '').toLowerCase();
            if (href && href === currentFile) {
                link.classList.add('is-active');
            }
        });
        megaPanels.forEach((panel) => {
            const panelName = panel.getAttribute('data-sf-panel');
            let hasActive = false;
            panel.querySelectorAll('.sf-mega-link').forEach((ml) => {
                const href = (ml.getAttribute('href') || '').toLowerCase();
                if (href && href === currentFile) {
                    ml.classList.add('is-active');
                    ml.setAttribute('aria-current', 'page');
                    hasActive = true;
                }
            });
            if (hasActive && panelName) {
                const trigger = nav.querySelector(`[data-sf-mega="${panelName}"]`);
                if (trigger) trigger.classList.add('is-active');
            }
        });
        if (mmenu) {
            mmenu.querySelectorAll('a[href]').forEach((a) => {
                const href = (a.getAttribute('href') || '').toLowerCase();
                if (href && href === currentFile) {
                    a.classList.add('is-active');
                    a.setAttribute('aria-current', 'page');
                    const item = a.closest('.sf-mmenu-item');
                    const toggle = item && item.querySelector('.sf-mmenu-toggle');
                    if (toggle) toggle.classList.add('is-active');
                }
            });
        }

        // Liquid Sliding Highlight Pill (uses offsetLeft/offsetWidth of item + link)
        function movePillTo(el) {
            if (!hl || !linksWrap || !el) return;
            const wrapRect = linksWrap.getBoundingClientRect();
            const elRect = el.getBoundingClientRect();
            if (elRect.width <= 0) return;
            const x = Math.round((elRect.left - wrapRect.left) * 10) / 10;
            const w = Math.round(elRect.width * 10) / 10;
            hl.style.width = `${w}px`;
            hl.style.transform = `translate3d(${x}px, 0, 0)`;
            hl.style.opacity = '1';
            hl.classList.add('is-visible');
        }

        function resetPill() {
            if (!hl) return;
            const openTrigger = nav.querySelector('.sf-nav-link.is-open');
            const activeLink = nav.querySelector('.sf-nav-link.is-active');
            if (openTrigger) {
                movePillTo(openTrigger);
            } else if (activeLink) {
                movePillTo(activeLink);
            } else {
                hl.style.opacity = '0';
                hl.classList.remove('is-visible');
            }
        }

        // Mega-menu open/close with forgiving hover grace delay
        let activeMega = null;
        let closeTimer = null;

        function cancelClose() {
            if (closeTimer) {
                clearTimeout(closeTimer);
                closeTimer = null;
            }
        }

        function scheduleClose() {
            cancelClose();
            closeTimer = setTimeout(closeMega, 200);
        }

        function openMega(name, trigger) {
            cancelClose();
            activeMega = name;
            nav.classList.add('sf-mega-open');
            megaTriggers.forEach((t) => {
                const isThis = t === trigger;
                t.classList.toggle('is-open', isThis);
                t.setAttribute('aria-expanded', isThis ? 'true' : 'false');
            });
            megaPanels.forEach((p) => {
                p.classList.toggle('is-active', p.getAttribute('data-sf-panel') === name);
            });
            if (trigger) movePillTo(trigger);
        }

        function closeMega() {
            cancelClose();
            if (!activeMega) return;
            activeMega = null;
            nav.classList.remove('sf-mega-open');
            megaTriggers.forEach((t) => {
                t.classList.remove('is-open');
                t.setAttribute('aria-expanded', 'false');
            });
            resetPill();
        }

        // Bind hover + focus + click across desktop nav items
        navLinks.forEach((link) => {
            const megaName = link.getAttribute('data-sf-mega');
            link.addEventListener('mouseenter', () => {
                movePillTo(link);
                if (megaName && window.innerWidth >= 1200) {
                    openMega(megaName, link);
                } else if (activeMega && window.innerWidth >= 1200) {
                    scheduleClose();
                }
            });
            link.addEventListener('focus', () => movePillTo(link));
        });

        megaTriggers.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const name = btn.getAttribute('data-sf-mega');
                if (activeMega === name) closeMega();
                else openMega(name, btn);
            });
        });

        nav.addEventListener('mouseenter', cancelClose);
        nav.addEventListener('mouseleave', () => {
            if (activeMega) scheduleClose();
            else resetPill();
        });

        if (linksWrap) {
            linksWrap.addEventListener('mouseleave', () => {
                if (!activeMega) resetPill();
            });
        }

        document.addEventListener('click', (e) => {
            if (activeMega && !nav.contains(e.target)) closeMega();
        });

        // Mobile & Tablet Full-Screen Overlay
        function setMobileMenu(open) {
            if (!mmenu || !burger) return;
            mmenu.classList.toggle('is-open', open);
            mmenu.setAttribute('aria-hidden', open ? 'false' : 'true');
            burger.setAttribute('aria-expanded', open ? 'true' : 'false');
            document.body.classList.toggle('sf-menu-open', open);
        }

        if (burger && mmenu) {
            burger.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                setMobileMenu(!mmenu.classList.contains('is-open'));
            });
            mmenu.querySelectorAll('.sf-mmenu-toggle').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const item = btn.closest('.sf-mmenu-item');
                    if (!item) return;
                    const willOpen = !item.classList.contains('is-expanded');
                    mmenu.querySelectorAll('.sf-mmenu-item.is-expanded').forEach((other) => {
                        if (other !== item) other.classList.remove('is-expanded');
                    });
                    item.classList.toggle('is-expanded', willOpen);
                });
            });
            mmenu.querySelectorAll('a').forEach((a) => {
                a.addEventListener('click', () => setMobileMenu(false));
            });
        }

        window.addEventListener('resize', () => {
            if (window.innerWidth < 1200) closeMega();
            else if (mmenu && mmenu.classList.contains('is-open')) setMobileMenu(false);
            resetPill();
        }, { passive: true });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeMega();
                if (mmenu && mmenu.classList.contains('is-open')) setMobileMenu(false);
            }
        });

        setTimeout(resetPill, 120);
    }

    // ----------------------------------------------------------------------
    // 4. SCROLL-PINNED, MOUSE & TOUCH MOTION HERO (sficec.in-exact behavior)
    // ----------------------------------------------------------------------
    function initHeroSlider() {
        const hero = document.getElementById('sfHero');
        if (!hero) return;
        const pin = hero.querySelector('.sf-hero-pin') || hero;

        // Inject animated geometric grid + rotating orbital SFI star emblem inside sticky pin
        if (!pin.querySelector('.sf-hero-grid')) {
            const grid = document.createElement('div');
            grid.className = 'sf-hero-grid';
            grid.setAttribute('aria-hidden', 'true');
            pin.appendChild(grid);
        }

        if (!pin.querySelector('.sf-hero-orbit')) {
            const orbit = document.createElement('div');
            orbit.className = 'sf-hero-orbit';
            orbit.setAttribute('aria-hidden', 'true');
            orbit.innerHTML = `
                <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
                    <g class="sf-orbit-ring-1">
                        <circle cx="200" cy="200" r="168" fill="none" stroke="rgba(255,255,255,0.20)" stroke-width="1.2" stroke-dasharray="10 10"/>
                        <circle cx="200" cy="32" r="5" fill="#ff3b3f"/>
                        <circle cx="368" cy="200" r="3.5" fill="rgba(255,255,255,0.85)"/>
                        <circle cx="200" cy="368" r="4" fill="#ff3b3f"/>
                    </g>
                    <g class="sf-orbit-ring-2">
                        <circle cx="200" cy="200" r="126" fill="none" stroke="rgba(229,32,28,0.50)" stroke-width="1.6" stroke-dasharray="36 16"/>
                        <circle cx="74" cy="200" r="4" fill="#ffffff"/>
                        <circle cx="326" cy="200" r="4" fill="#ff3b3f"/>
                    </g>
                    <circle cx="200" cy="200" r="76" fill="rgba(229,32,28,0.12)" stroke="rgba(255,255,255,0.24)" stroke-width="1"/>
                    <g class="sf-orbit-star">
                        <polygon points="200,144 214,185 257,185 222,210 235,251 200,226 165,251 178,210 143,185 186,185" fill="#e5201c" stroke="rgba(255,255,255,0.85)" stroke-width="2"/>
                    </g>
                </svg>
            `;
            pin.appendChild(orbit);
        }

        const slidesData = [
            {
                idx: '01 / 03',
                kicker: "STUDENTS' FEDERATION OF INDIA · WEST BENGAL",
                title: 'স্বাধীনতা',
                en: 'INDEPENDENCE',
                desc: 'বৈষম্যহীন, ধর্মনিরপেক্ষ ও গণতান্ত্রিক ভারত গড়ার লক্ষ্যে বাংলার ছাত্র সমাজের ঐক্যবদ্ধ ঐতিহাসিক লড়াই — ১৯৭০ থেকে আজও।',
                ctaText: 'আমাদের সম্পর্কে',
                ctaHref: 'about.html'
            },
            {
                idx: '02 / 03',
                kicker: 'CAMPUS DEMOCRACY & STUDENT RIGHTS',
                title: 'গণতন্ত্র',
                en: 'DEMOCRACY',
                desc: 'প্রতিটি কলেজ ও বিশ্ববিদ্যালয়ে অবাধ ছাত্র সংসদ নির্বাচন, মুক্তচিন্তা, বাকস্বাধীনতা ও নিরাপদ ক্যাম্পাসের দাবিতে আপোষহীন সংগ্রাম।',
                ctaText: 'আন্দোলন ও বিবৃতি',
                ctaHref: 'press.html'
            },
            {
                idx: '03 / 03',
                kicker: 'FREE, SCIENTIFIC & PROGRESSIVE EDUCATION',
                title: 'সমাজতন্ত্র',
                en: 'SOCIALISM',
                desc: 'শিক্ষার বাণিজ্যিকীকরণ রুখে সবার জন্য অবৈতনিক, বিজ্ঞানমনস্ক ও প্রগতিশীল শিক্ষা ও কর্মসংস্থানের অধিকার সুনিশ্চিত করার অঙ্গীকার।',
                ctaText: 'কর্মসূচি ও আদর্শ',
                ctaHref: 'programme.html'
            }
        ];

        const slideEls = Array.from(hero.querySelectorAll('.sf-hero-slide'));
        const tabEls = Array.from(hero.querySelectorAll('.sf-hero-tab'));
        const idxEl = hero.querySelector('#sfHeroIdx');
        const kickerEl = hero.querySelector('#sfHeroKicker');
        const titleEl = hero.querySelector('#sfHeroTitle');
        const enEl = hero.querySelector('#sfHeroEn');
        const descEl = hero.querySelector('#sfHeroDesc');
        const ctaEl = hero.querySelector('#sfHeroCta');

        if (!slideEls.length || !tabEls.length) return;

        let active = 0;
        let swapTimer = null;

        function setTabProgress(idx, progress) {
            tabEls.forEach((tab, i) => {
                const prog = tab.querySelector('.sf-hero-tab-prog');
                if (!prog) return;
                if (i < idx) prog.style.setProperty('--sf-tab-p', '1');
                else if (i === idx) prog.style.setProperty('--sf-tab-p', progress.toFixed(3));
                else prog.style.setProperty('--sf-tab-p', '0');
            });
        }

        function setSlide(index) {
            const next = ((index % slidesData.length) + slidesData.length) % slidesData.length;
            if (next === active) return;
            active = next;
            const data = slidesData[active];

            slideEls.forEach((s, i) => s.classList.toggle('is-active', i === active));
            tabEls.forEach((t, i) => {
                const isAct = i === active;
                t.classList.toggle('is-active', isAct);
                t.setAttribute('aria-selected', isAct ? 'true' : 'false');
            });

            if (swapTimer) clearTimeout(swapTimer);
            [titleEl, enEl, descEl].forEach((el) => el && el.classList.add('is-swapping'));
            swapTimer = setTimeout(() => {
                if (idxEl) idxEl.textContent = data.idx;
                if (kickerEl) kickerEl.textContent = data.kicker;
                if (titleEl) titleEl.textContent = data.title;
                if (enEl) enEl.textContent = data.en;
                if (descEl) descEl.textContent = data.desc;
                if (ctaEl) {
                    ctaEl.setAttribute('href', data.ctaHref);
                    ctaEl.innerHTML = `${data.ctaText} <i class="bi bi-arrow-right"></i>`;
                }
                [titleEl, enEl, descEl].forEach((el) => el && el.classList.remove('is-swapping'));
            }, 140);
        }

        // 1) Bulletproof 3-State Pinning + Scroll-Scrubbing (wheel / trackpad / touch scroll)
        let scrollRaf = false;
        function syncHeroScroll() {
            const rect = hero.getBoundingClientRect();
            const pinH = pin.offsetHeight || window.innerHeight;
            const scrollable = Math.max(1, hero.offsetHeight - pinH);
            const rawProgress = (-rect.top) / scrollable;
            const p = Math.min(1, Math.max(0, rawProgress));
            hero.style.setProperty('--sf-hero-p', p.toFixed(4));

            // GSAP-style deterministic pin (immune to ancestor overflow rules)
            if (pin !== hero) {
                if (rect.top > 0) {
                    pin.classList.remove('is-pinned', 'is-bottom');
                } else if (rect.bottom <= pinH) {
                    pin.classList.remove('is-pinned');
                    pin.classList.add('is-bottom');
                } else {
                    pin.classList.add('is-pinned');
                    pin.classList.remove('is-bottom');
                }
            }

            // Map 0..1 across 3 tabs with local bar fill
            const scaled = p * slidesData.length;
            const idx = Math.min(slidesData.length - 1, Math.floor(scaled));
            const localP = idx === slidesData.length - 1
                ? Math.min(1, (scaled - idx))
                : Math.min(1, Math.max(0, scaled - idx));

            if (rect.bottom > 0 && rect.top < window.innerHeight) {
                setSlide(idx);
                setTabProgress(idx, Math.max(0.08, localP));
            }
            scrollRaf = false;
        }

        window.addEventListener('scroll', () => {
            if (!scrollRaf) {
                scrollRaf = true;
                requestAnimationFrame(syncHeroScroll);
            }
        }, { passive: true });
        syncHeroScroll();

        // 2) Smooth Mouse Movement Depth Parallax + Hover Tab Scrubbing
        if (isFinePointer) {
            let mx = 0, my = 0, tx = 0, ty = 0;
            let parallaxRaf = null;

            function lerpParallax() {
                mx += (tx - mx) * 0.1;
                my += (ty - my) * 0.1;
                hero.style.setProperty('--sf-px', `${mx.toFixed(2)}px`);
                hero.style.setProperty('--sf-py', `${my.toFixed(2)}px`);
                if (Math.abs(tx - mx) > 0.08 || Math.abs(ty - my) > 0.08) {
                    parallaxRaf = requestAnimationFrame(lerpParallax);
                } else {
                    parallaxRaf = null;
                }
            }

            pin.addEventListener('mousemove', (e) => {
                const r = pin.getBoundingClientRect();
                const nx = ((e.clientX - r.left) / r.width) * 2 - 1; // -1..1
                const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
                tx = nx * 24;
                ty = ny * 18;
                if (!parallaxRaf) parallaxRaf = requestAnimationFrame(lerpParallax);
            }, { passive: true });

            pin.addEventListener('mouseleave', () => {
                tx = 0;
                ty = 0;
                if (!parallaxRaf) parallaxRaf = requestAnimationFrame(lerpParallax);
            });
        }

        // 3) Click Tab -> smooth scroll to that slide band (and Hover previews immediately!)
        function scrollToSlide(i) {
            const scrollable = Math.max(1, hero.offsetHeight - window.innerHeight);
            const targetY = hero.offsetTop + (i / slidesData.length) * scrollable + 20;
            setSlide(i);
            setTabProgress(i, 0.5);
            if (window.__sfScrollTo) window.__sfScrollTo(targetY);
            else window.scrollTo({ top: targetY, behavior: 'smooth' });
        }

        tabEls.forEach((tab, i) => {
            tab.addEventListener('click', () => scrollToSlide(i));
            if (isFinePointer) {
                tab.addEventListener('mouseenter', () => {
                    setSlide(i);
                    setTabProgress(i, 0.55);
                });
            }
        });

        // 4) Horizontal Touch Swipe / Drag inside hero
        let touchStartX = 0;
        let touchStartY = 0;
        pin.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].clientX;
            touchStartY = e.changedTouches[0].clientY;
        }, { passive: true });
        pin.addEventListener('touchend', (e) => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                const next = Math.min(slidesData.length - 1, Math.max(0, active + (dx < 0 ? 1 : -1)));
                scrollToSlide(next);
            }
        }, { passive: true });
    }

    // ----------------------------------------------------------------------
    // 5. SCROLL PROGRESS + FOOTER WATERMARK PARALLAX
    // ----------------------------------------------------------------------
    function initScrollMechanics() {
        const bar = document.createElement('div');
        bar.id = 'sf-scroll-progress';
        bar.setAttribute('aria-hidden', 'true');
        document.body.prepend(bar);

        const nav = document.getElementById('sfNav');
        const scrollTopBtn = document.getElementById('scroll-top');
        const watermark = document.querySelector('.sf-footer-watermark');

        let ticking = false;
        function update() {
            const scrollY = window.scrollY || window.pageYOffset || 0;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

            bar.style.transform = `scaleX(${progress.toFixed(4)})`;
            if (nav) nav.classList.toggle('sf-scrolled', scrollY > 36);
            document.body.classList.toggle('scrolled', scrollY > 36);
            if (scrollTopBtn) scrollTopBtn.classList.toggle('active', scrollY > 240);

            if (watermark) {
                const shift = (progress - 0.85) * 90;
                watermark.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
            }

            ticking = false;
        }

        function onScroll() {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        update();
    }

    // ----------------------------------------------------------------------
    // 6. AUTO SITEWIDE SCROLL REVEALS (Hero -> Footer across ALL 23 pages!)
    // ----------------------------------------------------------------------
    function initScrollReveals() {
        const autoSelectors = [
            '.section-title',
            '.leader-card',
            '.rights-card-container',
            '.steps-content',
            '.press-list-container',
            '.testimonial-item',
            '.stat-card',
            '.contact-info',
            '.contact-form-wrapper',
            '.ideology-card',
            '.timeline-item',
            '.booklet-card-item',
            '.press-card',
            '.news-card',
            '.pub-card',
            '.committee-card',
            '.martyr-card',
            'footer#footer .col-lg-3',
            'footer#footer .col-lg-2'
        ];

        autoSelectors.forEach((sel) => {
            document.querySelectorAll(sel).forEach((el, idx) => {
                if (!el.hasAttribute('data-aos') && !el.hasAttribute('data-reveal')) {
                    el.classList.add('sf-reveal');
                    if (!el.style.transitionDelay) {
                        el.style.transitionDelay = `${Math.min(idx % 4, 3) * 75}ms`;
                    }
                }
            });
        });

        const targets = document.querySelectorAll('[data-aos], [data-reveal], .sf-reveal');
        if (!targets.length) return;

        if (!('IntersectionObserver' in window)) {
            targets.forEach((el) => el.classList.add('sf-in'));
            return;
        }

        const obs = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const rawDelay = parseInt(el.getAttribute('data-aos-delay') || el.getAttribute('data-reveal-delay') || '0', 10);
                if (Number.isFinite(rawDelay) && rawDelay > 0) {
                    el.style.transitionDelay = `${Math.min(rawDelay, 260)}ms`;
                }
                el.classList.add('sf-in');
                observer.unobserve(el);
            });
        }, { rootMargin: '0px 0px -36px 0px', threshold: 0.04 });

        targets.forEach((el) => obs.observe(el));

        setTimeout(() => {
            targets.forEach((el) => {
                if (el.getBoundingClientRect().top < window.innerHeight * 1.15) {
                    el.classList.add('sf-in');
                }
            });
        }, 420);
    }

    // ----------------------------------------------------------------------
    // 7. ANIMATED STAT COUNTERS (Bengali & English numerals)
    // ----------------------------------------------------------------------
    function initCounters() {
        const counters = document.querySelectorAll('.stat-number[data-target]');
        if (!counters.length) return;

        const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
        const toBengali = (str) => str.replace(/\d/g, (d) => bnDigits[+d]);
        const hasBengali = (str) => /[০-৯]/.test(str);

        function animateCounter(el) {
            if (el.dataset.sfCounted === '1') return;
            el.dataset.sfCounted = '1';

            const target = parseInt(el.getAttribute('data-target') || '0', 10);
            const suffix = el.getAttribute('data-suffix') || '';
            const useBn = hasBengali(el.textContent || '');
            if (!Number.isFinite(target) || target <= 0) return;

            const duration = 1250;
            const start = performance.now();
            function step(now) {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 4);
                const val = Math.round(target * eased);
                const formatted = val.toLocaleString('en-IN') + suffix;
                el.textContent = useBn ? toBengali(formatted) : formatted;
                if (t < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        }

        if (!('IntersectionObserver' in window)) {
            counters.forEach(animateCounter);
            return;
        }
        const obs = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.25 });
        counters.forEach((el) => obs.observe(el));
    }

    // ----------------------------------------------------------------------
    // 8. CURSOR SPOTLIGHT SHEEN ON CARDS
    // ----------------------------------------------------------------------
    function initCardSheen() {
        if (!isFinePointer) return;
        const cards = document.querySelectorAll('.leader-card, .steps-content, .press-list-container, .testimonial-item, .stat-card, .contact-info, .contact-form-wrapper, .ideology-card, .booklet-card, .press-card');
        cards.forEach((card) => {
            card.classList.add('sf-sheen');
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--sf-mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--sf-my', `${e.clientY - rect.top}px`);
            }, { passive: true });
        });
    }

    // ----------------------------------------------------------------------
    // 9. MARQUEE, EYEBROWS, FOOTER WATERMARK, IST CLOCK & BACK-TO-TOP
    // ----------------------------------------------------------------------
    function initHeroMarquee() {
        if (!document.body.classList.contains('index-page')) return;
        const hero = document.getElementById('sfHero');
        if (!hero || document.querySelector('.sf-marquee')) return;

        const items = [
            { text: 'STUDY & STRUGGLE', cls: '' },
            { text: 'স্বাধীনতা • গণতন্ত্র • সমাজতন্ত্র', cls: 'outline' },
            { text: 'INQUILAB ZINDABAD', cls: '' },
            { text: "STUDENTS' FEDERATION OF INDIA", cls: 'outline' },
            { text: 'WEST BENGAL STATE COMMITTEE', cls: '' },
            { text: 'একতা • শিক্ষা • লড়াই', cls: 'outline' }
        ];
        const makeGroup = () => items.map(
            (item) => `<span class="sf-marquee-item ${item.cls}">${item.text}<span class="sf-marquee-star" aria-hidden="true">★</span></span>`
        ).join('');
        const marquee = document.createElement('div');
        marquee.className = 'sf-marquee';
        marquee.setAttribute('aria-hidden', 'true');
        marquee.innerHTML = `<div class="sf-marquee-track">${makeGroup()}${makeGroup()}</div>`;
        hero.insertAdjacentElement('afterend', marquee);
    }

    function initHomepageEyebrows() {
        if (!document.body.classList.contains('index-page')) return;
        [
            { sel: '#leadership .section-title', text: 'State Leadership' },
            { sel: '#rights .section-title', text: 'Campus Rights' },
            { sel: '#work-process .section-title', text: 'Newsroom' },
            { sel: '#team .section-title', text: 'In The Streets' },
            { sel: '#testimonials .section-title', text: 'Commentary' },
            { sel: '#contact .section-title', text: 'Get In Touch' }
        ].forEach(({ sel, text }) => {
            const box = document.querySelector(sel);
            if (!box || box.querySelector('.sf-eyebrow')) return;
            const ey = document.createElement('div');
            ey.className = 'sf-eyebrow';
            ey.textContent = text;
            box.prepend(ey);
        });
    }

    function initFooterExtras() {
        const footer = document.querySelector('footer#footer');
        const copyBar = footer && footer.querySelector('.copyright-bar');
        if (footer && copyBar && !footer.querySelector('.sf-footer-watermark')) {
            const wm = document.createElement('div');
            wm.className = 'sf-footer-watermark';
            wm.setAttribute('aria-hidden', 'true');
            wm.innerHTML = 'STUDY &amp; STRUGGLE<span>.</span>';
            footer.insertBefore(wm, copyBar);
        }

        const copyContainer = copyBar && copyBar.querySelector('.container');
        if (copyContainer && !document.getElementById('sfIstClock')) {
            const wrap = document.createElement('div');
            wrap.className = 'sf-ist-clock mt-2 mt-md-0';
            wrap.id = 'sfIstClock';
            wrap.innerHTML = '<span class="sf-ist-dot" aria-hidden="true"></span><span id="sfIstText">Kolkata · IST</span>';
            copyContainer.appendChild(wrap);

            const textEl = wrap.querySelector('#sfIstText');
            let timer = null;
            const tick = () => {
                try {
                    const formatted = new Intl.DateTimeFormat('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
                    }).format(new Date());
                    textEl.textContent = `Kolkata · ${formatted.toUpperCase()}`;
                } catch (e) {}
            };
            const start = () => { if (!timer) { tick(); timer = setInterval(tick, 1000); } };
            const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
            document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
            start();
        }
    }

    function initBackToTop() {
        const btn = document.getElementById('scroll-top');
        if (!btn) return;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            if (window.__sfScrollTo) window.__sfScrollTo(0);
            else window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ----------------------------------------------------------------------
    // 10. DETERMINISTIC STICKY CHAPTER SIDEBAR + ACTIVE CHAPTER HIGHLIGHT
    // ----------------------------------------------------------------------
    function initReaderAside() {
        const layout = document.querySelector('.sf-reader-layout');
        const aside = layout && layout.querySelector('.sf-chapter-aside');
        if (!layout || !aside) return;

        const links = Array.from(aside.querySelectorAll('a[href^="#chap-"]'));
        const chapters = links
            .map((a) => document.querySelector(a.getAttribute('href')))
            .filter(Boolean);

        let ticking = false;
        function syncAside() {
            const topOffset = 94;
            if (window.innerWidth < 992) {
                aside.style.position = '';
                aside.style.top = '';
                aside.style.bottom = '';
                aside.style.left = '';
                aside.style.width = '';
                ticking = false;
                return;
            }

            const lRect = layout.getBoundingClientRect();
            const asideH = aside.offsetHeight;

            if (lRect.top > topOffset) {
                aside.style.position = 'static';
                aside.style.top = '';
                aside.style.bottom = '';
                aside.style.left = '';
                aside.style.width = '';
            } else if (lRect.bottom <= topOffset + asideH) {
                aside.style.position = 'absolute';
                aside.style.top = `${Math.max(0, layout.offsetHeight - asideH)}px`;
                aside.style.left = '0px';
                aside.style.width = '280px';
                layout.style.position = 'relative';
            } else {
                aside.style.position = 'fixed';
                aside.style.top = `${topOffset}px`;
                aside.style.left = `${lRect.left}px`;
                aside.style.width = '280px';
            }

            // Highlight active chapter link while reading
            let activeIdx = 0;
            chapters.forEach((ch, idx) => {
                if (ch.getBoundingClientRect().top <= 180) activeIdx = idx;
            });
            links.forEach((a, idx) => {
                const act = idx === activeIdx;
                a.style.borderLeftColor = act ? 'var(--sf-red)' : 'transparent';
                a.style.background = act ? 'var(--sf-red-soft)' : 'transparent';
                a.style.color = act ? 'var(--sf-text)' : 'var(--sf-text-body)';
            });

            ticking = false;
        }

        const onUpdate = () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(syncAside);
            }
        };

        window.addEventListener('scroll', onUpdate, { passive: true });
        window.addEventListener('resize', onUpdate, { passive: true });
        syncAside();
    }

    function initRightsHorizontalScroll() {
        const section = document.getElementById('rights');
        if (!section) return;
        const pin = section.querySelector('.sf-rights-pin');
        const viewport = document.getElementById('sfRightsViewport');
        const track = document.getElementById('sfRightsTrack');
        const progressBar = document.getElementById('sfRightsProgressBar');
        const counter = document.getElementById('sfRightsCounter');
        const prevBtn = document.getElementById('sfRightsPrev');
        const nextBtn = document.getElementById('sfRightsNext');
        if (!pin || !viewport || !track) return;

        const items = Array.from(track.querySelectorAll('.sf-rights-item'));
        const total = items.length || 1;
        const pad2 = (n) => String(n).padStart(2, '0');

        let maxShift = 0;
        let lastWidth = 0;
        let ticking = false;

        function measure(force) {
            const w = window.innerWidth;
            if (!force && lastWidth && Math.abs(w - lastWidth) < 2 && w < 992) {
                syncPin();
                return;
            }
            lastWidth = w;
            viewport.scrollLeft = 0;
            const vw = viewport.clientWidth || w;
            const tw = track.scrollWidth;
            maxShift = Math.max(0, tw - vw);
            // Pin height = 100vh + horizontal travel distance on ALL screen sizes
            const vh = window.innerHeight;
            section.style.height = `${Math.round(vh + maxShift)}px`;
            syncPin();
        }

        function setControlsState(progress, activeIdx) {
            if (progressBar) {
                const scale = Math.max(1 / total, Math.min(1, progress));
                progressBar.style.transform = `scaleX(${scale.toFixed(4)})`;
            }
            if (counter) {
                counter.textContent = `${pad2(activeIdx)} / ${pad2(total)}`;
            }
            if (prevBtn) prevBtn.disabled = progress <= 0.01;
            if (nextBtn) nextBtn.disabled = progress >= 0.99;
        }

        function syncPin() {
            const rect = section.getBoundingClientRect();
            const vh = window.innerHeight;
            const maxScroll = Math.max(1, section.offsetHeight - vh);

            if (rect.top >= 0) {
                pin.classList.remove('is-pinned', 'is-bottom');
                track.style.transform = 'translate3d(0px, 0px, 0px)';
                setControlsState(0, 1);
            } else if (rect.bottom <= vh) {
                pin.classList.remove('is-pinned');
                pin.classList.add('is-bottom');
                track.style.transform = `translate3d(${-maxShift.toFixed(1)}px, 0px, 0px)`;
                setControlsState(1, total);
            } else {
                pin.classList.remove('is-bottom');
                pin.classList.add('is-pinned');
                const traveled = Math.min(maxScroll, Math.max(0, -rect.top));
                const progress = traveled / maxScroll;
                const shiftX = progress * maxShift;
                track.style.transform = `translate3d(${-shiftX.toFixed(1)}px, 0px, 0px)`;
                const activeIdx = Math.min(total, Math.max(1, Math.round(progress * (total - 1)) + 1));
                setControlsState(progress, activeIdx);
            }
        }

        function stepDeck(dir) {
            const cardW = items[0] ? items[0].getBoundingClientRect().width : 340;
            const gap = window.innerWidth >= 992 ? 24 : 16;
            const step = cardW + gap;
            const rect = section.getBoundingClientRect();
            const vh = window.innerHeight;
            const secTop = window.scrollY + rect.top;
            const maxScroll = Math.max(0, section.offsetHeight - vh);
            const cur = Math.min(maxScroll, Math.max(0, window.scrollY - secTop));
            const target = Math.min(maxScroll, Math.max(0, cur + dir * step));
            window.scrollTo({ top: secTop + target, behavior: 'smooth' });
        }

        if (prevBtn) prevBtn.addEventListener('click', () => stepDeck(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => stepDeck(1));

        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                ticking = false;
                syncPin();
            });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', () => {
            requestAnimationFrame(() => measure(false));
        }, { passive: true });

        measure(true);
    }

    function initCommentaryHorizontalScroll() {
        const section = document.getElementById('testimonials');
        if (!section) return;
        const pin = section.querySelector('.sf-hdeck-pin');
        const viewport = document.getElementById('sfCommViewport');
        const track = document.getElementById('commentary-container');
        const progressBar = document.getElementById('sfCommProgressBar');
        const counter = document.getElementById('sfCommCounter');
        const prevBtn = document.getElementById('sfCommPrev');
        const nextBtn = document.getElementById('sfCommNext');
        if (!pin || !viewport || !track) return;

        const pad2 = (n) => String(n).padStart(2, '0');
        let items = Array.from(track.querySelectorAll('.sf-comm-item'));
        let total = items.length || 1;
        let maxShift = 0;
        let lastWidth = 0;
        let ticking = false;

        function measure(force) {
            items = Array.from(track.querySelectorAll('.sf-comm-item'));
            total = items.length || 1;
            const w = window.innerWidth;
            if (!force && lastWidth && Math.abs(w - lastWidth) < 2 && w < 992) {
                syncPin();
                return;
            }
            lastWidth = w;
            viewport.scrollLeft = 0;
            const vw = viewport.clientWidth || w;
            const tw = track.scrollWidth;
            maxShift = Math.max(0, tw - vw);
            const vh = window.innerHeight;
            section.style.height = `${Math.round(vh + maxShift)}px`;
            syncPin();
        }

        function setControlsState(progress, activeIdx) {
            if (progressBar) {
                const scale = Math.max(1 / total, Math.min(1, progress));
                progressBar.style.transform = `scaleX(${scale.toFixed(4)})`;
            }
            if (counter) {
                counter.textContent = `${pad2(activeIdx)} / ${pad2(total)}`;
            }
            if (prevBtn) prevBtn.disabled = progress <= 0.01;
            if (nextBtn) nextBtn.disabled = progress >= 0.99;
        }

        function syncPin() {
            const rect = section.getBoundingClientRect();
            const vh = window.innerHeight;
            const maxScroll = Math.max(1, section.offsetHeight - vh);

            if (rect.top >= 0) {
                pin.classList.remove('is-pinned', 'is-bottom');
                track.style.transform = 'translate3d(0px, 0px, 0px)';
                setControlsState(0, 1);
            } else if (rect.bottom <= vh) {
                pin.classList.remove('is-pinned');
                pin.classList.add('is-bottom');
                track.style.transform = `translate3d(${-maxShift.toFixed(1)}px, 0px, 0px)`;
                setControlsState(1, total);
            } else {
                pin.classList.remove('is-bottom');
                pin.classList.add('is-pinned');
                const traveled = Math.min(maxScroll, Math.max(0, -rect.top));
                const progress = traveled / maxScroll;
                const shiftX = progress * maxShift;
                track.style.transform = `translate3d(${-shiftX.toFixed(1)}px, 0px, 0px)`;
                const activeIdx = Math.min(total, Math.max(1, Math.round(progress * (total - 1)) + 1));
                setControlsState(progress, activeIdx);
            }
        }

        function stepDeck(dir) {
            const cardW = items[0] ? items[0].getBoundingClientRect().width : 330;
            const gap = window.innerWidth >= 992 ? 22 : 16;
            const step = cardW + gap;
            const rect = section.getBoundingClientRect();
            const vh = window.innerHeight;
            const secTop = window.scrollY + rect.top;
            const maxScroll = Math.max(0, section.offsetHeight - vh);
            const cur = Math.min(maxScroll, Math.max(0, window.scrollY - secTop));
            const target = Math.min(maxScroll, Math.max(0, cur + dir * step));
            window.scrollTo({ top: secTop + target, behavior: 'smooth' });
        }

        if (prevBtn) prevBtn.addEventListener('click', () => stepDeck(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => stepDeck(1));

        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                ticking = false;
                syncPin();
            });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', () => {
            requestAnimationFrame(() => measure(false));
        }, { passive: true });
        window.addEventListener('sf:commentary-updated', () => {
            requestAnimationFrame(() => measure(true));
        });

        measure(true);
    }

    function boot() {
        initSmoothScroll();
        initThemeToggle();
        initAmbientMotion();
        initNavbar();
        initHeroSlider();
        initHeroMarquee();
        initHomepageEyebrows();
        initRightsHorizontalScroll();
        initCommentaryHorizontalScroll();
        initFooterExtras();
        initScrollMechanics();
        initScrollReveals();
        initCounters();
        initCardSheen();
        initReaderAside();
        initBackToTop();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
