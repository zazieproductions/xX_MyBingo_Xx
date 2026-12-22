/* Carving cursor — an emo parody cursor skin.
 *
 * Opt-in popup first: "Would you like to enable carving cursor? 💔🥀"
 * Say yes and the mouse becomes a little razor blade; click and it gets
 * a tiny bit bloody (a bloody cursor variant + a small pixel splat at
 * the click point). Turn it off any time with the 🩸 pill in the
 * corner. Choice is remembered in localStorage only.
 *
 * Loaded after myspace-plus.js. No build step, no network requests.
 */
(function () {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    var STORAGE_KEY = 'mybingo.carving-cursor.v1';
    var PROMPT_DELAY_MS = 600;
    var BLOODY_MS = 750;
    var SPLAT_MS = 900;
    var MAX_SPLATS = 20;

    var enabled = false;
    var bloodyTimer = null;
    var splatCount = 0;
    var liveSplats = [];

    /* ------------------------------------------------------------------
       The razor. Drawn once, vertically, then rotated 45° so the tip
       points north-east. The tip (local 16,2) lands at ~(26,6) after
       the rotation, which is the cursor hotspot. The bloody variant
       adds a few dark-red marks along the blade and a drip.
       ------------------------------------------------------------------ */
    function razorSvg(bloody) {
        var blood = '';
        if (bloody) {
            blood =
                '<g fill="#b00020" stroke="#7a0013" stroke-width="0.6">' +
                '<path d="M14.5 12 l3 3 -1 1 -3 -3 z"/>' +
                '<circle cx="15.5" cy="16" r="1.8"/>' +
                '<path d="M17 20 q2 3 1 6 q-2 -1 -1.4 -3 q-0.6 -2 0.4 -3 z"/>' +
                '<circle cx="18" cy="27" r="1.4"/>' +
                '<path d="M12 8 l2.5 1.5 -1 1.5 -2.5 -1.5 z"/>' +
                '</g>';
        }
        return '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' +
            '<g transform="rotate(45 16 16)">' +
            '<polygon points="16,2 20.5,10 19.5,22 12.5,22 11.5,10" fill="#e8edf2" stroke="#555555" stroke-width="1"/>' +
            '<line x1="16" y1="3" x2="16" y2="21" stroke="#ffffff" stroke-width="1.2"/>' +
            '<rect x="11" y="22" width="10" height="8" rx="1.5" fill="#222222" stroke="#ff0066" stroke-width="1"/>' +
            '<circle cx="14" cy="26" r="1" fill="#39ff14"/>' +
            '<circle cx="18" cy="26" r="1" fill="#00ffff"/>' +
            blood +
            '</g>' +
            '</svg>';
    }

    function cursorValue(bloody) {
        return 'url("data:image/svg+xml,' + encodeURIComponent(razorSvg(bloody)) + '") 26 6, auto';
    }

    function matches(query) {
        try {
            return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
        } catch (err) {
            return false;
        }
    }

    function reducedMotion() {
        return matches('(prefers-reduced-motion: reduce)');
    }

    function finePointer() {
        // Touch screens have no cursor to replace — don't nag them.
        return matches('(pointer: fine)');
    }

    function readPref() {
        try { return localStorage.getItem(STORAGE_KEY); } catch (err) { return null; }
    }

    function writePref(value) {
        try { localStorage.setItem(STORAGE_KEY, value); } catch (err) { /* private mode */ }
    }

    /* ------------------------------------------------------------------
       Styles. The cursor itself lives in a generated <style> block so
       both variants can be embedded as data URIs. The bloody rule is
       listed second so it wins while html.carving-cursor-bloody is set.
       ------------------------------------------------------------------ */
    function injectStyles() {
        var style = document.createElement('style');
        style.setAttribute('id', 'carving-cursor-style');
        style.textContent =
            'html.carving-cursor-on, html.carving-cursor-on * { cursor: ' + cursorValue(false) + ' !important; }\n' +
            'html.carving-cursor-bloody, html.carving-cursor-bloody * { cursor: ' + cursorValue(true) + ' !important; }\n' +
            '.carving-prompt-overlay { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.75); padding: 16px; }\n' +
            '.carving-prompt { position: relative; max-width: 440px; width: 100%; background: #050505; border: 2px solid #ff0066; box-shadow: 5px 5px 0 #000, 0 0 22px rgba(255,0,102,.55); padding: 20px; color: #e0e0e0; font-family: Verdana, Tahoma, sans-serif; font-size: 13px; line-height: 1.55; animation: carving-wiggle 2.4s ease-in-out infinite; }\n' +
            '.carving-prompt h2 { font-family: Creepster, cursive; font-size: 30px; line-height: 1.1; color: #ff0066; margin: 0 34px 8px 0; }\n' +
            '.carving-prompt p { margin: 8px 0; }\n' +
            '.carving-prompt-close { position: absolute; top: 6px; right: 8px; background: none; border: none; color: #ff9cc2; font-size: 18px; cursor: pointer; padding: 4px 6px; }\n' +
            '.carving-prompt-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }\n' +
            '.carving-prompt-yes { background: #ff0066; color: #16000b; border: 2px solid #ff0066; font-weight: bold; padding: 8px 14px; cursor: pointer; }\n' +
            '.carving-prompt-no { background: #000; color: #39ff14; border: 2px solid #39ff14; padding: 8px 14px; cursor: pointer; }\n' +
            '.carving-toggle { position: fixed; right: 12px; bottom: 12px; z-index: 9999; background: #000; color: #b8b8b8; border: 2px solid #444; padding: 7px 11px; font-family: "VT323", monospace; font-size: 17px; cursor: pointer; }\n' +
            '.carving-toggle[aria-pressed="true"] { color: #16000b; background: #ff0066; border-color: #ff0066; font-weight: bold; }\n' +
            '.carving-splat { position: fixed; z-index: 9998; pointer-events: none; }\n' +
            '.carving-splat-dot { position: absolute; width: 6px; height: 6px; border-radius: 50% 45% 55% 45%; background: radial-gradient(circle at 35% 35%, #ff5a6a, #c40020 55%, #7a0013); animation: carving-splat-pop ' + SPLAT_MS + 'ms ease-out forwards; }\n' +
            '@keyframes carving-wiggle { 0%, 100% { transform: rotate(-.4deg); } 50% { transform: rotate(.4deg); } }\n' +
            '@keyframes carving-splat-pop { 0% { opacity: 1; transform: scale(.4); } 60% { opacity: 1; } 100% { opacity: 0; transform: scale(1.35); } }\n' +
            '@media (pointer: coarse) { .carving-toggle { display: none; } }\n' +
            '@media (prefers-reduced-motion: reduce) { .carving-prompt { animation: none; } .carving-splat-dot { animation-duration: 300ms; } }\n';
        (document.head || document.documentElement).appendChild(style);
    }

    /* ------------------------------------------------------------------
       State
       ------------------------------------------------------------------ */
    var toggleButton = null;

    function updateToggle() {
        if (!toggleButton) return;
        toggleButton.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        toggleButton.textContent = enabled ? '🩸 carving cursor: ON' : '🩸 carving cursor: OFF';
    }

    function enable() {
        if (enabled) return;
        enabled = true;
        document.documentElement.classList.add('carving-cursor-on');
        updateToggle();
    }

    function disable() {
        if (bloodyTimer) { clearTimeout(bloodyTimer); bloodyTimer = null; }
        enabled = false;
        document.documentElement.classList.remove('carving-cursor-on');
        document.documentElement.classList.remove('carving-cursor-bloody');
        updateToggle();
    }

    function toggle() {
        if (enabled) { disable(); writePref('off'); }
        else { enable(); writePref('on'); }
        return enabled;
    }

    function createToggle() {
        toggleButton = document.createElement('button');
        toggleButton.setAttribute('type', 'button');
        toggleButton.setAttribute('id', 'carving-cursor-toggle');
        toggleButton.setAttribute('class', 'carving-toggle');
        toggleButton.setAttribute('aria-pressed', 'false');
        toggleButton.textContent = '🩸 carving cursor: OFF';
        toggleButton.addEventListener('click', function () { toggle(); });
        document.body.appendChild(toggleButton);
    }

    /* ------------------------------------------------------------------
       Clicking: a little blood on the cursor itself (bloody variant
       for a moment) plus a small pixel splat where you clicked.
       ------------------------------------------------------------------ */
    function spawnSplat(x, y) {
        splatCount += 1;
        var splat = document.createElement('div');
        splat.setAttribute('class', 'carving-splat');
        splat.setAttribute('aria-hidden', 'true');
        splat.style.left = x + 'px';
        splat.style.top = y + 'px';
        var dots = 5 + (splatCount % 3); // 5–7 dots, deterministic-ish
        for (var i = 0; i < dots; i++) {
            var dot = document.createElement('span');
            dot.setAttribute('class', 'carving-splat-dot');
            dot.style.left = Math.round((Math.random() * 30 - 15) - 3) + 'px';
            dot.style.top = Math.round((Math.random() * 30 - 15) - 3) + 'px';
            splat.appendChild(dot);
        }
        document.body.appendChild(splat);
        liveSplats.push(splat);
        // Keep the page from slowly piling up dead splats.
        while (liveSplats.length > MAX_SPLATS) {
            var oldest = liveSplats.shift();
            if (oldest && oldest.parentNode) oldest.parentNode.removeChild(oldest);
        }
        setTimeout(function () {
            var idx = liveSplats.indexOf(splat);
            if (idx !== -1) liveSplats.splice(idx, 1);
            if (splat.parentNode) splat.parentNode.removeChild(splat);
        }, SPLAT_MS);
    }

    function onPointerDown(event) {
        if (!enabled || !event || event.pointerType === 'touch') return;
        document.documentElement.classList.add('carving-cursor-bloody');
        if (bloodyTimer) clearTimeout(bloodyTimer);
        bloodyTimer = setTimeout(function () {
            bloodyTimer = null;
            document.documentElement.classList.remove('carving-cursor-bloody');
        }, reducedMotion() ? 400 : BLOODY_MS);
        spawnSplat(event.clientX || 0, event.clientY || 0);
    }

    /* ------------------------------------------------------------------
       The popup. Built with DOM APIs (no innerHTML), focusable, Esc
       and backdrop clicks count as "no" — but the corner toggle can
       always bring it back, so saying no is never a trap.
       ------------------------------------------------------------------ */
    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.setAttribute('class', className);
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function showPrompt() {
        if (document.getElementById && document.getElementById('carving-prompt')) return;
        var overlay = el('div', 'carving-prompt-overlay');
        var dialog = el('div', 'carving-prompt');
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-labelledby', 'carving-prompt-title');

        var title = el('h2', null, 'Would you like to enable carving cursor? 💔🥀');
        title.setAttribute('id', 'carving-prompt-title');
        dialog.appendChild(title);

        dialog.appendChild(el('p', null,
            'Your mouse becomes a tiny razor blade. Click stuff. It gets a little bloody. 🩸'));

        var actions = el('div', 'carving-prompt-actions');
        var yes = el('button', 'carving-prompt-yes', 'YES — MAKE IT EDGY 🩸');
        yes.setAttribute('type', 'button');
        yes.setAttribute('id', 'carving-enable');
        var no = el('button', 'carving-prompt-no', 'no thanks 💀');
        no.setAttribute('type', 'button');
        no.setAttribute('id', 'carving-decline');
        actions.appendChild(yes);
        actions.appendChild(no);
        dialog.appendChild(actions);

        var close = el('button', 'carving-prompt-close', '✕');
        close.setAttribute('type', 'button');
        close.setAttribute('aria-label', 'Close');
        dialog.appendChild(close);

        overlay.appendChild(dialog);
        document.body.appendChild(overlay);

        function dismiss(accepted) {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
            document.removeEventListener('keydown', onKeyDown);
            if (accepted) { enable(); writePref('on'); }
            else { disable(); writePref('off'); }
        }
        function onKeyDown(event) {
            if (event && event.key === 'Escape') dismiss(false);
        }

        yes.addEventListener('click', function () { dismiss(true); });
        no.addEventListener('click', function () { dismiss(false); });
        close.addEventListener('click', function () { dismiss(false); });
        overlay.addEventListener('mousedown', function (event) {
            if (event.target === overlay) dismiss(false);
        });
        document.addEventListener('keydown', onKeyDown);
        if (yes.focus) yes.focus();
    }

    function init() {
        injectStyles();
        createToggle();
        var pref = readPref();
        if (pref === 'on') enable();
        else if (pref === null && finePointer()) setTimeout(showPrompt, PROMPT_DELAY_MS);
        window.addEventListener('pointerdown', onPointerDown, true);
    }

    window.CarvingCursor = {
        enable: enable,
        disable: disable,
        toggle: toggle,
        isEnabled: function () { return enabled; },
        showPrompt: showPrompt,
        STORAGE_KEY: STORAGE_KEY
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
