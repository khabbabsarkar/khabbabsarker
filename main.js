'use strict';
        (function () {
            const REDUCED_QUERY = window.matchMedia('(prefers-reduced-motion: reduce)');
            const isReduced = () => REDUCED_QUERY.matches;
            const escapeHtml = (str) => String(str).replace(/[&<>"'\`=]/g, s => (
                { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;','`':'&#96;','=':'&#61;' }[s]
            ));

            (function initProfileImageFallback() {
                const img = document.getElementById('profile-img');
                const svg = document.getElementById('profile-fallback-svg');
                if (!img || !svg) return;
                const showFallback = () => {
                    img.style.display = 'none';
                    svg.classList.remove('hidden');
                };
                if (img.complete && img.naturalWidth === 0) { showFallback(); return; }
                img.addEventListener('error', showFallback, { once: true });
            })();

            (function initPreloader() {
                const preloader = document.getElementById('preloader');
                if (!preloader) return;
                let alreadySeen = false;
                try { alreadySeen = sessionStorage.getItem('innominate.preloaded') === '1'; } catch {}
                if (alreadySeen) { preloader.style.display = 'none'; return; }
                let finished = false;
                let barTimer = null;
                let fallbackTimer = null;
                function finish() {
                    if (finished) return;
                    finished = true;
                    clearInterval(barTimer);
                    clearTimeout(fallbackTimer);
                    try { sessionStorage.setItem('innominate.preloaded', '1'); } catch {}
                    preloader.classList.add('opacity-0');
                    setTimeout(() => { preloader.style.display = 'none'; }, 700);
                }
                function start() {
                    const bar = document.getElementById('preloader-bar');
                    const text = document.getElementById('preloader-text');
                    let progress = 0;
                    if (isReduced()) { finish(); return; }
                    barTimer = setInterval(() => {
                        progress += 10;
                        if (bar) bar.style.width = `${Math.min(progress, 100)}%`;
                        if (progress === 50 && text) text.innerText = 'INITIALIZING innominate SHELL...';
                        if (progress >= 100) setTimeout(finish, 200);
                    }, 80);
                }
                if (document.readyState === 'complete') start();
                else window.addEventListener('load', start, { once: true });
                fallbackTimer = setTimeout(finish, 4000);
            })();

            (function initMobileMenu() {
                const btn = document.getElementById('mobile-menu-btn');
                const menu = document.getElementById('mobile-menu');
                if (!btn || !menu) return;
                const close = () => { menu.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); };
                const open = () => { menu.classList.remove('hidden'); btn.setAttribute('aria-expanded', 'true'); };
                const toggle = () => { menu.classList.contains('hidden') ? open() : close(); };
                btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
                menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
                document.addEventListener('click', (e) => {
                    if (menu.classList.contains('hidden')) return;
                    if (!menu.contains(e.target) && !btn.contains(e.target)) close();
                });
                document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
            })();

            (function initTypewriter() {
                const el = document.getElementById('typewriter-text');
                if (!el) return;
                const roles = ['Security Researcher', 'OSINT & Digital Forensics', 'Jr. Penetration Tester', 'Web & AI Security', 'Bug Hunter'];
                let roleIndex = 0, charIndex = 0, deleting = false, timer = null, mounted = false;
                const stop = () => { if (timer) { clearTimeout(timer); timer = null; } };
                function tick() {
                    const role = roles[roleIndex];
                    el.textContent = deleting ? role.substring(0, charIndex - 1) : role.substring(0, charIndex + 1);
                    charIndex += deleting ? -1 : 1;
                    let speed = deleting ? 40 : 80;
                    if (!deleting && charIndex === role.length) { speed = 2000; deleting = true; }
                    else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; speed = 400; }
                    timer = setTimeout(tick, speed);
                }
                function mount() {
                    if (mounted) return;
                    mounted = true;
                    if (isReduced()) { el.textContent = roles[0]; return; }
                    timer = setTimeout(tick, 1200);
                }
                function reset() {
                    stop(); mounted = false; roleIndex = 0; charIndex = 0; deleting = false; el.textContent = ''; mount();
                }
                if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
                else mount();
                document.addEventListener('visibilitychange', () => {
                    if (document.hidden) stop();
                    else if (!isReduced()) { stop(); timer = setTimeout(tick, 800); }
                });
                REDUCED_QUERY.addEventListener?.('change', reset);
            })();

            const COMMANDS = {
                whoami: 'Khabbab Sarker - #innominate\nSecurity Researcher ¦ Jr. Penetration Tester ¦ Digital Forensic ¦ AI Security',
                skills: '• Website Security - [ Burp Suite, OWASP ZAP, Nmap, Nuclei, SQLmap ]\n\n• OSINT - [ Google Dorks, Maltego, Shodan, Sherlock, SpiderFoot ]\n\n• Digital Forensic - [ Autopsy, Wireshark, ExifTool, FTK Imager, Magnet AXIOM ]\n\n• Project Management - [ Google Sheets, Google Docs, Microsoft Excel, Microsoft Word, Microsoft PowerPoint ]\n\n• Artificial Intelligence - [ Google AI Studio, Google Gemini, Gemini Canvas, NotebookLM, Nano Banana ]\n\n• Programming - [ Google AI Studio, Visual Studio Code, Git & GitHub ]',
                certifications: '• Google Cybersecurity Professional Certificate (Coursera)\n• Google AI Professional Certificate (Coursera)\n• Google Project Management Professional Certificate (Coursera)\n• AI Security Learning Path (TryHackMe)\n• Jr Penetration Tester Learning Path (TryHackMe)\n• ISO/IEC 27001:2022 Lead Auditor (Mastermind Assurance)\n• Certified OSINT & Reconnaissance Investigator (Hack & Fix Academy)\n• Digital Forensics Essential (EC-Council)',
                contact: 'Email: khabbabsarker@gmail.com\nLinkedIn: linkedin.com/in/khabbabsarker\nX: mobile.twitter.com/khabbabsarker\nBio: khabbabsarker.bio.link',
                status: 'status: Actively practicing Hands-on rooms on TryHackMe.\nExploring new technologies.\nLooking for CTF Teams and cybersecurity Internships to gain practical experience.',
                help: 'Available commands:\n  whoami         - Display identity and role\n  skills         - View technical skill set\n  certifications - View professional certifications\n  contact        - Display contact links\n  status         - View availability status\n  clear          - Clear terminal history\n  help           - Show this menu'
            };

            // Big Terminal character delay: previous 12ms + 5ms.
            const BIG_TERMINAL_TYPING_DELAY_MS = 17;
            // Companion mini-terminal target: previous ~41.7 chars/sec + 5 chars/sec.
            // 21.4ms per character is approximately 46.7 chars/sec.
            const MINI_TERMINAL_CHARACTER_INTERVAL_MS = 21.4;

            let currentTyping = null;
            let terminalCursor = null;
            const history_ = [];
            let historyIdx = -1;
            const termEls = {
                history: document.getElementById('terminal-history'),
                intro: document.getElementById('terminal-intro'),
                input: document.getElementById('terminal-input'),
                body: document.getElementById('terminal-body'),
                announcer: document.getElementById('terminal-announcer')
            };

            let terminalScrollFrame = null;
            const scrollTerminal = () => {
                if (!termEls.body || terminalScrollFrame !== null) return;
                terminalScrollFrame = requestAnimationFrame(() => {
                    terminalScrollFrame = null;
                    if (termEls.body) termEls.body.scrollTop = termEls.body.scrollHeight;
                });
            };
            function announceTerminal(text) {
                const a = termEls.announcer;
                if (!a) return;
                a.textContent = '';
                setTimeout(() => { a.textContent = text; }, 60);
            }
            function removeTerminalCursor() {
                if (terminalCursor?.parentNode) terminalCursor.remove();
                terminalCursor = null;
            }
            function createTerminalCursor(target) {
                const cursor = document.createElement('span');
                cursor.className = 'terminal-block-cursor';
                cursor.setAttribute('aria-hidden', 'true');
                target.appendChild(cursor);
                terminalCursor = cursor;
                return cursor;
            }
            function flushCurrentTyping() {
                if (!currentTyping) return;
                const state = currentTyping;
                clearTimeout(state.timer);
                state.textNode.data = state.text;
                /* Keep the block cursor at the end after the text is completed. */
                scrollTerminal();
                announceTerminal(state.text);
                currentTyping = null;
            }
            function typeOutput(target, text, done) {
                flushCurrentTyping();
                /* Only the newest command output owns the blinking block cursor. */
                removeTerminalCursor();
                target.textContent = '';
                const textNode = document.createTextNode('');
                target.appendChild(textNode);
                const cursor = createTerminalCursor(target);

                if (isReduced()) {
                    textNode.data = text;
                    scrollTerminal();
                    announceTerminal(text);
                    done?.();
                    return;
                }

                const state = { target, text, textNode, cursor, i: 0, timer: null };
                currentTyping = state;
                (function print() {
                    if (state.i < text.length) {
                        textNode.appendData(text.charAt(state.i++));
                        scrollTerminal();
                        state.timer = setTimeout(print, BIG_TERMINAL_TYPING_DELAY_MS);
                    } else {
                        /* Do not remove the cursor: it remains blinking after printing. */
                        scrollTerminal();
                        announceTerminal(text);
                        currentTyping = null;
                        done?.();
                    }
                })();
            }
            function clearTerminal() {
                flushCurrentTyping();
                removeTerminalCursor();
                termEls.intro?.remove();
                if (termEls.history) {
                    termEls.history.innerHTML = '';
                    /* After clear, show only the static Kali-style terminal prompt. */
                    const prompt = document.createElement('div');
                    prompt.className = 'term-block';
                    prompt.innerHTML =
                        '<div class="prompt">┌──(khabbabsarker㉿Portfolio)-[~]</div>' +
                        '<div><span class="prompt">└─$ innominate:~#</span></div>';
                    termEls.history.appendChild(prompt);
                }
                if (termEls.input) { termEls.input.disabled = false; termEls.input.focus(); }
                scrollTerminal();
            }
            function processCommand(raw) {
                if (!raw || !termEls.history) return;
                const cmd = raw.toLowerCase().trim();
                if (!cmd) return;
                history_.push(raw);
                historyIdx = history_.length;
                if (cmd === 'clear') { clearTerminal(); return; }
                flushCurrentTyping();
                /* Hide the previous command's cursor as soon as a new command is entered. */
                removeTerminalCursor();
                const echo = document.createElement('div');
                echo.className = 'term-block';
                echo.innerHTML =
                    '<div class="prompt">┌──(khabbabsarker㉿Portfolio)-[~]</div>' +
                    '<div><span class="prompt">└─$ innominate:~#</span> ' + escapeHtml(raw) + '</div>';
                termEls.history.appendChild(echo);
                const out = document.createElement('div');
                out.className = 'term-out';
                termEls.history.appendChild(out);
                if (Object.prototype.hasOwnProperty.call(COMMANDS, cmd)) {
                    typeOutput(out, COMMANDS[cmd]);
                } else {
                    const err = document.createElement('span');
                    err.className = 'term-err';
                    out.appendChild(err);
                    typeOutput(err, `Command not recognized: '${raw}'. Type 'help' for options.`);
                }
            }

            (function initTerminal() {
                const input = termEls.input;
                if (!input) return;
                const runButton = document.getElementById('terminal-run');
                const runCurrentCommand = () => {
                    const value = input.value.trim();
                    if (!value) { input.focus(); return; }
                    processCommand(value);
                    input.value = '';
                    input.focus();
                };
                runButton?.addEventListener('click', runCurrentCommand);
                document.querySelectorAll('[data-terminal-command]').forEach((button) => {
                    button.addEventListener('click', () => {
                        input.value = button.getAttribute('data-terminal-command') || '';
                        runCurrentCommand();
                    });
                });
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') { runCurrentCommand(); }
                    else if (e.key === 'ArrowUp') {
                        if (!history_.length) return;
                        e.preventDefault();
                        historyIdx = Math.max(0, historyIdx - 1);
                        input.value = history_[historyIdx] ?? '';
                    } else if (e.key === 'ArrowDown') {
                        if (!history_.length) return;
                        e.preventDefault();
                        historyIdx = Math.min(history_.length, historyIdx + 1);
                        input.value = history_[historyIdx] ?? '';
                    }
                });
            })();

            let toastTimer = null;
            function showToast(msg) {
                const toast = document.getElementById('toast');
                const txt = document.getElementById('toast-message');
                if (!toast || !txt) return;
                txt.textContent = msg;
                toast.classList.remove('translate-y-20', 'opacity-0', 'pointer-events-none');
                toast.classList.add('translate-y-0', 'opacity-100');
                clearTimeout(toastTimer);
                toastTimer = setTimeout(() => {
                    toast.classList.remove('translate-y-0', 'opacity-100');
                    toast.classList.add('translate-y-20', 'opacity-0', 'pointer-events-none');
                }, 3500);
            }

            async function copyText(text) {
                if (navigator.clipboard && window.isSecureContext) {
                    try { await navigator.clipboard.writeText(text); showToast('Copied: ' + text); return; } catch {}
                }
                showToast('Copy manually: ' + text);
            }

            (function initGrid() {
                const canvas = document.getElementById('interactive-grid');
                if (!canvas) return;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                let GRID = window.innerWidth < 640 ? 45 : 35;
                const MAX_R = 180;
                let dpr = Math.min(window.devicePixelRatio || 1, 2);
                let W = 0, H = 0, ripples = [], rafId = null, lastFrame = 0, needsRedraw = true;

                function resize() {
                    dpr = Math.min(window.devicePixelRatio || 1, 2);
                    GRID = window.innerWidth < 640 ? 45 : 35;
                    W = window.innerWidth; H = window.innerHeight;
                    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
                    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                    needsRedraw = true;
                }
                function addRipple(x, y) {
                    if (ripples.length > 8) ripples.shift();
                    ripples.push({ x, y, r: 5, a: 0.8 });
                    needsRedraw = true;
                }
                window.addEventListener('pointerdown', (e) => {
                    if (e.button !== 0) return;
                    if (e.target.closest('a, button, input, textarea, label, [data-action]')) return;
                    addRipple(e.clientX, e.clientY);
                }, { passive: true });
                window.addEventListener('resize', resize, { passive: true });

                function draw(ts) {
                    rafId = requestAnimationFrame(draw);
                    if (ts - lastFrame < 33) return;
                    lastFrame = ts;
                    for (let i = ripples.length - 1; i >= 0; i--) {
                        const r = ripples[i];
                        r.r += 5; r.a -= 0.02;
                        if (r.a <= 0 || r.r >= MAX_R) { ripples.splice(i, 1); needsRedraw = true; }
                    }
                    if (!needsRedraw && ripples.length === 0) return;
                    needsRedraw = ripples.length > 0;
                    ctx.clearRect(0, 0, W, H);
                    const cols = Math.ceil(W / GRID) + 1, rows = Math.ceil(H / GRID) + 1;
                    for (let cx = 0; cx < cols; cx++) {
                        for (let cy = 0; cy < rows; cy++) {
                            const gx = cx * GRID, gy = cy * GRID;
                            let hAlpha = 0;
                            for (const rp of ripples) {
                                const dx = gx + GRID / 2 - rp.x, dy = gy + GRID / 2 - rp.y;
                                const dist = Math.hypot(dx, dy);
                                if (dist < rp.r && dist > rp.r - 50) {
                                    const f = 1 - Math.abs(dist - (rp.r - 25)) / 25;
                                    if (f > 0) hAlpha += f * rp.a;
                                }
                            }
                            if (hAlpha > 0) {
                                ctx.fillStyle = `rgba(6, 182, 212, ${Math.min(hAlpha * 0.35, 0.35)})`;
                                ctx.fillRect(gx, gy, GRID, GRID);
                                ctx.strokeStyle = `rgba(44, 255, 255, ${Math.min(hAlpha * 0.7, 0.7)})`;
                            } else {
                                ctx.strokeStyle = 'rgba(255,255,255,0.03)';
                            }
                            ctx.strokeRect(gx, gy, GRID, GRID);
                        }
                    }
                }
                function start() { if (isReduced()) return; resize(); rafId = requestAnimationFrame(draw); }
                function stop() { if (rafId) cancelAnimationFrame(rafId); rafId = null; }
                start();
                REDUCED_QUERY.addEventListener?.('change', () => {
                    stop(); ripples = [];
                    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
                    needsRedraw = true;
                    if (!isReduced()) start();
                });
                document.addEventListener('visibilitychange', () => {
                    if (document.hidden) stop();
                    else if (!rafId && !isReduced()) start();
                });
            })();

            const form = document.getElementById('contact-form');
            if (form) {
                form.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const status = document.getElementById('form-status');
                    const submitBtn = form.querySelector('button[type="submit"]');
                    const submitLabel = submitBtn.querySelector('span');
                    const originalLabel = 'Transmit Payload';
                    const name = form.querySelector('#name')?.value.trim();
                    const email = form.querySelector('#email')?.value.trim();
                    const message = form.querySelector('#message')?.value.trim();
                    if (!name || !email || !message) {
                        showToast('Please fill all fields before transmitting.');
                        (form.querySelector(':invalid') || form.querySelector('#name'))?.focus();
                        return;
                    }
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                        showToast('Please enter a valid email address.');
                        form.querySelector('#email')?.focus();
                        return;
                    }
                    const accessKey = form.querySelector('input[name="access_key"]')?.value;
                    if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
                        const mailto = `mailto:khabbabsarker@gmail.com?subject=${encodeURIComponent('Portfolio contact from ' + name)}&body=${encodeURIComponent(message + '\n\n— ' + name + ' <' + email + '>')}`;
                        showToast('Opening mail client… (configure Web3Forms key for direct transmit)');
                        window.location.href = mailto;
                        return;
                    }
                    submitBtn.disabled = true;
                    submitLabel.textContent = 'Transmitting…';
                    try {
                        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
                        let data;
                        try { data = await res.json(); }
                        catch { throw new Error('The contact service returned an unreadable response.'); }
                        if (!res.ok || data?.success !== true) throw new Error(data?.message || 'Request was rejected.');
                        status.textContent = '► PAYLOAD INJECTED SUCCESSFULLY.';
                        status.classList.remove('hidden');
                        form.reset();
                        setTimeout(() => status.classList.add('hidden'), 5000);
                    } catch (err) {
                        console.error('Contact form error:', err);
                        showToast('Transmission failed. Email khabbabsarker@gmail.com directly.');
                    } finally {
                        submitBtn.disabled = false;
                        submitLabel.textContent = originalLabel;
                    }
                });
            }

            function printCV() {
                showToast('Generating printable view…');
                setTimeout(() => window.print(), 400);
            }

            document.addEventListener('click', (e) => {
                const t = e.target.closest('[data-action]');
                if (!t) return;
                switch (t.dataset.action) {
                    case 'clear-terminal': clearTerminal(); break;
                    case 'print-cv': printCV(); break;
                    case 'copy-email': if (t.dataset.copy) copyText(t.dataset.copy); break;
                }
            });

            (function initFloatingCompanion() {
                const host = document.getElementById('echo-companion');
                const inner = document.getElementById('echo-companion-inner');
                if (!host || !inner) return;
                const PALETTES = [
                    { name: 'Purple & Cyan', shell: '#8b5cf6', shellDark: '#4c1d95', shellLight: '#c4b5fd', trim: '#2CFFFF', visor: '#090a12', eye: '#2CFFFF', glow: 'rgba(44, 255, 255, 0.55)', emblem: '#1e1b4b' },
                    { name: 'Blue & Cyan',   shell: '#38bdf8', shellDark: '#0369a1', shellLight: '#bae6fd', trim: '#6366f1', visor: '#080c14', eye: '#e0f2fe', glow: 'rgba(56, 189, 248, 0.55)', emblem: '#0c4a6e' },
                    { name: 'Lavender & White', shell: '#e9d5ff', shellDark: '#9333ea', shellLight: '#ffffff', trim: '#a855f7', visor: '#130d1f', eye: '#f5d0fe', glow: 'rgba(216, 180, 254, 0.55)', emblem: '#581c87' },
                    { name: 'Green & Black', shell: '#10b981', shellDark: '#064e3b', shellLight: '#6ee7b7', trim: '#18181b', visor: '#040806', eye: '#34d399', glow: 'rgba(16, 185, 129, 0.55)', emblem: '#022c22' },
                    { name: 'Pink & Purple', shell: '#ec4899', shellDark: '#831843', shellLight: '#f9a8d4', trim: '#a855f7', visor: '#120714', eye: '#f472b6', glow: 'rgba(236, 72, 153, 0.55)', emblem: '#4a044e' },
                    { name: 'Orange & Dark Gray', shell: '#f97316', shellDark: '#7c2d12', shellLight: '#fdba74', trim: '#374151', visor: '#0c0a09', eye: '#fbbf24', glow: 'rgba(249, 115, 22, 0.55)', emblem: '#1f2937' }
                ];
                let paletteIdx = 0;
                function applyPalette(idx) {
                    const p = PALETTES[idx % PALETTES.length];
                    host.style.setProperty('--bot-shell', p.shell);
                    host.style.setProperty('--bot-shell-dark', p.shellDark);
                    host.style.setProperty('--bot-shell-light', p.shellLight);
                    host.style.setProperty('--bot-trim', p.trim);
                    host.style.setProperty('--bot-visor', p.visor);
                    host.style.setProperty('--bot-eye', p.eye);
                    host.style.setProperty('--bot-glow', p.glow);
                    host.style.setProperty('--bot-emblem', p.emblem);
                }
                applyPalette(paletteIdx);
                const getBounds = () => {
                    const w = host.offsetWidth || 54, h = host.offsetHeight || 66, pad = 16;
                    return { w, h, minX: pad, maxX: Math.max(pad + 10, window.innerWidth - w - pad), minY: Math.max(pad, 72), maxY: Math.max(pad + 80, window.innerHeight - h - pad) };
                };
                const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
                let bounds = getBounds();
                let pos = { x: clamp(window.innerWidth * 0.82, bounds.minX, bounds.maxX), y: clamp(window.innerHeight * 0.24, bounds.minY, bounds.maxY) };
                let vel = { x: 0, y: 0 }, target = { x: pos.x, y: pos.y }, state = 'wander', pauseUntil = 0, wanderSpeed = 1.6, phase = Math.random() * Math.PI * 2, lastTs = performance.now(), rafId = null;

                function pickRandomTarget() {
                    bounds = getBounds();
                    let nx, ny, tries = 0;
                    do {
                        nx = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
                        ny = bounds.minY + Math.random() * (bounds.maxY - bounds.minY);
                        tries++;
                    } while (Math.hypot(nx - pos.x, ny - pos.y) < 110 && tries < 6);
                    target.x = nx; target.y = ny; wanderSpeed = 1.15 + Math.random() * 1.15;
                }
                function triggerClass(cls, duration) {
                    host.classList.remove(cls); void host.offsetWidth; host.classList.add(cls);
                    setTimeout(() => host.classList.remove(cls), duration);
                }
                function flyToInteraction(clientX, clientY) {
                    bounds = getBounds();
                    const gapX = 24, gapY = 16;
                    let targetX = (clientX + gapX + bounds.w <= bounds.maxX) ? clientX + gapX : clientX - gapX - bounds.w;
                    let targetY = (clientY - gapY - bounds.h >= bounds.minY) ? clientY - gapY - bounds.h : clientY + gapY;
                    target.x = clamp(targetX, bounds.minX, bounds.maxX);
                    target.y = clamp(targetY, bounds.minY, bounds.maxY);
                    state = 'seek';
                    triggerClass('is-alert', 300);
                }
                inner.addEventListener('click', (e) => {
                    e.stopPropagation();
                    paletteIdx = (paletteIdx + 1) % PALETTES.length;
                    applyPalette(paletteIdx);
                    triggerClass('is-excited', 560);
                });
                inner.addEventListener('keydown', (e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return;
                    e.preventDefault();
                    inner.click();
                });
                document.addEventListener('click', (e) => {
                    // The companion must not chase interactions inside the 3D cybersecurity universe.
                    // Its independent idle/wandering animation remains active across the whole website.
                    if (e.target.closest('#cybersecurity-galaxy')) return;
                    if (isReduced()) return;
                    if (e.target.closest('#echo-companion-inner')) return;
                    if (e.target.closest('a, button, input, textarea, label, select, [data-action], [contenteditable="true"]')) return;
                    if (typeof e.clientX !== 'number' || typeof e.clientY !== 'number') return;
                    if (e.clientX === 0 && e.clientY === 0) return;
                    flyToInteraction(e.clientX, e.clientY);
                }, { passive: true });
                window.addEventListener('resize', () => {
                    bounds = getBounds();
                    pos.x = clamp(pos.x, bounds.minX, bounds.maxX); pos.y = clamp(pos.y, bounds.minY, bounds.maxY);
                    target.x = clamp(target.x, bounds.minX, bounds.maxX); target.y = clamp(target.y, bounds.minY, bounds.maxY);
                }, { passive: true });
                function renderTransform(tiltDeg) {
                    host.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
                }
                function step(now) {
                    if (isReduced()) { renderTransform(0); rafId = null; return; }
                    rafId = requestAnimationFrame(step);
                    const dt = Math.min((now - lastTs) / 16.667, 2.5);
                    lastTs = now; phase += 0.035 * dt;
                    if (state === 'pause') {
                        vel.x *= Math.pow(0.82, dt); vel.y *= Math.pow(0.82, dt);
                        pos.x += vel.x * dt; pos.y += vel.y * dt;
                        if (now >= pauseUntil) { state = 'wander'; pickRandomTarget(); }
                    } else {
                        const dx = target.x - pos.x, dy = target.y - pos.y, dist = Math.hypot(dx, dy);
                        if (state === 'seek' && dist < 12) { state = 'pause'; pauseUntil = now + 1350; triggerClass('is-excited', 560); }
                        else if (state === 'wander' && dist < 24) {
                            if (Math.random() < 0.28) { state = 'pause'; pauseUntil = now + 700 + Math.random() * 900; }
                            else pickRandomTarget();
                        } else {
                            const maxSpeed = state === 'seek' ? 7.2 : wanderSpeed;
                            const steerEase = state === 'seek' ? 0.14 : 0.045;
                            const desiredSpeed = dist < 90 ? maxSpeed * Math.max(0.22, dist / 90) : maxSpeed;
                            const invDist = dist > 0.001 ? 1 / dist : 0;
                            const driftX = state === 'wander' ? Math.cos(phase * 0.9) * 0.35 : 0;
                            const driftY = state === 'wander' ? Math.sin(phase * 1.2) * 0.35 : 0;
                            const desiredVx = dx * invDist * desiredSpeed + driftX;
                            const desiredVy = dy * invDist * desiredSpeed + driftY;
                            vel.x += (desiredVx - vel.x) * (1 - Math.pow(1 - steerEase, dt));
                            vel.y += (desiredVy - vel.y) * (1 - Math.pow(1 - steerEase, dt));
                            pos.x += vel.x * dt; pos.y += vel.y * dt;
                        }
                    }
                    pos.x = clamp(pos.x, bounds.minX, bounds.maxX); pos.y = clamp(pos.y, bounds.minY, bounds.maxY);
                    renderTransform(clamp(vel.x * 2.6, -16, 16));
                }
                pickRandomTarget(); renderTransform(0);
                if (!isReduced()) rafId = requestAnimationFrame(step);
                REDUCED_QUERY.addEventListener?.('change', () => {
                    if (isReduced()) { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } renderTransform(0); }
                    else if (!rafId) { lastTs = performance.now(); rafId = requestAnimationFrame(step); }
                });
                document.addEventListener('visibilitychange', () => {
                    if (document.hidden) { if (rafId) cancelAnimationFrame(rafId); rafId = null; }
                    else if (!rafId && !isReduced()) { lastTs = performance.now(); rafId = requestAnimationFrame(step); }
                });
            })();

            /* ================= COMPANION MINI TERMINAL & LIGHT MODE ================= */
            (function initCompanionFeatures() {
                const miniBox = document.getElementById('echo-mini-terminal');
                const miniText = document.getElementById('echo-mini-text');
                const miniClose = document.getElementById('echo-mini-close');
                const miniSound = document.getElementById('echo-mini-sound');
                const MINI_MESSAGE_PREFIX = '\n';
                const botHost = document.getElementById('echo-companion');
                const themeBtn = document.getElementById('theme-toggle-btn');
                const themeIcon = document.getElementById('theme-toggle-icon');
                const themeLabel = document.getElementById('theme-toggle-label');
                const metaTheme = document.querySelector('meta[name="theme-color"]');

                const STORAGE = {
                    theme: 'innominate.theme',
                    hackDone: 'innominate.hack_sim_done',
                    darkCounter: 'innominate.darkweb_count',
                    whiteCounter: 'innominate.whitehat_count',
                    sectionPrefix: 'innominate.sec_seen.',
                    typingSound: 'innominate.mini_terminal_typing_sound'
                };

                function getStorage(key) {
                    try { return localStorage.getItem(key); } catch { return null; }
                }
                function setStorage(key, val) {
                    try { localStorage.setItem(key, val); } catch {}
                }

                // --- REAL keyboard typing recording (enabled by default; user can turn it off) ---
                // A prerecorded keyboard-typing take is played only while message characters are being rendered.
                // The track is looped only for the duration of an active typing sequence.
                const TYPING_SOUND_URL = 'assets/audio/typing.mp3';
                const savedTypingSoundPreference = getStorage(STORAGE.typingSound);
                let typingSoundEnabled = savedTypingSoundPreference === null ? true : savedTypingSoundPreference === '1';
                let typingInProgress = false;
                let typingAudioStarted = false;
                let typingAudioUnlocked = false;
                const typingAudio = new Audio();
                typingAudio.preload = 'auto';
                typingAudio.crossOrigin = 'anonymous';
                typingAudio.src = TYPING_SOUND_URL;
                typingAudio.loop = true;
                typingAudio.volume = 0.28;
                typingAudio.playbackRate = 1;
                typingAudio.playsInline = true;

                function syncTypingSoundButton() {
                    if (!miniSound) return;
                    miniSound.textContent = typingSoundEnabled ? 'SOUND ON' : 'SOUND OFF';
                    miniSound.setAttribute('aria-pressed', typingSoundEnabled ? 'true' : 'false');
                    miniSound.setAttribute('aria-label', typingSoundEnabled ? 'Disable typing sounds' : 'Enable typing sounds');
                    miniSound.title = 'Typing sound: ' + (typingSoundEnabled ? 'On' : 'Off');
                }

                function startTypingSound() {
                    if (!typingSoundEnabled || !typingInProgress || document.hidden || !miniBox?.classList.contains('is-visible')) return;

                    // A previous first-page interaction may have started the track silently.
                    // Unmuting an already-playing media element avoids a second autoplay attempt.
                    if (!typingAudio.paused) {
                        typingAudio.muted = false;
                        typingAudioStarted = true;
                        return;
                    }
                    if (typingAudioStarted) return;

                    typingAudio.muted = false;
                    typingAudioStarted = true;
                    try {
                        const playback = typingAudio.play();
                        if (playback && typeof playback.then === 'function') {
                            playback.then(() => {
                                typingAudio.muted = false;
                            }).catch(() => {
                                typingAudioStarted = false;
                            });
                        }
                    } catch {
                        typingAudioStarted = false;
                    }
                }

                function stopTypingSound() {
                    typingAudioStarted = false;
                    typingAudio.pause();
                    typingAudio.muted = true;
                    try { typingAudio.currentTime = 0; } catch {}
                }

                // Prime audio on the visitor's first genuine page interaction.
                // Keep it playing silently while idle; the typing renderer unmutes it
                // when the next message starts. This avoids requiring a click on the robot.
                function unlockTypingAudioFromGesture() {
                    if (!typingSoundEnabled) return;

                    if (!typingAudio.paused) {
                        if (typingInProgress && miniBox?.classList.contains('is-visible')) {
                            typingAudio.muted = false;
                            typingAudioStarted = true;
                        }
                        return;
                    }

                    typingAudio.muted = !typingInProgress;
                    try {
                        const unlockAttempt = typingAudio.play();
                        if (unlockAttempt && typeof unlockAttempt.then === 'function') {
                            unlockAttempt.then(() => {
                                    if (typingInProgress && miniBox?.classList.contains('is-visible')) {
                                    typingAudio.muted = false;
                                    typingAudioStarted = true;
                                } else {
                                    // Remain silently primed until the next typing sequence.
                                    typingAudio.muted = true;
                                }
                            }).catch(() => {
                                typingAudioStarted = false;
                                typingAudio.muted = true;
                            });
                        } else {
                            typingAudioUnlocked = true;
                            if (!typingInProgress) typingAudio.muted = true;
                        }
                    } catch {
                        typingAudioStarted = false;
                        typingAudio.muted = true;
                    }
                }

                typingAudio.addEventListener('ended', () => {
                    typingAudioStarted = false;
                    if (typingInProgress) startTypingSound();
                });
                typingAudio.addEventListener('canplay', () => {
                    if (typingInProgress) startTypingSound();
                });
                typingAudio.addEventListener('error', () => {
                    typingAudioStarted = false;
                    // Audio failure must never interrupt or slow down the terminal animation.
                });

                // Capture the first interaction anywhere on the page, before target handlers run.
                ['pointerdown', 'touchstart', 'keydown'].forEach((eventName) => {
                    document.addEventListener(eventName, unlockTypingAudioFromGesture, {
                        capture: true,
                        passive: true
                    });
                });

                syncTypingSoundButton();
                if (typingSoundEnabled) {
                    // Begin buffering and attempt autoplay for browsers that permit it.
                    typingAudio.load();
                }
                if (miniSound) {
                    miniSound.addEventListener('click', (e) => {
                        e.stopPropagation();
                        typingSoundEnabled = !typingSoundEnabled;
                        setStorage(STORAGE.typingSound, typingSoundEnabled ? '1' : '0');
                        syncTypingSoundButton();
                        if (!typingSoundEnabled) {
                            stopTypingSound();
                        } else {
                            // The SOUND ON click is also a valid audio-unlock gesture.
                            unlockTypingAudioFromGesture();
                            if (typingInProgress) startTypingSound();
                        }
                    });
                }

                document.addEventListener('visibilitychange', () => {
                    if (document.hidden) stopTypingSound();
                    else if (typingSoundEnabled && typingInProgress) startTypingSound();
                });

                // --- Mini Terminal Queue & Positioning ---
                const queue = [];
                let activeItem = null;
                let typeTimer = null;
                let closeTimer = null;
                let followRaf = null;

                function positionMiniTerminal() {
                    if (!miniBox || !botHost || !activeItem) return;
                    const botRect = botHost.getBoundingClientRect();
                    const boxRect = miniBox.getBoundingClientRect();
                    const pad = 8;
                    const gap = 8;

                    let left = botRect.left + (botRect.width / 2) - (boxRect.width / 2);
                    left = Math.min(Math.max(left, pad), Math.max(pad, window.innerWidth - boxRect.width - pad));

                    let top = botRect.top - boxRect.height - gap;
                    if (top < pad) {
                        top = Math.min(botRect.bottom + gap, window.innerHeight - boxRect.height - pad);
                    }

                    miniBox.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
                    followRaf = requestAnimationFrame(positionMiniTerminal);
                }

                function startFollow() {
                    if (!followRaf) {
                        followRaf = requestAnimationFrame(positionMiniTerminal);
                    }
                }

                function stopFollow() {
                    if (followRaf) {
                        cancelAnimationFrame(followRaf);
                        followRaf = null;
                    }
                }

                function hideMiniTerminal(wasManual) {
                    typingInProgress = false;
                    stopTypingSound();
                    clearTimeout(typeTimer);
                    clearTimeout(closeTimer);
                    typeTimer = null;
                    closeTimer = null;

                    if (wasManual && activeItem && typeof activeItem.onManualClose === 'function') {
                        activeItem.onManualClose();
                    }

                    activeItem = null;
                    if (miniBox) {
                        miniBox.classList.remove('is-visible');
                        miniBox.setAttribute('aria-hidden', 'true');
                    }
                    stopFollow();

                    if (queue.length > 0) {
                        setTimeout(processNext, 260);
                    }
                }

                function processNext() {
                    if (activeItem || queue.length === 0 || !miniBox || !miniText) return;
                    activeItem = queue.shift();
                    typingInProgress = true;
                    miniText.textContent = '';
                    miniBox.classList.add('is-visible');
                    miniBox.setAttribute('aria-hidden', 'false');
                    startFollow();

                    const fullText = MINI_MESSAGE_PREFIX + activeItem.text;
                    if (isReduced()) {
                        typingInProgress = false;
                        stopTypingSound();
                        miniText.textContent = fullText;
                        if (typeof activeItem.onComplete === 'function') activeItem.onComplete();
                        closeTimer = setTimeout(() => hideMiniTerminal(false), 5000);
                        return;
                    }

                    let idx = 0;
                    startTypingSound();
                    function typeStep() {
                        if (!activeItem) return;
                        if (idx < fullText.length) {
                            const char = fullText.charAt(idx);
                            miniText.textContent += char;
                            idx++;
                            typeTimer = setTimeout(typeStep, MINI_TERMINAL_CHARACTER_INTERVAL_MS);
                        } else {
                            typeTimer = null;
                            typingInProgress = false;
                            stopTypingSound();
                            if (typeof activeItem.onComplete === 'function') activeItem.onComplete();
                            closeTimer = setTimeout(() => hideMiniTerminal(false), 5000);
                        }
                    }
                    typeStep();
                }

                function enqueueMessage(item) {
                    // Normalize only mini-terminal message lines; leave unrelated
                    // JavaScript operators, markup, and page content untouched.
                    if (typeof item.text === 'string') {
                        item = {
                            ...item,
                            text: item.text.replace(/^>\s?/gm, '[+] ')
                        };
                    }
                    if (item.dedupeKey) {
                        if (activeItem && activeItem.dedupeKey === item.dedupeKey) return;
                        if (queue.some(q => q.dedupeKey === item.dedupeKey)) return;
                    }
                    queue.push(item);
                    if (!activeItem) processNext();
                }

                if (miniClose) {
                    miniClose.addEventListener('click', (e) => {
                        e.stopPropagation();
                        hideMiniTerminal(true);
                    });
                }

                // --- 1. Live Hacking Simulation (10s delay, replays on every page load) ---
                function generateFakeScanData() {
                    const commonPorts = [22, 80, 443, 8080, 8443, 3306, 5432, 2222, 9001, 4444];
                    const port = Math.random() < 0.65
                        ? commonPorts[Math.floor(Math.random() * commonPorts.length)]
                        : (1024 + Math.floor(Math.random() * 64000));

                    // Strictly RFC 5737 documentation IP blocks
                    const prefixes = ['192.0.2.', '198.51.100.', '203.0.113.'];
                    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
                    const hostOctet = 1 + Math.floor(Math.random() * 254);
                    const fakeIp = prefix + hostOctet;

                    const fictionalIsps = [
                        'Padma FiberNet BD',
                        'Meghna Cloud Telecom',
                        'Sundarbans NetLink',
                        'Jamuna Backbone ISP',
                        'Bengal CyberWave Ltd.'
                    ];
                    const isp = fictionalIsps[Math.floor(Math.random() * fictionalIsps.length)];

                    return { port, fakeIp, isp };
                }

                setTimeout(() => {
                    const { port } = generateFakeScanData();
                    const msg =
                        `> [SIMULATION] nmap -sV demo-target.invalid\n` +
                        `> Port - ${port}\n` +
                        `> Access Granted (fictional)\n` +
                        `> No visitor data is read or stored.`;

                    enqueueMessage({
                        dedupeKey: 'live-hack-sim',
                        text: msg
                    });
                }, 10000);

                // --- 2. Section-Aware Companion Messages (once per browser tab session) ---
                const SECTIONS = [
                    {
                        id: 'whoami',
                        text: "> Hey, curious visitor!\n> Scanning identity database...\n> Subject: Khabbab Sarker\n> Designation: Security Researcher\n> Interests: OSINT | Pentesting | Digital Forensics\n> Welcome to the innominate's digital space."
                    },
                    {
                        id: 'terminal-container',
                        text: "> Oh, you found the terminal!\n> Initializing command interface...\n> Connection: Secure\n> Available commands: HELP | WHOAMI | SKILLS\n> Don't just watch. Try something!"
                    },
                    {
                        id: 'skills',
                        text: "> Let's inspect the security toolkit!\n> Loading technical capabilities...\n> Network Analysis: Available\n> Web Security: Available\n> OSINT & Digital Forensics: Available\n> Arsenal loaded. What's your next move?"
                    },
                    {
                        id: 'experience',
                        text: "> Accessing professional records...\n> Security Research: In Progress\n> Bug Bounty Platforms: HackerOne | Bugcrowd\n> Focus: Asset Reconnaissance & VAPT\n> Every vulnerability has a story..."
                    },
                    {
                        id: 'certifications',
                        text: "> Searching knowledge database...\n> Google Cybersecurity: Verified\n> Google AI Professional: Verified\n> Credentials loaded successfully.\n> But remember, learning never ends!"
                    },
                    {
                        id: 'contact',
                        text: "> Hey! Before you leave...\n> Looking for a security enthusiast?\n> Need to discuss a project or collaboration?\n> Secure communication channel: OPEN\n> Let's establish a connection!"
                    }
                ];

                const shownSectionsThisLoad = new Set();
                function hasSeenSection(secId) {
                    try { return sessionStorage.getItem(STORAGE.sectionPrefix + secId) === '1'; }
                    catch { return shownSectionsThisLoad.has(secId); }
                }
                function markSectionSeen(secId) {
                    shownSectionsThisLoad.add(secId);
                    try { sessionStorage.setItem(STORAGE.sectionPrefix + secId, '1'); } catch {}
                }
                function triggerSectionMessage(sec) {
                    if (shownSectionsThisLoad.has(sec.id) || hasSeenSection(sec.id)) return;
                    // Mark immediately so repeated observer callbacks cannot enqueue duplicates.
                    markSectionSeen(sec.id);
                    enqueueMessage({
                        dedupeKey: 'section-' + sec.id,
                        text: sec.text
                    });
                }

                if ('IntersectionObserver' in window) {
                    const observer = new IntersectionObserver((entries) => {
                        entries.forEach((entry) => {
                            if (!entry.isIntersecting) return;
                            const sec = SECTIONS.find(s => s.id === entry.target.id);
                            if (sec) triggerSectionMessage(sec);
                        });
                    }, { threshold: 0.35 });

                    SECTIONS.forEach((sec) => {
                        const el = document.getElementById(sec.id);
                        if (el) observer.observe(el);
                    });
                }

                // --- 3. Light Mode & Dark Web Mode Activation ---
                function syncThemeUI(isDark) {
                    if (themeIcon) {
                        themeIcon.className = isDark
                            ? 'fa-solid fa-sun text-xs'
                            : 'fa-solid fa-moon text-xs';
                    }
                    if (themeLabel) {
                        themeLabel.textContent = isDark ? 'LIGHT' : 'DARK';
                    }
                    if (themeBtn) {
                        themeBtn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
                    }
                    if (metaTheme) {
                        metaTheme.setAttribute('content', isDark ? '#050507' : '#f4f7fb');
                    }
                }

                // Sync toggle UI on initial load without triggering Dark Web Mode message
                syncThemeUI(document.documentElement.classList.contains('dark'));

                if (themeBtn) {
                    themeBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const html = document.documentElement;
                        const wasDark = html.classList.contains('dark');
                        const nowDark = !wasDark;

                        if (nowDark) {
                            html.classList.add('dark');
                            setStorage(STORAGE.theme, 'dark');
                        } else {
                            html.classList.remove('dark');
                            setStorage(STORAGE.theme, 'light');
                        }

                        syncThemeUI(nowDark);

                        // Trigger the matching activation message only after a manual theme change.
                        if (!wasDark && nowDark) {
                            const prevCount = parseInt(getStorage(STORAGE.darkCounter) || '0', 10) || 0;
                            const nextCount = prevCount + 1;
                            setStorage(STORAGE.darkCounter, String(nextCount));
                            // Keep the activation counter, but enqueue exactly one message per manual switch.
                            enqueueMessage({ text: '> Dark Web Mode Activated' });
                        } else if (wasDark && !nowDark) {
                            const prevCount = parseInt(getStorage(STORAGE.whiteCounter) || '0', 10) || 0;
                            const nextCount = prevCount + 1;
                            setStorage(STORAGE.whiteCounter, String(nextCount));
                            // Keep the activation counter, but enqueue exactly one message per manual switch.
                            enqueueMessage({ text: '> White Hat Mode Activated' });
                        }
                    });
                }
            })();
        })();
