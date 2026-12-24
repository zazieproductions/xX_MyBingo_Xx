/* Chat engine: makes the scripted buddies answer what you actually said.
 *
 * Pure functions, no DOM, no network. MSChat.reply() serves both the AIM buddies
 * (myspace-plus.js) and Rippy (index.html). In order, it tries to:
 *   1. understand 2008 typing ("do u like mcr" -> "do you like mcr")
 *   2. treat tiny messages as answers to whatever the buddy just asked
 *   3. answer questions from the buddy's own profile, Top 8 and opinions
 *   4. react to statements by handing your words back ("ur mom took ur phone??")
 *   5. fall back to that buddy's topic lines, then to quoting you
 * `mem` is one plain JSON object per buddy; the caller saves it. */
(function (root) {
    'use strict';

    const L = root.MSChatLines;

    // First match wins. Whole words only: "this" is not "hi".
    const TOPICS = [
        ['doom', /\b(suicid(e|al)|kill(ing)? (me|myself)|kms|end(ing)? (it all|my life)|hurt(ing)? myself|self[ -]?harm|(want|wanted) to die|wanna die|don['’]?t want to (live|be alive))\b/],
        ['top8', /\btop ?(8|eight)\b/],
        ['bingo', /\bbingos?\b/],
        ['drum', /\bdrum(s|mer|mers|ming)?\b/],
        ['list', /\b(guest ?list|(on|make) the list|notebook)\b/],
        ['nickelback', /\bnickelback\b/],
        ['panic', /\b(panic at the disco|panic!|p!?atd|ryan ross|brendon urie)/],
        ['mcr', /\b(mcr|my chem|my chemical romance|gerard way|black parade|helena|three cheers)\b/],
        ['fob', /\b(fob|fall ?out boy|pete wentz|patrick stump)\b/],
        ['paramore', /\b(paramore|hayley|misery business)\b/],
        ['kandi', /\b(kandi|bracelets?|beads?)\b/],
        ['html', /\b(html|css|layout|code|div|blinkies?)\b/],
        ['hair', /\b(hair|bangs|fringe|eyeliner|straightener|manic panic)\b/],
        ['love', /\b(crush|boyfriend|girlfriend|dating|broke up|breakup|dumped)\b/],
        ['ride', /\b(ride|gas money|carpool)\b/],
        ['friday', /\bfriday\b/],
        ['show', /\b(shows?|concerts?|gigs?|warped|vfw|mosh ?pit)\b/],
        ['song', /\b(songs?|playlist|autoplay|lyrics|mix cd)\b/],
        ['band', /\b(bands?|music|albums?|emo|screamo|taking back sunday|tbs|brand new|the used|underoath|chiodos|senses fail|hawthorne heights|silverstein|death cab|dashboard|afi|saosin)\b/],
        ['sad', /\b(sad|cry|crying|cried|lonely|depressed|upset|bad day|hate (everything|my life))\b/],
        ['mom', /\b(mom|mother|dad|parents|grounded)\b/],
        ['school', /\b(school|class|homework|teacher|math|gym|exam)\b/],
        ['rawr', /\brawr+\b/],
        ['bye', /\b(bye+|good ?bye|g2g|gtg|ttyl|gn|good ?night|have to go|brb)\b/],
        ['lol', /^\W*(lol+|lmao+|rofl|(ha)+h?|(he){2,}h?|xd+)\W*$/],
        ['hello', /^\W*(hi+|he+y+|hello+|sup|yo+|wassup|what'?s up)\b/]
    ];

    // [pattern, what a kid would call them, songs they could name]
    const BANDS = [
        [/\b(mcr|my chem(ical romance)?)\b/, 'my chem', ['the ghost of you', "i'm not okay", 'cancer', 'famous last words']],
        [/\b(fob|fall ?out boy)\b/, 'fall out boy', ["sugar we're goin down", 'dance dance', 'grand theft autumn']],
        [/\bparamore\b/, 'paramore', ['misery business', 'crushcrushcrush', 'pressure']],
        [/\b(panic at the disco|panic!|p!?atd)/, 'panic', ['i write sins not tragedies', 'camisado']],
        [/\bthe used\b/, 'the used', ['the taste of ink', "all that i've got"]],
        [/\b(taking back sunday|tbs)\b/, 'taking back sunday', ['cute without the e', 'makedamnsure']],
        [/\bbrand new(?= (song|album|cd|show|tour|is|are)\b|$|[.,!?])/, 'brand new', ['the quiet things that no one ever knows', 'jude law and a semester abroad']],
        [/\bunderoath\b/, 'underoath', ['writing on the walls', 'reinventing your exit']],
        [/\bchiodos\b/, 'chiodos', ["baby you wouldn't last a minute on the creek"]],
        [/\bsenses fail\b/, 'senses fail', ["can't be saved", 'buried a lie']],
        [/\bhawthorne heights\b/, 'hawthorne heights', ['ohio is for lovers', 'saying sorry']],
        [/\bsilverstein\b/, 'silverstein', ['smile in your sleep', 'my heroine']],
        [/\bdeath cab\b/, 'death cab', ['i will follow you into the dark', 'transatlanticism']],
        [/\bdashboard( confessional)?\b/, 'dashboard', ['screaming infidelities', 'hands down']],
        [/\bafi\b/, 'afi', ['miss murder', 'silver and cold']],
        [/\bsaosin\b/, 'saosin', ['seven years', 'voices']],
        [/\bbright eyes\b/, 'bright eyes', ['first day of my life', 'lua']],
        [/\bblink( ?-?182)?\b/, 'blink-182', ['i miss you', "adam's song"]],
        [/\bevanescence\b/, 'evanescence', ['bring me to life', 'my immortal']],
        [/\blinkin park\b/, 'linkin park', ['in the end', 'numb']],
        [/\bgreen day\b/, 'green day', ['jesus of suburbia', 'basket case']],
        [/\b(good charlotte|simple plan|hellogoodbye|metro station|cobra starship|motion city soundtrack|jimmy eat world|yellowcard|sum 41|three days grace|bullet for my valentine|escape the fate|alesana|blessthefall|scary kids scaring kids|from first to last|story of the year|red jumpsuit apparatus|all time low|the academy is|coheed(?: and cambria)?|circa survive|thrice|new found glory|boys like girls|cute is what we aim for|say anything|bring me the horizon|avenged sevenfold|a7x|slipknot|korn|system of a down|the cure|the smiths|have heart|madball|minor threat)\b/, null, null]
    ];

    // It is January 2008. None of this exists yet.
    const FUTURE = /\b(tik ?tok|instagram|insta|snapchat|spotify|discord|chat ?gpt|reddit|uber|doordash|air ?pods|ipad|venmo|covid|twitch|bitcoin|billie eilish|olivia rodrigo|machine gun kelly|mgk|twenty one pilots|21 pilots|among us|minecraft|fortnite|stranger things)\b/;

    /* ---------------- reading 2008 ---------------- */
    const EXPAND = {
        u: 'you', ya: 'you', r: 'are', ur: 'your', urs: 'yours', im: "i'm", ive: "i've", dont: "don't", cant: "can't", wont: "won't", didnt: "didn't", doesnt: "doesn't", isnt: "isn't", wasnt: "wasn't", arent: "aren't", havent: "haven't", hasnt: "hasn't", wouldnt: "wouldn't", couldnt: "couldn't", shouldnt: "shouldn't",
        wanna: 'want to', gonna: 'going to', gotta: 'have to', bc: 'because', cuz: 'because', coz: 'because', ppl: 'people', luv: 'love', wat: 'what', wut: 'what', whats: "what's", hows: "how's", wheres: "where's", whos: "who's", thats: "that's", shes: "she's", hes: "he's", theyre: "they're", youre: "you're", its: "it's",
        y: 'why', fav: 'favorite', fave: 'favorite', favourite: 'favorite', hbu: 'what about you', wbu: 'what about you', hru: 'how are you', wyd: 'what are you doing', nm: 'nothing much', idk: "i don't know", idc: "i don't care", ily: 'i love you', ilu: 'i love you', ty: 'thanks', thx: 'thanks', tysm: 'thanks', sry: 'sorry',
        rly: 'really', tho: 'though', kinda: 'kind of', bf: 'boyfriend', gf: 'girlfriend', bday: 'birthday', tonite: 'tonight', nite: 'night', some1: 'someone', every1: 'everyone', any1: 'anyone', no1: 'nobody', b4: 'before', '2day': 'today', '2nite': 'tonight', '2morrow': 'tomorrow', '2gether': 'together'
    };

    function normalize(text) {
        return String(text || '').toLowerCase()
            .replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
            .replace(/w\/o\b/g, 'without').replace(/w\/ ?/g, 'with ')
            .replace(/<\/?3+/g, ' ').replace(/(^|\s)([:;=]['-]?[()dpo3\/\\|]+|x[dp]+)(?=\s|$)/g, ' ').replace(/\*[^*]*\*/g, ' ')
            .replace(/\bur (?=(so|such|the|my|a|an|not|really|cute|cool|pretty|amazing|awesome|funny|mean|dumb|stupid|annoying|sweet|nice|weird|fake|hot|lame|ugly|right|wrong)\b)/g, "you're ")
            .replace(/([a-z]) 2 (?=[a-z])(?!bingos?|squares?)/g, '$1 to ').replace(/([a-z]) 4 (?=[a-z])(?!bingos?|squares?)/g, '$1 for ')
            .replace(/[a-z0-9']+/g, function (w) { return Object.prototype.hasOwnProperty.call(EXPAND, w) ? EXPAND[w] : w; })
            .replace(/([a-z])\1{2,}/g, '$1$1').replace(/\s+/g, ' ').trim();
    }

    // "my mom took my phone" -> "your mom took your phone"; "you hate me" -> "i hate you"
    const SWAP = { i: 'you', "i'm": "you're", "i've": "you've", "i'll": "you'll", "i'd": "you'd", me: 'you', my: 'your', mine: 'yours', myself: 'yourself', your: 'my', yours: 'mine', yourself: 'myself', "you're": "i'm", "you've": "i've", "you'll": "i'll" };
    function reflect(x) {
        const words = x.split(' ');
        return words.map(function (w, i) {
            const prev = words[i - 1];
            if (w === 'you') return i === 0 || /^(lent|gave|said|told|made|sent|were|have|had|did|can|will|like|think|know|want|need|wrote|posted|got|\w+ed)$/.test(words[i + 1] || '') || /^(do|did|can|will|if|that|when|because|think|know|how|why|what|hope|wish|and|but)$/.test(prev) ? 'i' : 'me';
            if (prev === 'i' && w === 'was') return 'were';
            if (prev === 'i' && w === 'am') return 'are';
            if (prev === 'you' && w === 'are') return 'am';
            return SWAP[w] || w;
        }).join(' ');
    }

    // ...and back into 2008
    function sceneify(x) {
        return x.replace(/\byou're\b/g, 'ur').replace(/\byour\b/g, 'ur').replace(/\byours\b/g, 'urs').replace(/\byourself\b/g, 'urself').replace(/\byou\b/g, 'u').replace(/\bare\b/g, 'r')
            .replace(/\bto\b/g, '2').replace(/\bfor\b/g, '4').replace(/\bbecause\b/g, 'bc').replace(/\bpeople\b/g, 'ppl').replace(/\bwith\b/g, 'w/').replace(/\bbefore\b/g, 'b4')
            .replace(/\bsomeone\b/g, 'some1').replace(/\beveryone\b/g, 'every1').replace(/([a-z])'([a-z])/g, '$1$2');
    }

    const TAIL = / (the|a|an|of|to|my|your|and|or|with|for|in|on|at|is|was|that|so|really|very|just|by|from|today|yesterday|tonight|right now|now|again|lately|so much|a lot|too|though|please|anymore|all day|at all|already|like|lol)$/;
    function phrase(x, max) {
        let out = String(x || '').split(/[.,!?;:()"\n]| (?:and then|and i|and my|and now|and it|but|because|so i|so my|so now|lol|lmao|omg|btw|anyway)\b/)[0].trim();
        const words = out.split(' ');
        if (words.length > (max || 8)) out = words.slice(0, max || 8).join(' ');
        while (TAIL.test(' ' + out)) out = (' ' + out).replace(TAIL, '').trim();
        return out;
    }

    // The most interesting word in a long message
    const STOP = /^(this|that|that's|these|those|with|from|just|really|very|like|then|than|when|what|where|there|here|they|them|their|because|about|down|going|went|know|think|said|says|would|could|should|can't|won't|didn't|don't|doesn't|some|much|more|been|today|yesterday|also|thing|things|stuff|want|literally|actually|basically|probably|maybe|kind|into|over|after|before|time|guess|even|ever|still|back|make|made|told|tell|someone|something|everyone|every|anyone|nothing|always|never|were|have|having|will|your|you're|i've|it's|same|other|whole|only|until|while|started|trying|getting|came|come|went|which|little|good)$/;
    function keyword(n) {
        const clean = n.replace(/[^a-z' -]/g, ' ');
        const m = clean.match(/\b(?:my|the|his|her|their) ([a-z'-]{3,})(?: ([a-z'-]{3,}))?/);
        if (m && !STOP.test(m[1])) return m[1];
        return clean.split(/\s+/).filter(function (w) { return w.length > 3 && !STOP.test(w); }).sort(function (a, b) { return b.length - a.length; })[0] || '';
    }

    function topicOf(text) {
        const raw = String(text || '').toLowerCase();
        const norm = normalize(text);
        const hit = TOPICS.find(function (pair) { return pair[1].test(raw) || pair[1].test(norm); });
        return hit ? hit[0] : '';
    }

    function bandIn(n) {
        for (let i = 0; i < BANDS.length; i++) {
            const m = n.match(BANDS[i][0]);
            if (m) return { name: BANDS[i][1] || m[0], songs: BANDS[i][2] };
        }
        return null;
    }

    // Same buddy + same thing = same opinion, every time
    function hash(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h >>> 3; }

    function firstName(f) { return f.name.split(' ')[0].toLowerCase(); }

    // Glue two lines together without "xD. " or a missing full stop
    function join(a, b) { return a + (/([.!?)*3]|xD)$/.test(a) ? ' ' : '. ') + b; }

    /* ---------------- one buddy, one turn ---------------- */
    function speaker(o) {
        const mem = o.mem;
        if (!mem.facts || typeof mem.facts !== 'object') mem.facts = {};
        if (!Array.isArray(mem.used)) mem.used = [];
        const rnd = o.rnd || Math.random;
        const persona = L.PERSONA[o.id] || {};
        const p = o.person || {};
        const bank = o.bank || {};
        const shared = persona.plain ? {} : (o.shared || {});
        const friends = o.friends || [];
        const ctx = o.ctx || {};
        const c = { id: o.id, mem: mem, p: p, persona: persona, ctx: ctx, friends: friends, rnd: rnd };

        // Nobody repeats a joke until they've run out of the others
        c.fresh = function (list) {
            const open = list.filter(function (l) { return mem.used.indexOf(l.slice(0, 28)) === -1; });
            const pool = open.length ? open : list;
            const line = pool[Math.floor(rnd() * pool.length)] || '';
            mem.used.push(line.slice(0, 28));
            if (mem.used.length > 40) mem.used.shift();
            return line;
        };
        c.once = function (tag) { if (mem.used.indexOf(tag) !== -1) return false; mem.used.push(tag); return true; };

        function titled(name) { return persona.plain ? name.charAt(0).toUpperCase() + name.slice(1) : name; }
        c.t = function (key, vars) {
            const v = Object.assign({
                n: titled(mem.facts.name || ctx.name || 'bestie'), s: mem.subject, mood: L.MOODS[Math.floor(rnd() * L.MOODS.length)], food: persona.food || 'cereal',
                city: p.city || 'nowhere', age: p.age || 17, hour: ctx.hourLabel || 'late', bingos: ctx.bingos, marks: ctx.marks, song: ctx.song
            }, vars);
            let list = (persona.plain ? L.PLAIN : L.SCENE)[key];
            if (!v.s) { const safe = list.filter(function (l) { return l.indexOf('{s}') === -1; }); if (safe.length) list = safe; }
            const line = c.fresh(list).replace(/\{(\w+)\}/g, function (all, k) {
                const val = String(v[k] === undefined ? '' : v[k]);
                return /^(x|s|echo|who|kw)$/.test(k) && !persona.plain ? sceneify(val) : val;
            });
            return persona.plain ? line.replace(/\bi('|\b)/g, 'I$1').replace(/(^|[.?!] )"?([a-z])/g, function (all) { return all.toUpperCase(); }) : line;
        };

        c.topicLine = function (topic) {
            const own = bank[topic] || [];
            const list = own.concat(topic === 'doom' && own.length ? [] : shared[topic] || []);
            return list.length ? c.fresh(list) : '';
        };
        // Remember what we're on about, already flipped to the buddy's point of view
        c.about = function (subject) { if (subject) mem.subject = reflect(subject).replace(/^(a|an|some) /, 'the '); };
        c.friend = function (x) {
            const words = ' ' + x.replace(/[^a-z0-9_ ]/g, ' ') + ' ';
            return friends.find(function (f) { return words.indexOf(' ' + firstName(f) + ' ') !== -1 || words.indexOf(' ' + f.id + ' ') !== -1 || (f.screenName.length > 5 && x.indexOf(f.screenName.toLowerCase()) !== -1); }) || null;
        };
        // Tell one of them something juicy and the others will hear about it
        c.gossip = function (x) {
            const g = o.gossip;
            if (!g || persona.plain || g.some(function (e) { return e.x === x; })) return;
            g.push({ by: o.id, x: x, about: mem.subject, told: [o.id] });
            if (g.length > 12) g.shift();
        };

        c.opinion = function (x) {
            // "do u like them" means whoever we were just talking about
            if (/^(it|that|this|them|him|her|they|he|she)$/.test(x)) { if (!mem.subject || /^(the whole|how to)/.test(mem.subject)) return c.t('yesnoQ'); x = reflect(mem.subject); }
            if (/^(me|myself|us)$/.test(x)) return c.t('aboutMe');
            const f = c.friend(x);
            if (/^(you|yourself)$/.test(x) || (f && f.id === o.id)) return c.t('aboutSelf');
            if (f) {
                mem.subject = f.id;
                if (persona.plain) return f.id === 'tom' || f.id === 'marcus' ? 'Solid guy. Answers his email.' : f.name.split(' ')[0] + '? Good kid. Loud profile.';
                const rank = (p.top8 || []).indexOf(f.id) + 1;
                const line = c.fresh(L.ABOUT[f.id] || ['they seem like they own a hoodie']);
                return rank ? join(line, c.t('aboutRank', { rank: rank })) : line;
            }
            const future = x.match(FUTURE);
            if (future) return c.t('future', { x: future[0] });
            const topic = topicOf(x);
            if (topic === 'nickelback') return c.topicLine(topic) || c.t('mean');
            const band = bandIn(x);
            const known = x.length > 2 && new RegExp('\\b' + x.replace(/^(the|a|an) /, '').replace(/[^a-z0-9 ]/g, '.') + '\\b').test([p.music, p.general, p.movies, p.tv, p.books, p.heroes].join(' , ').toLowerCase());
            if (band) {
                c.about(band.name);
                return (/^(mcr|fob|paramore|panic)$/.test(topic) && c.topicLine(topic)) || c.t(known || hash(o.id + band.name) % 3 ? 'bandLike' : 'bandMeh', { x: band.name });
            }
            c.about(x);
            if (known) return c.t('likeOnProfile', { x: reflect(x) });
            const thing = !persona.plain && L.THINGS.find(function (pair) { return pair[0].test(x); });
            if (thing) return c.fresh(thing[1]);
            return c.t(['like', 'dislike', 'like', 'meh'][hash(o.id + x) % 4], { x: reflect(x) });
        };
        return c;
    }

    function crush(x, c) {
        const f = c.friend(x);
        if (x === 'you' || (f && f.id === c.id)) return c.t('crushMe');
        if (!x) return null;
        const who = f ? f.id : reflect(x);
        c.mem.facts.crush = who; c.mem.subject = 'you and ' + who; c.gossip('u like ' + sceneify(who));
        return c.t('crush', { x: who });
    }

    function learnMusic(kind, x, c) {
        if (/\bnickelback\b/.test(x)) return c.topicLine('nickelback') || c.t('mean');
        const band = kind === 'band' && bandIn(x);
        const name = band ? band.name : phrase(x, 7);
        if (!name) return null;
        c.mem.facts[kind] = name; c.mem.subject = name;
        const topic = topicOf(name);
        return (kind === 'band' && /^(mcr|fob|paramore|panic)$/.test(topic) && c.topicLine(topic)) || c.t(kind === 'band' ? 'learnBand' : 'learnSong', { x: name });
    }

    /* ---------------- questions: [pattern, (match, speaker) => line or null to keep looking] ---------------- */
    const FACT = { band: 'band', song: 'song', crush: 'crush', pet: 'pet', cat: 'pet', dog: 'pet' };
    const QUESTIONS = [
        [/\bmy name\b|\bwho am i\b/, function (m, c) { return c.t(c.mem.facts.name || c.ctx.name ? 'remName' : 'remNo'); }],
        [/\b(?:what's|what is|who's|who is|remember|what was) my (?:favorite )?(band|song|crush|pet|cat|dog)(?:'?s name)?\b/, function (m, c) { const f = c.mem.facts[FACT[m[1]]]; return f ? c.t('remFact', { x: f }) : c.t('remNo'); }],
        [/\bwho do i like\b/, function (m, c) { return c.mem.facts.crush ? c.t('remFact', { x: c.mem.facts.crush }) : c.t('remNo'); }],
        [/\bwhat (were|was) (we|i) (talking|saying|on)\b|\bwhat did i (say|tell you)\b|\bwhere were we\b/, function (m, c) { return c.t(c.mem.subject ? 'remTalk' : 'remTalkNo'); }],
        [/\bhow many (bingos?|squares?) do i\b|\bmy bingos?\b|\b(?:do|did) i (?:have|get|got) (?:a |any )?bingos?\b/, function (m, c) { return c.t(c.ctx.bingos ? 'bingoCount' : 'bingoNone'); }],
        [/\bam i\b.*\btop ?8\b/, function (m, c) { const r = (c.p.top8 || []).indexOf('me') + 1; c.mem.subject = 'my top 8'; return c.t(r ? 'rankIn' : 'rankOut', { rank: r }); }],
        [/\bwho.*\byour (top ?8|best friend|#1|number (one|1))\b/, function (m, c) {
            const top = (c.p.top8 || []).slice(0, 3).map(function (id) { return id === 'me' ? 'you' : id; });
            return top.length ? c.t('myTop', { x: top.join(', ') }) : c.t('who');
        }],
        [/^(?:so )?how(?:'s| is| are|'re) (?:you\b|it going|life|things|your (?:day|night|week))|\bhow have you been\b|\bare you (?:ok|okay|alright)\b|\b(?:good|fine|ok|okay|tired|bad|great|alright)\b.{0,12}\b(?:what|how) about you\b/, function (m, c) { return c.t('howru'); }],
        [/\bwhat(?:'s| are|'re) (?:you (?:doing|up to)\b|up\b(?! with))|^(?:what|how) about you\b|\bnot(?:hing)? much\b.{0,12}\bwhat about you\b|\byou busy\b/, function (m, c) { return c.ctx.hour < 5 && c.once('late') ? c.t('late') : c.t('doing', { x: c.fresh(c.persona.doing || ['nothing']) }); }],
        [/\bwhere (?:do|are) you (?:live|from|at)\b|\bwhere you (?:from|at)\b/, function (m, c) { return c.t('where'); }],
        [/\bhow old are you\b|\ba\/?s\/?l\b/, function (m, c) { return c.t('age'); }],
        [/\bfavorite (.+?) (?:song|track|album)\b/, function (m, c) { const b = bandIn(m[1]); if (!b || !b.songs) return null; c.mem.subject = b.name; return c.t('faveSong', { x: b.songs[hash(c.id + b.name) % b.songs.length] }); }],
        [/\b(?:your favorite|what) (?:kind of |type of )?(band|music|song|movie|film|tv show|show|book|colou?r|food|hero|animal)s?\b/, function (m, c) {
            if (!/\byour?\b/.test(m.input)) return null;
            const p = c.p; const top = function (list, n) { return String(list).split(/,\s*/).slice(0, n).join(' and ').replace(/\.$/, ''); };
            switch (m[1]) {
            case 'band': case 'music': return c.t('faveMusic', { x: top(p.music || 'mcr, the used', 2) });
            case 'song': return c.t('faveSong', { x: p.song ? p.song.title.replace(/\.mp3$/, '').replace(/_/g, ' ').toLowerCase() : 'cancer' });
            case 'movie': case 'film': return c.t('fave', { x: top(p.movies || 'donnie darko', 1) });
            case 'show': case 'tv show': return c.t('fave', { x: top(p.tv || 'invader zim', 1) });
            case 'book': return c.t('fave', { x: top(p.books || 'my own journal', 1) });
            case 'hero': return c.t('fave', { x: top(p.heroes || 'gerard way', 1) });
            case 'food': return c.t('faveSmall', { x: c.persona.food || 'cereal' });
            case 'animal': return c.t('faveSmall', { x: 'bats' });
            default: return c.t('faveSmall', { x: c.persona.color || 'black' });
            }
        }],
        [/\bwhat(?:'s| is| are|'re) you (?:eating|having|listening to|playing)\b|\byour (?:myspace |profile )?song\b/, function (m, c) {
            if (/eating|having/.test(m[0])) return c.t('faveSmall', { x: c.persona.food || 'cereal' });
            return c.p.song ? c.t('playing', { x: c.p.song.title.replace(/\.mp3$/, '').replace(/_/g, ' ').toLowerCase() }) : null;
        }],
        [/\bwho are you\b|\bwhat's your (?:real )?name\b/, function (m, c) { return c.p.name ? c.t('name', { x: c.p.name.toLowerCase() }) : null; }],
        [/\b(?:do you have a job|where do you work|what do you do\b(?! (?:when|if))|do you work)\b/, function (m, c) { return c.p.occupation ? c.t('job', { x: c.p.occupation.toLowerCase() }) : c.t('nojob'); }],
        [/\bare you (?:single|dating|seeing|taken)\b|\bdo you have a (?:boyfriend|girlfriend)\b/, function (m, c) { return c.p.status ? c.t('single', { x: c.p.status.toLowerCase() }) : c.t('crushSelf'); }],
        [/\bwho do you (?:like|love)\b|\bdo you (?:like|have a crush on) (?:anyone|someone|anybody)\b|\byour crush\b|\bdo you have a crush\b/, function (m, c) { return c.t('crushSelf'); }],
        [/\b(?:do|did|would) you (?:like|love|hate|miss) me\b|\bare we (?:friends|ok|okay|good)\b|\bare you mad at me\b/, function (m, c) { return c.t('aboutMe'); }],
        [/\btell me a joke|\bany jokes\b|\bsay something funny\b/, function (m, c) { return c.t('joke'); }],
        [/\btell me (?:a|your) secret|\btell me something\b|\bany (?:gossip|drama)\b/, function (m, c) { return c.t('secret'); }],
        [/^(?:should i |do i |which(?: one)?|would you rather|what's better|who's better|is it)?[, ]*(.+?) or ([^?]+)/, function (m, c) {
            if (/^(not|what|no|something|nah|whatever|are|is|do)\b/.test(m[2])) return null;
            const tidy = function (s) { return phrase(s.replace(/^.*\b(?:better|prefer|rather|like) /, ''), 7); };
            let a = tidy(m[1]); const b = tidy(m[2]);
            // "should i dye my hair black or red" is black vs red
            const n = b.split(' ').length; if (a.split(' ').length > n + 1) a = a.split(' ').slice(-n).join(' ');
            const x = hash(c.id + a + b) % 2 ? a : b; if (!x) return null;
            c.about(x); return c.t('choose', { x: reflect(x) });
        }],
        [/\bwhat (?:do you|did you|you) think (?:of|about) (.+)|\bhow do you feel about (.+)|\b(?:thoughts|opinions?) (?:on|about) (.+)|\b(?:do|did) you (?:like|love|hate|know|remember|listen to|watch|read|play) (.+)|\bhave you (?:ever )?(?:heard|seen|tried|listened to|read|met|played)(?: of)? (.+)|^(?:what|how) about (?!you\b)(.+)|\bwhat's (?:up|wrong|the deal) with (?!you\b)(.+)|\bwho(?:'s| is) (?!your\b)(.+)/, function (m, c) {
            const x = phrase(m.slice(1).find(Boolean), 6);
            return x && !/^(how|what|if|when)\b/.test(x) && !/^(it|that|this) \w/.test(x) ? c.opinion(x) : null;
        }],
        [/^(?:what|which|who|where)\b.*\bshould i ([a-z]+)/, function (m, c) {
            const p = c.p; const one = function (list) { return String(list || '').split(/,\s*/)[c.mem.turns % 2] || String(list).split(',')[0]; };
            const pickFor = { read: one(p.books), watch: one(p.movies), listen: one(p.music), play: one(p.music), hear: one(p.music), eat: c.persona.food, wear: 'black. w/ black. and a belt that isnt holding anything up', get: c.persona.food }[m[1]];
            return pickFor ? c.t('recommend', { x: pickFor }) : c.t('whatDo');
        }],
        [/^what if (.+)/, function (m, c) { const x = phrase(m[1]); c.about('that'); return c.t('whatIf', { x: reflect(x) }); }],
        [/^(?:do )?you know what\b/, function (m, c) { return c.t('guess'); }],
        [/\b(?:can|may|could) i (.+)/, function (m, c) { const x = phrase(m[1]); return x ? c.t('canI', { x: reflect(x) }) : null; }],
        [/\bshould i (.+)/, function (m, c) { const x = phrase(m[1]); if (!x) return null; c.about('the whole "' + x + '" thing'); return c.t('advice', { x: reflect(x) }); }],
        [/^(?:do )?(?:you )?want to (?!die)(.+)|\blet's (.+)|\bcan we (.+)/, function (m, c) { const x = phrase(m[1] || m[2] || m[3]); if (!x) return null; c.about('the "' + x + '" plan'); return c.t('invite', { x: reflect(x) }); }],
        [/\b(?:are|will) you (?:coming|going|be at)\b(.*)/, function (m, c) { return c.topicLine(topicOf(m[1]) || 'friday') || c.t('yesnoQ'); }],
        [/\b(?:can|could|will|would) you (?:please )?(.+)/, function (m, c) { const x = phrase(m[1]); return x ? c.t('canU', { x: reflect(x) }) : null; }],
        [/\bwhy (?:do|are|did|don't|aren't|would|can't|didn't) you\b/, function (m, c) { return c.t('whyU'); }],
        [/^why\b(?: (?:does|do|is|are|did|won't|doesn't|don't|can't|am|was))?(.*)/, function (m, c) { const k = keyword(m[1]); if (k) c.about('the ' + k + ' thing'); return c.t('why'); }],
        [/\bhow (?:do|can|should) (?:i|you|we) (.+)/, function (m, c) { const x = phrase(m[1]); if (!x) return null; if (topicOf(x) === 'html') return c.topicLine('html') || c.t('howto', { x: x }); c.about('how to ' + x); return c.t('howto', { x: reflect(x) }); }],
        [/^when\b/, function (m, c) { return c.t('when'); }],
        [/^who\b/, function (m, c) { return c.t('who'); }],
        [/^(?:what's|what is|what are) (.+)/, function (m, c) { const x = phrase(m[1], 5).replace(/^an? /, ''); if (!x) return null; const f = x.match(FUTURE); if (!f && /life|love/.test(x)) return c.opinion(x); return c.t(f ? 'future' : 'whatQ', { x: f ? f[0] : reflect(x) }); }],
        [/^(?:is|are|do|does|did|was|were|will|can|have|has|am|would|could)\b/, function (m, c) { const topic = topicOf(m.input); return (!/^(hello|bye|lol|)$/.test(topic) && c.topicLine(topic)) || c.t('yesnoQ'); }]
    ];

    /* ---------------- statements, most specific first. `true` = may add their own take after ---------------- */
    const FAMILY = '(?:mom|mother|dad|stepdad|stepmom|brother|sister|parents|grandma|grandpa|aunt|uncle|cousin|teacher|boss|manager|friends?|best friend|boyfriend|girlfriend|ex|roommate|neighbor|principal|coach)';
    const ADV = "(?:really |just |finally |literally |actually |also |kind of |totally |freaking |fucking |honestly |still |so |lowkey )*";
    const FEEL = [
        ['tired', /\b(tired|exhausted|sleepy|can't sleep|didn't sleep)\b/], ['hungry', /\b(hungry|starving)\b/], ['mad', /\b(mad|angry|pissed( off)?|furious|annoyed|livid)\b/],
        ['happy', /\b(happy|excited|stoked|so good|in a good mood)\b/], ['nervous', /\b(nervous|scared|anxious|worried|stressed( out)?|freaking out|terrified)\b/],
        ['sick', /\b(sick|throwing up|have a (cold|fever|headache))\b/], ['cold', /\b(cold|freezing)\b/], ['confused', /\bconfused\b/], ['bored', /\bbored\b/], ['sad', /\b(sad|lonely|depressed|crying|upset|miserable)\b/], ['sorryU', /\bsorry\b/]
    ];
    const STATEMENTS = [
        [/\b(?:my name is|my name's|call me|i'm called) ([a-z][a-z'-]{1,20})\b/, function (m, c) { c.mem.facts.name = m[1]; return c.t('learnName'); }],
        [/\b(?:crush on|in love with|crushing on) (.+)/, function (m, c) { return /\bi\b|\bi'm\b/.test(m.input) ? crush(phrase(m[1], 4), c) : null; }],
        [new RegExp('\\bi (?:think i )?' + ADV + '(?:think i )?like (?!to\\b|when\\b|it\\b)(.+)'), function (m, c) { const x = phrase(m[1], 3); return x === 'you' || (c.friend(x) && x.split(' ').length < 3) ? crush(x, c) : null; }],
        [/^(.*?)\b(?:broke up with me|dumped me|left me|cheated on me)\b/, function (m, c) { const w = phrase(m[1].replace(/^.*\b(?:and|because|so|but|that) /, ''), 4) || 'they'; const pro = /^(he|she|they)$/.test(w); c.mem.subject = 'the breakup'; c.gossip(pro ? 'u got dumped' : sceneify(reflect(w)) + ' broke up w/ u'); return c.t('dumped', { who: pro ? 'that person' : reflect(w) }); }],
        [/\b(?:got|been|was) dumped\b|\bwe broke up\b/, function (m, c) { c.mem.subject = 'the breakup'; c.gossip('u got dumped'); return c.t('dumped', { who: 'that person' }); }],
        [/\bi (?:broke up with|dumped) (.+)/, function (m, c) { const w = reflect(phrase(m[1], 3)); c.mem.subject = 'the breakup'; c.gossip('u dumped ' + sceneify(w)); return c.t('didDump', { who: w }); }],
        [/\bmy ((?:(?!my |said |told |says |and )[a-z]+ ){0,3}?[a-z]+) (?:just |finally )?(?:died|passed away|was put down)\b|\blost my (grandma|grandpa|mom|dad|dog|cat|friend)\b/, function (m, c) {
            const x = m[1] || m[2]; c.about('my ' + x);
            if (/\b(phone|computer|ipod|laptop|car|battery|cell|mp3 player|modem|xbox|straightener)$/.test(x)) return c.t('broke', { x: 'your ' + x });
            c.mem.heavy = 3; return c.t('died', { x: 'your ' + x });
        }],
        [/\bmy (?:cat|dog|hamster|fish|bird|rabbit|bunny|lizard|snake|ferret|rat)(?:'s name is| is named| is called| named) ([a-z]+)/, function (m, c) { c.mem.facts.pet = m[1]; c.mem.subject = m[1]; return c.t('learnPet', { x: m[1] }); }],
        [/\b(?:it's|today is|today's|tomorrow is) my birthday\b/, function (m, c) { c.about('my birthday'); return c.t('bday'); }],
        [/\bmy favorite (band|song)s? (?:is|are) (.+)/, function (m, c) { return learnMusic(m[1], m[2], c); }],
        [new RegExp('\\bi ' + ADV + '(?:failed|bombed|flunked) (.+)|\\bgot an? (?:f|d) (?:on|in) (.+)'), function (m, c) { const x = phrase(m[1] || m[2], 5); c.about(x); c.gossip('u failed ' + sceneify(reflect(x))); return c.t('failed', { x: reflect(x) }); }],
        [new RegExp('\\bi ' + ADV + '(?:passed|aced) (.+)|\\bgot an? (?:a|b|100) (?:on|in) (.+)'), function (m, c) { const x = phrase(m[1] || m[2], 5); c.about(x); return c.t('passed', { x: reflect(x) }); }],
        [new RegExp('\\bi ' + ADV + 'lost (.+)'), function (m, c) { const x = phrase(m[1], 5); c.about(x); return c.t('lost', { x: reflect(x) }); }],
        [new RegExp('\\bi ' + ADV + 'broke (my .+)|\\b(my [a-z ]+?) (?:is |just |finally )?(?:broke|broken|crashed|stopped working|froze)\\b'), function (m, c) { const x = phrase(m[1] || m[2], 4); c.about(x); return (/\b(page|layout|profile|website|code)$/.test(x) && c.topicLine('html')) || c.t('broke', { x: reflect(x) }); }],
        [/\bi hate you\b|\byou(?:'re| are) (?:so |such an? |a |an |the |really |kind of )*(?:mean|dumb|stupid|annoying|lame|ugly|weird|fake|loser|poser|boring|idiot|jerk|worst)\b|\bshut up\b|\byou suck\b|\bgo away\b/, function (m, c) { return c.t('mean'); }],
        [/\bi love you\b/, function (m, c) { return c.t('loveU'); }],
        [/\bi miss you\b/, function (m, c) { return c.t('missU'); }],
        [/\byou(?:'re| are) (?:so |such an? |my |the |a |an |really |pretty |kind of )*(?:cool|nice|sweet|funny|cute|pretty|amazing|awesome|hot|smart|best|hilarious|great|talented|favorite|fun|genius|legend|hero|angel)\b|\bi (?:like|love) your (?!mom)[a-z]+|\byou (?:inspire|get|understand) me\b|\byou (?:always )?make me (?:happy|laugh|smile)\b/, function (m, c) { return c.t('nice'); }],
        [/^guess (?:what|who)\b/, function (m, c) { return c.t('guess'); }],
        [/\bdidn't mean to\b|\bmy bad\b|\bmy fault\b|\bforgive me\b/, function (m, c) { return c.t('sorryU'); }],
        [/\b(?:no one|nobody|no body|everyone) (?:likes|loves|cares|understands|gets|hates|ever|wants)\b.*\b(?:me|my)\b|\bnobody cares\b|\bi hate myself\b|\bi'm (?:a failure|worthless|a loser|ugly|not good enough)\b/, function (m, c) { return c.t('comfort'); }],
        [/^you should (.+)/, function (m, c) { return c.t('youShould', { x: reflect(phrase(m[1])) }); }],
        [/^(you (?!think\b|know\b|can\b|should\b|are\b|have to\b)[a-z]+ .+)/, function (m, c) { return c.t('youDid', { x: reflect(phrase(m[1], 9)) }); }],
        [/\bi(?:'m| am| feel)\b.*|\bi (?:can't sleep|didn't sleep|have a (?:cold|fever|headache))\b/, function (m, c) {
            const said = phrase(m[0], 9); if (/\b(not|going to|never)\b/.test(said)) return null;
            const hit = FEEL.find(function (f) { return f[1].test(said); });
            if (hit && hit[0] === 'sad') return c.topicLine('sad') || c.t('bad');
            return hit ? c.t(hit[0]) : null;
        }],
        [new RegExp('\\b(my ' + FAMILY + ' (?!and\\b|or\\b).+)'), function (m, c) {
            const x = phrase(m[1], 12); if (x.split(' ').length < 3) return null;
            c.about(x.split(' ').slice(0, /^my best/.test(x) ? 3 : 2).join(' '));
            const good = /\b(bought|got me|gave me|let me|lets me|surprised|is so nice|is the best|proud|made me (?!cry|mad|sad|do|go|feel|clean))\b/.test(x);
            return c.t(good ? 'famGood' : 'famDid', { x: reflect(x) });
        }, true],
        [new RegExp('\\bi ' + ADV + '(?:got|bought|found|won|made|adopted) (?!to |a feeling|so |really |in |out |home|up |it\\b|sick|back|my .+ (?:off|back|out|cut|done|taken|stolen|pierced)\\b)(.+)'), function (m, c) { const x = phrase(m[1], 7); if (!x) return null; c.about(x); c.gossip('u got ' + sceneify(reflect(x))); return c.t('got', { x: reflect(x) }); }],
        [new RegExp("\\bi " + ADV + "(?:hate|can't stand|despise) (.+)|^(.+?) (?:sucks|suck|is the worst|is so annoying|is so stupid|is so dumb)\\b"), function (m, c) { const x = phrase(m[1] || m[2], 6); if (!x || /^(it|that|this|everything|my life)\b/.test(x)) return null; c.about(x); const b = bandIn(x); if (b && c.id !== 'tom') return c.t('mean'); return /\bnickelback\b/.test(x) ? c.t('same') : c.t('hate', { x: reflect(x) }); }, true],
        [new RegExp("\\b(?:i |i'm )" + ADV + "(?:love|like|adore|obsessed with|listen to|into) (?!to |when |it\\b)(.+)|^(.+?) (?:rules|rocks|is the best|is so good|is amazing|are the best|are so good|is awesome)\\b"), function (m, c) {
            const x = phrase(m[1] || m[2], 6); if (!x || /^(it|that|this)$/.test(x)) return null;
            if (bandIn(x) || /\bnickelback\b/.test(x)) return learnMusic('band', x, c);
            c.about(x); return c.t('loveIt', { x: reflect(x) });
        }],
        [/\bi miss (.+)/, function (m, c) { const x = phrase(m[1], 5); c.about(x); return c.t('miss', { x: reflect(x) }); }],
        [/\bi(?:'m| am) (?:going|headed) to (?=the |a |my |school|work|bed|see )(.+)/, function (m, c) { const x = phrase(m[1], 7); c.about(/^see /.test(x) ? 'the ' + x.slice(4) + ' thing' : x); return c.t(/^see /.test(x) ? 'want' : /^bed/.test(x) ? 'tired' : 'going', { x: reflect(x) }); }, true],
        [new RegExp("\\bi " + ADV + "(?:want to|need to|have to|should|wish i could|might) (.+)|\\bi(?:'m| am) " + ADV + "(?:going to|about to|trying to) (.+)"), function (m, c) { const x = phrase(m[1] || m[2]); if (!x || /^(the|a|my|work|school|bed|go)$/.test(x)) return null; c.about('the whole "' + x + '" thing'); return c.t('want', { x: reflect(x) }); }, true],
        [new RegExp('\\bi ' + ADV + '(?:want|need) (.+)'), function (m, c) { const x = phrase(m[1], 5); if (!x) return null; c.about(x); return c.t('wantThing', { x: reflect(x) }); }],
        [/\bi (?:can't|couldn't) (?!believe|wait|stand|even)(.+)/, function (m, c) { const x = phrase(m[1]); if (topicOf(x) === 'html') return c.topicLine('html') || c.t('cant', { x: reflect(x) }); return x ? c.t('cant', { x: reflect(x) }) : null; }, true],
        [/^i can (?!'t)(.+)/, function (m, c) { const x = phrase(m[1]); c.about('how you can ' + x); c.mem.subject = 'how you can ' + reflect(x); return c.t('iCan', { x: reflect(x) }); }, true],
        [new RegExp('\\bi ' + ADV + '((?:went|saw|watched|ate|played|heard|listened|read|wrote|drew|cut|dyed|skipped|slept|cried|forgot|called|texted|told|kissed|met|fell|cooked|started|quit|finished|walked|drove|spent|wore|sang|tried|took|gave|talked|got)\\b.+)'), function (m, c) { const x = phrase(m[1]); const k = keyword(m[1]); if (k) c.about('the ' + k + ' thing'); return c.t('did', { x: reflect(x) }); }, true],
        [/\bi (?:think|feel like|guess|bet|swear)(?: that)? (.{6,})/, function (m, c) { const k = keyword(m[1]); if (k) c.about('the ' + k + ' thing'); return c.t('think', { x: reflect(phrase(m[1], 9)) }); }],
        [new RegExp("\\bi(?:'m| am| feel) " + ADV + '(?!not\\b|going\\b|the\\b|a\\b|in\\b|at\\b)([a-z]+)$'), function (m, c) { return c.t('feel', { x: m[1] }); }],
        [/^((?:he|she|they)(?: just)? (?:said|told|called|says|thinks)\b.+)/, function (m, c) { return c.t('theySaid', { x: reflect(phrase(m[1], 11)) }); }, true],
        [/^((?:he|she|they|it|that|the \w+)(?:'s|'re| is| are| was| were)? (?:\w+ )*(?:amazing|awesome|great|perfect|the best|so good|so fun|worked|beautiful|incredible|hilarious|worth it))$/, function (m, c) { return c.t('agreeGood', { x: reflect(phrase(m[1], 9)) }); }],
        [/^((?:he|she|they|it|that)(?:'s|'re| is| are| was| were) (?:\w+ )?(?:so|such|really|the|always|never|literally) (?:\w+ ?){1,3})$/, function (m, c) { return c.t('agree', { x: reflect(phrase(m[1], 9)) }); }, true],
        [/^((?:(?:my|the|this|that|some|a)(?: [a-z']+)+?|he|she|they|everyone|nobody|people|school|work|someone) (?:is|are|was|were|has|have|had|got|keeps?|won't|can't|said|says|told|thinks?|wants?|made|likes?|hates?|did|didn't|doesn't|went|took|called|stole|ate|hit|kissed|left|\w+ed)\b.+)/, function (m, c) { const k = keyword(m[1]); if (k) c.about('the ' + k + ' thing'); return c.t('thirdIs', { x: reflect(phrase(m[1], 11)) }); }, true]
    ];

    /* ---------------- tiny messages, which only mean something in context ---------------- */
    const TINY = [
        ['yes', /^(yes+|yeah+|yep|yup|yea+|sure|of course|definitely|totally|duh|obviously|i do|i am|i did|kind of|it is|true)$/],
        ['no', /^(no+|nope|nah+|not really|never|i don't|i'm not|i didn't|it isn't)$/],
        ['idk', /^(i don't know|dunno|not sure|maybe|i guess|i guess so|no idea|whatever|i don't care)$/],
        ['ok', /^(ok+|okay|k+|alright|cool|nice|i see|oh|ah|hm+)$/],
        ['same', /^(same|me too|me neither|mood|ikr|i know right|exactly|right|agreed)$/],
        ['omg', /^(omg+|oh my god|wow|whoa|no way|what the hell|wtf|damn|holy crap)$/],
        ['huh', /^(what|huh|wait what|what do you mean|i don't get it|what are you talking about)$/],
        ['really', /^(really|seriously|for real|are you serious|are you sure|you sure)$/],
        ['nm', /^(nothing|nothing much|not much|just chilling|chilling|nothing really)$/],
        ['bad', /^(i'm |i am |pretty |doing |so |really |kind of )*(bad|terrible|awful|not good|not great|horrible|not okay|not ok|not so good)$/],
        ['good', /^(i'm |i am |pretty |doing |so |really )*(good|fine|okay|great|alright|not bad|better)$/],
        ['whyU', /^(why|how come|why not|why though)$/]
    ];

    // What did that line just ask? Decides how the next "yes" or "helena" gets read.
    function askKind(line) {
        const q = line.toLowerCase().split(/[.!)*]\s+|\?+\s*/).filter(function (s, i, all) { return s && (i < all.length - 1 || /\?\W*$/.test(line) || /^(how r u|what happened|whats |did u|do u)/.test(s)); }).pop() || '';
        if (!/\?/.test(line) && !/\b(how r u|what happened|whats the|start (at|from)|say more|tell me|go on|explain|spill|is that true)\b/i.test(line)) return '';
        if (/\bfav(e|orite)? (song|off)|track 1\b/.test(q)) return 'song';
        if (/\bfav(e|orite)? band|on repeat\b/.test(q)) return 'band';
        if (/^\W*(do|did|r|are|is|have|can|wanna|does|will)\b/.test(q)) return 'yesno';
        return 'open';
    }

    function compose(o, c) {
        const mem = c.mem;
        const asked = mem.asked || '';
        const raw = String(o.text || '').trim();
        const topic = topicOf(raw);
        const small = /^(hello|bye|lol|rawr|)$/;
        let n = normalize(raw);

        if (topic === 'doom') { mem.heavy = 4; mem.subject = ''; return c.topicLine('doom') || c.t('soft'); }

        // "hey kait, my cat died" is about the cat, not the hey
        const self = [o.id, c.p.name ? firstName(c.p) : '', 'dude', 'bro', 'man', 'girl', 'bestie', 'bff', 'there'].filter(Boolean).join('|');
        n = n.replace(new RegExp('^(?:(?:omg|ok|okay|so|well|um|ugh|lol|wait|also|and|but|hi+|he+y+|hello+|yo|oh|' + self + ')\\b[ ,!.:]+)+(?=[^ ,!.:?])'), '');
        n = n.replace(new RegExp('[ ,]+(?:' + self + '|lol|lmao|haha)([?!. ]*)$'), '$1').trim();
        const bare = n.replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
        const count = bare ? bare.split(' ').length : 0;

        if (topic === 'lol') return c.t('lol');
        if (!count) return c.t('lol');
        if (new RegExp('^(?:(?:hi+|he+y+|hello+|sup|yo+|wassup|what\'s up|' + self + ')\\b ?)+$').test(bare) && topic === 'hello') {
            const heard = c.persona.plain ? null : (o.gossip || []).find(function (g) { return g.told.length < 3 && g.told.indexOf(o.id) === -1; });
            if (heard) {
                heard.told.push(o.id); mem.subject = heard.about;
                c.ask = 'yesno'; return c.t('gossip', { who: heard.by, x: heard.x });
            }
            if (mem.idle && mem.subject) return c.t('reopen');
            return c.topicLine('hello') || c.t(c.persona.plain ? 'hello' : 'howru');
        }
        if (topic === 'bye' && count < 8) { mem.idle = true; return c.topicLine('bye') || c.t('bye'); }
        if (topic === 'rawr' && count < 4) return c.topicLine('rawr') || c.t('huh');
        if (/^(thanks|thank you)\b/.test(bare)) return c.t(mem.heavy ? 'tySoft' : 'ty');

        const lead = n.match(/^(yes+|yeah+|yep|yup|no+(?! (?:one|body|way|idea|more|matter|homework|offense|sleep|school|band|friends)\b)|nope|nah+)\b[ ,.!]+(.+)/);
        if (lead && !mem.heavy) {
            if (asked === 'yesno' && count < 7 && mem.subject && !/\?/.test(raw)) return c.t(/^n/.test(lead[1]) ? 'noS' : 'yesS');
            n = lead[2];
        }

        const tiny = TINY.find(function (pair) { return pair[1].test(bare); });
        if (tiny) {
            if (mem.heavy) return c.t('soft', { echo: 'ok' });
            return c.t((tiny[0] === 'yes' || tiny[0] === 'no') && asked && mem.subject ? tiny[0] + 'S' : tiny[0]);
        }

        const isQ = /\?/.test(raw) || /^(what|who|where|when|why|how|do|does|did|are|is|can|could|should|would|will|have you|am i|which|tell me|what's|who's|how's|where's|let's|want to|thoughts|any)\b|\b(what|how) about you$/.test(n);

        const known = !isQ && count < 9 && BANDS.find(function (b) { return b[2] && b[2].some(function (title) { return n.indexOf(title.replace(/^the /, '')) !== -1; }); });
        const changedSubject = !known && /^(i|i'm|my|he|she|we|they|you)\b/.test(bare) && STATEMENTS.some(function (rule) { return rule[0].test(bare); })
            && !/^(i (like|love)|my favorite)\b/.test(bare);

        // They asked for a band or a song and got one, even one we've never heard of
        if (!isQ && (asked === 'band' || asked === 'song') && count < 8 && !changedSubject && !/^(i don't|i have|i'm|my mom)\b/.test(bare)) {
            const answer = bare.replace(/^(?:(?:probably|definitely|maybe|it's|i like|i love|um|has to be|either) )+/, '');
            const heard = learnMusic(asked === 'band' || (bandIn(answer) && count < 5) ? 'band' : 'song', answer, c);
            if (heard) return heard;
        }

        if (known) { mem.facts.song = known[2].find(function (title) { return n.indexOf(title.replace(/^the /, '')) !== -1; }); mem.subject = known[1]; return c.t('learnSong', { x: mem.facts.song }); }

        const parts = n.split(/[.!\n]+\s*|(?<=\?)\s*/).filter(Boolean);
        if (isQ) {
            const asks = parts.filter(function (s) { return /\?$/.test(s); });
            const qs = (asks.length ? asks : parts).map(function (s) { return s.replace(/\?+$/, '').trim(); });
            // "i love paramore. do u?"
            if (/^(do|are|did|have) you$/.test(qs[qs.length - 1])) {
                const it = parts[0].match(/\b(?:love|like|hate|listen to|seen|heard) (.+)/);
                return it ? c.opinion(phrase(it[1], 5)) : c.t('yesnoQ');
            }
            for (let i = 0; i < QUESTIONS.length; i++) {
                for (let j = 0; j < qs.length; j++) {
                    const m = qs[j].match(QUESTIONS[i][0]);
                    const line = m && QUESTIONS[i][1](m, c);
                    if (line) return line;
                }
            }
        }

        // Things they can see on your page right now, once each
        if (topic === 'top8' && c.ctx.myRank !== undefined && c.once('#top8')) {
            mem.subject = 'your top 8';
            return c.ctx.myRank ? c.t('rankNow', { myrank: c.ctx.myRank, rankfeel: c.ctx.myRank === 1 ? 'as it should b xD' : 'its fine. #' + (c.ctx.myRank - 1) + ' is right there tho </3' }) : c.t('rankGone');
        }
        if (topic === 'bingo' && c.ctx.bingos !== undefined && c.once('#bingo')) { mem.subject = 'your bingo card'; return c.t(c.ctx.bingos ? 'bingoCount' : 'bingoNone'); }
        if (topic === 'song' && c.ctx.song && /\b(my|profile)\b/.test(n) && c.once('#song')) { mem.subject = 'your profile song'; return c.t('songNow'); }

        // Jared hears one word
        if (topic === 'drum' && o.bank && o.bank.drum) return c.topicLine('drum');

        for (let i = 0; i < STATEMENTS.length; i++) {
            for (let j = 0; j < parts.length; j++) {
                const m = parts[j].match(STATEMENTS[i][0]);
                if (!m) continue;
                if (mem.heavy && STATEMENTS[i][2]) return c.t('soft', { echo: reflect(phrase(parts[j], 10)) });
                const line = STATEMENTS[i][1](m, c);
                if (!line) continue;
                const extra = STATEMENTS[i][2] && !small.test(topic) && askKind(line) === '' && c.rnd() < 0.5 ? c.topicLine(topic) : '';
                return extra ? join(line, extra) : line;
            }
        }

        if (mem.heavy) return c.t('soft', { echo: reflect(phrase(n, 10)) });
        const f = c.friend(n);
        if (f || FUTURE.test(n) || (bandIn(n) && count < 6)) return c.opinion(f ? f.id : n);
        if (!small.test(topic)) { const line = c.topicLine(topic); if (line) return line; }

        const kw = keyword(n);
        if (kw) c.about('the ' + kw + ' thing');
        if (count <= 10) return c.t(asked === 'open' ? 'answer' : 'echo', { echo: reflect(phrase(n, 10)), raw: raw.replace(/["\n]/g, ' ').slice(0, 70).trim() });
        return kw ? c.t('kw', { kw: kw }) : c.topicLine('default') || c.t('huh');
    }

    // Their own habits on top of the shared lines. Hand-written lines already sound like them.
    function voice(o, c, line) {
        const persona = c.persona;
        const own = Object.keys(o.bank || {}).some(function (k) { return o.bank[k].indexOf(line) !== -1; });
        if (persona.plain) return line;
        if (!own && !c.mem.heavy) {
            if (persona.open && c.rnd() < 0.4) line = persona.open[Math.floor(c.rnd() * persona.open.length)] + line;
            if (persona.tic && line.length < 100 && !/\?\W*$/.test(line) && c.rnd() < 0.25) {
                const tic = persona.tic[c.mem.turns % 2];
                if (c.mem.tic !== tic) { c.mem.tic = tic; line = join(line.replace(/\s*xD$/, ''), tic); }
            }
        }
        if (persona.quiet) line = line.replace(/\?!\?!/g, '?').replace(/!+/g, '').replace(/\b[A-Z]{2,}\b/g, function (w) { return w.toLowerCase(); });
        if (persona.loud && !c.mem.heavy) line = line.toUpperCase().replace(/\bXD\b/g, 'xD');
        return line;
    }

    /* o: { id, text, mem, person, bank, shared, friends, gossip, ctx, rnd } */
    function reply(o) {
        const c = speaker(o);
        c.mem.turns = (c.mem.turns || 0) + 1;
        const wasIdle = c.mem.idle;
        const line = voice(o, c, compose(o, c) || c.topicLine('default') || c.t('huh'));
        if (wasIdle) c.mem.idle = false;
        c.mem.asked = c.ask || askKind(line);
        if (c.mem.heavy) c.mem.heavy -= 1;
        return line;
    }

    // An unprompted line that picks the thread back up, or '' when there isn't one
    function followUp(o, reopen) {
        if (!o.mem.subject || o.mem.heavy) return '';
        const c = speaker(o);
        const line = voice(o, c, c.t(reopen ? 'reopen' : 'follow'));
        c.mem.asked = 'open';
        return line;
    }

    root.MSChat = { reply: reply, followUp: followUp, topicOf: topicOf, normalize: normalize, reflect: reflect, askKind: askKind, TOPICS: TOPICS };
})(typeof window === 'undefined' ? globalThis : window);
