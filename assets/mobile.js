/* Phone layout.
 *
 * Same page, same data, same features as the desktop one. This file decides
 * whether the screen is a phone (html.phone) or any touch screen (html.touch),
 * and runs the parts only a phone has: the bottom tabs, the menu, the one-at-a-
 * time bingo tools, and full-screen chat. assets/mobile.css does the looks.
 *
 * Loaded in <head>, before the first paint, so the desktop layout never flashes.
 */
(function () {
    'use strict';

    const root = document.documentElement;
    const phoneQuery = window.matchMedia('(max-width: 767px), (max-height: 500px) and (max-width: 1023px) and (pointer: coarse)');
    const touchQuery = window.matchMedia('(pointer: coarse)');
    const $ = function (id) { return document.getElementById(id); };
    let ready = false;

    function isPhone() { return phoneQuery.matches; }
    function isTouch() { return touchQuery.matches; }

    function applyLayout() {
        root.classList.toggle('phone', isPhone());
        root.classList.toggle('touch', isTouch());
        if (!ready) return;
        closeMenu();
        if (isPhone() && window.toggleAim) window.toggleAim(false);
        syncOverlays();
        sync();
        window.dispatchEvent(new Event('mobile:layout'));
    }

    function canShareFiles() {
        try {
            return !!(navigator.share && navigator.canShare &&
                navigator.canShare({ files: [new File([''], 'card.png', { type: 'image/png' })] }));
        } catch (err) { return false; }
    }

    /* ----- badges and the highlighted tab (called by MSX.syncChrome) ----- */
    function sync() {
        document.querySelectorAll('[data-badge]').forEach(function (badge) {
            const source = $(badge.getAttribute('data-badge'));
            if (!source) return;
            badge.textContent = source.textContent;
            badge.classList.toggle('hidden', source.classList.contains('hidden'));
        });
        const more = $('m-more');
        if (more) more.classList.toggle('active', !document.querySelector('#m-tabbar a.active'));
        document.querySelectorAll('#m-tabbar a, #m-menu a[data-nav]').forEach(function (a) {
            if (a.classList.contains('active')) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
    }

    /* ----- menu ----- */
    function menuOpen() { return !!$('m-menu') && !$('m-menu').classList.contains('hidden'); }

    function setMenu(open) {
        if (!$('m-menu') || menuOpen() === open) return;
        $('m-menu').classList.toggle('hidden', !open);
        $('m-more').setAttribute('aria-expanded', String(open));
        ['site-header', 'app'].forEach(function (id) { $(id).inert = open; });
        if (open) {
            window.toggleAim(false);
            $('m-menu').querySelector('.m-menu-body').scrollTop = 0;
            $('m-menu-close').focus({ preventScroll: true });
        } else if ($('m-menu').contains(document.activeElement)) {
            $('m-more').focus({ preventScroll: true });
        }
    }
    function closeMenu() { setMenu(false); }

    /* ----- overlays: the phone's back button closes the top one -----
       While anything is open there is one extra history entry. Going back
       lands on it and closes the overlay instead of leaving the page. */
    let armed = false;
    let armedHash = '';
    let skipPop = false;

    function buddyListOpen() { return !!$('aim-panel') && !$('aim-panel').classList.contains('hidden'); }

    // Topmost first: [is it open, close it]
    const OVERLAYS = [
        [function () { return !!document.querySelector('.aim-win:not(.hidden)'); }, function () {
            document.querySelectorAll('.aim-win:not(.hidden)').forEach(function (win) {
                window.closeAimChat(win.id.replace('aim-win-', ''));
            });
        }],
        [function () { return $('compose-modal').classList.contains('open'); }, function () { window.closeCompose(); }],
        [function () { return $('lightbox').classList.contains('open'); }, function () { window.closePhoto(); }],
        [menuOpen, closeMenu],
        [buddyListOpen, function () { window.toggleAim(false); }]
    ];

    function topOverlay() {
        return isPhone() ? OVERLAYS.find(function (o) { return o[0](); }) : undefined;
    }

    function closeAll() {
        for (let top = topOverlay(); top; top = topOverlay()) top[1]();
    }

    function syncOverlays() {
        const open = !!topOverlay();
        root.classList.toggle('m-locked', open);
        $('m-scrim').classList.toggle('open', isPhone() && (menuOpen() || buddyListOpen()));
        $('m-chat').classList.toggle('active', buddyListOpen());
        $('m-chat').setAttribute('aria-expanded', String(buddyListOpen()));
        if (open && !armed) {
            armed = true;
            armedHash = location.hash;
            history.pushState({ overlay: true }, '');
        } else if (!open && armed) {
            armed = false;
            if (history.state && history.state.overlay && location.hash === armedHash) {
                skipPop = true;
                history.back();
            }
        }
    }

    function onPopState() {
        if (skipPop) { skipPop = false; return; }
        if (!armed) return;
        armed = false;
        if (location.hash !== armedHash) { closeAll(); return; } // they went to another page
        const top = topOverlay();
        if (top) top[1]();
        syncOverlays(); // something may still be open underneath
    }

    // A link inside an overlay takes over the extra entry, so back still means back
    function onLinkClick(event) {
        const link = event.target.closest && event.target.closest('a[href^="#/"]');
        if (!link || !isPhone() || !armed || !link.closest('#m-menu, #aim-dock, #m-tabbar')) return;
        event.preventDefault();
        const href = link.getAttribute('href');
        const here = location.hash || '#/';
        closeAll();
        if (href === here) { syncOverlays(); window.scrollTo(0, 0); return; }
        armed = false;
        location.replace(href);
    }

    /* ----- bingo tools: one panel at a time ----- */
    function showTool(name) {
        $('bingo-tools').setAttribute('data-tool', name);
        document.querySelectorAll('[data-tool-tab]').forEach(function (tab) {
            const on = tab.getAttribute('data-tool-tab') === name;
            tab.setAttribute('aria-selected', String(on));
            tab.tabIndex = on ? 0 : -1;
        });
    }

    function onToolKey(event) {
        const tabs = Array.from(document.querySelectorAll('[data-tool-tab]'));
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        const at = tabs.indexOf(event.target);
        if (!step || at === -1) return;
        event.preventDefault();
        const next = tabs[(at + step + tabs.length) % tabs.length];
        showTool(next.getAttribute('data-tool-tab'));
        next.focus();
    }

    /* ----- keep chats and pop-ups above the on-screen keyboard ----- */
    function trackKeyboard() {
        const view = window.visualViewport;
        if (!view) return;
        function measure() {
            if (view.scale > 1.05) return; // pinch-zoomed, not typing
            root.style.setProperty('--view-h', Math.round(view.height) + 'px');
            root.style.setProperty('--view-top', Math.round(view.offsetTop) + 'px');
            document.querySelectorAll('.aim-win:not(.hidden) .aim-log').forEach(function (log) {
                log.scrollTop = log.scrollHeight;
            });
        }
        view.addEventListener('resize', measure);
        view.addEventListener('scroll', measure);
        measure();
    }

    function init() {
        ready = true;
        root.classList.toggle('can-share', canShareFiles());

        $('m-more').addEventListener('click', function () { setMenu(!menuOpen()); });
        $('m-menu-close').addEventListener('click', closeMenu);
        $('m-chat').addEventListener('click', function () {
            closeMenu();
            window.toggleAim();
        });
        $('m-scrim').addEventListener('click', closeAll);
        $('m-mood').addEventListener('click', function () {
            window.toggleThemeColor();
            closeMenu();
            window.showToast('Mood: ' + ((window.MSWorld && window.MSWorld.mood) || 'angsty'));
        });
        $('m-sparkle').addEventListener('click', function () { closeMenu(); window.triggerSparkles(); });
        document.querySelectorAll('[data-tool-tab]').forEach(function (tab) {
            tab.addEventListener('click', function () { showTool(tab.getAttribute('data-tool-tab')); });
            tab.addEventListener('keydown', onToolKey);
        });
        showTool('stamp');

        document.addEventListener('click', onLinkClick);
        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape' || !isPhone()) return;
            const top = topOverlay();
            if (top) top[1]();
        });
        window.addEventListener('popstate', onPopState);
        window.addEventListener('hashchange', function () {
            if (isPhone()) closeAll();
            if (isTouch() && document.activeElement && document.activeElement.id === 'site-search') {
                document.activeElement.blur(); // puts the keyboard away after a search
            }
        });

        // Pop-ups are opened from all over the app; watch them instead of wrapping every opener
        const watcher = new MutationObserver(syncOverlays);
        ['compose-modal', 'lightbox', 'm-menu', 'aim-panel'].forEach(function (id) {
            watcher.observe($(id), { attributes: true, attributeFilter: ['class'] });
        });
        watcher.observe($('aim-windows'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

        trackKeyboard();
        sync();
    }

    // Called by the upload flow too (after a fresh picture lands on a phone, jump to Stamp)
    window.Mobile = { isPhone: isPhone, isTouch: isTouch, sync: sync, showTool: showTool };

    applyLayout();
    phoneQuery.addEventListener('change', applyLayout);
    touchQuery.addEventListener('change', applyLayout);
    document.addEventListener('DOMContentLoaded', init);
})();
