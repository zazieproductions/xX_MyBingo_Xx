/* MySpace world extensions — 2008, local only, deeply sincere.
   Loaded before the profile app so window.MSX exists when it boots. */
(function () {
    'use strict';

    const KEY = 'myspace.world.v1';

    const SKINS = {
        emo: { name: 'Default Emo', bg: '#050505', head: '#ff0066' },
        lime: { name: 'Scene Lime', bg: '#071407', head: '#39ff14' },
        cyan: { name: 'Mall Cyan', bg: '#041014', head: '#00e5e5' },
        glitter: { name: 'Glitter Purple', bg: '#120818', head: '#ff4fa3' },
        tom: { name: "Tom's Night Shift", bg: '#06101f', head: '#ff6600' },
        hottopic: { name: 'Hot Topic', bg: '#100806', head: '#ff8a00' }
    };

    const MOOD_LIST = [
        'angsty / caffeinated 💀',
        'listening to MCR in the rain 🌧️',
        'rearranging my Top 8 💔',
        'hyper on Monster Energy ⚡',
        'circling squares at 2am 🦇',
        'in a parking lot, emotionally 🚗',
        'waiting for a ride 🕒',
        'creative (HTML at 1am) 💻',
        'accomplished (got a bingo) ⭐',
        'blah 💤'
    ];

    const MELODIES = {
        squares: null,
        minor: [440, 415, 392, 349, 330, 349, 392, 440, 494, 440, 392, 349],
        bounce: [523, 659, 784, 659, 523, 440, 523, 659, 784, 880, 784, 659],
        sad: [392, 370, 349, 330, 311, 294, 311, 330, 349, 330, 294, 262],
        fast: [330, 392, 440, 392, 494, 440, 392, 330, 294, 330, 392, 440],
        bright: [523, 587, 659, 698, 784, 698, 659, 587, 523, 494, 523, 587],
        low: [220, 247, 262, 294, 262, 247, 220, 196, 220, 262, 294, 330],
        chip: [494, 494, 587, 494, 440, 392, 440, 494, 392, 349, 392, 440]
    };

    const SONGBOOK = [
        { id: 'squares', artist: 'The Bingo Scene', title: 'I_Clicked_Squares_Not_Tragedies.mp3', melody: 'squares' },
        { id: 'helena', artist: 'Local Cover Band', title: 'Helena_8bit_not_the_real_one.mp3', melody: 'minor', vibe: 'devin' },
        { id: 'rawr', artist: 'xX_RawrKitten_Xx', title: 'Rawr_Means_I_Love_U.mp3', melody: 'bounce', vibe: 'kait' },
        { id: 'parking', artist: 'Sad Girls Club', title: 'Parking_Lot_Crying.mp3', melody: 'sad', vibe: 'mari' },
        { id: 'bracelets', artist: 'Kandi Queen', title: '67_Bracelets.mp3', melody: 'bright', vibe: 'kayla' },
        { id: 'notebook', artist: 'The Notebook', title: 'Guest_List.mp3', melody: 'fast', vibe: 'chase' },
        { id: 'dialup', artist: 'Modem Choir', title: 'Dialup_Heart.mp3', melody: 'chip', vibe: 'noelle' },
        { id: 'vfw', artist: 'Load-In', title: 'Respect_The_VFW_Guy.mp3', melody: 'low', vibe: 'jared' }
    ];

    const FRIEND_SONG = {
        kait: 'rawr', devin: 'helena', mari: 'parking', kayla: 'bracelets',
        chase: 'notebook', jared: 'vfw', noelle: 'dialup', blake: 'notebook',
        riley: 'parking', skylar: 'helena', brittany: 'vfw', ethan: 'helena',
        amara: 'bracelets', toby: 'dialup', tom: 'squares', helen: 'dialup',
        marcus: 'vfw', priya: 'rawr'
    };

    function songById(id) {
        for (let i = 0; i < SONGBOOK.length; i++) if (SONGBOOK[i].id === id) return SONGBOOK[i];
        return SONGBOOK[0];
    }

    const EVENTS = [
        {
            id: 'mic', title: 'Open Mic at the Coffee Shop (bring a journal, or don\'t)',
            when: 'Monday, Jan 14, 2008 · 7:00 PM', day: 'Mon 14', tonight: true,
            where: 'Third Street Coffee, Portland', host: 'noelle', price: 'free if you buy a drink',
            blurb: 'noelle is reading two pages and then pretending she is not going to. sign-up sheet is a napkin. the guy with the acoustic guitar has been told he gets ONE song.',
            going: ['noelle', 'mari'], maybe: ['riley']
        },
        {
            id: 'kandi', title: 'Mall Kandi Trade (67 bracelets and counting)',
            when: 'Tuesday, Jan 15, 2008 · 4:30 PM', day: 'Tue 15',
            where: 'Food court, Eastland Mall, Columbus', host: 'kayla', price: 'one bracelet or one compliment',
            blurb: 'meet by the cinnamon place. bring singles, not the whole arm, kayla learned that the hard way in december. no nickelback discourse within 20 feet of the table.',
            going: ['kayla', 'kait', 'amara'], maybe: ['priya']
        },
        {
            id: 'listen', title: 'Record Store Listening Party',
            when: 'Wednesday, Jan 16, 2008 · 6:00 PM', day: 'Wed 16',
            where: 'Spin Cycle Records, Long Beach', host: 'mari', price: '$0, buy a CD if you cry',
            blurb: 'mari is playing six songs and then a playlist she made for a dead bird. that sounds like a joke. it is not a joke. the store might close this year so come anyway.',
            going: ['mari', 'noelle'], maybe: ['me']
        },
        {
            id: 'vfw', title: 'VFW Hall Friday ✖ 4 bands ✖ drummer situation',
            when: 'Friday, Jan 18, 2008 · 6:30 PM', day: 'Fri 18',
            where: 'VFW Hall, Main St, Dayton', host: 'devin', price: '$5 / $3 with a can of food',
            blurb: 'doors at 6. sets at 6:30, 7:15, 8:00, 8:45. we close at 10 because the VFW guy works at 6am. RESPECT THE VFW GUY. the guest list is a notebook. if your name is in the notebook you are on the list.',
            going: ['devin', 'chase', 'skylar', 'jared', 'blake', 'brittany'], maybe: ['kait', 'me']
        },
        {
            id: 'bingo', title: 'Basement Bingo Night (circles must be symmetrical)',
            when: 'Saturday, Jan 19, 2008 · 8:00 PM', day: 'Sat 19',
            where: 'Kait\'s basement, Dayton', host: 'kait', price: 'bring a sharpie or don\'t come',
            blurb: 'print your card or use the app, sebastian will be insufferable about the app either way. snacks are monster energy and whatever kayla\'s mom sends. gerard the cat is the referee.',
            going: ['kait', 'kayla', 'me'], maybe: ['devin', 'priya']
        },
        {
            id: 'warped', title: 'Warped Tour 08 (save the date, start a savings account)',
            when: 'Summer 2008 · date TBA', day: 'Summer',
            where: 'whatever parking lot they give us', host: 'blake', price: 'too much, we are going anyway',
            blurb: 'the lineup is fake until it isn\'t. blake is choosing to believe all of it. carpool list is a different notebook. no karate in the pit.',
            going: ['blake', 'chase', 'skylar'], maybe: ['kait', 'devin', 'me']
        }
    ];

    const ADS = [
        { id: 'shoes', by: 'toby', title: 'Black high-top Converse, size 10, sharpie era', price: '$10', cat: 'Clothes', loc: 'Sacramento, CA', body: 'one lace is from a different shoe. been to 6 shows. no lowballing. parking lot behind the skate shop. this is a business.' },
        { id: 'cd', by: 'mari', title: 'Brand New CD, played gently, cried on once', price: '$8', cat: 'Music', loc: 'Long Beach, CA', body: 'case is cracked in the cool way. disc is fine. i will include the playlist i wrote on the inside if you ask nicely and do not make it weird.' },
        { id: 'belt', by: 'kait', title: 'Studded belt, worn once (this is a lie)', price: '$12', cat: 'Clothes', loc: 'Dayton, OH', body: 'it is black. it has studs. it has been to hot topic more than i have, which is saying something because i work adjacent to hot topic emotionally.' },
        { id: 'amp', by: 'ethan', title: 'Practice amp, buzzes a little, has feelings', price: '$40', cat: 'Music', loc: 'Cleveland, OH', body: 'the buzz is part of the tone. if you want a clean tone you want a different life. local pickup. i do not ship. i do not talk much. the amp does.' },
        { id: 'beads', by: 'kayla', title: 'Bead lot, 400+ pieces, lime and pink', price: '$6', cat: 'Kandi', loc: 'Columbus, OH', body: 'mom said the bead drawer was a fire hazard. the bead drawer is a lifestyle. pickup at the mall trade or i can mail them if you pay for stamps.' },
        { id: 'ride', by: 'skylar', title: 'Ride to VFW Friday, split gas, hatchback', price: '$4 gas', cat: 'Rides', loc: 'leaving from Nashville-ish', body: 'i have a car and a first aid kit and i will lie to your mom if the lie is reasonable. kit fits if someone helps me lift it. i am 5\'1. the kick drum is not.' },
        { id: 'nano', by: 'amara', title: 'iPod Nano, pink, 4GB, loaded with blinkie energy', price: '$60', cat: 'Electronics', loc: 'Baltimore, MD', body: 'works. headphone jack is moody in the cold. comes with a case that has glitter in it that i cannot fully remove. that is a feature.' },
        { id: 'patches', by: 'brittany', title: 'Handmade patches: sxe / rawr / local only', price: '$3 each', cat: 'Clothes', loc: 'Reno, NV', body: 'sewn on grandma\'s machine. if you want a custom one, say the words and i will judge them and then sew them. straight edge patch is not a joke.' }
    ];

    const SCHOOLS = [
        { id: 'northmont', name: 'Northmont High School', loc: 'Clayton, OH', year: 'Class of 2009', members: ['me', 'kait'], note: 'the belt rack at hot topic knows us by name. the math wing does not.' },
        { id: 'tempe', name: 'Tempe High School', loc: 'Tempe, AZ', year: 'Class of 2008', members: ['devin'], note: 'arguing about albums is an extracurricular. it does not go on the transcript.' },
        { id: 'wilson', name: 'Wilson High School', loc: 'Long Beach, CA', year: 'Class of 2008', members: ['mari'], note: 'art room ghosts. record store after sixth period. both count as education.' },
        { id: 'lincoln', name: 'Lincoln High School', loc: 'Portland, OR', year: 'Class of 2010', members: ['noelle'], note: 'library holds and rain. the coffee shop on 3rd is the real campus.' },
        { id: 'west', name: 'West High School', loc: 'Columbus, OH', year: 'Class of 2010', members: ['kayla', 'priya'], note: 'mall access. bead access. a brother who listens to nickelback. we endure.' },
        { id: 'baton', name: 'Baton Rouge High School', loc: 'Baton Rouge, LA', year: 'Class of 2008', members: ['blake'], note: '34 shows this year. the nurse has questions. the nurse can mind her business.' }
    ];

    const VIDEOS = [
        { id: 'bingo-demo', title: 'how the bingo scanner works (2am, sorry)', by: 'me', views: 4207, len: '0:42', melody: 'squares', blurb: 'screen recording of the grid snapping onto a card. the mouse is shaking because of monster energy. narration is just breathing.' },
        { id: 'pit', title: 'VFW pit, shaky cam, do not karate', by: 'blake', views: 1888, len: '1:05', melody: 'fast', blurb: 'filmed on a phone that cost less than the ticket. you can hear the snare and also someone\'s mom calling. chase is the blur.' },
        { id: 'kandi-how', title: 'kandi single tutorial (lime RAWR cuff)', by: 'kayla', views: 966, len: '0:55', melody: 'bright', blurb: 'overhead shot of beads. kayla narrates like a cooking show. her brother walks through and is edited out with a star wipe she did in windows movie maker.' },
        { id: 'center-div', title: 'how to center a div in 2008 (she figured it out)', by: 'amara', views: 7340, len: '0:38', melody: 'chip', blurb: 'notepad, a width, margin 0 auto. the <center> tag makes a cameo and is forgiven. comments are 40% people who still do not have a width.' },
        { id: 'latte', title: 'latte art before it dies', by: 'noelle', views: 512, len: '0:20', melody: 'sad', blurb: 'a heart in the foam. it collapses. noelle says "anyway" and the video ends. it has more views than it deserves and exactly the views it deserves.' },
        { id: 'flyer', title: 'flyer #47 coming out of the photocopier', by: 'jared', views: 640, len: '0:33', melody: 'low', blurb: 'the copier jams. jared talks to it like a bandmate. the skull looks better jammed. he keeps the jam.' }
    ];

    function makeStranger(s) { return s; }

    const STRANGERS = [
        makeStranger({
            id: 'helen', screenName: 'xX_HTML_Helen_Xx', name: 'Helen Cho', age: 17, gender: 'Female',
            city: 'Baltimore', state: 'Maryland', status: 'Single', hereFor: 'Networking', online: true,
            lastLogin: '1/14/2008', joined: '8/2/2005', views: '6,014',
            headline: 'your layout is almost good. i can fix the almost.',
            aboutMe: "helen. 17. i build layouts in notepad and i test them in internet explorer on purpose, which is how you know i am serious.\n\ni sent sebastian a friend request because the bingo grid is the first useful thing anyone has put on a profile all year. i want the CSS. i will trade blinkies.",
            want: 'people who close their tags, and one (1) finished layout of my own.',
            general: 'notepad, box model arguments, iced coffee, fixing other people\'s sidebars',
            music: 'The Academy Is..., Hellogoodbye, Paramore, Motion City Soundtrack',
            movies: 'anything with a credits sequence i can pause',
            tv: 'whatever is on while a page loads',
            books: 'the HTML goodies tutorial, printed, annotated',
            heroes: 'whoever invented the marquee tag, amara (do not tell her)',
            song: { artist: 'Modem Choir', title: 'Dialup_Heart.mp3' },
            groups: ['Blinkie Makers Union', 'RAWR XD Nation'],
            avatar: { skin: '#f0c8a8', hair: '#1a1a1a', stripe: '#00ffff', hoodie: '#101820', eye: '#00ffff', bg1: '#001018', bg2: '#1a0030', style: 'long', accessory: 'glasses' },
            palette: ['#001018', '#002233', '#00ffff', '#ff4fa3'],
            pics: ['notepad at 1am', 'the sidebar that finally centered', 'iced coffee, no lid'],
            top8: ['amara', 'kait', 'me'],
            stats: { bingos: 3, board: 'Chronically Online Bingo', marks: 12 },
            zodiac: 'Virgo', hometown: 'Baltimore, MD', smoke: 'No', drink: 'No', kids: 'None',
            education: 'High school \'09', occupation: 'Layouts (unpaid, iconic)', income: '$0-$12,000',
            comments: [
                { by: 'amara', date: 'Jan 13, 2008 4:12 PM', text: 'helen fixed my footer in four minutes and then refused payment. i paid her in monster energy. fair market value.' }
            ]
        }),
        makeStranger({
            id: 'marcus', screenName: 'VFW_Marcus', name: 'Marcus Bell', age: 22, gender: 'Male',
            city: 'Dayton', state: 'Ohio', status: 'In a Relationship', hereFor: 'Networking', online: false,
            lastLogin: '1/13/2008', joined: '3/3/2004', views: '2,441',
            headline: 'load-in is at 5. if you are late the notebook knows.',
            aboutMe: "i book the friday shows at the VFW hall. i am 22, i have a clipboard, and i have heard every local band in dayton at least once.\n\ni am not a scene kid. i own one black t-shirt and it is for load-in. if you bring a can of food you get in cheaper. that was my idea. i stand by it.",
            want: 'bands who can start on time, and drummers who own a kick pedal.',
            general: 'clipboards, coffee, loading vans, telling people the outlets do not work',
            music: 'whatever is on the bill, plus Springsteen in the car, do not tell the bill',
            movies: 'concert DVDs people leave behind',
            tv: 'the news at the hall, muted',
            books: 'the fire code',
            heroes: 'the VFW guy who lets us use the room',
            song: { artist: 'Load-In', title: 'Respect_The_VFW_Guy.mp3' },
            groups: ['Local Bands Only', 'VFW Hall Veterans'],
            avatar: { skin: '#c49a78', hair: '#2a2118', stripe: '#ff6600', hoodie: '#1a1a1a', eye: '#39ff14', bg1: '#141008', bg2: '#00120c', style: 'short', striped: false },
            palette: ['#141008', '#2a2218', '#ff6600', '#ffffff'],
            pics: ['the clipboard', 'the van at 5:10', 'outlet that does not work'],
            top8: ['devin', 'chase', 'jared'],
            stats: { bingos: 0, board: 'None (working)', marks: 0 },
            zodiac: 'Taurus', hometown: 'Dayton, OH', smoke: 'No', drink: 'Socially', kids: 'None',
            education: 'Some college', occupation: 'Books the VFW shows', income: '$15,000-$30,000',
            comments: [
                { by: 'devin', date: 'Jan 12, 2008 5:40 PM', text: 'marcus put us on the bill and also made us move our own amps. both of these things are respect.' }
            ]
        }),
        makeStranger({
            id: 'priya', screenName: 'pixiecut_priya', name: 'Priya Shah', age: 16, gender: 'Female',
            city: 'Columbus', state: 'Ohio', status: 'Single', hereFor: 'Friends', online: true,
            lastLogin: '1/14/2008', joined: '11/2/2006', views: '1,908',
            headline: 'kait said you were cool. kait has been wrong before. we will see.',
            aboutMe: "priya. 16. columbus. i met kait at a basement show and she talked about a bingo app for twenty minutes and i stayed anyway, which means either the app is good or i have no survival instinct.\n\ni cut my own bangs. they are fine. do not ask about the left side.",
            want: 'a ride to dayton on friday and someone who will not talk during the quiet part.',
            general: 'bangs, basement shows, borrowed hoodies, the mall on tuesdays',
            music: 'Paramore, MCR, Senses Fail, Hellogoodbye',
            movies: 'Juno, Coraline',
            tv: 'Degrassi, when i can find a season',
            books: 'the liner notes, and one book noelle has not lent me yet',
            heroes: 'hayley williams, my sister who drives',
            song: { artist: 'xX_RawrKitten_Xx', title: 'Rawr_Means_I_Love_U.mp3' },
            groups: ['RAWR XD Nation', 'Scene Queens of Ohio'],
            avatar: { skin: '#e0b090', hair: '#111', stripe: '#ff4fa3', hoodie: '#1a0a14', eye: '#ff4fa3', bg1: '#1a0010', bg2: '#001418', style: 'short', accessory: 'star', piercings: ['lip'] },
            palette: ['#1a0010', '#3a0020', '#ff4fa3', '#39ff14'],
            pics: ['the bangs (good side)', 'basement show wristband', 'mall photobooth with kait'],
            top8: ['kait', 'kayla', 'me'],
            stats: { bingos: 1, board: 'Scene Kid Bingo', marks: 7 },
            zodiac: 'Libra', hometown: 'Columbus, OH', smoke: 'No', drink: 'No', kids: 'None',
            education: 'West High School \'10', occupation: 'Student', income: 'Less than $30,000',
            comments: [
                { by: 'kait', date: 'Jan 14, 2008 12:20 AM', text: 'priya is cool. i am not wrong. add her back sebastian i am watching the friend requests page like it is television.' }
            ]
        })
    ];

    /* ----- chat scripts -----
       It is January 14, 2008: Riot! and Infinity on High are recent, The Black Parade is scripture,
       Panic just dropped the exclamation point, and nobody has heard of anything newer.
       Melodrama is mandatory. */

    // Topic names come from TOPICS in chat-engine.js, which also decides when each line gets used.
    // GENERIC is the shared pool; BRAIN is each buddy's own.
    const GENERIC = {
        drum: ['DONT say drum where jared can hear u. he will find u. he has a flyer', 'every band i know is 4 singers and a dream. nobody drums. NOBODY </3'],
        list: ['ask marcus. the notebook knows all. the notebook fears nothing', 'im on the list. i think. marcus looked at me and wrote something down xD'],
        doom: ['NO. absolutely not. who am i supposed 2 stand next 2 on friday. come over. hot pockets. the black parade start 2 finish. we r screaming every word </3', 'hey no. ur my #1. i would have 2 redo my WHOLE top 8 and i would never recover. talk 2 me, what happened <3', 'ok im putting my shoes on. im bringing fries and the sad mix cd and we r sitting on the curb til it sucks less <3'],
        bingo: ['did u get a bingo yet or r u just hovering over "cried over someone on AIM" like it doesnt apply 2 u xD', 'that bingo card READ MY DIARY. i feel like it went thru my LOCKER </3', 'i got a bingo and my first thought was "this is going in my away message" xD'],
        top8: ['if i moved spots i already know. i felt it. like a chill. like a cold wind thru my hoodie', 'the top 8 has ended more friendships than high school xD tom knew what he was doing', 'i am not mad about the top 8. i just changed my profile song 2 something slow and put "whatever." as my headline. unrelated.'],
        nickelback: ['*blocks* *unblocks 2 yell at u* *blocks again* xD', 'do NOT say that name in this chat window. this is a house of eyeliner'],
        panic: ['they took the EXCLAMATION POINT out of the NAME. u cant just REMOVE punctuation from my CHILDHOOD </3', 'panic w/o the ! is just an emotion. i already have that one xD', 'i still do all the "i write sins" hand motions in the mirror. alone. w/ a top hat. dont tell any1'],
        mcr: ['the black parade came out over a yr ago and i am STILL not over the first piano note. ONE NOTE. im on the floor xD', 'gerard way cut off his hair and dyed it blonde and i went thru the 5 stages of grief in a hot topic', 'my mom asked if i was going 2 a funeral. i said "yes mother. EVERY DAY." it was school. i was going 2 school xD'],
        fob: ['pete wentz writes every sentence like he has 2 fit a whole breakup in it and i respect him so much xD', 'i have listened 2 thnks fr th mmrs 300 times and i stopped using vowels bc of it. ts a lfstyl nw', 'nobody knows what patrick is saying. its between him and god. we just scream the shape of it xD'],
        paramore: ['i hit the high note in misery business in the shower and my brother called it "an incident" xD', 'hayley williams is my hero my religion and my hair color', 'riot! came out in june and my speakers have not known peace since'],
        band: ['omg which album. if u say the new stuff we r going 2 have a TALK. their old stuff was better. (i found them last tuesday)', 'they were better b4 they got big. i was there. by there i mean on their purevolume. on dial up xD', 'im not emo btw. nobody who is emo says theyre emo. im just wearing this bc its cold. in july.', 'the lead singer LOOKED AT ME at warped. ok he looked at the water bottle guy behind me. but thru me. like he KNEW'],
        kandi: ['u can have any bracelet xcept the black one. the black one is 4 my feelings', 'trade u a neon green 4 ur whole heart. or a pink one. w/e u have xD'],
        html: ['i pasted 1 layout code and now my entire page is a single blinking skull. i think im keeping it xD', 'did u close ur tags. did u close ur HEART. one of them is breaking ur page'],
        hair: ['i can only see out of 1 eye and honestly its 1 eye too many 4 this town xD', 'i straightened it so long it made a sound. a scream. or that was me', 'the box said "midnight raven." the bathtub says "crime scene." my mom says "WHAT DID U DO" xD'],
        love: ['love is just a mix cd that skips on ur favorite part </3', 'they signed off w/o saying gn. i heard the door slam noise. i have been staring at the buddy list since 9:42', 'i put their initials in my away message in a VERY subtle way (bold. size 24. red. w/ a broken heart) xD'],
        friday: ['FRIDAY. vfw. be there or i will write a bulletin about betrayal and every1 will know its about u xD', 'my outfit 4 friday is black but like. a DIFFERENT black. emotionally darker'],
        show: ['i will be in the back w/ my arms crossed nodding slightly. that means im having the best nite of my life xD', 'i lost my voice my shoe and my will 2 do homework. best show EVER xD', '$5 cover and my mom drops me off a block away so nobody sees the minivan. punk rock 4ever'],
        song: ['ur profile song autoplayed in the LIBRARY. every1 looked. i just nodded slowly like yes. this is my pain', 'i burned u a mix cd. track 4 is about u. dont read in2 it. READ IN2 IT xD', 'limewire said it was a my chem b-side. it was a guy going "MY FELLOW AMERICANS." my computer has a virus now </3 xD'],
        sad: ['aw no </3 *hands u half of a giant pretzel* wanna tell me what happened? the black parade can wait', 'come sit w/ me on the curb outside hot topic. we dont have 2 talk. we can just stare at the parking lot like an album cover', 'hugs. real ones not *glomps* (ok 1 glomp). whats going on??'],
        mom: ['my mom said "its just a phase" and i said "SO IS THE MOON MOTHER" and slammed the door. then i had 2 come back out bc dinner was ready xD', 'parents just dont understand. mine thinks fall out boy is a video game', 'mom needs the phone line so if i vanish mid sentence it wasnt death it was AUNT CAROL'],
        school: ['i wrote lyrics on my math test and got a 40. but it was a MEANINGFUL 40 xD', 'gym is mandatory suffering. i ran 1 lap in skinny jeans and saw the face of god', 'i sit alone at lunch 2 look mysterious. it is working 2 well. some1 pls sit w/ me xD'],
        ride: ['i can get u if u have gas money and do NOT touch the cd player. it only plays 1 cd. it is stuck. it is the right cd xD', 'my mom can drive us but she WILL sing. she knows the words now. its the worst thing ive ever done 2 her'],
        rawr: ['RAWR!!! xD (that means i love u in dinosaur) (it also means feed me)', 'rawr </3 (thats "i love u but im going thru something" in dinosaur)'],
        bye: ['nooo dont go </3 fine. *stares out rainy window* *it is not raining* *i am using a hose* xD', 'k bye 4ever (til like 7:30 after dinner) xD', 'ttyl!! dont let the preps get u down <3'],
        lol: ['xD', 'ROFLCOPTER soi soi soi soi', 'im literally not even smiling irl. i never do. (i snorted) xD', 'lol but like. in a dark way'],
        hello: ['heyyy xD nm just staring at my ceiling like its a music video. u?', 'omg hiii. u caught me between 2 emotional breakdowns and a hot pocket xD', 'hey. (i saw u sign on. i waited 45 seconds so i wouldnt look desperate) xD'],
        default: ['omg wait my mom just picked up the phone and it almost KILLED me. say that again xD', 'brb crying. ok back. it was a yawn. what were u saying xD', 'thats so deep. im making it my away message and crediting "anonymous" xD', '*stares at u from behind bangs* ...go on', 'nobody understands me like u do. except pete wentz. and hes never met me </3', 'idk. everything is meaningless. do u want 2 go 2 the mall xD', 'i asked smarterchild the same thing and he said "i dont understand." WHO DOES, SMARTERCHILD. WHO DOES. </3', 'sry i was updating my mood. its "nostalgic." for 10 minutes ago. it was a simpler time xD']
    };

    // In each buddy's own voice. Anyone missing here borrows GENERIC.
    const BRAIN = {
        kait: {
            default: ['RAWR xD', 'gerard (the cat) just walked across my keyboard and typed "gggggg." the G note. HE KNOWS THE BLACK PARADE. *sobs* xD', 'i teased my hair so high it hit the ceiling fan. i have been HUMBLED xD', 'nobody at this mall understands me. the pretzel guy comes close', 'i changed my mood 2 "devastated" bc we r out of hot pockets </3', 'sebastian. SEBASTIAN. i just refreshed ur page 9 times. ur views r fake. they r all me xD'],
            bingo: ['4 BINGOS SEBASTIAN!!! devin got 2. im putting it on my tombstone. "here lies kait. 4 BINGOS. rawr." xD', 'i circled "cried over some1 on AIM" WHILE crying over some1 on AIM. ART. IMITATING. LIFE. </3'],
            top8: ['do NOT talk 2 me about the top 8 i have been moving ppl around since 1am and now i feel like a GOD and also a MONSTER xD'],
            friday: ['if u flake on friday i will change my profile song 2 something SO sad and EVERY1 will know its about u xD', 'my outfit 4 friday is black on black w/ a hint of black. mom asked who died. i said "my childhood." she said b home by 10'],
            paramore: ['HAYLEY IS MY WIFE. i tried 2 dye my hair her orange and i look like a TRAFFIC CONE. im wearing a beanie til college xD'],
            hair: ['2 coon tails. 1 can of aqua net. ZERO visibility. i walked in2 a door and apologized 2 it xD']
        },
        devin: {
            default: ['i wrote a new song. its called "ur away message was about me (and i know it) (part ii)." there is no part i. thats the point bro', 'i broke a string AND my heart in the same practice. the string costs more xD', 'dad said turn it down. i turned it down and played SADDER. he said that was worse', 'bro i am 1 bad day away from starting a side project w/ a KEYBOARD </3', 'i learned the first 4 notes of every my chem song. never the 5th. 5ths r 4 ppl who have moved on'],
            mcr: ['three cheers is a perfect album. black parade is a perfect album. i cant choose. its like picking a favorite parent. which i also cant do. they r divorced xD', 'i wore the marching jacket 2 school. some1 asked if i was in band. I SAID "ARENT WE ALL" and walked in2 a locker xD'],
            bingo: ['i got 2 bingos and kait has brought it up in 3 separate bulletins. this is how supervillains happen bro xD'],
            top8: ['bro if u move me below blake im writing a concept album about it. 13 tracks. ur name is in all of them. track 7 is just breathing'],
            friday: ['ur in the notebook 4 friday. in PEN. do u know what it takes 4 me 2 commit in pen. ive been hurt b4 xD'],
            love: ['she said "i like that 1 song they play on the radio" and i had 2 end it bro </3']
        },
        mari: {
            default: ['some1 bought a nickelback cd from me 2day. i put it in the bag. i looked them in the eye. we both knew </3', 'its raining in long beach. it never rains here. im pretty sure its my fault', 'i put on bright eyes at the store and 3 customers left and 1 stayed. we didnt speak. it was the best relationship ive ever had xD', 'i painted another ghost. shes holding an ipod. shes listening 2 the same song 4ever. anyway hows ur day', 'i alphabetized the emo section. every band starts w/ a sigh'],
            sad: ['i have a playlist 4 that <3 its 6 songs and a 40 second track of me saying "ur gonna be ok" over a sad organ. do u want 2 talk first tho?', 'come sit in the record store parking lot w/ me. we can be sad on the curb like the inside of a cd booklet <3'],
            band: ['ppl say brand new changed. WE changed. i was a different person b4 track 3. she had bangs. she had hope xD', 'i only listen 2 songs where it sounds like the singer is about 2 apologize 2 a voicemail'],
            song: ['i made u a mix cd and drew a tiny ghost on it. track 5 skips. thats not a scratch. thats the cd getting choked up </3']
        },
        kayla: {
            default: ['HI HI HI HI HI!!!!!11 xD', 'I HAD 2 PIXIE STIX AND A MONSTER AND I CAN HEAR COLORS!!! METRO STATION IS PURPLE!!! xD xD', 'my mom found the beads in the dryer again. shes "disappointed." i have NEVER known pain like this!!! </3 lol jk wanna go 2 the mall', 'im random!!! TACOS!!! SPORK!!! *runs away* *comes back* did u laugh xD', 'my brother said im 2 much. THE LAST GUY WHO SAID THAT WAS A GUY WHO OWNS A NICKELBACK CD xD', 'i cried bc i saw a dog 2day. hes FINE. he was just so SMALL. im so emo now!!!! xD'],
            kandi: ['TRADE!!! i made u 1 that says MY CHEMICAL BROMANCE but i ran out of Cs so it says MY HEMIAL BROMANE. its still from the HEART xD', '67 bracelets. i cant bend my arm. i cant raise my hand in class. BEAUTY IS PAIN!!! </3 xD'],
            nickelback: ['MY BROTHER IS IN THE NEXT ROOM PLAYING IT RIGHT NOW. "LOOK AT THIS PHOTOGRAPH" NO KYLE!!!! I WONT!!!! xD'],
            band: ['hellogoodbye is SO deep. "here (in your arms)" is about being in some1s ARMS. im SOBBING. at the FOOD COURT xD'],
            friday: ['MY MOM SAID NO 2 FRIDAY!!! my life is OVER!!! tell the scene i loved it!!! </3 ...ok she said maybe if i clean my room xD']
        },
        jared: {
            drum: ['DID U SAY DRUM. DO U DRUM. can u hit things in ORDER. practice is thurs i am CRYING', 'stop. dont say drum unless u MEAN it. ive been hurt b4 </3 ...can u start 2nite'],
            default: ['drummer update: still no drummer. i dont even hear beats anymore. my own heart is a solo acoustic project </3', 'i dyed a kids hair in my kitchen 2nite. it came out green. i told him it was "a statement." he cried. THAT was the statement xD', 'made a flyer w/ a skull crying smaller skulls. kinkos lady asked if everything was ok at home xD', 'we have 3 bands. 0 drummers. 5 vocalists. every1 wants 2 scream and no1 wants 2 COUNT', 'our new band name is "and then the ambulance wept." its 1 guy and a tambourine so far xD'],
            hair: ['use manic panic. do NOT use the box stuff. i have seen things in the sink that i cant unsee. it was my own eyebrow xD'],
            band: ['underoath has a drummer who SINGS. they have 1 guy doing BOTH. meanwhile i have zero guys doing NEITHER </3 xD', 'chiodos has a song title longer than my last relationship. most songs r tbh'],
            show: ['if we play the show w/o a drummer ill just stomp. ill stomp w/ FEELING. my mom said she can clap']
        },
        blake: {
            default: ['34 shows this yr and i have loved and lost at every single 1 of them. mostly lost. mostly my left shoe xD', 'my car wont start but the cd player works so im just sitting in the driveway screaming senses fail. neighbors waved', 'i caught a guitar pick and havent washed that hand since november. my mom made me eat dinner w/ a glove xD', 'my ears r ringing. its a high E. its kind of beautiful. WHAT DID U SAY', 'i cried during the breakdown. then i got kicked in the head. closure xD'],
            friday: ['friday im going 2 stand so close 2 the speaker that i meet a past version of myself xD'],
            show: ['pit rules: some1 falls u pick them up. some1 loses a shoe u hold it up. some1 is crying u leave them alone thats me xD'],
            band: ['my gf said "its me or senses fail." i miss her sometimes. mostly during the slow song </3 xD'],
            ride: ['i can drive but the window doesnt go up and the heat doesnt go off. its like being inside a metaphor xD']
        },
        chase: {
            default: ['u kids and ur eyeliner. back in my day (2003) we just got punched and went home xD', 'some1 did KARATE in the pit. i had 2 give a speech. i stopped the show. i got a slow clap', 'my band broke up during sound check. we were called "til death." we lasted 3 practices xD', 'smells like pepperoni and heartbreak in this car', 'im hardcore im not emo. *leaves the used on in the car* thats. thats the radio'],
            friday: ['i can fill in on drums friday. dont tell jared yet hes gonna cry and his eyeliner isnt waterproof xD'],
            band: ['every band is 4 guys who hate each other in a van that hates them all. its the most beautiful thing on earth'],
            sad: ['hey. in the pit when some1 goes down every1 stops and picks them up. thats the whole rule. whats going on man <3'],
            show: ['warped 07 i got heatstroke, a black eye, and a high five from a guy who MIGHT have been in underoath. 10/10 xD']
        },
        amara: {
            default: ['~*~*~ hiiii ~*~*~ sry my keyboard has glitter in it. so does my cereal. so does my soul xD', 'i made u a blinkie that says "broken inside" but in COMIC SANS bc im not a monster xD', 'photobucket says i xceeded my bandwidth. SO DID MY HEART </3', 'i spent 6 hrs on a layout and in internet explorer it is just the word "null" in pink. same honestly xD', 'paint.net crashed. 40 layers. FORTY. i lit a candle. it was vanilla. the vigil begins </3'],
            html: ['give the div a WIDTH then margin:0 auto. its like me. it cant b centered w/o boundaries xD', 'some1 STOLE my blinkie and HOTLINKED it. so i swapped the file. now their page says "i steal blinkies" in 3 colors. revenge is a transparent gif xD'],
            panic: ['i made 1 memorial blinkie 4 the exclamation point. it reads "! 2004-2008." u may use it. credit me </3']
        },
        tom: {
            default: ['Hey, thanks for the add!', 'Somebody just sent me an 11-paragraph message about their Top 8. I only built the buttons. xD', 'I have 200 million friends and every single one of them has autoplay on.', 'A kid told me I "invented heartbreak" today. I was going for photo sharing.', 'I have been everyone\'s first friend. Do you know how many birthdays that is.'],
            doom: ['Hey. You were my friend before you even made a profile. That is not just the default setting. What is going on?'],
            sad: ['Hey, I am online. I am always online. It is sort of my whole thing. What happened?'],
            top8: ['It was going to be a Top 4. I am so sorry, everybody.'],
            mcr: ['I had to look up what a "black parade" was. 40,000 people changed their profile song in one night. I thought the servers were on fire.'],
            html: ['We left the HTML box open by accident. Now everything sparkles. No regrets. :)']
        },
        helen: {
            default: ['ur sidebar is 3px 2 wide and i felt it from baltimore. in my BONES xD', 'i coded til 4am w/ evanescence on. the table has 9 nested tables. its tables all the way down. like grief', 'some1 on my friends list has 14 autoplay videos. i opened it and my computer whispered "please" xD', '<b>me</b> <i>dramatically</i> <blink>sighing</blink>', 'i dont have trust issues i have CROSS BROWSER issues </3'],
            html: ['u r in QUIRKS MODE. no doctype. do u know what else had no doctype?? my LAST RELATIONSHIP. no declaration. just lies and broken tables xD', 'send me the markup. i will laugh. then i will cry. then i will indent it <3'],
            bingo: ['ur grid detector found the squares in a photo of a PHOTO. no 1 has ever looked 4 me that hard </3 xD']
        },
        marcus: {
            list: ['You are in the notebook. Page four. I underlined it.', 'If you are asking, you are on it. The people who are not on it never ask.'],
            doom: ['Putting the clipboard down. The van can wait. What happened?']
        },
        priya: {
            default: ['i cut my bangs w/ kitchen scissors during "helena." i peaked at the chorus and u can TELL xD', 'my sister said i look like "a sad mushroom." im making it my screen name', 'kait says ur cool but kait also says her cat is in a band so', 'i wrote "forever" on my converse and it washed off in the rain. thats the most poetic thing thats ever happened 2 me in a target parking lot xD', 'o_O sry i cant see the screen its behind my hair'],
            friday: ['my sister will drive me friday IF i do her dishes 4 a month. FREEDOM HAS A PRICE and its LASAGNA PAN xD'],
            hair: ['we do NOT talk about the left side. the left side is in recovery. the left side has its own away message xD']
        }
    };

    // Auto-replies from buddies who are never at their computer (but whose computer is always on)
    const AWAY = {
        devin: ['away. writing lyrics. if its about the top 8 i already know </3', 'PRACTICE. if u hear crying its the guitar. (its me) xD', '"so long and goodnight" (dinner)'],
        mari: ['at the record store. come find me. ill b the 1 sighing', '~ asleep on a pile of cd booklets. do not wake. track 3 is playing ~', 'away. i left the sad song on so the room wouldnt b lonely </3'],
        noelle: ['~ gone 2 the coffee shop. if u need me i will b the 1 staring out the window like its my job. it is not my job. i keep getting in trouble ~', '~ reading. crying. the foam heart melted again. it didnt even say goodbye </3 ~', '~ away. death cab is on. do not touch me i am a leaf ~'],
        riley: ['some ppl r so FAKE and they know who they r. (not u.) (unless.) ~brb dinner~ xD', '*~* i trusted u w/ my heart and my photobucket password *~* back at 8', 'dont ask me whats wrong. ask me whats wrong. its taking back sunday o clock </3'],
        skylar: ['driving. if ur reading this ur not in my car and thats on U xD', 'at work drawing roses on ppl who "just want something small." the used on repeat. boss is weeping. of joy he says', 'AWAY. im at a diner. the jukebox has NO emo. i put in $2 and got shania twain. i let it happen xD'],
        ethan: ['...', 'im here. im just appearing offline bc its more me xD', 'sleeping (lying on floor in the dark w/ screamo on. same thing)', 'back l8r. or never. or like 6:15 mom made tacos'],
        brittany: ['SEWING. sxe. do not offer me a mountain dew i am TRUE 2 THE CAUSE xD', 'away. i have screenshots of what u said. idk what u said. but i HAVE them', 'at grandmas. she asked what "breakdown" means so i showed her. she headbanged. she needs a new hip but it was WORTH IT xD'],
        toby: ['skating. if i dont come back tell blink-182 2 get back 2gether 4 me </3', 'fell off my board AND in love w/ the ambulance lady same day. back in 6 wks xD', 'away. shoes still 4 sale. they have seen 2 much. $10'],
        marcus: ['Loading a van. If this is about the guest list, it is in the notebook.', 'Away. Do not send me lyrics. I am 22. I have a clipboard.', 'Someone cried on the PA again. Drying it. Back at 9.'],
        generic: ['~*~ away. not from the computer. from FEELING. ~*~ (brb shower) xD', 'if u can read this im not here. if u cant read this ur bangs r 2 long xD']
    };

    // What is already in the window the first time you open it: last night's conversation.
    const CHAT_LOGS = {
        kait: [['them', 'r u awake'], ['me', 'no'], ['them', 'ok good me neither xD i need 2 ask u something SERIOUS'], ['me', 'if its about the top 8 im signing off'], ['them', 'its not!!! its about gerard'], ['me', 'way or the cat'], ['them', '...both </3 the cat wont look at me since he went blonde'], ['me', 'the cat went blonde??'], ['them', 'NO SEBASTIAN. GERARD WAY. KEEP UP. IM IN MOURNING xD']],
        devin: [['them', 'bro listen 2 this riff'], ['them', 'dun dun DUNNN dun'], ['me', 'thats just helena'], ['them', 'its INSPIRED by helena'], ['me', 'devin its literally helena slower'], ['them', 'slower = sadder. thats music theory bro xD'], ['me', '...ok but its kinda good'], ['them', 'im crying a little not gonna lie. dont put that in a bulletin']],
        mari: [['them', 'do u ever feel like the last song on a burned cd'], ['me', 'like the good secret 1 after 4 min of silence??'], ['them', 'no like the 1 that cuts off bc nero ran out of room </3'], ['me', 'mari its 3am'], ['them', 'thats when the cd ends sebastian']],
        kayla: [['them', 'HIIIIII'], ['them', 'WHATS UR FAVORITE COLOR ITS 4 A BRACELET'], ['me', 'black'], ['them', 'pick a REAL 1'], ['me', 'dark black'], ['them', 'OK HOT PINK IT IS!!!! xD xD xD'], ['me', 'my darkness has been disrespected'], ['them', 'IT HAS A LIL SKULL ON IT'], ['me', '...go on']],
        jared: [['them', 'question. can u drum'], ['me', 'no'], ['them', 'can u hit things'], ['me', 'emotionally or'], ['them', 'ur in. practice is thurs. wear black'], ['me', 'i only own black'], ['them', 'thats y ur perfect *wipes single tear* xD']],
        blake: [['them', 'I LOST MY SHOE AT THE SHOW'], ['me', 'again??'], ['them', 'it belongs 2 the pit now </3'], ['me', 'thats 3 this yr'], ['them', 'all LEFT ones. toby is selling me a single. $5'], ['me', 'this friend group is an economy xD']],
        chase: [['them', 'did u eat 2day'], ['me', 'i had half a monster and some lyrics'], ['them', 'thats not food man'], ['me', 'it was a sugar free monster'], ['them', 'im bringing u a pizza. its in the shape of a pizza. dont write a poem about it'], ['me', '2 late. "ode 2 pepperoni." its 9 stanzas xD']],
        amara: [['them', 'i made ur new banner!!! ~*~'], ['me', 'omg what does it say'], ['them', 'xX~*SeBaStIaN*~Xx in 6 fonts w/ falling roses and a bat'], ['me', 'its 14 mb'], ['them', 'ART TAKES TIME 2 LOAD xD'], ['me', 'my moms computer just turned off by itself'], ['them', 'it was MOVED </3']],
        tom: [['me', 'tom'], ['me', 'tom r u there'], ['me', 'nobody understands me tom'], ['them', 'Hey Sebastian! Thanks for the add.'], ['me', 'we have been friends 4 3 yrs'], ['them', 'And I meant it every day.'], ['me', '*sobs* xD']],
        noelle: [['them', 'i wrote ur name in the foam 2day'], ['me', 'aww'], ['them', 'it melted in 40 seconds'], ['me', 'thats so us'], ['them', 'i charged a man $3.50 4 it'], ['me', 'THATS SO US xD']],
        riley: [['me', 'was ur blog about me'], ['them', 'y would it b about u'], ['me', 'it said "sebastian"'], ['them', 'theres a lot of sebastians'], ['me', 'it said "sebastian savage of dayton ohio"'], ['them', 'wow guilty conscience much??? *signs off* *signs back on 2 make sure u saw me sign off* xD']],
        skylar: [['them', 'im outside'], ['me', 'what y'], ['them', 'ur away msg said "nobody would even notice if i vanished in2 the rain"'], ['me', 'i was going 2 take a SHOWER'], ['them', '...'], ['them', 'i brought fries. im still outside xD']],
        ethan: [['them', 'hey'], ['them', 'nvm'], ['them', 'ok so theres this band'], ['them', 'theyre from finland. they only recorded in a well'], ['them', 'the drummer is the well'], ['me', 'ethan its 1am'], ['them', 'sry'], ['them', 'theres 37 more messages after this i already typed them'], ['me', 'send them xD']],
        brittany: [['them', 'november 9th 2007. 8:14pm. u said "brb"'], ['me', 'ok?'], ['them', 'u never came back'], ['me', 'i went 2 BED'], ['them', 'i have the screenshot. i laminated it xD']],
        toby: [['them', 'landed it'], ['me', 'THE KICKFLIP???'], ['them', 'no the bed. i fell asleep mid air'], ['me', 'what'], ['them', 'im at the hospital its fine. the wristband is so punk xD']],
        helen: [['them', 'i viewed ur source'], ['me', 'omg'], ['them', 'theres a comment in there that says <!-- why does nobody love me -->'], ['me', 'that is a NOTE 2 SELF'], ['them', 'its on line 4. its b4 the TITLE TAG sebastian. u loaded the pain FIRST xD']],
        marcus: [['them', 'Are you bringing food for the discount.'], ['me', 'i have a can of soup. its cold. like my heart'], ['them', 'What kind.'], ['me', 'despair'], ['them', 'Sebastian.'], ['me', '...minestrone'], ['them', 'You are on the list.']],
        priya: [['them', 'hi kait gave me ur sn. do my bangs look ok in my default pic'], ['me', 'yeah!!'], ['them', 'both sides'], ['me', '...'], ['them', 'BOTH SIDES SEBASTIAN'], ['me', 'the angle is very artistic xD'], ['them', 'its the only angle i have LEFT </3']]
    };

    const LIVE_COMMENTS = {
        kait: ['RAWR!!! just leaving my claw prints on ur page xD <333', 'gerard walked across the keyboard and said "hjkkkk." hes going thru it 2 </3 xD', 'thx 4 the add!!! (we have been friends 3 yrs) (i just like saying it) xD'],
        devin: ['bro ur profile song made me pull over. i was on a bike xD'],
        mari: ['i stared at ur page 4 an hr w/ the lights off. ur layout is so loud. im so quiet. its like a duet </3'],
        kayla: ['PC4PC!!!! PIC COMMENT 4 PIC COMMENT!!! UR BANGS R LIKE A WATERFALL OF PAIN!!! xD xD'],
        jared: ['SEEKING DRUMMER. MUST HAVE DRUMS. OR ARMS. pls repost </3'],
        blake: ['left my heart in the pit. also my inhaler. if found pls comment xD'],
        chase: ['stay hydrated in the pit. this has been ur emo dad signing off xD'],
        amara: ['~*~* sPaRkLe BoMb *~*~ ur page has been glittered. it cant b undone xD'],
        helen: ['ur page has 11 unclosed tags. i too am unclosed. add me on aim </3 xD'],
        priya: ['wow ur default pic is SO deep. is that a shadow or r u just like that xD']
    };

    const GROUP_SEEDS = {
        mcrmy: [
            { by: 'devin', text: 'three cheers thread is locked until everyone has listened to it this week. that is the rule. i made it up. it is the rule.' },
            { by: 'kait', text: 'carpool sign-up is the same notebook as the show. we have one notebook. we are a simple people.' }
        ],
        rawr: [
            { by: 'kait', text: 'rawr means i love you in dinosaur. if you are new, that is the orientation. there is no further orientation.' },
            { by: 'kayla', text: 'welcome. do you have bracelets. this is not required. it is encouraged. it is a little required.' }
        ],
        hottopic: [
            { by: 'me', text: 'do not ask us for a discount. we cannot. we have tried. the belt rack is a mess again and that part is my fault.' }
        ],
        kandi: [
            { by: 'kayla', text: 'tuesday trade. food court. singles only. i will know if you are wearing the whole collection and i will be impressed and also logistically upset.' }
        ],
        warped: [
            { by: 'blake', text: 'save the date even though there is no date. this is called faith. also start hiding money from yourself.' }
        ],
        local: [
            { by: 'marcus', text: 'friday bill is full. if you want on the next one, message me before you message the whole group. the group does not book the room. i book the room.' },
            { by: 'devin', text: 'we still need a second drummer for the second set. chase can do it if the kit arrives. the kit is a character in this story now.' }
        ],
        sadgirls: [
            { by: 'mari', text: 'playlist thread is open. if your song is mean, say so in the subject. i can handle mean. i cannot handle surprise mean.' },
            { by: 'riley', text: 'i am not mad. stop asking. the playlist helped. a little. do not be weird about it.' }
        ],
        blinkie: [
            { by: 'amara', text: 'transparent gif or it did not happen. jpg blinkies get the red x and the red x gets a reputation.' },
            { by: 'helen', text: 'tutorial is stickied on the forum. read it before you ask me. i will still help. i will sigh first.' }
        ]
    };

    const FAQ = [
        ['how do i change my top 8?', 'edit profile, or hit the star on their page. removing someone notifies the group chat in your head immediately. the website notifies them a few seconds later. plan accordingly.'],
        ['why is there music playing?', 'because it is 2008. the player is on your profile, bottom of the left column. there is a button. we both know you will not use it.'],
        ['where did my bingo card go?', 'it saves in this browser. if you clear your site data you clear the card, the comments you posted, the top 8 crimes, all of it. treat it like a burned CD.'],
        ['is this the real myspace?', 'it has tom, a top 8, and a song nobody asked for. what else would it be. tom would like you to turn the autoplay down.'],
        ['why can\'t i use html in comments?', 'because someone in 2006 put a blinking marquee in a comment and we are still recovering. about-me is text too. layouts are the preset skins. we have standards now. they are low, but they are standards.'],
        ['how do i talk to people?', 'the yellow AIM tab at the bottom right is the buddy list. click a name. they will type back. they typed back in 2008 too. it was the whole social life.']
    ];

    let api = null;
    let world = null;
    let saveTimer = null;
    let saveWarned = false;
    let simTimer = null;
    let simCount = 0;
    let clockTimer = null;
    let previewTimer = null;
    let glitterNodes = 0;
    let chatSeq = 0;
    let booted = false;

    function $(id) { return document.getElementById(id); }

    function defaultWorld() {
        return {
            profile: null,
            top8: null,
            skin: 'emo',
            songId: 'squares',
            glitter: false,
            mood: MOOD_LIST[0],
            away: '~*~ circling squares 2 feel something. brb never ~*~ xD',
            aimStatus: 'online',
            aimOpen: false,
            incoming: ['helen', 'marcus', 'priya'],
            accepted: [],
            denied: [],
            favorites: ['kait', 'mari'],
            blocked: [],
            rsvps: { vfw: 'maybe', bingo: 'going' },
            npcRsvp: {},
            myEvents: [],
            myAds: [],
            interested: [],
            joinedGroups: ['mcrmy', 'rawr', 'hottopic'],
            groupPosts: {},
            extraBlogs: [],
            extraBulletins: [],
            deletedComments: [],
            deletedMail: [],
            visitors: [
                { by: 'kait', when: 'Jan 14, 2008 12:48 AM' },
                { by: 'devin', when: 'Jan 13, 2008 11:02 PM' },
                { by: 'kayla', when: 'Jan 13, 2008 6:40 PM' },
                { by: 'tom', when: 'Jan 13, 2008 4:01 PM' },
                { by: 'amara', when: 'Jan 12, 2008 9:14 PM' }
            ],
            viewCount: 4207,
            notifications: [
                { id: 1, text: 'Helen Cho sent you a friend request', href: '#/requests', when: '1:12 AM', read: false },
                { id: 2, text: 'Priya Shah sent you a friend request', href: '#/requests', when: '12:44 AM', read: false },
                { id: 3, text: 'Kait commented on your profile', href: '#/', when: '11:48 PM', read: false },
                { id: 4, text: 'Friday at the VFW is in the notebook', href: '#/events/vfw', when: '9:02 PM', read: false }
            ],
            notifSeq: 4,
            activity: [
                { by: 'kait', text: 'commented on your profile', href: '#/', when: '12:48 AM' },
                { by: 'devin', text: 'updated the friday bill', href: '#/events/vfw', when: '9:02 PM' },
                { by: 'kayla', text: 'posted a bulletin about bracelets', href: '#/bulletins', when: '8:00 PM' },
                { by: 'tom', text: 'is everyone\'s first friend, still', href: '#/friend/tom', when: 'Jan 14' }
            ],
            chats: {},
            chatMem: {},   // what each buddy remembers about you
            gossip: [],    // what they have told each other about you
            unreadChats: {},
            openChats: [],
            kudos: {},
            photoComments: {},
            photoRatings: {},
            blogComments: {},
            extraMail: [],
            mailFlags: {},
            userThreads: [],
            userReplies: [],
            extraComments: null,
            requests: null,
            sent: null,
            forum: null,
            impact: 1337042
        };
    }

    function strangerById(id) {
        for (let i = 0; i < STRANGERS.length; i++) if (STRANGERS[i].id === id) return STRANGERS[i];
        return null;
    }

    function person(id) {
        if (!api) return null;
        return api.BY_ID[id] || null;
    }

    function isBlocked(id) { return world.blocked.indexOf(id) !== -1; }

    function isIncoming(id) { return world.incoming.indexOf(id) !== -1; }

    function timeLabel() {
        try {
            return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        } catch (err) {
            return 'Just now';
        }
    }

    function pick(list) {
        if (!list || !list.length) return '';
        return list[Math.floor(Math.random() * list.length)];
    }

    function save() {
        if (!api || !world) return;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(writeWorld, 180);
    }

    // Don't lose the last comment or message when the tab closes inside the save delay
    function flushSave() {
        if (saveTimer) writeWorld();
    }
    window.addEventListener('pagehide', flushSave);
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') flushSave(); // phones often skip pagehide
    });

    function writeWorld() {
        if (!api || !world) return;
        clearTimeout(saveTimer);
        saveTimer = null;
        const s = api.state;
        const data = {
            v: 1,
            profile: world.profile,
            top8: world.top8,
            skin: world.skin,
            songId: world.songId,
            glitter: world.glitter,
            mood: world.mood,
            away: world.away,
            aimStatus: world.aimStatus,
            aimOpen: world.aimOpen,
            incoming: world.incoming,
            accepted: world.accepted,
            denied: world.denied,
            favorites: world.favorites,
            blocked: world.blocked,
            rsvps: world.rsvps,
            npcRsvp: world.npcRsvp,
            myEvents: world.myEvents,
            myAds: world.myAds,
            interested: world.interested,
            joinedGroups: world.joinedGroups,
            groupPosts: world.groupPosts,
            extraBlogs: world.extraBlogs,
            extraBulletins: world.extraBulletins,
            deletedComments: world.deletedComments,
            deletedMail: world.deletedMail,
            visitors: world.visitors.slice(0, 24),
            viewCount: world.viewCount,
            notifications: world.notifications.slice(0, 40),
            notifSeq: world.notifSeq,
            activity: world.activity.slice(0, 30),
            chats: world.chats,
            chatMem: world.chatMem,
            gossip: world.gossip,
            unreadChats: world.unreadChats,
            kudos: world.kudos,
            photoComments: world.photoComments,
            photoRatings: world.photoRatings,
            blogComments: world.blogComments,
            extraMail: world.extraMail,
            mailFlags: world.mailFlags,
            userThreads: world.userThreads,
            userReplies: world.userReplies,
            extraComments: s.extraComments,
            botComments: s.botComments.slice(0, 50),
            requests: Array.from(s.requests),
            sent: s.sent,
            forum: s.forum,
            impact: world.impact
        };
        try {
            localStorage.setItem(KEY, JSON.stringify(data));
            saveWarned = false;
        } catch (err) {
            if (saveWarned) return;
            saveWarned = true;
            showToast('Could not save: browser storage is unavailable or full.');
        }
    }

    function load() {
        world = defaultWorld();
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (err) { saved = null; }
        if (!saved || saved.v !== 1) return;
        const keys = ['skin', 'songId', 'glitter', 'mood', 'away', 'aimStatus', 'aimOpen', 'viewCount', 'notifSeq', 'impact'];
        keys.forEach(function (k) { if (saved[k] !== undefined) world[k] = saved[k]; });
        ['incoming', 'accepted', 'denied', 'favorites', 'blocked', 'myEvents', 'myAds', 'interested', 'joinedGroups', 'extraBlogs', 'extraBulletins', 'deletedComments', 'deletedMail', 'visitors', 'notifications', 'activity', 'userThreads', 'userReplies', 'gossip'].forEach(function (k) {
            if (Array.isArray(saved[k])) world[k] = saved[k];
        });
        ['rsvps', 'npcRsvp', 'groupPosts', 'chats', 'chatMem', 'unreadChats', 'kudos', 'photoComments', 'photoRatings', 'blogComments', 'mailFlags'].forEach(function (k) {
            if (saved[k] && typeof saved[k] === 'object') world[k] = saved[k];
        });
        if (Array.isArray(saved.extraMail)) world.extraMail = saved.extraMail;
        if (Array.isArray(saved.botComments)) world.botComments = saved.botComments;
        if (Array.isArray(saved.top8) && saved.top8.length) world.top8 = saved.top8.slice(0, 8);
        if (saved.profile && typeof saved.profile === 'object') world.profile = saved.profile;
        if (saved.extraComments && typeof saved.extraComments === 'object') world.extraComments = saved.extraComments;
        if (Array.isArray(saved.botComments)) world.botComments = saved.botComments;
        if (Array.isArray(saved.requests)) world.requests = saved.requests;
        if (Array.isArray(saved.sent)) world.sent = saved.sent;
        if (saved.forum && typeof saved.forum === 'object') world.forum = saved.forum;
    }

    function applySavedSocial() {
        const s = api.state;
        if (world.extraComments) {
            Object.keys(world.extraComments).forEach(function (k) {
                if (Array.isArray(world.extraComments[k])) s.extraComments[k] = world.extraComments[k];
            });
        }
        if (Array.isArray(world.botComments)) {
            s.botComments.length = 0;
            world.botComments.forEach(function (c) { s.botComments.push(c); });
        }
        if (Array.isArray(world.requests)) world.requests.forEach(function (id) { s.requests.add(id); });
        if (Array.isArray(world.sent)) {
            s.sent.length = 0;
            world.sent.forEach(function (m) { s.sent.push(m); });
        }
        if (world.forum) {
            if (world.forum.votes) s.forum.votes = world.forum.votes;
            if (world.forum.views) s.forum.views = world.forum.views;
            if (world.forum.seq) s.forum.seq = world.forum.seq;
            if (world.forum.seen) s.forum.seen = world.forum.seen;
        }
        (world.extraMail || []).forEach(function (m) {
            if (!m || !m.id || world.deletedMail.indexOf(m.id) !== -1) return;
            if (!api.MAIL.some(function (x) { return x.id === m.id; })) api.MAIL.unshift(m);
        });
        Object.keys(world.mailFlags || {}).forEach(function (id) {
            const m = api.MAIL.filter(function (x) { return x.id === id; })[0];
            const flag = world.mailFlags[id];
            if (m && flag && typeof flag.unread === 'boolean') m.unread = flag.unread;
        });
        world.deletedMail.forEach(function (id) {
            const idx = api.MAIL.findIndex(function (m) { return m.id === id; });
            if (idx !== -1) api.MAIL.splice(idx, 1);
        });
    }

    function flagMail(id, unread) {
        if (!world.mailFlags) world.mailFlags = {};
        world.mailFlags[id] = { unread: !!unread };
    }

    function replayForum() {
        if (!api.FORUM_BOARDS) return;
        const counts = api.FORUM_POST_COUNTS || {};
        // Saved newest first and each one is put on top, so replay oldest first
        world.userThreads.slice().reverse().forEach(function (t) {
            const board = api.FORUM_BOARDS.filter(function (b) { return b.id === t.boardId; })[0];
            if (!board) return;
            if (board.threads.some(function (x) { return x.id === t.id; })) return;
            board.threads.unshift({
                id: t.id, title: t.title, author: 'me', when: t.when || 'Posted earlier',
                views: 1, sticky: false, locked: false,
                posts: [{ by: 'me', when: t.when || 'Posted earlier', at: t.at, body: t.body, stamp: t.stamp }]
            });
            counts.me += 1;
        });
        world.userReplies.forEach(function (r) {
            let thread = null;
            api.FORUM_BOARDS.forEach(function (b) {
                b.threads.forEach(function (t) { if (t.id === r.threadId) thread = t; });
            });
            if (!thread) return;
            if (thread.posts.some(function (p) { return p.stamp && p.stamp === r.stamp; })) return;
            thread.posts.push({ by: 'me', when: r.when || 'Posted earlier', body: r.body, _user: true, stamp: r.stamp, at: r.stamp });
            counts.me += 1;
        });
        // Poll totals are seed data; put the saved votes back on top of them
        api.FORUM_BOARDS.forEach(function (b) {
            b.threads.forEach(function (t) {
                const option = t.poll && t.poll.options[api.state.forum.votes[t.id]];
                if (option) option.votes += 1;
            });
        });
    }

    function captureForum() {
        if (!api.FORUM_BOARDS) return;
        const threads = [];
        const replies = [];
        api.FORUM_BOARDS.forEach(function (b) {
            b.threads.forEach(function (t) {
                if (t.author === 'me' && String(t.id).indexOf('nt') === 0) {
                    threads.push({
                        boardId: b.id, id: t.id, title: t.title,
                        body: t.posts[0] ? t.posts[0].body : '',
                        when: t.posts[0] ? t.posts[0].when : '',
                        at: t.posts[0] ? t.posts[0].at : undefined,
                        stamp: t.posts[0] ? t.posts[0].stamp : t.id
                    });
                }
                t.posts.forEach(function (p) {
                    if (p.by === 'me' && p._user && p.stamp) {
                        replies.push({ threadId: t.id, body: p.body, when: p.when, stamp: p.stamp });
                    }
                });
            });
        });
        world.userThreads = threads;
        world.userReplies = replies;
    }

    function applyProfile() {
        const me = api.ME;
        if (!world.profile) {
            world.profile = {
                headline: me.headline,
                aboutMe: me.aboutMe,
                want: me.want,
                status: me.status,
                hereFor: me.hereFor,
                general: me.general,
                music: me.music,
                movies: me.movies,
                tv: me.tv,
                books: me.books,
                heroes: me.heroes
            };
        }
        const p = world.profile;
        ['headline', 'aboutMe', 'want', 'status', 'hereFor', 'general', 'music', 'movies', 'tv', 'books', 'heroes'].forEach(function (k) {
            if (typeof p[k] === 'string') me[k] = p[k];
        });
        if (!world.top8) world.top8 = (me.top8 || []).slice();
        me.top8 = world.top8.slice();
        me.views = world.viewCount.toLocaleString();
        const song = songById(world.songId);
        me.song = { artist: song.artist, title: song.title };
        window.PROFILE_MELODY = MELODIES[song.melody] || null;
        const titleEl = $('now-playing-title');
        const byEl = $('now-playing-by');
        if (titleEl) titleEl.textContent = song.title;
        if (byEl) byEl.textContent = song.artist + ' · 8-bit · autoplay (sorry)';
        window.MOODS = MOOD_LIST.slice();
        const mi = Math.max(0, MOOD_LIST.indexOf(world.mood));
        window.moodIndex = mi === -1 ? 0 : mi;
        if (mi === -1) world.mood = MOOD_LIST[0];
        applySkin(world.skin, true);
        document.body.classList.toggle('glitter-on', !!world.glitter);
    }

    // Phones show one chat at a time, over the whole screen (see assets/mobile.js)
    function isPhone() { return !!(window.Mobile && window.Mobile.isPhone()); }

    function applySkin(id, silent) {
        const root = document.documentElement;
        if (!id || id === 'emo' || !SKINS[id]) {
            document.body.classList.remove('skinned');
            root.style.removeProperty('--skin-bg');
            root.style.removeProperty('--skin-head');
            root.style.removeProperty('--emo-pink');
            world.skin = 'emo';
        } else {
            document.body.classList.add('skinned');
            root.style.setProperty('--skin-bg', SKINS[id].bg);
            root.style.setProperty('--skin-head', SKINS[id].head);
            root.style.setProperty('--emo-pink', SKINS[id].head);
            world.skin = id;
        }
        if (!silent) {
            showToast('Layout set to ' + (SKINS[world.skin] ? SKINS[world.skin].name : 'Default Emo') + '. Tom would be proud. Tom would also be concerned.');
            save();
        }
    }

    function showToast(msg) {
        if (typeof window.showToast === 'function') window.showToast(msg);
    }

    function sfxOn() {
        const el = $('sfx-toggle');
        return !el || el.checked;
    }

    function beep(freq, dur, type) {
        if (!sfxOn() || typeof window.playRetroBeep !== 'function') return;
        try { window.playRetroBeep(freq, dur || 0.06, type || 'square'); } catch (err) { /* audio not unlocked yet */ }
    }

    function notify(text, href) {
        world.notifSeq += 1;
        world.notifications.unshift({ id: world.notifSeq, text: text, href: href || '#/', when: timeLabel(), read: false });
        if (world.notifications.length > 40) world.notifications.length = 40;
        syncChrome();
        save();
    }

    function logActivity(by, text, href) {
        world.activity.unshift({ by: by, text: text, href: href || '#/', when: timeLabel() });
        if (world.activity.length > 30) world.activity.length = 30;
        save();
    }

    function commentKey(c) {
        if (!c) return '';
        if (c.id) return c.id;
        return (c.by || '') + '|' + (c.date || '') + '|' + String(c.text || '').slice(0, 48);
    }

    function unreadMailCount() {
        if (typeof window.unreadCount === 'function') return window.unreadCount();
        let n = 0;
        api.MAIL.forEach(function (m) { if (m.unread) n++; });
        return n;
    }

    function applySceneLayout(id) {
        const layout = id === 'neon' || id === 'blue' ? id : 'classic';
        document.body.classList.toggle('layout-neon', layout === 'neon');
        document.body.classList.toggle('layout-blue', layout === 'blue');
        if (window.MSWorld) window.MSWorld.layout = layout;
        world.sceneLayout = layout;
    }

    function syncChrome() {
        const mail = $('mail-badge');
        if (mail) {
            const n = unreadMailCount();
            mail.textContent = String(n);
            mail.classList.toggle('hidden', n === 0);
        }
        const req = $('req-badge');
        if (req) {
            const n = world.incoming.length;
            req.textContent = String(n);
            req.classList.toggle('hidden', n === 0);
        }
        const nb = $('notif-badge');
        if (nb) {
            const n = world.notifications.filter(function (x) { return !x.read; }).length;
            nb.textContent = String(n);
            nb.classList.toggle('hidden', n === 0);
        }
        const aimU = $('aim-unread');
        if (aimU) {
            let n = 0;
            Object.keys(world.unreadChats).forEach(function (k) { n += world.unreadChats[k] || 0; });
            aimU.textContent = String(n);
            aimU.classList.toggle('hidden', n === 0);
            const tab = $('aim-tab');
            if (tab) tab.classList.toggle('aim-bounce', n > 0);
        }
        const fc = $('friend-count');
        if (fc && document.body.classList.contains('is-own')) {
            fc.textContent = String(214 + api.state.requests.size + world.accepted.length);
        }
        const pv = $('profile-views');
        if (pv) pv.textContent = world.viewCount.toLocaleString();
        const awayEl = $('away-line');
        if (awayEl) awayEl.textContent = world.away;
        paintNotifs();
        paintBuddies();
        if (window.Mobile) window.Mobile.sync();
    }

    // Chrome repaints on every route change and alert, usually with nothing new to show
    function setHTML(el, html) {
        if (el._html === html) return;
        el._html = html;
        el.innerHTML = html;
    }

    function paintNotifs() {
        const list = $('notif-list');
        if (!list) return;
        if (!world.notifications.length) {
            setHTML(list, '<div class="notif-item">no alerts. this has never happened before. something is wrong.</div>');
            return;
        }
        setHTML(list, world.notifications.slice(0, 8).map(function (n) {
            return '<a class="notif-item' + (n.read ? '' : ' unread') + '" href="' + api.esc(n.href) + '"><div>' + api.esc(n.text) + '</div><div class="notif-when">' + api.esc(n.when) + '</div></a>';
        }).join(''));
    }

    function onlineFriends() {
        return api.FRIENDS.filter(function (f) { return f.online && !isBlocked(f.id); });
    }

    function paintBuddies() {
        const box = $('aim-buddies');
        if (!box || !api) return;
        const all = api.FRIENDS.filter(function (f) { return !isBlocked(f.id); });
        const online = all.filter(function (f) { return f.online; });
        const offline = all.filter(function (f) { return !f.online; });
        function row(f) {
            const unread = world.unreadChats[f.id] || 0;
            return '<button type="button" class="aim-buddy" onclick="openAimChat(\'' + f.id + '\')">' +
                '<span class="aim-dot ' + (f.online ? 'on' : 'off') + '"></span>' +
                '<span class="aim-name">' + api.esc(f.screenName) + (unread ? ' (' + unread + ')' : '') + '</span></button>';
        }
        setHTML(box,
            '<div class="aim-group">Online (' + online.length + ')</div>' + online.map(row).join('') +
            '<div class="aim-group">Offline (' + offline.length + ')</div>' + offline.map(row).join(''));
        const label = $('aim-tab-label');
        if (label) {
            const status = world.aimStatus === 'away' ? 'Away' : world.aimStatus === 'invisible' ? 'Invisible' : 'Online';
            label.textContent = status + ' · ' + online.length + ' buddies';
        }
        const sel = $('aim-status');
        if (sel && sel.value !== world.aimStatus) sel.value = world.aimStatus;
        const away = $('aim-away-input');
        if (away && document.activeElement !== away && away.value !== world.away) away.value = world.away;
    }

    function ensureStrangers() {
        STRANGERS.forEach(function (p) {
            api.BY_ID[p.id] = p;
            if (api.attachProfilePhoto) api.attachProfilePhoto(p);
        });
        world.accepted.forEach(function (id) {
            const p = strangerById(id);
            if (!p) return;
            if (!api.FRIENDS.some(function (f) { return f.id === id; })) api.FRIENDS.push(p);
        });
    }

    function jsArg(s) { return encodeURIComponent(String(s)); }

    function commentActions(c, wallId) {
        const key = commentKey(c);
        const kudos = world.kudos[key] || 0;
        const canDelete = wallId === 'me' || c.by === 'me';
        const arg = jsArg(key);
        return '<div class="comment-actions">' +
            '<button type="button" class="forum-link" onclick="giveKudos(decodeURIComponent(\'' + arg + '\'))">+ kudos' + (kudos ? ' (' + kudos + ')' : '') + '</button>' +
            (canDelete ? '<button type="button" class="forum-link" onclick="deleteComment(decodeURIComponent(\'' + arg + '\'))">delete</button>' : '') +
            '</div>';
    }

    function hideComment(c) {
        if (!c) return false;
        if (isBlocked(c.by)) return true;
        return world.deletedComments.indexOf(commentKey(c)) !== -1;
    }

    function contactAddButton(id, kind) {
        if (!isIncoming(id)) return '';
        const cls = kind === 'hero' ? 'myspace-btn' : 'cbtn';
        return '<button class="' + cls + '" onclick="acceptRequest(\'' + id + '\')">✔ Accept Request</button>';
    }

    function friendBanner(id) {
        if (isBlocked(id)) {
            return '<section class="mod"><div class="mod-head" style="background:#333;color:#fff;"><span>Blocked</span></div><div class="mod-body text-[10.5px]">You blocked this person. Their comments are hidden and they cannot land in your buddy list. <button class="myspace-btn" onclick="toggleBlock(\'' + id + '\')">Unblock</button></div></section>';
        }
        if (isIncoming(id)) {
            return '<section class="mod"><div class="mod-head" style="background:#ff6600;"><span>Friend Request</span></div><div class="mod-body text-[10.5px]">This person added you. Accepting puts them in your friends, your browse page, and eventually your drama. <button class="myspace-btn" onclick="acceptRequest(\'' + id + '\')">Accept</button> <button class="myspace-btn" onclick="denyRequest(\'' + id + '\')">Deny</button></div></section>';
        }
        return '';
    }

    function viewersModule() {
        const rows = world.visitors.slice(0, 6).map(function (v) {
            const p = person(v.by);
            if (!p) return '';
            const href = v.by === 'me' ? '#/' : '#/friend/' + v.by;
            return '<div class="update-row"><a href="' + href + '" class="w-6 h-6 border border-[#ff0066] block overflow-hidden flex-none">' + api.emoAvatar(p.avatar) + '</a><div class="min-w-0"><a href="' + href + '" class="font-bold">' + api.esc(p.screenName) + '</a><div class="text-[9px] text-[#777]">' + api.esc(v.when) + '</div></div></div>';
        }).join('');
        return api.mod('Who\'s Viewed Me', rows || '<div class="text-[10px] text-[#777]">nobody. suspicious.</div>', { right: world.viewCount.toLocaleString() + ' views' });
    }

    function updatesModule() {
        const rows = world.activity.slice(0, 5).map(function (a) {
            const p = person(a.by);
            const name = p ? p.screenName : a.by;
            return '<div class="update-row"><div class="min-w-0"><a href="' + api.esc(a.href) + '"><b>' + api.esc(name) + '</b> ' + api.esc(a.text) + '</a><div class="text-[9px] text-[#777]">' + api.esc(a.when) + '</div></div></div>';
        }).join('');
        return api.mod('Friend Updates', rows || '<div class="text-[10px] text-[#777]">the scene is quiet. this will not last.</div>', { color: '#ff6600', right: '<a href="#/dash">all</a>' });
    }

    function ownExtras() {
        const next = nextEvent();
        const remind = next ? api.mod('Coming Up', '<div class="text-[11px] font-bold text-[#ffd0e3]">' + api.esc(next.title) + '</div><div class="text-[9px] text-[#888]">' + api.esc(next.when) + '</div><div class="text-[10px] mt-1">' + api.esc(next.where) + '</div><div class="mt-1"><a href="#/events/' + next.id + '">RSVP &amp; details &raquo;</a></div>', { color: '#00ffff' }) : '';
        return viewersModule() + updatesModule() + remind;
    }

    function nextEvent() {
        const all = world.myEvents.concat(EVENTS);
        return all[0] || null;
    }

    function eventById(id) {
        const mine = world.myEvents.filter(function (e) { return e.id === id; })[0];
        if (mine) return mine;
        return EVENTS.filter(function (e) { return e.id === id; })[0] || null;
    }

    function goingList(ev) {
        const set = {};
        (ev.going || []).forEach(function (id) { set[id] = 'going'; });
        (ev.maybe || []).forEach(function (id) { if (!set[id]) set[id] = 'maybe'; });
        const mine = world.rsvps[ev.id];
        if (mine === 'no') delete set.me;
        else if (mine) set.me = mine;
        const extra = world.npcRsvp[ev.id] || {};
        Object.keys(extra).forEach(function (id) {
            if (extra[id] === 'no') delete set[id];
            else set[id] = extra[id];
        });
        return set;
    }

    function rsvpButtons(id) {
        const cur = world.rsvps[id] || '';
        function btn(val, label) {
            return '<button class="myspace-btn' + (cur === val ? ' active-tool' : '') + '" onclick="rsvpEvent(\'' + id + '\',\'' + val + '\')">' + label + '</button>';
        }
        return '<div class="flex flex-wrap gap-1 mt-2">' + btn('going', '✔ Going') + btn('maybe', '? Maybe') + btn('no', '✖ Can\'t') + '</div>';
    }

    function peopleChips(map, want) {
        const ids = Object.keys(map).filter(function (id) { return map[id] === want && person(id); });
        if (!ids.length) return '<span class="text-[#666]">nobody yet</span>';
        return ids.map(function (id) {
            const p = person(id);
            const href = id === 'me' ? '#/' : '#/friend/' + id;
            return '<a href="' + href + '">' + api.esc(p.screenName) + '</a>';
        }).join(', ');
    }

    function pageDash() {
        const me = api.ME;
        const mailRows = api.MAIL.filter(function (m) { return m.unread; }).slice(0, 3).map(function (m) {
            const from = person(m.from);
            return '<div class="update-row"><div class="min-w-0"><a href="#/mail" class="font-bold">' + api.esc(from ? from.screenName : m.from) + '</a> <span class="text-[#ccc]">' + api.esc(m.subject) + '</span><div class="text-[9px] text-[#777]">' + api.esc(m.when) + '</div></div></div>';
        }).join('') || '<div class="text-[10px] text-[#777]">inbox zero. in 2008 this means the modem is unplugged.</div>';
        const online = onlineFriends().slice(0, 8).map(function (f) {
            return '<a href="#/friend/' + f.id + '" class="friend-tile"><span class="av">' + api.emoAvatar(f.avatar) + '</span>' + api.esc(f.screenName) + '</a>';
        }).join('');
        const cool = world.incoming.map(function (id) {
            const p = person(id);
            if (!p) return '';
            return '<div class="update-row"><a href="#/friend/' + id + '" class="w-8 h-8 border border-[#39ff14] block overflow-hidden flex-none">' + api.emoAvatar(p.avatar) + '</a><div class="min-w-0 flex-1"><a href="#/friend/' + id + '" class="font-bold">' + api.esc(p.screenName) + '</a><div class="text-[9px] text-[#aaa]">' + api.esc(p.headline) + '</div></div><button class="myspace-btn flex-none" onclick="acceptRequest(\'' + id + '\')">Accept</button></div>';
        }).join('') || '<div class="text-[10px] text-[#777]">no pending requests. your top 8 is safe. for now.</div>';
        const updates = world.activity.slice(0, 8).map(function (a) {
            const p = person(a.by);
            return '<div class="update-row"><a href="' + (a.by === 'me' ? '#/' : '#/friend/' + a.by) + '" class="w-7 h-7 border border-[#ff0066] block overflow-hidden flex-none">' + (p ? api.emoAvatar(p.avatar) : '') + '</a><div class="min-w-0"><a href="' + api.esc(a.href) + '"><b>' + api.esc(p ? p.screenName : a.by) + '</b> ' + api.esc(a.text) + '</a><div class="text-[9px] text-[#777]">' + api.esc(a.when) + '</div></div></div>';
        }).join('');
        const ev = EVENTS.concat(world.myEvents).slice(0, 3).map(function (e) {
            return '<div class="mb-2"><a href="#/events/' + e.id + '" class="font-bold">' + api.esc(e.title) + '</a><div class="text-[9px] text-[#888]">' + api.esc(e.when) + '</div></div>';
        }).join('');
        const html = api.pageWrap('Hello, ' + api.esc(me.name.split(' ')[0]) + '!', `
            <div class="dash-hello">
                <div class="flex gap-3 items-start">
                    <a href="#/" class="hero-avatar med">${api.emoAvatar(me.avatar)}</a>
                    <div class="min-w-0 flex-1">
                        <div class="screenname text-[15px]">${api.esc(me.screenName)}</div>
                        <div class="tagline">“${api.esc(me.headline)}”</div>
                        <div class="text-[10px] text-[#ff9cc2] mt-1">Mood: ${api.esc(world.mood)}</div>
                        <div class="text-[10px] text-[#888] mt-0.5">Away: <span class="away-line">${api.esc(world.away)}</span></div>
                        <div class="mt-2 flex flex-wrap gap-1">
                            <a class="myspace-btn" href="#/">Your profile / bingo</a>
                            <a class="myspace-btn" href="#/edit">Edit profile</a>
                            <a class="myspace-btn" href="#/mail">Mail (${unreadMailCount()})</a>
                            <button class="myspace-btn" onclick="toggleAim(true)">Open buddy list</button>
                        </div>
                    </div>
                    <div class="text-right hidden sm:block">
                        <div class="text-[9px] text-[#888]">YOUR RANK</div>
                        <div class="font-pixel text-2xl text-[#39ff14]">${world.impact.toLocaleString()}</div>
                        <div class="text-[8px] text-[#666]">out of everyone. it is not a race. it is a race.</div>
                    </div>
                </div>
            </div>
            <div class="dash-grid">
                <div class="space-y-3">
                    ${api.mod('Friend Updates', updates, { color: '#ff6600', right: 'live-ish' })}
                    ${api.mod('Upcoming', ev + '<a href="#/events">all events &raquo;</a>', { color: '#00ffff' })}
                    ${api.mod('Bulletin Board', world.extraBulletins.concat(api.BULLETINS).slice(0, 2).map(function (b) {
                        return '<div class="mb-2"><div class="font-bold text-[11px]">' + api.esc(b.title) + '</div><div class="text-[10px] text-[#bbb] line-clamp">' + api.esc(String(b.body).slice(0, 140)) + '…</div></div>';
                    }).join('') + '<a href="#/bulletins">all bulletins &raquo;</a>', { right: 'repost at your own risk' })}
                </div>
                <div class="space-y-3">
                    ${api.mod('New Mail', mailRows, { right: '<a href="#/mail">inbox</a>' })}
                    ${api.mod('Friend Requests', cool, { color: '#ff0066', right: String(world.incoming.length) })}
                    ${api.mod('Online Now', '<div class="friend-grid">' + online + '</div><div class="mt-1 text-[9px] text-[#777]">click a name or use the AIM tab. same people. different year of software.</div>', { color: '#39ff14' })}
                    ${viewersModule()}
                </div>
            </div>
        `, { sub: 'Monday, Jan 14, 2008 · signed in from Dayton, OH · mood: dramatic' });
        return { html: html, title: 'Home // MySpace', nav: 'dash' };
    }

    function pageEvents(route) {
        const id = route.path[1];
        if (id) return pageEventDetail(id);
        const mine = world.myEvents.map(function (e) { return eventCard(e, true); }).join('');
        const cards = EVENTS.map(function (e) { return eventCard(e, false); }).join('');
        const days = ['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18', 'Sat 19', 'Sun 20'];
        const cal = days.map(function (d) {
            const hits = EVENTS.filter(function (e) { return e.day === d; }).concat(world.myEvents.filter(function (e) { return e.day === d; }));
            return '<div class="cal-day"><div class="cal-label">' + d + '</div>' + (hits.map(function (e) {
                return '<a href="#/events/' + e.id + '">' + api.esc(e.title.split('(')[0].trim()) + '</a>';
            }).join('') || '<span class="text-[#444]">—</span>') + '</div>';
        }).join('');
        const html = api.pageWrap('Events', `
            ${api.mod('This Week in the Scene', '<div class="cal-grid">' + cal + '</div><div class="text-[9px] text-[#777] mt-1">the week of Jan 14, 2008. thursday is intentionally empty. even the scene rests.</div>', { color: '#00ffff' })}
            <div class="grid sm:grid-cols-2 gap-3">${mine}${cards}</div>
            ${api.mod('Post an Event', `
                <div class="grid sm:grid-cols-2 gap-1.5">
                    <input id="ev-title" class="forum-input" maxlength="80" placeholder="show name">
                    <input id="ev-when" class="forum-input" maxlength="60" placeholder="when (Fri Jan 25, 8pm)">
                    <input id="ev-where" class="forum-input" maxlength="60" placeholder="where">
                    <input id="ev-price" class="forum-input" maxlength="40" placeholder="cover ($5, or a can of food)">
                </div>
                <textarea id="ev-body" class="forum-textarea mt-1" placeholder="who is playing, what to bring, what not to do in the pit"></textarea>
                <button class="myspace-btn mt-1" onclick="postEvent()">Post Event</button>
                <span class="text-[9px] text-[#777] ml-1">posted as you · no take backs</span>
            `, { color: '#39ff14' })}
        `, { sub: 'shows, trades, bingo nights, and one warped tour that does not have a date yet' });
        return { html: html, title: 'Events // MySpace', nav: 'events' };
    }

    function eventCard(e, mine) {
        const map = goingList(e);
        const n = Object.keys(map).filter(function (id) { return map[id] === 'going'; }).length;
        return '<a class="event-card" href="#/events/' + e.id + '">' +
            '<div class="event-day">' + api.esc(e.day || 'Soon') + (e.tonight ? '<div class="blink text-[#ff0066]">TONIGHT</div>' : '') + '</div>' +
            '<div class="min-w-0"><div class="font-bold text-[11px] text-[#ffd0e3]">' + api.esc(e.title) + '</div>' +
            '<div class="text-[9px] text-[#888]">' + api.esc(e.when) + ' · ' + api.esc(e.where) + '</div>' +
            '<div class="text-[10px] mt-1 text-[#ccc]">' + n + ' going' + (mine ? ' · your event' : '') + '</div></div></a>';
    }

    function pageEventDetail(id) {
        const e = eventById(id);
        if (!e) return { html: api.pageWrap('Event', '<p class="text-[11px]">that flyer got rained on. <a href="#/events">back to events</a></p>'), title: 'Events', nav: 'events' };
        const host = person(e.host) || api.ME;
        const map = goingList(e);
        const html = api.pageWrap(api.esc(e.title), `
            <div class="forum-crumbs"><a href="#/events">Events</a> &raquo; ${api.esc(e.title)}</div>
            ${api.mod('Details', `
                <div class="text-[10px] text-[#888] mb-1">${api.esc(e.when)}${e.tonight ? ' · <span class="text-[#ff0066] font-bold">TONIGHT</span>' : ''}</div>
                <div class="detail-row"><b>Where:</b><span>${api.esc(e.where)}</span></div>
                <div class="detail-row"><b>Host:</b><span><a href="${e.host === 'me' ? '#/' : '#/friend/' + e.host}">${api.esc(host.screenName)}</a></span></div>
                <div class="detail-row"><b>Cover:</b><span>${api.esc(e.price || 'free')}</span></div>
                <p class="text-[10.5px] mt-2 whitespace-pre-line">${api.esc(e.blurb || '')}</p>
                ${rsvpButtons(e.id)}
            `, { color: '#ff6600' })}
            ${api.mod('Who\'s Going', '<div class="text-[10.5px]"><b class="text-[#39ff14]">Going:</b> ' + peopleChips(map, 'going') + '</div><div class="text-[10.5px] mt-1"><b class="text-[#00ffff]">Maybe:</b> ' + peopleChips(map, 'maybe') + '</div>', { color: '#39ff14' })}
            <div class="flex gap-3 text-[10px]"><a href="#/events">&laquo; all events</a><button class="forum-link" onclick="openCompose('${e.host === 'me' ? 'kait' : e.host}')">message the host</button></div>
        `);
        return { html: html, title: e.title + ' // Events', nav: 'events' };
    }

    function pageClassifieds(route) {
        const cat = (route.params.get('cat') || 'All');
        const cats = ['All', 'Music', 'Clothes', 'Kandi', 'Rides', 'Electronics'];
        const ads = world.myAds.concat(ADS).filter(function (a) {
            return cat === 'All' || a.cat === cat;
        });
        const filters = cats.map(function (c) {
            return '<a class="pill' + (c === cat ? ' pill-on' : '') + '" href="#/classifieds?cat=' + encodeURIComponent(c) + '">' + c + '</a>';
        }).join(' ');
        const cards = ads.map(function (a) {
            const seller = person(a.by) || api.ME;
            const mine = a.by === 'me';
            const hot = world.interested.indexOf(a.id) !== -1;
            return '<article class="ad-card"><div class="flex justify-between gap-2"><div class="font-bold text-[11px] text-[#ffd0e3]">' + api.esc(a.title) + '</div><div class="text-[#39ff14] font-bold flex-none">' + api.esc(a.price) + '</div></div>' +
                '<div class="text-[9px] text-[#888] mt-0.5">' + api.esc(a.cat) + ' · ' + api.esc(a.loc || '') + ' · ' + (mine ? 'you' : '<a href="#/friend/' + a.by + '">' + api.esc(seller.screenName) + '</a>') + '</div>' +
                '<p class="text-[10.5px] mt-1 text-[#ddd]">' + api.esc(a.body) + '</p>' +
                '<div class="mt-1.5 flex flex-wrap gap-1">' +
                (mine ? '<button class="myspace-btn" onclick="markAdSold(\'' + a.id + '\')">' + (a.sold ? 'Sold' : 'Mark sold') + '</button>' : '<button class="myspace-btn" onclick="interestAd(\'' + a.id + '\')">' + (hot ? '✔ They know' : 'I\'m interested') + '</button><button class="myspace-btn" onclick="openCompose(\'' + a.by + '\')">Message</button>') +
                '<button class="myspace-btn" onclick="showToast(\'Flagged. Tom has been notified. Tom is disappointed in everyone equally.\')">Flag</button></div></article>';
        }).join('');
        const html = api.pageWrap('Classifieds', `
            <div class="flex flex-wrap gap-1 mb-1">${filters}</div>
            <div class="grid sm:grid-cols-2 gap-3">${cards || '<div class="text-[10px] text-[#777]">nothing in that category. the scene is between purchases.</div>'}</div>
            ${api.mod('Post an Ad', `
                <div class="grid sm:grid-cols-2 gap-1.5">
                    <input id="ad-title" class="forum-input" maxlength="80" placeholder="what is it">
                    <input id="ad-price" class="forum-input" maxlength="20" placeholder="price ($10, or trade)">
                    <select id="ad-cat" class="forum-input">${cats.filter(function (c) { return c !== 'All'; }).map(function (c) { return '<option>' + c + '</option>'; }).join('')}</select>
                    <input id="ad-loc" class="forum-input" maxlength="40" placeholder="city" value="Dayton, OH">
                </div>
                <textarea id="ad-body" class="forum-textarea mt-1" placeholder="condition, meetup spot, whether you accept kandi as legal tender"></textarea>
                <button class="myspace-btn mt-1" onclick="postAd()">Post Ad</button>
            `, { color: '#ff6600', right: 'no lowballing' })}
        `, { sub: 'the parking-lot economy · local pickup · no shipping unless kayla is bored' });
        return { html: html, title: 'Classifieds // MySpace', nav: 'class' };
    }

    function pageVideos(route) {
        const current = VIDEOS.filter(function (v) { return v.id === (route.params.get('v') || 'bingo-demo'); })[0] || VIDEOS[0];
        const list = VIDEOS.map(function (v) {
            return '<button type="button" class="vid-row' + (v.id === current.id ? ' on' : '') + '" onclick="location.hash=\'#/videos?v=' + v.id + '\'"><div class="font-bold text-[10.5px]">' + api.esc(v.title) + '</div><div class="text-[9px] text-[#888]">' + api.esc(person(v.by) ? person(v.by).screenName : v.by) + ' · ' + v.len + ' · ' + v.views.toLocaleString() + ' views</div></button>';
        }).join('');
        const html = api.pageWrap('Videos', `
            <div class="vid-layout">
                <div>
                    <div class="vid-screen" id="vid-screen">
                        <div class="vid-scan"></div>
                        <div class="vid-poster" id="vid-poster">${api.emoPhoto(current.title, (person(current.by) || api.ME).palette, current.id)}</div>
                        <div class="vid-caption" id="vid-caption">${api.esc(current.title)}</div>
                    </div>
                    <div class="vid-bar"><div id="vid-progress" class="vid-progress"></div></div>
                    <div class="flex flex-wrap items-center gap-2 mt-1">
                        <button class="myspace-btn" onclick="playVideo('${current.id}')">▶ Play</button>
                        <button class="myspace-btn" onclick="stopVideo()">■ Stop</button>
                        <span class="text-[9px] text-[#777]" id="vid-status">${current.len} · ${current.views.toLocaleString()} views · 8-bit reconstruction, not the real song</span>
                    </div>
                    <div class="mt-2 text-[11px] font-bold text-white">${api.esc(current.title)}</div>
                    <div class="text-[10px] text-[#aaa]">by <a href="${current.by === 'me' ? '#/' : '#/friend/' + current.by}">${api.esc((person(current.by) || api.ME).screenName)}</a></div>
                    <p class="text-[10.5px] mt-1">${api.esc(current.blurb)}</p>
                </div>
                <div class="vid-list">${list}</div>
            </div>
        `, { sub: 'myspace videos · fan cams, tutorials, and one photocopier' });
        return { html: html, title: 'Videos // MySpace', nav: 'videos' };
    }

    function pageEdit() {
        const p = world.profile;
        const skins = Object.keys(SKINS).map(function (id) {
            const s = SKINS[id];
            return '<button type="button" class="skin-swatch' + (world.skin === id ? ' on' : '') + '" onclick="setSkin(\'' + id + '\')" style="--sw:' + s.head + ';--sb:' + s.bg + '"><span></span>' + api.esc(s.name) + '</button>';
        }).join('');
        const songs = SONGBOOK.map(function (s) {
            return '<option value="' + s.id + '"' + (s.id === world.songId ? ' selected' : '') + '>' + api.esc(s.artist + ' — ' + s.title) + '</option>';
        }).join('');
        const top = world.top8.map(function (id, i) {
            const f = person(id);
            if (!f) return '';
            return '<div class="top8-row"><span class="text-[#888] w-4">' + (i + 1) + '</span><a href="#/friend/' + id + '" class="flex-1 truncate">' + api.esc(f.screenName) + '</a>' +
                '<button class="myspace-btn" onclick="moveTop8(' + i + ',-1)">↑</button>' +
                '<button class="myspace-btn" onclick="moveTop8(' + i + ',1)">↓</button>' +
                '<button class="myspace-btn" onclick="removeTop8(' + i + ')">✕</button></div>';
        }).join('');
        const addable = api.FRIENDS.filter(function (f) { return world.top8.indexOf(f.id) === -1 && !isBlocked(f.id); }).map(function (f) {
            return '<option value="' + f.id + '">' + api.esc(f.screenName) + '</option>';
        }).join('');
        const blocked = world.blocked.map(function (id) {
            const f = person(id);
            return f ? '<div class="text-[10px] flex justify-between gap-2 py-0.5"><span>' + api.esc(f.screenName) + '</span><button class="forum-link" onclick="toggleBlock(\'' + id + '\')">unblock</button></div>' : '';
        }).join('') || '<div class="text-[10px] text-[#666]">nobody blocked. growth.</div>';
        const moods = MOOD_LIST.map(function (m) {
            return '<option' + (m === world.mood ? ' selected' : '') + '>' + api.esc(m) + '</option>';
        }).join('');
        const html = api.pageWrap('Edit Profile', `
            <form id="edit-form" onsubmit="return saveProfile(event)">
                ${api.mod('Headline & Mood', `
                    <label class="edit-label">Headline</label>
                    <input name="headline" class="forum-input" maxlength="90" value="${api.esc(p.headline)}">
                    <label class="edit-label">Mood</label>
                    <select name="mood" class="forum-input">${moods}</select>
                    <label class="edit-label">Status</label>
                    <select name="status" class="forum-input">${['Single', 'In a Relationship', 'Sworn Off Dating', 'It\'s Complicated'].map(function (s) {
                        return '<option' + (s === p.status ? ' selected' : '') + '>' + s + '</option>';
                    }).join('')}</select>
                    <label class="edit-label">Here for</label>
                    <select name="hereFor" class="forum-input">${['Friends', 'Networking', 'Dating', 'Serious Relationships'].map(function (s) {
                        return '<option' + (s === p.hereFor ? ' selected' : '') + '>' + s + '</option>';
                    }).join('')}</select>
                    <label class="edit-label">Away message (AIM)</label>
                    <input name="away" class="forum-input" maxlength="80" value="${api.esc(world.away)}">
                `)}
                ${api.mod('About Me', `
                    <label class="edit-label">About me</label>
                    <textarea name="aboutMe" class="forum-textarea" style="min-height:120px">${api.esc(p.aboutMe)}</textarea>
                    <label class="edit-label">Who I'd like to meet</label>
                    <textarea name="want" class="forum-textarea">${api.esc(p.want)}</textarea>
                    <div class="text-[9px] text-[#777] mt-1">HTML is off. the marquee tag had a good run.</div>
                `, { color: '#9d00ff', text: '#fff' })}
                ${api.mod('Interests', `
                    ${['general', 'music', 'movies', 'tv', 'books', 'heroes'].map(function (k) {
                        const label = { general: 'General', music: 'Music', movies: 'Movies', tv: 'Television', books: 'Books', heroes: 'Heroes' }[k];
                        return '<label class="edit-label">' + label + '</label><input name="' + k + '" class="forum-input" value="' + api.esc(p[k] || '') + '">';
                    }).join('')}
                `, { color: '#ff6600' })}
                ${api.mod('Top 8', top + '<div class="flex gap-1 mt-2"><select id="top8-add" class="forum-input">' + addable + '</select><button type="button" class="myspace-btn" onclick="addTop8FromSelect()">Add</button></div><div class="text-[9px] text-[#777] mt-1">8 spots. if you add a 9th, someone falls off, and they will know.</div>', { right: 'the real ranking' })}
                ${api.mod('Profile Song', '<select name="songId" class="forum-input" onchange="previewSongId(this.value)">' + songs + '</select><div class="text-[9px] text-[#777] mt-1">8-bit reconstructions. not the real songs. the real songs are on a CD in a car that may not start.</div>', { color: '#39ff14' })}
                ${api.mod('Layout', '<div class="skin-grid">' + skins + '</div><label class="edit-label">Background (the other editor’s skins)</label><select name="sceneLayout" class="forum-input"><option value="classic"' + (((window.MSWorld && window.MSWorld.layout) || world.sceneLayout || 'classic') === 'classic' ? ' selected' : '') + '>Classic pink dots</option><option value="neon"' + (((window.MSWorld && window.MSWorld.layout) || world.sceneLayout) === 'neon' ? ' selected' : '') + '>Midnight stripes</option><option value="blue"' + (((window.MSWorld && window.MSWorld.layout) || world.sceneLayout) === 'blue' ? ' selected' : '') + '>Electric blue</option></select><label class="flex items-center gap-2 mt-2 text-[10px]"><input type="checkbox" name="glitter" ' + (world.glitter ? 'checked' : '') + ' class="accent-[#ff0066]"> glitter cursor (your computer will remember this and so will your friends)</label>', { color: '#00ffff', right: 'customize' })}
                ${api.mod('Blocked', blocked, { right: world.blocked.length + '' })}
                <div class="flex gap-2 items-center">
                    <button class="myspace-btn" style="background:#39ff14;color:#000;font-weight:bold;" type="submit">Save Profile</button>
                    <a href="#/" class="text-[10px]">cancel</a>
                    <span class="text-[9px] text-[#777]">saves 4ever (or til u get bored of it)</span>
                </div>
            </form>
        `, { sub: 'the edit profile page. treat it with the seriousness it deserves, which is a lot.' });
        return { html: html, title: 'Edit Profile // MySpace', nav: 'edit' };
    }

    function pageRequests() {
        const incoming = world.incoming.map(function (id) {
            const p = person(id);
            if (!p) return '';
            return '<article class="req-card"><a href="#/friend/' + id + '" class="w-14 h-14 border border-[#ff0066] block overflow-hidden flex-none">' + api.emoAvatar(p.avatar) + '</a><div class="min-w-0 flex-1"><a href="#/friend/' + id + '" class="font-bold">' + api.esc(p.screenName) + '</a><div class="text-[9px] text-[#888]">' + api.esc(p.name) + ' · ' + api.esc(p.city) + ', ' + api.esc(p.state) + '</div><div class="text-[10.5px] mt-1">“' + api.esc(p.headline) + '”</div><div class="mt-1.5 flex gap-1"><button class="myspace-btn" onclick="acceptRequest(\'' + id + '\')">Accept</button><button class="myspace-btn" onclick="denyRequest(\'' + id + '\')">Deny</button><button class="myspace-btn" onclick="openCompose(\'' + id + '\')">Message</button></div></div></article>';
        }).join('') || '<div class="text-[10.5px] text-[#888] py-3 text-center">no requests. kait is going to be disappointed. she was watching this page.</div>';
        const sentIds = Array.from(api.state.requests);
        const sent = sentIds.map(function (id) {
            const p = person(id);
            if (!p) return '';
            return '<div class="update-row"><a href="#/friend/' + id + '">' + api.esc(p.screenName) + '</a><span class="text-[9px] text-[#777]">pending since you clicked the button</span><button class="forum-link" onclick="addFriend(\'' + id + '\')">withdraw</button></div>';
        }).join('') || '<div class="text-[10px] text-[#666]">you have not sent any new requests this session.</div>';
        const html = api.pageWrap('Friend Requests', `
            ${api.mod('Incoming (' + world.incoming.length + ')', incoming, { color: '#ff0066' })}
            ${api.mod('Sent', sent, { color: '#39ff14' })}
        `, { sub: 'accepting someone puts them on browse, in your count, and one comment closer to the top 8' });
        return { html: html, title: 'Friend Requests // MySpace', nav: 'requests' };
    }

    function pageFavorites() {
        const ids = world.favorites.filter(function (id) { return person(id) && !isBlocked(id); });
        const cards = ids.map(function (id) {
            const f = person(id);
            return '<div class="mod"><div class="mod-body text-center"><a href="#/friend/' + id + '" class="hero-avatar med mx-auto block">' + api.emoAvatar(f.avatar) + '</a><div class="mt-1"><a href="#/friend/' + id + '" class="font-bold">' + api.esc(f.screenName) + '</a></div><div class="text-[9px] text-[#888]">' + api.esc(f.headline) + '</div><button class="myspace-btn mt-1" onclick="toggleFavorite(\'' + id + '\')">Remove</button></div></div>';
        }).join('') || '<div class="text-[10px] text-[#777]">no favorites yet. the star button on a profile is right there. it is shaped like a star.</div>';
        const html = api.pageWrap('Favorites', '<div class="grid grid-cols-2 sm:grid-cols-3 gap-3">' + cards + '</div>', { sub: 'people you starred. separate from the top 8, which is good, because the top 8 is a war.' });
        return { html: html, title: 'Favorites // MySpace', nav: 'favorites' };
    }

    function pageSchools(route) {
        const id = route.path[1];
        if (id) {
            const school = SCHOOLS.filter(function (s) { return s.id === id; })[0];
            if (!school) return { html: api.pageWrap('Schools', '<p>that school is not in the network. <a href="#/schools">all schools</a></p>'), title: 'Schools', nav: 'schools' };
            const members = school.members.map(function (mid) {
                const p = person(mid);
                if (!p) return '';
                return '<a class="update-row" href="' + (mid === 'me' ? '#/' : '#/friend/' + mid) + '"><span class="w-8 h-8 border border-[#39ff14] block overflow-hidden flex-none">' + api.emoAvatar(p.avatar) + '</span><span><b>' + api.esc(p.screenName) + '</b><br><span class="text-[9px] text-[#888]">' + api.esc(p.name) + '</span></span></a>';
            }).join('');
            return {
                html: api.pageWrap(api.esc(school.name), api.mod(school.year, '<div class="text-[10px] text-[#aaa] mb-2">' + api.esc(school.loc) + '</div><p class="text-[10.5px] mb-2">' + api.esc(school.note) + '</p>' + members, { color: '#6699ff', text: '#fff' }) + '<a href="#/schools" class="text-[10px]">&laquo; all schools</a>'),
                title: school.name + ' // Schools',
                nav: 'schools'
            };
        }
        const cards = SCHOOLS.map(function (s) {
            return '<a class="school-card" href="#/schools/' + s.id + '"><div class="font-bold">' + api.esc(s.name) + '</div><div class="text-[9px] text-[#888]">' + api.esc(s.loc) + ' · ' + api.esc(s.year) + ' · ' + s.members.length + ' in your network</div></a>';
        }).join('');
        return {
            html: api.pageWrap('Schools', '<div class="grid sm:grid-cols-2 gap-2">' + cards + '</div>', { sub: 'class of 2008 through 2010 · the network is small because the friends are real (to me)' }),
            title: 'Schools // MySpace',
            nav: 'schools'
        };
    }

    function pageFaq() {
        const items = FAQ.map(function (pair) {
            return '<details class="faq-item"><summary>' + api.esc(pair[0]) + '</summary><p>' + api.esc(pair[1]) + '</p></details>';
        }).join('');
        return { html: api.pageWrap('FAQ', api.mod('Frequently Asked, Frequently Dramatic', items)), title: 'FAQ // MySpace', nav: 'faq' };
    }

    function pageTerms() {
        const html = api.pageWrap('Terms', api.mod('Terms of Use · nobody has ever read this', `
            <p class="mb-2">By clicking around you agree that the top 8 is serious, autoplay is a lifestyle, and Tom is allowed to be disappointed in you.</p>
            <p class="mb-2">If you move someone out of your top 8, you must act like nothing happened. If they ask, you say "it glitched." It did not glitch.</p>
            <p class="mb-2">You agree to say you liked the band before they got big. The burden of proof is one faded t-shirt.</p>
            <p>Nickelback may be listened to in private, with headphones, and only by Kayla's brother.</p>
        `));
        return { html: html, title: 'Terms // MySpace', nav: 'terms' };
    }

    function pagePrivacy() {
        const html = api.pageWrap('Privacy', api.mod('Privacy · my mom is standing right behind me', `
            <p class="mb-2">Your secrets are safe here, unless you put them in your away message, in which case that was the point.</p>
            <p class="mb-2">Your blog is set to private. Riley has read it. Riley has always read it.</p>
            <p class="mb-2">We collect the following: song lyrics, mirror pics, and grudges.</p>
            <p>If a parent enters the room, type "POS" and switch to the homework tab. The homework tab is Neopets.</p>
        `, { color: '#00ffff' }));
        return { html: html, title: 'Privacy // MySpace', nav: 'privacy' };
    }

    function pageSafety() {
        const html = api.pageWrap('Safety Tips', api.mod('Safety Tips · for the scene', `
            <ul class="link-list">
                <li>Never straighten your bangs while talking on the phone. Blake has a scar shaped like Ohio.</li>
                <li>Do not cry in liquid eyeliner. Use pencil. We are not animals.</li>
                <li>If you fall in the pit, someone will pick you up. If you lose a shoe in the pit, it lives there now.</li>
                <li>Do not download Helena_REAL_FULL.mp3.exe. Ethan did. His computer speaks Portuguese now.</li>
                <li>Skinny jeans: sit down slowly. Have an exit plan.</li>
                <li>Never let anyone "fix your layout." You will wake up with a Hoobastank song and a cursor that is a bat.</li>
            </ul>
        `, { color: '#ff6600' }));
        return { html: html, title: 'Safety Tips // MySpace', nav: 'safety' };
    }

    function soonPage(name) {
        const n = String(name || '');
        if (n.indexOf('HOT TOPIC') !== -1) {
            return api.pageWrap('Hot Topic', api.mod('Studded belts 2 for $20', '<p>Eyeliner is sold separately, which is a lie, it is right there, please buy it so Sebastian\'s shift ends on a good number.</p><p class="mt-2 text-[10px] text-[#888]">This ad does not leave the page. There is no store. There is a belt in the classifieds if you actually want the bit.</p><a href="#/classifieds?cat=Clothes">browse clothes &raquo;</a>', { color: '#ff6600' }));
        }
        if (n.indexOf('iPOD') !== -1 || n.indexOf('IPOD') !== -1) {
            return api.pageWrap('Free iPod Nano', api.mod('You will not win', '<p>Answer 3 questions. There is no prize. The pink nano in the classifieds is $60 and has glitter in the case that will not come out. That is the honest version of this ad.</p><a href="#/classifieds?cat=Electronics">the actual nano &raquo;</a>'));
        }
        if (n.indexOf('MONSTER') !== -1) {
            return api.pageWrap('Monster Energy', api.mod('Unleash the beast', '<p>3 cans before math is a personality. 4 cans is a medical event. This ad is a joke from 2008 and not a store.</p><a href="#/">&laquo; back to the bingo, which does not require caffeine and yet</a>', { color: '#39ff14' }));
        }
        return '';
    }

    function searchExtra(query) {
        if (!query) return '';
        const q = query.toLowerCase();
        const events = EVENTS.filter(function (e) {
            return (e.title + e.where + e.blurb).toLowerCase().indexOf(q) !== -1;
        });
        const ads = ADS.concat(world.myAds).filter(function (a) {
            return (a.title + a.body + a.cat).toLowerCase().indexOf(q) !== -1;
        });
        const blogs = world.extraBlogs.concat(api.BLOG).filter(function (b) {
            return (b.title + b.body).toLowerCase().indexOf(q) !== -1;
        });
        function block(title, rows) {
            if (!rows.length) return '';
            return api.mod(title, rows.join(''), { color: '#ff6600' });
        }
        return block('Events', events.map(function (e) {
            return '<div class="py-1 border-b border-[#1c1c1c]"><a href="#/events/' + e.id + '" class="font-bold">' + api.esc(e.title) + '</a><div class="text-[9px] text-[#888]">' + api.esc(e.when) + '</div></div>';
        })) + block('Classifieds', ads.map(function (a) {
            return '<div class="py-1 border-b border-[#1c1c1c]"><a href="#/classifieds" class="font-bold">' + api.esc(a.title) + '</a> <span class="text-[#39ff14]">' + api.esc(a.price) + '</span></div>';
        })) + block('Blogs', blogs.slice(0, 4).map(function (b) {
            return '<div class="py-1 border-b border-[#1c1c1c]"><a href="#/blog" class="font-bold">' + api.esc(b.title) + '</a></div>';
        }));
    }

    function groupById(id) {
        return api.GROUPS.filter(function (g) { return g.id === id; })[0] || null;
    }

    function groupPage(id) {
        const g = groupById(id);
        if (!g) return api.pageWrap('Groups', '<p>that group deleted itself in a fight. <a href="#/groups">all groups</a></p>', { sub: '404, scene edition' });
        const joined = world.joinedGroups.indexOf(g.id) !== -1;
        const members = [api.ME].concat(api.FRIENDS).filter(function (p) {
            return (p.groups || []).indexOf(g.name) !== -1;
        });
        const posts = (world.groupPosts[g.id] || []).concat(GROUP_SEEDS[g.id] || []);
        const postHtml = posts.map(function (p) {
            const who = person(p.by) || api.ME;
            return '<div class="comment"><a href="' + (p.by === 'me' ? '#/' : '#/friend/' + p.by) + '" class="av">' + api.emoAvatar(who.avatar) + '</a><div><a class="from" href="' + (p.by === 'me' ? '#/' : '#/friend/' + p.by) + '">' + api.esc(who.screenName) + '</a><p>' + api.esc(p.text) + '</p></div></div>';
        }).join('');
        const memberHtml = members.map(function (p) {
            return api.friendTile(p.id);
        }).join('') || '<div class="text-[10px] text-[#777]">no members in your network yet.</div>';
        return api.pageWrap(g.name, `
            <div class="forum-crumbs"><a href="#/groups">Groups</a> &raquo; ${api.esc(g.name)}</div>
            ${api.mod(g.emoji + ' ' + api.esc(g.name), `
                <p class="text-[10.5px] mb-2">${api.esc(g.desc)}</p>
                <div class="text-[9px] text-[#888] mb-2">${g.members.toLocaleString()} members on the real-sized internet · ${members.length} in your network</div>
                <button class="myspace-btn" onclick="joinGroup('${g.id}')">${joined ? '✔ Joined — click to leave' : 'Join Group'}</button>
            `, { color: '#9d00ff', text: '#fff' })}
            ${api.mod('In Your Network', '<div class="friend-grid">' + memberHtml + '</div>')}
            ${api.mod('Group Bulletin', postHtml + `
                <div class="mt-2 border-t border-[#222] pt-2">
                    <textarea id="group-post-${g.id}" rows="2" class="forum-textarea" placeholder="post to the group. they will all see it. that is the point and the problem."></textarea>
                    <button class="myspace-btn mt-1" onclick="postGroup('${g.id}')">Post</button>
                </div>
            `, { right: posts.length + ' posts' })}
        `, { sub: joined ? 'you are in this group' : 'you are lurking. lurking is allowed. joining is louder.' });
    }

    function blogComposer() {
        return api.mod('New Blog Post', `
            <input id="blog-title" class="forum-input" maxlength="80" placeholder="title (surveys, feelings, both)">
            <textarea id="blog-body" class="forum-textarea mt-1" placeholder="say it here so you do not have to say it out loud"></textarea>
            <button class="myspace-btn mt-1" onclick="postBlog()">Post Blog</button>
        `, { color: '#ff0066' });
    }

    function bulletinComposer() {
        return api.mod('Post a Bulletin', `
            <input id="bull-title" class="forum-input" maxlength="80" placeholder="PC4PC, a survey, a warning, a ride">
            <textarea id="bull-body" class="forum-textarea mt-1" placeholder="this goes to all your friends. they will have opinions."></textarea>
            <button class="myspace-btn mt-1" onclick="postBulletin()">Post Bulletin</button>
        `, { color: '#ff6600' });
    }

    function extraBlogPosts() { return world.extraBlogs; }
    function extraBulletins() { return world.extraBulletins; }

    function blogComments(post) {
        const list = (world.blogComments && world.blogComments[post.id]) || [];
        const rows = list.map(function (c) {
            const who = person(c.by) || api.ME;
            return '<div class="text-[10px] border-t border-[#222] pt-1 mt-1"><b class="text-[#39ff14]">' + api.esc(who.screenName) + '</b> ' + api.esc(c.text) + '</div>';
        }).join('');
        return '<div class="mt-2 text-[9px] text-[#777]">' + list.length + ' comments · filed under feelings</div>' + rows +
            '<div class="flex gap-1 mt-1"><input id="bc-' + post.id + '" class="forum-input" placeholder="comment" maxlength="180"><button class="myspace-btn" onclick="commentBlog(\'' + post.id + '\')">Post</button></div>';
    }

    function bulletinActions(b) {
        return '<div class="mt-2 flex gap-1"><button class="myspace-btn" onclick="repostBulletin(\'' + b.id + '\')">repost</button><button class="myspace-btn" onclick="openCompose(\'' + b.by + '\')">reply</button></div>';
    }

    function mailHidden(m) { return world.deletedMail.indexOf(m.id) !== -1; }
    function mailUnread(m) { return !!m.unread && !mailHidden(m); }

    function markMailRead(id) {
        const m = api.MAIL.filter(function (x) { return x.id === id; })[0];
        if (m) m.unread = false;
        flagMail(id, false);
        syncChrome();
        save();
    }

    /* ----- chats ----- */
    function chatLog(id) {
        if (!world.chats[id] || !world.chats[id].length) {
            const old = CHAT_LOGS[id] || [];
            world.chats[id] = old.map(function (line) {
                return { from: line[0] === 'me' ? 'me' : id, text: line[1], when: 'last night' };
            });
            if (old.length) world.chats[id].push({ from: 'log', text: '--- last night, 1:14 AM ---', when: 'last night' });
        }
        return world.chats[id];
    }

    // Skip anything they said recently so nobody repeats their one good joke
    function pickFresh(id, list) {
        const recent = chatLog(id).slice(-12).map(function (m) { return m.text; });
        const fresh = list.filter(function (line) { return recent.indexOf(line) === -1; });
        return pick(fresh.length ? fresh : list);
    }

    function smallTalk(id) {
        return pickFresh(id, (BRAIN[id] && BRAIN[id].default) || GENERIC.default);
    }

    // Everything chat-engine.js needs to know to answer as this buddy
    function chatTurn(id, text) {
        const top = (api.ME && api.ME.top8) || [];
        const song = songById(world.songId);
        const board = api.board ? api.board() : {};
        const now = new Date();
        if (!world.chatMem[id]) world.chatMem[id] = {};
        return {
            id: id, text: text, mem: world.chatMem[id], person: person(id), bank: BRAIN[id], shared: GENERIC, gossip: world.gossip,
            friends: api.FRIENDS.concat({ id: 'rippy', name: 'Rippy', screenName: 'XxxRippyRazorXxx' }),
            ctx: {
                name: api.ME.name.split(' ')[0].toLowerCase(), hour: now.getHours(), hourLabel: timeLabel(),
                myRank: top.indexOf(id) + 1, bingos: board.bingos, marks: board.marks, song: song && song.title
            }
        };
    }

    function replyFor(id, text) {
        const p = person(id);
        if (p && !p.online && window.MSChat.topicOf(text) !== 'doom') {
            // Everyone's away message is a lie: IM them again and they answer
            const last = chatLog(id).filter(function (m) { return m.from === id; }).pop();
            const caught = (world.chatMem[id] && world.chatMem[id].turns) || (last && last.text.indexOf('auto-reply: ') === 0);
            if (!caught) {
                // They still read it, so it comes up when they get back
                if (window.MSChat.topicOf(text) !== 'hello') {
                    const turn = chatTurn(id, text);
                    window.MSChat.reply(turn);
                    turn.mem.asked = '';
                    turn.mem.idle = true;
                }
                return 'auto-reply: ' + pickFresh(id, AWAY[id] || AWAY.generic);
            }
        }
        return window.MSChat.reply(chatTurn(id, text));
    }

    function appendChat(id, from, text) {
        chatLog(id).push({ from: from, text: text, when: timeLabel() });
        if (chatLog(id).length > 80) world.chats[id] = chatLog(id).slice(-80);
        paintChat(id);
        save();
    }

    function paintChat(id) {
        const log = $('aim-log-' + id);
        if (!log) return;
        const p = person(id);
        log.innerHTML = chatLog(id).map(function (m) {
            if (m.from === 'log') return '<div class="aim-msg typing">' + api.esc(m.text) + '</div>';
            const who = m.from === 'me' ? 'you' : (p ? p.screenName : id);
            const cls = m.from === 'me' ? 'me' : 'them';
            return '<div class="aim-msg ' + cls + '"><b>' + api.esc(who) + ':</b> ' + api.esc(m.text) + '</div>';
        }).join('') + (log.dataset.typing ? '<div class="aim-msg typing">' + api.esc(p ? p.screenName : '') + ' is typing...</div>' : '');
        log.scrollTop = log.scrollHeight;
    }

    function openChatWindow(id) {
        const p = person(id);
        if (!p || isBlocked(id)) {
            showToast('Cannot open a chat. Blocked, or they do not exist, which in 2008 was the same dialog box.');
            return;
        }
        world.unreadChats[id] = 0;
        const host = $('aim-windows');
        if (!host) return;
        let win = $('aim-win-' + id);
        if (!win) {
            win = document.createElement('section');
            win.id = 'aim-win-' + id;
            win.className = 'aim-win';
            win.innerHTML =
                '<div class="aim-win-head"><span class="truncate">' + api.esc(p.screenName) + '</span><span class="aim-win-btns"><button type="button" aria-label="Close chat" onclick="closeAimChat(\'' + id + '\')">✕</button></span></div>' +
                '<div class="aim-log" id="aim-log-' + id + '"></div>' +
                '<form class="aim-form" onsubmit="return sendAim(event, \'' + id + '\')"><input id="aim-input-' + id + '" maxlength="240" autocomplete="off" enterkeyhint="send" placeholder="' + (isPhone() ? 'say something...' : 'type + enter') + '" aria-label="Message ' + api.esc(p.screenName) + '"><button type="submit" class="myspace-btn m-only">Send</button></form>';
            host.appendChild(win);
        }
        win.classList.remove('hidden');
        paintChat(id);
        const input = $('aim-input-' + id);
        if (input && !isPhone()) input.focus(); // the keyboard would cover what they just said
        syncChrome();
        const open = world.openChats.filter(function (x) { return x !== id; });
        open.push(id);
        while (open.length > (isPhone() ? 1 : 2)) {
            const old = open.shift();
            const oldWin = $('aim-win-' + old);
            if (oldWin) oldWin.classList.add('hidden');
        }
        world.openChats = open;
    }

    function deliverReply(id, userText) {
        const win = $('aim-win-' + id);
        const log = $('aim-log-' + id);
        if (log) log.dataset.typing = '1';
        paintChat(id);
        const delay = 700 + Math.floor(Math.random() * 1600);
        setTimeout(function () {
            if (log) delete log.dataset.typing;
            const line = replyFor(id, userText);
            appendChat(id, id, line);
            if (!win || win.classList.contains('hidden')) {
                world.unreadChats[id] = (world.unreadChats[id] || 0) + 1;
                beep(880, 0.05, 'sine');
                setTimeout(function () { beep(660, 0.08, 'sine'); }, 90);
            } else {
                beep(720, 0.04, 'sine');
            }
            paintBuddies();
            syncChrome();
            // Now and then they think of one more thing about whatever you were just discussing
            if (Math.random() < 0.18 && !/\?\W*$/.test(line)) {
                setTimeout(function () {
                    const more = window.MSChat.followUp(chatTurn(id, ''));
                    if (!more) return;
                    appendChat(id, id, more);
                    if (!win || win.classList.contains('hidden')) world.unreadChats[id] = (world.unreadChats[id] || 0) + 1;
                    syncChrome();
                }, 900 + Math.random() * 1200);
            }
        }, delay);
    }

    function initiateChat(id, text) {
        if (world.aimStatus === 'invisible') return;
        if (isBlocked(id)) return;
        const p = person(id);
        if (!p) return;
        appendChat(id, id, text);
        const win = $('aim-win-' + id);
        if (!win || win.classList.contains('hidden')) {
            world.unreadChats[id] = (world.unreadChats[id] || 0) + 1;
            beep(880, 0.05, 'sine');
            setTimeout(function () { beep(660, 0.08, 'sine'); }, 90);
            if (simCount < 3) showToast('AIM: ' + p.screenName + ' wants to talk');
        } else {
            paintChat(id);
        }
        notify(p.screenName + ' IM\'d you', '#/friend/' + id);
        paintBuddies();
    }

    /* ----- live sim ----- */
    function scheduleSim() {
        clearTimeout(simTimer);
        if (simCount >= 10) return;
        const wait = 28000 + Math.random() * 32000;
        simTimer = setTimeout(runSim, wait);
    }

    function runSim() {
        if (document.hidden) { scheduleSim(); return; } // don't spend the drama on an empty room
        simCount += 1;
        const pool = onlineFriends().filter(function (f) { return f.id !== 'tom'; });
        const f = pick(pool.length ? pool : onlineFriends());
        if (!f) { scheduleSim(); return; }
        const roll = Math.random();
        if (roll < 0.34) {
            const line = pick(LIVE_COMMENTS[f.id] || LIVE_COMMENTS.kait);
            if (!api.state.extraComments[api.ME.id]) api.state.extraComments[api.ME.id] = [];
            const c = { id: 'live' + Date.now(), at: Date.now(), by: f.id, date: 'Posted Just Now', text: line };
            api.state.extraComments[api.ME.id].unshift(c);
            world.viewCount += 1;
            world.impact -= Math.floor(Math.random() * 40);
            logActivity(f.id, 'commented on your profile', '#/');
            notify(f.screenName + ' commented on your profile', '#/');
            const wall = $('comments-wall');
            if (wall && api.commentRow) {
                wall.insertAdjacentHTML('afterbegin', api.commentRow(c, 'me'));
                const count = $('comment-count');
                if (count) count.textContent = String(api.wallComments(api.ME).length);
            }
            showToast(f.screenName + ' signed your wall');
        } else if (roll < 0.58) {
            world.visitors.unshift({ by: f.id, when: 'Just now' });
            world.viewCount += 1;
            logActivity(f.id, 'viewed your profile', '#/');
            const pv = $('profile-views');
            if (pv) pv.textContent = world.viewCount.toLocaleString();
            if (api.ME) api.ME.views = world.viewCount.toLocaleString();
        } else if (roll < 0.8 && world.aimStatus !== 'invisible') {
            initiateChat(f.id, (Math.random() < 0.6 && window.MSChat.followUp(chatTurn(f.id, ''), true)) || smallTalk(f.id));
        } else {
            const ev = pick(EVENTS);
            if (ev) {
                if (!world.npcRsvp[ev.id]) world.npcRsvp[ev.id] = {};
                world.npcRsvp[ev.id][f.id] = Math.random() < 0.7 ? 'going' : 'maybe';
                logActivity(f.id, 'RSVP\'d to ' + ev.title.split('(')[0].trim(), '#/events/' + ev.id);
            }
        }
        save();
        scheduleSim();
    }

    const visitPing = {};
    function onVisit(id) {
        if (!id || id === 'me') return;
        world.impact -= 1;
        const now = Date.now();
        if (visitPing[id] && now - visitPing[id] < 20000) return;
        visitPing[id] = now;
        const p = person(id);
        if (!p || isBlocked(id)) return;
        if (p.online && world.aimStatus !== 'invisible' && Math.random() < 0.45 && simCount < 8) {
            const delay = 2500 + Math.random() * 4000;
            setTimeout(function () {
                if (isBlocked(id)) return;
                initiateChat(id, pickFresh(id, id === 'tom' ? BRAIN.tom.default : [
                    'u just viewed my profile. i felt it. like a hand on a cold window </3 xD',
                    'omg were u on my page. did u hear my song. did u hear the PAIN xD',
                    'saw u on my profile!! did u read the whole about me. even the part in white text on a white background. that part was 4 u',
                    'u viewed my page and didnt leave a comment. its fine. i only refreshed 11 times. its FINE </3 xD'
                ]));
            }, delay);
        }
        setTimeout(function () {
            if (Math.random() > 0.55) return;
            world.visitors.unshift({ by: id, when: 'Just now · viewed you back' });
            world.viewCount += 1;
            if (world.visitors.length > 24) world.visitors.length = 24;
            const pv = $('profile-views');
            if (pv) pv.textContent = world.viewCount.toLocaleString();
            save();
        }, 4000 + Math.random() * 5000);
    }

    function setupSplash() {
        const splash = $('splash');
        if (!splash || !splash.classList.contains('open')) {
            startSimIfNeeded();
            return;
        }
        const fill = $('dial-fill');
        if (fill) {
            requestAnimationFrame(function () { fill.style.width = '100%'; });
        }
        setTimeout(function () {
            const dial = $('splash-dial');
            const login = $('splash-login');
            if (dial) dial.classList.add('hidden');
            if (login) login.classList.remove('hidden');
            const stats = $('splash-stats');
            if (stats) {
                stats.innerHTML = unreadMailCount() + ' new messages · ' + world.incoming.length + ' friend requests · ' + onlineFriends().length + ' buddies online';
            }
        }, 1400);
    }

    function startSimIfNeeded() {
        if (simTimer) return;
        scheduleSim();
    }

    function tickClock() {
        const el = $('ms-clock');
        if (!el) return;
        let clock = '';
        try { clock = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch (err) { clock = ''; }
        el.textContent = 'Mon Jan 14, 2008' + (clock ? ' · ' + clock : '');
    }

    function onGlitterMove(e) {
        if (!world || !world.glitter || glitterNodes > 28) return;
        if (Math.random() > 0.55) return;
        const s = document.createElement('span');
        s.className = 'glitter-bit';
        s.textContent = ['★', '✦', '+', '♥'][Math.floor(Math.random() * 4)];
        s.style.left = e.clientX + 'px';
        s.style.top = e.clientY + 'px';
        s.style.color = ['#ff0066', '#39ff14', '#00ffff', '#fff'][Math.floor(Math.random() * 4)];
        document.body.appendChild(s);
        glitterNodes++;
        setTimeout(function () { s.remove(); glitterNodes--; }, 700);
    }

    function wrapGlobals() {
        const origThread = window.postForumThread;
        if (origThread) {
            window.postForumThread = function (boardId) {
                origThread(boardId);
                captureForum();
                save();
            };
        }
        const origReply = window.postForumReply;
        if (origReply) {
            window.postForumReply = function (threadId) {
                let thread = null;
                if (api.FORUM_BOARDS) {
                    api.FORUM_BOARDS.forEach(function (b) {
                        b.threads.forEach(function (t) { if (t.id === threadId) thread = t; });
                    });
                }
                const before = thread ? thread.posts.length : 0;
                origReply(threadId);
                if (thread && thread.posts.length > before) {
                    const p = thread.posts[thread.posts.length - 1];
                    p._user = true;
                    p.stamp = Date.now();
                    captureForum();
                    save();
                }
            };
        }
        const origCompose = window.sendCompose;
        if (origCompose) {
            window.sendCompose = function () {
                origCompose();
                save();
            };
        }
        const origSign = window.signWall;
        if (origSign) {
            window.signWall = function (id) {
                origSign(id);
                world.impact -= 3;
                logActivity('me', 'signed ' + (id === 'me' ? 'their own wall' : 'a wall'), id === 'me' ? '#/' : '#/friend/' + id);
                save();
            };
        }
        window.toggleThemeColor = function () {
            let i = MOOD_LIST.indexOf(world.mood);
            if (i < 0) i = 0;
            i = (i + 1) % MOOD_LIST.length;
            world.mood = MOOD_LIST[i];
            window.moodIndex = i;
            window.MOODS = MOOD_LIST.slice();
            if (window.MSWorld) window.MSWorld.mood = world.mood;
            const el = $('current-mood');
            if (el) el.textContent = world.mood;
            beep(600, 0.06, 'sine');
            save();
            if (typeof window.saveWorld === 'function') window.saveWorld();
        };
    }

    /* ----- pages registry (filled in init, before first render) ----- */
    const pages = {};

    window.MSX = {
        pages: pages,
        init: function (nextApi) {
            if (booted) return;
            booted = true;
            api = nextApi;
            load();
            ensureStrangers();
            applySavedSocial();
            applyProfile();
            replayForum();
            wrapGlobals();

            pages.dash = pageDash;
            pages.events = pageEvents;
            pages.classifieds = pageClassifieds;
            pages.videos = pageVideos;
            pages.edit = pageEdit;
            pages.requests = pageRequests;
            pages.favorites = pageFavorites;
            pages.schools = pageSchools;
            pages.faq = pageFaq;
            pages.terms = pageTerms;
            pages.privacy = pagePrivacy;
            pages.safety = pageSafety;

            window.MSX.syncChrome = syncChrome;
            window.MSX.save = save;
            window.MSX.onVisit = onVisit;
            window.MSX.ownExtras = ownExtras;
            window.MSX.contactAddButton = contactAddButton;
            window.MSX.friendBanner = friendBanner;
            window.MSX.hideComment = hideComment;
            window.MSX.commentActions = commentActions;
            window.MSX.searchExtra = searchExtra;
            window.MSX.groupPage = groupPage;
            window.MSX.soon = soonPage;
            window.MSX.blogComposer = blogComposer;
            window.MSX.extraBlogPosts = extraBlogPosts;
            window.MSX.blogComments = blogComments;
            window.MSX.bulletinComposer = bulletinComposer;
            window.MSX.extraBulletins = extraBulletins;
            window.MSX.bulletinActions = bulletinActions;
            window.MSX.mailHidden = mailHidden;
            window.MSX.mailUnread = mailUnread;
            window.MSX.markMailRead = markMailRead;
            window.MSX.isJoined = function (id) { return world.joinedGroups.indexOf(id) !== -1; };
            window.MSX.viewCount = function () { return world.viewCount.toLocaleString(); };
            window.MSX.friendDelta = function () { return api.state.requests.size + world.accepted.length; };
            window.MSX.acceptedCount = function () { return world.accepted.length; };
            window.MSX.awayText = function () { return world.away || ''; };
            window.MSX.isFave = function (id) { return world.favorites.indexOf(id) !== -1; };
            window.MSX.isBlocked = function (id) { return world.blocked.indexOf(id) !== -1; };
            window.MSX.photoThread = function (key) {
                const list = (world.photoComments && world.photoComments[key]) || [];
                return list.map(function (c) {
                    const who = person(c.by) || api.ME;
                    return '<div class="text-[10px] mt-1"><b class="text-[#39ff14]">' + api.esc(who.screenName) + ':</b> ' + api.esc(c.text) + '</div>';
                }).join('');
            };
            window.MSX.photoRatingText = function (key) {
                const n = world.photoRatings && world.photoRatings[key];
                return n ? ('Your rating: ' + n + '/5') : 'Not rated';
            };
            window.MSX.adoptProfile = function () {
                if (!api || !api.ME) return;
                world.top8 = (api.ME.top8 || []).slice();
                if (!world.profile) world.profile = {};
                world.profile.headline = api.ME.headline;
                world.profile.aboutMe = api.ME.aboutMe;
                if (window.MSWorld && window.MSWorld.mood) world.mood = window.MSWorld.mood;
                if (window.MSWorld && window.MSWorld.layout) world.sceneLayout = window.MSWorld.layout;
                window.moodIndex = Math.max(0, MOOD_LIST.indexOf(world.mood));
                save();
            };
            if (window.MSWorld && window.MSWorld.layout) applySceneLayout(window.MSWorld.layout);

            document.addEventListener('mousemove', onGlitterMove);
            document.addEventListener('touchmove', function (e) {
                if (e.touches[0]) onGlitterMove(e.touches[0]);
            }, { passive: true });
            document.addEventListener('keydown', function (e) {
                if (e.key !== 'Escape') return;
                const splash = $('splash');
                if (splash && splash.classList.contains('open')) { window.enterSite(); return; }
                if (typeof window.closeCompose === 'function') window.closeCompose();
                if (typeof window.closePhoto === 'function') window.closePhoto();
                const panel = $('notif-panel');
                if (panel) panel.classList.add('hidden');
            });
            document.addEventListener('click', function (e) {
                const panel = $('notif-panel');
                const wrap = $('notif-wrap');
                if (!panel || panel.classList.contains('hidden')) return;
                if (wrap && wrap.contains(e.target)) return;
                panel.classList.add('hidden');
            });
            tickClock();
            clockTimer = setInterval(tickClock, 15000);
            paintBuddies();
            paintNotifs();
            const aimPanel = $('aim-panel');
            if (aimPanel) aimPanel.classList.toggle('hidden', !world.aimOpen || isPhone());
            setupSplash();
            syncChrome();
        }
    };

    /* globals used by inline onclick handlers */
    window.enterSite = function () {
        try { sessionStorage.setItem('myspace.sessionEntered', '1'); } catch (err) { /* private mode */ }
        const splash = $('splash');
        if (splash) splash.classList.remove('open');
        beep(523, 0.06, 'square');
        setTimeout(function () { beep(659, 0.06, 'square'); }, 90);
        setTimeout(function () { beep(784, 0.1, 'square'); }, 180);
        if (!world.aimOpen && !isPhone()) {
            world.aimOpen = true;
            const panel = $('aim-panel');
            if (panel) panel.classList.remove('hidden');
            save();
        }
        startSimIfNeeded();
        showToast('Signed in. Autoplay is a choice you already made.');
    };

    window.toggleAim = function (force) {
        const panel = $('aim-panel');
        if (!panel || !world) return;
        const open = force === true ? true : force === false ? false : panel.classList.contains('hidden');
        panel.classList.toggle('hidden', !open);
        world.aimOpen = open;
        if (open) paintBuddies();
        save();
    };

    window.setAimStatus = function (val) {
        if (!world) return;
        world.aimStatus = val === 'away' || val === 'invisible' ? val : 'online';
        paintBuddies();
        if (val === 'invisible') showToast('Invisible. They can still see your top 8. Invisibility has limits.');
        if (val === 'away') showToast('Away message is up. You are not away. Nobody was ever away.');
        save();
    };

    window.setAwayMessage = function (val) {
        if (!world) return;
        world.away = String(val || '').slice(0, 80);
        const nodes = document.querySelectorAll('.away-line');
        for (let i = 0; i < nodes.length; i++) nodes[i].textContent = world.away;
        save();
    };

    window.signOffAim = function () {
        if (!world) return;
        world.aimStatus = 'invisible';
        world.aimOpen = false;
        const panel = $('aim-panel');
        if (panel) panel.classList.add('hidden');
        const sel = $('aim-status');
        if (sel) sel.value = 'invisible';
        paintBuddies();
        save();
        showToast('Signed off. Invisible is the 2008 way of closing the laptop and not meaning it.');
    };

    window.openAimChat = function (id) { openChatWindow(id); };
    window.closeAimChat = function (id) {
        const win = $('aim-win-' + id);
        if (win) win.classList.add('hidden');
        world.openChats = (world.openChats || []).filter(function (x) { return x !== id; });
    };

    window.sendAim = function (evt, id) {
        if (evt) evt.preventDefault();
        const input = $('aim-input-' + id);
        if (!input) return false;
        const text = input.value.trim();
        if (!text) return false;
        if (isBlocked(id)) { showToast('They are blocked.'); return false; }
        input.value = '';
        appendChat(id, 'me', text);
        const p = person(id);
        if (p && !p.online) {
            setTimeout(function () {
                appendChat(id, id, replyFor(id, text));
            }, 600);
            return false;
        }
        deliverReply(id, text);
        return false;
    };

    window.toggleNotifs = function (evt) {
        if (evt) { evt.preventDefault(); evt.stopPropagation(); }
        const panel = $('notif-panel');
        if (!panel || !world) return;
        panel.classList.toggle('hidden');
        if (!panel.classList.contains('hidden')) {
            world.notifications.forEach(function (n) { n.read = true; });
            save();
            syncChrome();
        }
    };

    window.acceptRequest = function (id) {
        if (!world || !isIncoming(id)) return;
        const p = strangerById(id) || person(id);
        if (!p) return;
        world.incoming = world.incoming.filter(function (x) { return x !== id; });
        if (world.accepted.indexOf(id) === -1) world.accepted.push(id);
        api.BY_ID[id] = p;
        if (!api.FRIENDS.some(function (f) { return f.id === id; })) api.FRIENDS.push(p);
        if (!api.state.extraComments.me) api.state.extraComments.me = [];
        api.state.extraComments.me.unshift({ id: 'acc' + id, at: Date.now(), by: id, date: 'Posted Just Now', text: 'thanks for the add!! i will be normal about this. (i will not.)' });
        logActivity(id, 'is now your friend', '#/friend/' + id);
        notify('You accepted ' + p.name.split(' ')[0] + '\'s friend request', '#/friend/' + id);
        showToast(p.name.split(' ')[0] + ' is in. The top 8 felt that.');
        save();
        if (p.online) setTimeout(function () { initiateChat(id, 'OMG U ACCEPTED!!! hi. ok. im being SO calm. *is lying face down on the carpet* xD'); }, 900);
        api.render({ keepScroll: true });
    };

    window.denyRequest = function (id) {
        if (!world) return;
        world.incoming = world.incoming.filter(function (x) { return x !== id; });
        if (world.denied.indexOf(id) === -1) world.denied.push(id);
        showToast('Request denied. They will write about it. You will pretend you do not read blogs.');
        save();
        api.render({ keepScroll: true });
    };

    window.addToTop8 = function (id) {
        if (!person(id) || id === 'me') return;
        if (isBlocked(id)) { showToast('Unblock them before you rank them. Have some dignity.'); return; }
        const i = world.top8.indexOf(id);
        if (i !== -1) {
            world.top8.splice(i, 1);
            api.ME.top8 = world.top8.slice();
            showToast('Removed from Top 8. The comments will be normal about this. They will not.');
        } else {
            let dropped = null;
            if (world.top8.length >= 8) dropped = world.top8.pop();
            world.top8.unshift(id);
api.ME.top8 = world.top8.slice();
        if (typeof window.saveWorld === 'function') window.saveWorld();
        showToast(dropped ? 'Added. Someone just fell to #9. You know what you did.' : 'Added to Top 8.');
            if (dropped && person(dropped) && person(dropped).online) {
                setTimeout(function () { initiateChat(dropped, 'did u just MOVE me. i was in ur top 8 and now im in the RAIN. its fine. im changing my profile song. u will hear it. every1 will hear it </3'); }, 1200);
            }
        }
        logActivity('me', 'edited their Top 8', '#/');
        save();
        api.render({ keepScroll: true });
    };

    window.moveTop8 = function (index, dir) {
        const j = index + dir;
        if (j < 0 || j >= world.top8.length) return;
        const tmp = world.top8[index];
        world.top8[index] = world.top8[j];
        world.top8[j] = tmp;
        api.ME.top8 = world.top8.slice();
        save();
        api.render({ keepScroll: true });
    };

    window.removeTop8 = function (index) {
        const id = world.top8[index];
        world.top8.splice(index, 1);
        api.ME.top8 = world.top8.slice();
        save();
        if (id) showToast('Top 8 updated. Check your AIM in a minute.');
        api.render({ keepScroll: true });
    };

    window.addTop8FromSelect = function () {
        const sel = $('top8-add');
        if (!sel || !sel.value) return;
        window.addToTop8(sel.value);
    };

    window.toggleFavorite = function (id) {
        if (!person(id)) return;
        const i = world.favorites.indexOf(id);
        if (i === -1) {
            world.favorites.push(id);
            showToast('Added to Favorites. A softer crime than the Top 8.');
        } else {
            world.favorites.splice(i, 1);
            showToast('Removed from Favorites.');
        }
        save();
        api.render({ keepScroll: true });
    };

    window.toggleBlock = function (id) {
        if (!person(id) || id === 'me' || id === 'tom') {
            showToast(id === 'tom' ? 'You cannot block Tom. He is structurally load-bearing.' : 'Nope.');
            return;
        }
        const i = world.blocked.indexOf(id);
        if (i === -1) {
            world.blocked.push(id);
            world.top8 = world.top8.filter(function (x) { return x !== id; });
            api.ME.top8 = world.top8.slice();
            showToast('Blocked. Comments hidden, buddy list updated, Top 8 vacated.');
        } else {
            world.blocked.splice(i, 1);
            showToast('Unblocked. The comments can come back. The trust is a separate ticket.');
        }
        save();
        api.render({ keepScroll: true });
    };

    window.joinGroup = function (id) {
        const g = groupById(id);
        if (!g || !world) return;
        const i = world.joinedGroups.indexOf(id);
        if (i === -1) {
            world.joinedGroups.push(id);
            if (api.ME.groups.indexOf(g.name) === -1) api.ME.groups.push(g.name);
            showToast('Joined ' + g.name + '. You will get the bulletins. All of them.');
        } else {
            world.joinedGroups.splice(i, 1);
            api.ME.groups = api.ME.groups.filter(function (name) { return name !== g.name; });
            showToast('Left the group. The group will notice. The group notices everything.');
        }
        save();
        api.render({ keepScroll: true });
    };

    window.postGroup = function (id) {
        const box = $('group-post-' + id);
        if (!box) return;
        const text = box.value.trim();
        if (!text) { showToast('type something first'); return; }
        if (!world.groupPosts[id]) world.groupPosts[id] = [];
        world.groupPosts[id].unshift({ by: 'me', text: text });
        if (world.joinedGroups.indexOf(id) === -1) world.joinedGroups.push(id);
        save();
        showToast('Posted to the group.');
        api.render({ keepScroll: true });
    };

    window.rsvpEvent = function (id, val) {
        world.rsvps[id] = val;
        const ev = eventById(id);
        logActivity('me', val === 'no' ? 'can\'t make it' : 'RSVP\'d ' + val, '#/events/' + id);
        save();
        const msg = val === 'going' ? 'You are going. Tell your mom it is a study group that owns a PA.' : val === 'maybe' ? 'Maybe. The most honest RSVP in the scene.' : 'Can\'t go. The notebook has been informed.';
        showToast(msg);
        api.render({ keepScroll: true });
        if (ev && ev.host && ev.host !== 'me' && val === 'going' && person(ev.host) && person(ev.host).online) {
            setTimeout(function () { initiateChat(ev.host, 'U RSVPD!!! ur in the notebook!!! if u flake i will write a song about it and it will b 7 minutes long xD'); }, 1500);
        }
    };

    window.postEvent = function () {
        const title = ($('ev-title') && $('ev-title').value || '').trim();
        const when = ($('ev-when') && $('ev-when').value || '').trim();
        const where = ($('ev-where') && $('ev-where').value || '').trim();
        const price = ($('ev-price') && $('ev-price').value || '').trim();
        const body = ($('ev-body') && $('ev-body').value || '').trim();
        if (!title || !when || !where) { showToast('need a name, a time, and a place. even the VFW has those.'); return; }
        const id = 'ev' + Date.now();
        world.myEvents.unshift({ id: id, title: title, when: when, day: 'Soon', where: where, host: 'me', price: price || 'tba', blurb: body || 'details in the comments, probably.', going: ['me'], maybe: [] });
        world.rsvps[id] = 'going';
        save();
        showToast('Event posted. Now refresh it every 20 minutes like a normal promoter.');
        location.hash = '#/events/' + id;
    };

    window.postAd = function () {
        const title = ($('ad-title') && $('ad-title').value || '').trim();
        const price = ($('ad-price') && $('ad-price').value || '').trim();
        const cat = ($('ad-cat') && $('ad-cat').value) || 'Clothes';
        const loc = ($('ad-loc') && $('ad-loc').value || '').trim();
        const body = ($('ad-body') && $('ad-body').value || '').trim();
        if (!title || !price) { showToast('name and price. no lowballing, including against yourself.'); return; }
        world.myAds.unshift({ id: 'ad' + Date.now(), by: 'me', title: title, price: price, cat: cat, loc: loc || 'Dayton, OH', body: body || 'local pickup. serious inquiries only, definition of serious is loose.' });
        save();
        showToast('Ad is up. Check back. Someone will offer you kandi.');
        api.render({ keepScroll: true });
    };

    window.interestAd = function (id) {
        if (world.interested.indexOf(id) !== -1) { showToast('You already told them. Playing it cool is also an option.'); return; }
        const ad = ADS.concat(world.myAds).filter(function (a) { return a.id === id; })[0];
        if (!ad) return;
        world.interested.push(id);
        const seller = person(ad.by);
        const reply = {
            id: 'mail' + Date.now(),
            from: ad.by,
            when: 'Just now',
            subject: 're: ' + ad.title,
            unread: true,
            body: 'hey i saw you were interested in the ' + ad.title + '.\n\ni can meet this week. if you lowball me i will know, toby told me to say that even if i am not toby.\n\n- ' + (seller ? seller.name.split(' ')[0] : 'them')
        };
        api.MAIL.unshift(reply);
        if (!world.extraMail) world.extraMail = [];
        world.extraMail.unshift(reply);
        notify((seller ? seller.screenName : 'Someone') + ' replied about your classified', '#/mail');
        showToast('They replied. It is in your mail. Obviously.');
        save();
        syncChrome();
    };

    window.markAdSold = function (id) {
        const ad = world.myAds.filter(function (a) { return a.id === id; })[0];
        if (!ad) return;
        ad.sold = !ad.sold;
        ad.title = String(ad.title || '').replace(/^SOLD: /, '');
        if (ad.sold) ad.title = 'SOLD: ' + ad.title;
        save();
        api.render({ keepScroll: true });
    };

    window.postBlog = function () {
        const title = ($('blog-title') && $('blog-title').value || '').trim();
        const body = ($('blog-body') && $('blog-body').value || '').trim();
        if (!title || !body) { showToast('a blog post needs a title and a feeling'); return; }
        world.extraBlogs.unshift({ id: 'blog' + Date.now(), at: Date.now(), by: 'me', date: 'Posted Just Now', title: title, body: body });
        logActivity('me', 'posted a blog', '#/blog');
        save();
        showToast('Blog posted. 12 people will read it. 1 will bring it up at school.');
        api.render({ keepScroll: false });
    };

    window.commentBlog = function (id) {
        const box = $('bc-' + id);
        if (!box) return;
        const text = box.value.trim();
        if (!text) return;
        if (!world.blogComments) world.blogComments = {};
        if (!world.blogComments[id]) world.blogComments[id] = [];
        world.blogComments[id].push({ by: 'me', text: text });
        save();
        api.render({ keepScroll: true });
    };

    window.postBulletin = function () {
        const title = ($('bull-title') && $('bull-title').value || '').trim();
        const body = ($('bull-body') && $('bull-body').value || '').trim();
        if (!title || !body) { showToast('bulletins need a headline. the people are skimming.'); return; }
        const id = 'bull' + Date.now();
        world.extraBulletins.unshift({ id: id, by: 'me', date: 'Posted Just Now', title: title, body: body });
        logActivity('me', 'posted a bulletin', '#/bulletins');
        notify('Your bulletin went out to all friends', '#/bulletins');
        save();
        showToast('Bulletin posted. Sorry to everyone\'s inbox, including yours.');
        api.render({ keepScroll: false });
    };

    window.repostBulletin = function (id) {
        const all = world.extraBulletins.concat(api.BULLETINS);
        const b = all.filter(function (x) { return x.id === id; })[0];
        if (!b) return;
        world.extraBulletins.unshift({ id: 're' + Date.now(), at: Date.now(), by: 'me', date: 'Posted Just Now', title: 'REPOST: ' + b.title, body: b.body + '\n\n— reposted from ' + ((person(b.by) || {}).screenName || 'a friend') + '. the chain must not break.' });
        save();
        showToast('Reposted. The chain continues. You are part of the chain.');
        api.render({ keepScroll: true });
    };

    window.deleteMail = function (id) {
        const idx = api.MAIL.findIndex(function (m) { return m.id === id; });
        if (idx !== -1) api.MAIL.splice(idx, 1);
        if (world.deletedMail.indexOf(id) === -1) world.deletedMail.push(id);
        api.state.openMail = null;
        save();
        showToast('Deleted. It is gone from this browser, which is as gone as 2008 mail gets.');
        location.hash = '#/mail';
        api.render();
    };

    window.markMail = function (id, unread) {
        const m = api.MAIL.filter(function (x) { return x.id === id; })[0];
        if (m) m.unread = !!unread;
        flagMail(id, unread);
        save();
        syncChrome();
        showToast(unread ? 'Marked unread. You can pretend you never saw it.' : 'Marked read.');
        api.render({ keepScroll: true });
    };

    window.giveKudos = function (key) {
        world.kudos[key] = (world.kudos[key] || 0) + 1;
        save();
        showToast('+1 kudos. They will screenshot this.');
        api.render({ keepScroll: true });
    };

    window.deleteComment = function (key) {
        if (world.deletedComments.indexOf(key) === -1) world.deletedComments.push(key);
        save();
        showToast('Comment deleted. On the real site it would still be in someone\'s cache. Here it is actually gone.');
        api.render({ keepScroll: true });
    };

    window.postPhotoComment = function (key) {
        const box = $('photo-comment');
        if (!box) return;
        const text = box.value.trim();
        if (!text) { showToast('say something about the photo. "nice pic" is a classic for a reason.'); return; }
        if (!world.photoComments[key]) world.photoComments[key] = [];
        world.photoComments[key].push({ by: 'me', text: text });
        save();
        showToast('Comment added to the photo.');
        const list = $('photo-comments');
        if (list) {
            list.insertAdjacentHTML('beforeend', '<div class="text-[10px] mt-1"><b class="text-[#39ff14]">you:</b> ' + api.esc(text) + '</div>');
            box.value = '';
        }
    };

    window.ratePhoto = function (key, n) {
        world.photoRatings[key] = n;
        save();
        showToast('Rated ' + n + ' star' + (n === 1 ? '' : 's') + '. Very 2008. Very binding.');
        const el = $('photo-rating');
        if (el) el.textContent = 'Your rating: ' + n + '/5';
    };

    window.previewSongId = function (id) {
        const song = songById(id);
        playMelody(MELODIES[song.melody], song.title);
    };

    window.previewFriendSong = function (id) {
        const f = person(id);
        if (!f) return;
        const sid = FRIEND_SONG[id] || 'squares';
        const song = songById(sid);
        playMelody(MELODIES[song.melody], f.song ? f.song.title : song.title);
    };

    window.stealSong = function (id) {
        const sid = FRIEND_SONG[id] || 'squares';
        applySong(sid);
        showToast('Profile song stolen. This is the most authentic thing you have done all day.');
    };

    function applySong(id) {
        world.songId = id;
        const song = songById(id);
        api.ME.song = { artist: song.artist, title: song.title };
        window.PROFILE_MELODY = MELODIES[song.melody] || null;
        const titleEl = $('now-playing-title');
        const byEl = $('now-playing-by');
        if (titleEl) titleEl.textContent = song.title;
        if (byEl) byEl.textContent = song.artist + ' · 8-bit · autoplay (sorry)';
        save();
    }

    function playMelody(notes, label) {
        if (!notes || !notes.length) notes = [392, 392, 329.63, 493.88, 440, 392, 329.63, 293.66];
        if (typeof window.playRetroBeep !== 'function') {
            showToast('Audio is not ready. Click the page once — browsers are cowards about sound.');
            return;
        }
        clearInterval(previewTimer);
        let step = 0;
        showToast('Preview: ' + (label || '8-bit'));
        previewTimer = setInterval(function () {
            if (step >= notes.length) { clearInterval(previewTimer); return; }
            beep(notes[step], 0.16, 'square');
            step++;
        }, 200);
    }

    window.playVideo = function (id) {
        const v = VIDEOS.filter(function (x) { return x.id === id; })[0];
        if (!v) return;
        const bar = $('vid-progress');
        const status = $('vid-status');
        if (bar) {
            bar.style.transition = 'none';
            bar.style.width = '0%';
            requestAnimationFrame(function () {
                bar.style.transition = 'width 8s linear';
                bar.style.width = '100%';
            });
        }
        if (status) status.textContent = 'playing · ' + v.title;
        playMelody(MELODIES[v.melody], v.title);
        const cap = $('vid-caption');
        if (cap) cap.textContent = '▶ ' + v.title;
    };

    window.stopVideo = function () {
        clearInterval(previewTimer);
        const bar = $('vid-progress');
        if (bar) { bar.style.transition = 'none'; bar.style.width = '0%'; }
        const status = $('vid-status');
        if (status) status.textContent = 'stopped';
    };

    window.setSkin = function (id) { applySkin(id, false); };

    window.saveProfile = function (evt) {
        if (evt) evt.preventDefault();
        const form = $('edit-form');
        if (!form || !world.profile) return false;
        const data = new FormData(form);
        ['headline', 'aboutMe', 'want', 'status', 'hereFor', 'general', 'music', 'movies', 'tv', 'books', 'heroes'].forEach(function (k) {
            const val = data.get(k);
            if (typeof val === 'string') world.profile[k] = val;
        });
        const mood = data.get('mood');
        if (typeof mood === 'string' && mood) {
            world.mood = mood;
            window.moodIndex = Math.max(0, MOOD_LIST.indexOf(mood));
            window.MOODS = MOOD_LIST.slice();
        }
        const away = data.get('away');
        if (typeof away === 'string') world.away = away.slice(0, 80);
        const songId = data.get('songId');
        if (typeof songId === 'string' && songById(songId)) applySong(songId);
        world.glitter = !!form.querySelector('input[name="glitter"]').checked;
        document.body.classList.toggle('glitter-on', world.glitter);
        const layout = data.get('sceneLayout');
        if (typeof layout === 'string') applySceneLayout(layout);
        if (window.MSWorld && typeof mood === 'string' && mood) window.MSWorld.mood = mood;
        applyProfile();
        if (window.MSWorld) {
            window.MSWorld.mood = world.mood;
            if (world.profile) {
                window.MSWorld.headline = world.profile.headline;
                window.MSWorld.aboutMe = world.profile.aboutMe;
            }
        }
        logActivity('me', 'edited their profile', '#/');
        save();
        if (typeof window.saveWorld === 'function') window.saveWorld();
        showToast('Profile saved. The scene will notice the headline. The scene notices headlines.');
        location.hash = '#/';
        return false;
    };

    window.forwardProfile = function (id) {
        const p = person(id);
        if (!p || !api) return;
        let to = 'kait';
        const alt = api.FRIENDS.filter(function (f) { return f.id !== id && f.id !== 'tom'; })[0];
        if (alt) to = alt.id;
        if (id === 'kait' && api.FRIENDS.some(function (f) { return f.id === 'devin'; })) to = 'devin';
        if (typeof window.openCompose === 'function') window.openCompose(to);
        setTimeout(function () {
            const sub = $('compose-subject');
            const body = $('compose-text');
            if (sub) sub.value = 'fw: ' + p.screenName;
            if (body) body.value = 'you need to see this profile.\n\nmyspace.com/' + String(p.screenName || '').toLowerCase() + '\n\n"' + (p.headline || '') + '"\n\nthat is the whole forward. do with it what you will.';
        }, 30);
    };

    window.addProfileToGroup = function (id) {
        const p = person(id);
        if (!p || !p.groups || !p.groups.length) { showToast('They are not in a group. Concerning.'); return; }
        const name = p.groups[0];
        const g = api.GROUPS.filter(function (x) { return x.name === name; })[0];
        if (!g) { showToast('Group not on this server. Try the groups page.'); return; }
        if (world.joinedGroups.indexOf(g.id) === -1) {
            world.joinedGroups.push(g.id);
            if (api.ME.groups.indexOf(g.name) === -1) api.ME.groups.push(g.name);
        }
        save();
        showToast('You are in ' + g.name + ' now. Welcome to the bulletins.');
        location.hash = '#/groups/' + g.id;
    };
})();
