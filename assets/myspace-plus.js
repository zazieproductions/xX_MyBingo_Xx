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

    const GENERIC = {
        bingo: ['did you get a bingo yet or are you just hovering like a coward', 'the circles are so even it makes me nervous', 'highlighter mode my beloved'],
        'top 8': ['if i moved i already know. i always know.', 'the top 8 is a blood sport and we are all in it'],
        top8: ['if i moved i already know.', 'rankings are fake and also the only real thing'],
        friday: ['friday. be there. the notebook is watching.', 'do you need a ride or are you going to invent a reason'],
        show: ['i will be in the back until i am not', 'bring earplugs or become the earplugs'],
        hello: ['hey', 'omg hi', 'you caught me online. screenshot it.'],
        hi: ['hey', 'hi hi hi', 'finally'],
        hey: ['hey', 'hi', 'what'],
        rawr: ['rawr means i love you in dinosaur. this is non-negotiable.', 'RAWR XD'],
        kandi: ['i will trade but i am emotionally attached to all of them', 'lime green or we are not talking'],
        sad: ['same. anyway.', 'do you want a playlist or a distraction. i have both. they are the same.'],
        song: ['your profile song is stuck in my head and i am choosing violence', 'turn the autoplay off. (do not.)'],
        html: ['close your tags. that is the whole advice. you are welcome.', 'what does it do in internet explorer. that is the only question.'],
        mom: ['tell her you are doing homework. the homework is feelings.', 'my mom read my bulletin. i am in witness protection.'],
        ride: ['i can maybe drive if someone has gas money and snacks', 'shotgun is spoken for. it is always spoken for.'],
        default: ['lol', 'wait say that again slower', 'brb', 'my away message is a lie. i am here. obviously.']
    };

    const BRAIN = {
        kait: {
            default: ['rawr', 'i refreshed your page. it is still you. good.', 'gerard the cat says hi. he stepped on the keyboard. this is the message.', 'are you eating. i am eating. we should compare.'],
            bingo: ['i got 4 bingos. devin got 2. this is a competition and i am winning.', 'the app slapped. i am not even being nice.'],
            friday: ['are you coming friday or are you going to be a coward in a hoodie', 'i need a ride and also emotional support. same seat.']
        },
        devin: {
            default: ['three cheers.', 'i am practicing. the neighbors have opinions.', 'notebook says you are coming. do not make the notebook a liar.'],
            bingo: ['your circles are perfect and it ruined the sharpie aesthetic. i forgive you.', 'i bingod twice. kait will bring this up forever.'],
            friday: ['you are in the notebook. 8pm set is jared. be early or marcus will look at you.']
        },
        mari: {
            default: ['hi. i am fine. that is a partial truth.', 'want a playlist. i already made one. it was for a different feeling but it still works.', 'the store was slow. i reorganized the emo section again. it was already organized.'],
            sad: ['i know. i have a song for that. i have six. we can start with the short one.', 'come sit in the parking lot. i will not make it weird. i will make it a little weird.']
        },
        kayla: {
            default: ['HI', 'hello. hi. hello.', 'i counted the bracelets again. the number went up. this is not my fault.', 'mall tuesday. you should come. i have a coupon and a plan.'],
            kandi: ['TRADE. i am serious. i have a lime one with your name on it. it is 67 now. 68 if you count the one i am making while we talk.']
        },
        jared: {
            default: ['flyer is at the printer', 'if you need hair dye i have hair dye. it is not free. i have a system.', 'drummer update: still no drummer. this is my whole personality today.']
        },
        noelle: {
            default: ['hi. i am at the shop. the foam heart collapsed. anyway.', 'read the book i lent you yet or is it becoming furniture', 'it is raining. this is not news. i am telling you anyway.'],
            sad: ['the playlist is six songs. i will send it. do not listen to it at work. or do. i am not your boss.']
        },
        blake: {
            default: ['34 shows. the number is going up friday.', 'pit was good. my shoulder has notes.', 'if you see a lime shirt crying that is me and you did not see it.'],
            friday: ['i will be early. i am never early. this is how you know it matters.']
        },
        riley: {
            default: ['i am not mad. this is my face.', 'do not quote my blog in this chat. i will know.', 'what do you want for lunch. that is the real question. the other questions are decoys.']
        },
        chase: {
            default: ['if you fall i will pick you up and then explain what you did wrong', 'pizza shift until 5. i can drive after. gas is a group project.', 'no karate in the pit. i am putting it on a shirt.'],
            friday: ['i can play if the kit gets there. i play fast. this is the only warning.']
        },
        brittany: {
            default: ['sxe. anyway what did you want.', 'i sewed two patches during this conversation. multitasking is a moral good.', 'your profile song has been in my head for six hours. i am starting a band about it.']
        },
        skylar: {
            default: ['i can drive. that is my love language and also my curse.', 'first aid kit is in the trunk. this is not a metaphor.', 'diner after? i want fries and a jukebox that disappoints me.']
        },
        ethan: {
            default: ['hey', 'i typed this three times and deleted it. this is the fourth. it is fine.', 'rain sounds on. you can keep talking. i am listening. that is the aim rant version of a hug.']
        },
        amara: {
            default: ['do you need a blinkie. be honest.', 'your layout is so close. the close is the painful part.', 'payment accepted in monster and compliments. compliments first.'],
            html: ['width plus margin 0 auto. if it has no width it has nothing to center. i will say this until i die and then my blog will say it.']
        },
        toby: {
            default: ['fell. got up. fell again. the ledge is winning.', 'shoes are $10. i am not negotiating with children or adults.', 'i can drive at 2am if there are snacks. this offer has no expiration.']
        },
        tom: {
            default: ['hey, thanks for the add.', 'be safe out there.', 'please turn the autoplay down. i can still hear it. i love it. turn it down.', 'if someone is bugging you, block them. that button is there for a reason.']
        },
        helen: {
            default: ['hi. i have notes on your sidebar. they are kind notes. mostly.', 'did the grid detector really snap to a photo or is that a rumor from kait', 'i will trade you a layout for the bingo CSS. this is a fair trade. i have decided.'],
            html: ['quirks mode. you are in quirks mode. add a doctype and call me in the morning.', 'send me the markup. i will not laugh. i will laugh a little. then i will fix it.']
        },
        marcus: {
            default: ['load-in is at 5.', 'if your name is not in the notebook you are paying $5.', 'the outlet on the left does not work. i have told every band since 2006. i will tell you too.'],
            friday: ['you are in the notebook. be early. the VFW guy likes when we are early. i like when the VFW guy is happy.']
        },
        priya: {
            default: ['kait said you were cool. the evaluation period is ongoing.', 'the left bang is fine. we are not discussing it.', 'are you going friday. i need to know before i ask my sister and she says no and then yes.'],
            friday: ['if there is a spare seat i am in it. i will be quiet during the quiet part. that is my resume.']
        }
    };

    const LIVE_COMMENTS = {
        kait: ['refreshed your page. still you. good.', 'gerard walked across the keyboard. he says rawr. he does not know what it means. he is free.', 'friday. do not flake. i will put it in a bulletin and then we will both have to live with it.'],
        devin: ['circles still perfect. upsetting. anyway the notebook has your name.'],
        mari: ['made you a playlist and then made it worse on purpose. it is better now. check your mail later.'],
        kayla: ['bracelet count update: it went up. this is the update. that is the whole comment.'],
        jared: ['flyer jam looked cooler than the flyer. keeping both.'],
        blake: ['shoulder update: still a shoulder. show update: still going.'],
        amara: ['your header is 2 pixels off and it is haunting me. i fixed it in my head. you are welcome.'],
        noelle: ['rained. wrote half a page. the foam heart died with dignity.'],
        helen: ['the grid detector is real. i tested it on a photo of a photo. it found the squares. i am unwell about it (complimentary).'],
        priya: ['kait was right. the evaluation period is over. hi.']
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
        ['is this the real myspace?', 'no. it is a hand-coded simulation that lives in this tab. tom is here in spirit and also as a profile. he would like you to turn the autoplay down.'],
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
            away: 'circling squares. brb never.',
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
        ['incoming', 'accepted', 'denied', 'favorites', 'blocked', 'myEvents', 'myAds', 'interested', 'joinedGroups', 'extraBlogs', 'extraBulletins', 'deletedComments', 'deletedMail', 'visitors', 'notifications', 'activity', 'userThreads', 'userReplies'].forEach(function (k) {
            if (Array.isArray(saved[k])) world[k] = saved[k];
        });
        ['rsvps', 'npcRsvp', 'groupPosts', 'chats', 'unreadChats', 'kudos', 'photoComments', 'photoRatings', 'blogComments', 'mailFlags'].forEach(function (k) {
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
        paintNotifs();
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

    function paintNotifs() {
        const list = $('notif-list');
        if (!list) return;
        if (!world.notifications.length) {
            list.innerHTML = '<div class="notif-item">no alerts. this has never happened before. something is wrong.</div>';
            return;
        }
        list.innerHTML = world.notifications.slice(0, 8).map(function (n) {
            return '<a class="notif-item' + (n.read ? '' : ' unread') + '" href="' + api.esc(n.href) + '"><div>' + api.esc(n.text) + '</div><div class="notif-when">' + api.esc(n.when) + '</div></a>';
        }).join('');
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
        box.innerHTML =
            '<div class="aim-group">Online (' + online.length + ')</div>' + online.map(row).join('') +
            '<div class="aim-group">Offline (' + offline.length + ')</div>' + offline.map(row).join('');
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
        `, { sub: 'Monday, Jan 14, 2008 · signed in from Dayton, OH · this home remembers you in this browser' });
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
                <span class="text-[9px] text-[#777] ml-1">posted as you · saved in this browser</span>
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
                    <span class="text-[9px] text-[#777]">saves in this browser only</span>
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
        const html = api.pageWrap('Terms', api.mod('Terms of Use · simulated 2008', `
            <p class="mb-2">This is a fan-made simulation of a 2008 social profile, not MySpace, not a real network, and not a place that has other users. Everyone here except you is fictional and hand-written.</p>
            <p class="mb-2">Don't post anyone's real address, phone number, school schedule, or password. The comment box will store whatever you type in this browser. That is the whole risk, and it is enough.</p>
            <p class="mb-2">Bingo cards you upload or stamp stay in this browser, under <a href="#/cards">My Cards</a>, until you delete them. Clear the site data and they are gone. We do not have a server to lose them on.</p>
            <p>By clicking around you agree that the top 8 is serious, autoplay is a lifestyle, and Tom is allowed to be disappointed in you.</p>
        `));
        return { html: html, title: 'Terms // MySpace', nav: 'terms' };
    }

    function pagePrivacy() {
        const html = api.pageWrap('Privacy', api.mod('Privacy · nothing leaves this browser', `
            <p class="mb-2"><b class="text-white">This page does not send your profile, comments, mail, chats, or bingo card anywhere.</b> There is no account server. Saving happens with localStorage and IndexedDB on your device, under keys this page owns.</p>
            <p class="mb-2">Friend "replies" are scripted. They are not a person, not a model call, and not someone reading what you typed. The text stays in the tab.</p>
            <p class="mb-2">If you are on a shared computer, sign off (the AIM status menu) is theater — to actually clear it, clear this site's data in your browser.</p>
            <p>Photos in the forum are bundled with the page. Anything you upload as a bingo card is stored locally as an image, resized if it was huge. Anyone using this browser can see it in <a href="#/cards">My Cards</a>, where you can also delete it.</p>
        `, { color: '#00ffff' }));
        return { html: html, title: 'Privacy // MySpace', nav: 'privacy' };
    }

    function pageSafety() {
        const html = api.pageWrap('Safety Tips', api.mod('Safety Tips · the real ones, in the 2008 font', `
            <ul class="link-list">
                <li>Don't put your address, phone number, or school schedule on a profile. "Dayton" is plenty. The fictional kids in this scene already overshare. You don't have to.</li>
                <li>Don't meet someone from the internet alone. If you ever do meet an online friend, public place, bring a friend, and tell an adult where you will be.</li>
                <li>Passwords are not a friendship bracelet. Not for your top 8, not for a crush, not for someone who says they need it to fix your layout.</li>
                <li>If a conversation gets creepy, block them and tell a trusted adult. The block button here actually hides them in this simulation. On the real internet, also tell a person.</li>
                <li>A buddy list that replies instantly is a script. A stranger who wants to move to a private app is a reason to stop.</li>
            </ul>
            <p class="mt-2 text-[10px] text-[#888]">Written like a bulletin. Meant like the safety page Tom kept linking. This simulation is rated "scene kid," not "tell a stranger your life."</p>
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
    function chatLog(id) { return world.chats[id] || (world.chats[id] = []); }

    function replyFor(id, text) {
        const bank = BRAIN[id] || {};
        const t = String(text || '').toLowerCase();
        const keys = ['top 8', 'top8', 'bingo', 'friday', 'kandi', 'html', 'css', 'ride', 'show', 'song', 'sad', 'mom', 'rawr', 'hello', 'hey', 'hi'];
        for (let i = 0; i < keys.length; i++) {
            if (t.indexOf(keys[i]) !== -1) {
                if (bank[keys[i]]) return pick(bank[keys[i]]);
                if (GENERIC[keys[i]]) return pick(GENERIC[keys[i]]);
            }
        }
        return pick(bank.default || GENERIC.default);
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
            if (Math.random() < 0.22) {
                setTimeout(function () {
                    appendChat(id, id, pick(BRAIN[id] && BRAIN[id].default || GENERIC.default));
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
            const line = pick((BRAIN[f.id] && BRAIN[f.id].default) || GENERIC.default);
            initiateChat(f.id, line);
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
                const lines = [
                    'did you just look at my profile. the view counter moved. i am not mad. i am online.',
                    'saw you viewed me. hi. this is me viewing you back, but with words.',
                    'profile view from you. i am choosing to take it as a compliment.'
                ];
                initiateChat(id, pick(BRAIN[id] && BRAIN[id].hello || lines));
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
                appendChat(id, id, 'auto-reply: ' + (world.away ? 'i am away but actually they are away. their away message is a lifestyle.' : 'away. leave a message. i will see it at 1am.'));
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
        if (p.online) setTimeout(function () { initiateChat(id, 'you accepted!! hi. i am going to be normal. this is me being normal.'); }, 900);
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
                setTimeout(function () { initiateChat(dropped, 'did you just move me. be honest. i can see the order. i always can.'); }, 1200);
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
            setTimeout(function () { initiateChat(ev.host, 'saw your rsvp. you are in the notebook now. this is binding in the social sense.'); }, 1500);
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
