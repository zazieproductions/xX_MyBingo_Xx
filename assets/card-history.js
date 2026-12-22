/* =====================================================================
   CARD HISTORY  •  every bingo card played in this browser
   IndexedDB, because localStorage tops out around 5 MB (a handful of
   card pictures). Two stores, so stamping a square never rewrites the
   picture and listing cards never loads every full-size one:
     cards   { id, v, fileName, source, grid, marks, stamp, symmetric,
               bingos, thumb, createdAt, updatedAt }
     images  id -> data URL of the untouched card
   Nothing here talks to a network. Every method returns a promise.
   ===================================================================== */
(function () {
    'use strict';

    const DB_NAME = 'mybingo.cards.v1';
    let opening = null;

    function open() {
        if (opening) return opening;
        opening = new Promise((resolve, reject) => {
            const req = window.indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => {
                req.result.createObjectStore('cards', { keyPath: 'id' });
                req.result.createObjectStore('images');
            };
            req.onsuccess = () => {
                const db = req.result;
                db.onversionchange = () => { db.close(); opening = null; };
                db.onclose = () => { opening = null; };
                resolve(db);
            };
            req.onerror = () => reject(req.error);
        });
        opening.catch(() => { opening = null; });
        return opening;
    }

    // Runs work(cards, images, done) in one transaction; resolves with whatever done() was given
    function transact(mode, work) {
        return open().then((db) => new Promise((resolve, reject) => {
            const tx = db.transaction(['cards', 'images'], mode);
            let result;
            tx.oncomplete = () => resolve(result);
            tx.onabort = () => reject(tx.error || new Error('Card history transaction aborted'));
            work(tx.objectStore('cards'), tx.objectStore('images'), (value) => { result = value; });
        }));
    }

    function isCard(rec) {
        return !!rec && rec.v === 1 && typeof rec.id === 'string' && /^[\w-]+$/.test(rec.id) &&
            !!rec.grid && Array.isArray(rec.marks);
    }

    window.CardHistory = {
        /* Resolves true when something was written. Skips untouched templates (clicking
           through them isn't playing them) and anything older than what is stored. */
        save(card, image) {
            return transact('readwrite', (cards, images, done) => {
                const req = cards.get(card.id);
                req.onsuccess = () => {
                    const existing = req.result;
                    if (existing && existing.updatedAt >= card.updatedAt) return;
                    if (!existing && card.source !== 'upload' && !card.marks.length) return;
                    cards.put(Object.assign({}, card, { createdAt: existing ? existing.createdAt : Date.now() }));
                    if (!existing) images.put(image, card.id);
                    done(true);
                };
            });
        },

        // Newest first, without the full-size pictures
        list() {
            return transact('readonly', (cards, images, done) => {
                const req = cards.getAll();
                req.onsuccess = () => done(req.result.filter(isCard).sort((a, b) => b.updatedAt - a.updatedAt));
            });
        },

        // One card with its picture, or null
        get(id) {
            return transact('readonly', (cards, images, done) => {
                const cardReq = cards.get(id);
                const imageReq = images.get(id);
                imageReq.onsuccess = () => {
                    const ok = isCard(cardReq.result) && typeof imageReq.result === 'string';
                    done(ok ? Object.assign({}, cardReq.result, { image: imageReq.result }) : null);
                };
            });
        },

        remove(id) {
            return transact('readwrite', (cards, images) => {
                cards.delete(id);
                images.delete(id);
            });
        }
    };
})();
