/* What the buddies can say. chat-engine.js decides when they say it.
 *
 * {x} is your own words handed back, {s} is whatever the conversation is about,
 * {n} is your name. It is January 14, 2008: nothing newer than that. */
(function (root) {
    'use strict';

    /* Who they are, beyond the profile page. open/tic: verbal habits. loud: ALL CAPS.
       quiet: never yells. plain: an adult with a job, uses PLAIN instead of SCENE. */
    const PERSONA = {
        kait: { doing: ['making gerard (cat) wear a tiny scarf. hes furious', 'rearranging my top 8 4 the 4th time 2nite', 'coding my profile and eating cereal out of the box'], food: 'hot pockets', color: 'hot pink. the angry kind', tic: ['rawr', 'gerard agrees btw (the cat)'] },
        devin: { doing: ['writing a song in drop d. every song i write is in drop d', 'restringing my guitar and thinking about my mistakes'], food: 'gas station burritos', color: 'black. like the parade', open: ['bro ', 'dude '], tic: ['im putting that in a song', 'thats a chorus btw'] },
        mari: { doing: ['closing the record store. nobody came in. it was beautiful', 'painting a ghost in the dark so its accurate'], food: 'cold noodles', color: 'the gray right b4 it rains', tic: ['anyway im listening 2 track 6 again', '*sighs in vinyl*'] },
        kayla: { doing: ['making kandi on my floor. i sat on a bead', 'waiting 4 my mom 2 get off the phone'], food: 'pixie stix', color: 'all of them', loud: true, tic: ['im making u a bracelet about it', 'tacos!!!'] },
        jared: { doing: ['printing flyers 4 a band w/ no drummer', 'dyeing some1s hair in my kitchen sink'], food: 'cold pizza', color: 'manic panic vampire red', tic: ['do u drum btw. just asking', 'im making a flyer about this'] },
        noelle: { doing: ['drawing sad faces in latte foam', 'reading in the window so ppl think im in a movie'], food: 'day old scones', color: 'that 1 shade of rain', tic: ['im writing this in the margins of something', '*turns page*'] },
        blake: { doing: ['icing my shoulder and watching live dvds', 'looking 4 my other shoe'], food: 'taco bell in a parking lot', color: 'lime. 4 visibility', tic: ['id mosh 4 u about it', 'my ears r still ringing btw'] },
        riley: { doing: ['nothing. y. who asked. did some1 say something', 'writing a blog thats not about any1'], food: 'fries. the burnt ones', color: 'black but like. offended', tic: ['im not mad btw', 'whatever. (keep going)'] },
        chase: { doing: ['on break behind the pizza place', 'loading an amp 4 some1 who said theyd help'], food: 'pizza. contractually', color: 'black. its a t shirt. thats it', open: ['man ', 'ok kid. '], tic: ['drink some water', 'thats a pit rule btw'] },
        brittany: { doing: ['sewing a patch on2 another patch', 'explaining sxe 2 my grandma again'], food: 'root beer and spite', color: 'black w/ white Xs', tic: ['i screenshotted that', 'sxe'] },
        skylar: { doing: ['driving some1 somewhere. i am always driving some1 somewhere', 'drawing flash at the front desk'], food: 'diner fries', color: 'oxblood', tic: ['get in the car', 'i have a first aid kit 4 that'] },
        ethan: { doing: ['lying on the floor', 'typing. deleting. typing', 'listening 2 rain sounds. its also raining'], food: 'cereal. at nite', color: 'black', open: ['... ', ''], quiet: true, tic: ['...', 'sry. thats a lot of words 4 me'] },
        amara: { doing: ['putting glitter on a gif thats already glitter', 'fighting w/ paint.net'], food: 'monster and gummy worms', color: 'purple. sparkly. animated', tic: ['~*~', 'im making a blinkie that says that'] },
        toby: { doing: ['icing my ankle', 'skating in the garage. hit the freezer'], food: 'gas station nachos', color: 'whatever my shoes used 2 b', tic: ['*falls off board*', 'anyway i have shoes 4 sale'] },
        helen: { doing: ['viewing the source on every1s profile and judging', 'closing some1 elses div tags'], food: 'dry ramen, uncooked, over the keyboard', color: '#ff0066', tic: ['</rant>', '<!-- noted -->'] },
        priya: { doing: ['fixing my bangs. making it worse', 'waiting 4 my sister 2 give me the computer'], food: 'my sisters leftovers', color: 'navy but i tell ppl its black', tic: ['(from behind my hair)', 'o_O'] },
        rippy: { doing: ['sitting in the dark w/ The Black Parade on. the usual', 'practicing looking out a window'], food: 'pop tarts, untoasted, like my heart', color: 'black w/ a hint of darker black', tic: [':3', '*adjusts studded belt*'] },
        tom: { doing: ['Accepting friend requests. There are a lot today.', 'Answering an email about autoplay.'], food: 'a sandwich at my desk', color: 'the blue from the header', plain: true },
        marcus: { doing: ['Counting chairs.', 'Taping "does not work" over the outlet again.'], food: 'coffee', color: 'I do not have one', plain: true }
    };

    // What everyone says about each other
    const ABOUT = {
        kait: ['kait has 4 bingos and will mention it at my funeral', 'kait is a lot and i would fight a mall cop 4 her'],
        devin: ['devin wrote a song about me once. it was 3 chords and an accusation', 'devin practices til 2am. his neighbors have a support group now'],
        mari: ['mari made me a mix cd so sad my car wouldnt start', 'mari sighed at me once and i felt SEEN'],
        kayla: ['kayla gave me 6 bracelets and i never asked 4 any of them', 'kayla is what happens when a pixie stick gets a myspace'],
        jared: ['jared asked if i could drum. at a wedding', 'jared dyed my hair in his sink. we dont talk about the result'],
        noelle: ['noelle once described a muffin so sadly i apologized 2 it', 'noelle lent me a book in 2006 and she still remembers'],
        blake: ['blake has lost so many shoes he should just buy 1', 'blake cried in the pit and then every1 did. leadership'],
        riley: ['riley says shes not mad. the blog says otherwise', 'riley is really nice actually. dont tell her i said that shell post about it'],
        skylar: ['skylar drove me home once and i live in another state', 'skylar has bandaids 4 every situation incl. emotional'],
        ethan: ['ethan sent me 41 messages about 1 bassline. best nite of my life', 'ethan said hi 2 me in person once. i wrote down the date'],
        brittany: ['brittany has screenshots. of what?? ALL OF IT', 'brittany made a patch about our fight and its honestly really good'],
        chase: ['chase is every1s dad and hes 20', 'chase pulled me out of the pit and handed me a slice of pizza. from where?? i didnt ask'],
        amara: ['amara put falling roses on my page and my computer needed a minute', 'amara has started 11 layouts and finished none. respect'],
        toby: ['toby sold me 1 of his shoes. just the 1', 'toby fell down the stairs, stood up, and said "landed it"'],
        helen: ['helen fixed my page w/o asking and left a comment in the code that says "u good?"', 'helen can HEAR an unclosed tag'],
        marcus: ['marcus owns 1 clipboard and has total power', 'marcus told me 2 have a good nite once. in writing. in the notebook'],
        priya: ['priya cut her own bangs and we r NOT discussing the left side', 'priya looked at me w/ 1 eye 4 an hour. i assume theres another'],
        tom: ['tom was my first friend. tom was EVERY1S first friend. he gets around', 'tom has been looking over his shoulder in that pic since 2003. whats back there'],
        rippy: ['rippy has listened 2 the black parade so many times his cd is see thru']
    };

    const THINGS = [
        [/\bfacebook\b/, ['facebook is 4 ppl in college who like the color blue. it has no songs. how do u know if any1s sad', 'facebook?? u cant even put a skull on it. it wont last']],
        [/\bmyspace\b/, ['myspace is 4ever. theyll bury me w/ my top 8']],
        [/\bhot topic\b/, ['hot topic is my church and the belt wall is the altar']],
        [/\btwilight\b/, ['i read twilight in 1 nite and then looked out a window 4 a week', 'its a book about a guy who sparkles and i have 9 opinions']],
        [/\bmonster( energy)?\b/, ['monster is 60% sugar and 40% my personality']],
        [/\b(preps?|jocks?|popular kids?|hollister|abercrombie)\b/, ['they walk around like they never cried 2 a bridge. the song kind', 'the preps called me vampire and i said THANK U']],
        [/\bemos?\b/, ['im not emo. *is wearing 3 belts*']],
        [/\bschool\b/, ['school is just 7 hrs of waiting 2 get back on here']],
        [/\bguitar hero\b/, ['i got 94% on hard and now i tell ppl i play guitar']],
        [/\bpizza\b/, ['pizza has never moved me out of its top 8']],
        [/^love$/, ['love is when some1 signs on and u pretend u didnt hear the door']],
        [/^(god|life|death|the universe|the meaning of life|meaning of life)$/, ['idk but i think its in the bridge of a song and i keep talking over it', 'big question 4 some1 whos eating dry cereal']]
    ];

    const MOODS = ['melancholy (deluxe edition)', 'caffeinated', 'haunted', 'nostalgic 4 last week', 'rejected (by a vending machine)'];

    const SCENE = {
        /* about them */
        howru: ['mood says "{mood}" but i was fine til i ran out of cereal xD how r u', 'surviving. barely. dramatically. hbu??', 'better now that u imd me. i was just refreshing ur page like a normal person. how r u'],
        doing: ['{x}. hbu?', '{x} xD what about u?'],
        late: ['its {hour} and we r both awake. thats either friendship or a cry 4 help xD'],
        where: ['{city}. its exactly as dramatic as it sounds. as in not at all', '{city} </3 pls send a tour bus'],
        age: ['{age}. but emotionally like 400', '{age} xD y do u sound like my aunt'],
        faveMusic: ['{x}. in that order. it changes hourly. whats ur fav band??', 'this week its {x}. if u insult them i will log off LOUDLY'],
        fave: ['{x}. final answer', 'ok dont judge me. {x} xD', '{x}!! did u not READ my PROFILE </3'],
        playing: ['"{x}." on repeat. my family is worried', '"{x}." for the 9th time 2nite. no skips. only sighs'],
        faveSmall: ['{x}. final answer', 'ok dont judge me. {x} xD'],
        recommend: ['{x}. trust me. it changed me. my mom noticed', '{x}!! and then tell me everything so i can b weird about it'],
        faveSong: ['"{x}." i have it on 4 mix cds. they r all 4 the same person', '"{x}" and i will not b taking questions bc im crying'],
        name: ['{x}. but online im a whole other person w/ better hair xD'],
        job: ['{x}. it funds the eyeliner', '{x} by day. tortured by nite xD'],
        nojob: ['my job is having feelings. its unpaid'],
        single: ['my profile says "{x}" and i stare at it a lot </3', '{x}. y. who sent u. was it them'],
        crushSelf: ['im not telling u. ...their screen name has an x in it xD', 'yes. no. its a drummer. ITS ALWAYS A DRUMMER </3'],
        rankIn: ['ur #{rank} in mine. dont let it change u', 'u r #{rank}. i lost a friend over it but u r #{rank} xD'],
        rankOut: ['ok so tom made it only 8 spots and i panicked. pls dont look </3', 'ur in my top 8 emotionally. the page is a diff story xD'],
        myTop: ['{x}. in that order. then it gets political', '{x} rn. subject 2 change based on who ims me back xD'],
        likeOnProfile: ['{x}?? its LITERALLY on my profile. yes i do. so much', 'do i like {x}. is my hoodie black. YES'],
        bandLike: ['{x} got me thru 8th grade and also last tuesday xD', '{x} is so good i forgive them 4 making me like this </3', 'ok seeing {x} live would END me. fav song??'],
        bandMeh: ['i only know the 1 {x} song every1 knows but i know it REALLY loud xD', '{x} is ok. their old stuff was better. (i have not heard their old stuff)'],
        like: ['{x}?? obsessed. id put it in my top 8', 'honestly yes. {x} gets me', 'ya i like {x}. dont tell any1 i have a reputation xD'],
        dislike: ['me and {x} r not on speaking terms </3', 'no. {x} knows what it did', 'ew {x}?? *writes that down* *underlines it*'],
        meh: ['i feel about {x} the way i feel about tuesdays', '{x} is like. fine. but would it cry w/ me in a parking lot. no'],
        aboutRank: ['also theyre #{rank} in my top 8 so.', '(#{rank} in my top 8. 4 now.)'],
        aboutMe: ['u?? ur my fav person who has never once logged off on time <3', 'ur {n}. ur the reason i have notifications on <3'],
        aboutSelf: ['me??? *flips bangs* *cant see* i think im doing great xD', 'i feel like im in a very sad music video and the director went home'],
        future: ['whats {x}. is that a band', '{x}?? is that like a neopets thing', 'idk what {x} is. i googled it and my mom yelled bc it tied up the phone xD'],

        /* questions */
        advice: ['should u {x}?? do it. or dont and write a song about it. both work', 'my heart says {x}. my mom says no. so {x} xD', 'ok if u {x} u have 2 tell me EVERYTHING'],
        whatDo: ['whatever makes the best away message', 'idk but do it slowly and look out a window after xD'],
        whatIf: ['if {x} ill b there w/ snacks', 'then {x}. and we write a really good song about it', 'what if {x} and its FINE. did u ever think of THAT. i didnt. until now'],
        canI: ['can u {x}?? i thought u already WERE', 'yes. u can {x}. i need it in writing tho. in sharpie xD'],
        choose: ['{x}. didnt even have 2 think. ok i thought 4 a sec', '{x} OBVIOUSLY. the other 1 is 4 ppl who smile in pics'],
        invite: ['{x}?? YES. im already putting my converse on', '{x}?? im so in. my mom might say no but im there SPIRITUALLY xD'],
        canU: ['can i {x}?? physically yes. emotionally im booked', 'i will {x} 4 u but i will b sighing the whole time <3'],
        whyU: ['bc im complicated. also hungry', 'y does any1 do anything. (i saw it in a music video)'],
        why: ['bc the universe heard some1 b happy 4 1 second and said "no" xD', 'i ask myself that in the shower w/ sad music on'],
        when: ['soon. or like after dinner', 'idk time isnt real since i lost my hoodie'],
        howto: ['step 1: {x}. step 2: cry. some ppl switch the order', 'just {x} like nobody understands u. thats how i do it xD'],
        yesnoQ: ['signs point 2 yes. the sign is a hot topic sign xD', 'honestly?? ya', 'no. and it haunts me', 'mayb. ask me again when the song ends'],
        who: ['idk but i bet they have side bangs', 'i have a list. ur not on it. (yet) xD'],
        whatQ: ['idk what {x} is but id wear it on a shirt', '{x}?? i was GOING 2 google it but my mom needs the phone </3'],
        joke: ['how many emo kids does it take 2 change a lightbulb. none we sit in the dark and write about it xD', 'knock knock. (whos there) nobody. thats the joke. nobody is ever there </3', 'y did the emo kid cross the road. 2 get away from the sun'],
        secret: ['ok dont tell any1 but i know every word 2 a hannah montana song. EVERY word', 'secret: i practice looking sad in the mirror and sometimes i laugh'],
        bored: ['go stare out a window w/ a song on. instant music video. free', 'lets take pics of our shoes and caption them "alone" xD', 'come over and we can b bored in the same room. its deeper that way'],

        /* your page */
        bingoCount: ['i can see ur board from here. {bingos} bingos and {marks} squares. those squares know 2 much xD'],
        bingoNone: ['u have 0 bingos rn. ZERO. go circle something u coward xD'],
        rankNow: ['btw im #{myrank} on ur page. i checked. i check every hr. {rankfeel}'],
        rankGone: ['im not even IN ur top 8. i scrolled. i scrolled AGAIN. its fine. im fine. *door slam noise* </3'],
        songNow: ['ur page is playing {song} and its been in my head since i opened it. ur welcome 4 the views xD'],

        /* memory */
        remName: ['ur {n}!! i have it written on my shoe', '{n}. duh. i say it dramatically all the time'],
        remFact: ['{x}. see i LISTEN. i have layers', 'u told me!! {x}. i wrote it in my notebook next 2 a drawing of a crow'],
        remNo: ['u never told me </3 tell me now so i can bring it up at a weird time'],
        remTalk: ['we were on {s}. u cant just open that door and walk away', '{s}. i havent stopped thinking about it xD'],
        remTalkNo: ['nothing yet. we were just having a mysterious silence'],
        learnName: ['{n}. ok. changing ur name in my buddy list. there r Xs on both sides now', '{n}!! thats such a liner notes name'],
        learnBand: ['{x}!!! ok ur allowed in my car', 'ok {x} is a good answer. whats ur fav song by them??'],
        learnSong: ['"{x}" is the 1 u play when ur looking out the bus window. i KNOW u do', 'im putting "{x}" on a mix cd 4 u. track 4. the emotional 1'],
        learnPet: ['{x}!!! tell {x} i love them. tell them now ill wait', 'omg {x}. {x} is in my top 8 now. some1s getting removed xD'],

        /* what you told them */
        dumped: ['WHAT. *takes off earrings* *theyre clip ons* im on my way. what did they SAY </3', 'no. NO. {who} is getting removed from every top 8 in ohio. r u ok??'],
        didDump: ['wait U ended it?? w/ {who}?? i need the whole story and a snack'],
        died: ['oh no. {x}?? im so sorry <3 tell me about them', 'no </3 im really sorry about {x}. do u want company or do u want distraction. i can do both'],
        failed: ['u failed {x}?? {x} failed U', 'ok but did u fail {x} DRAMATICALLY. like did u sigh when u turned it in. thats extra credit xD'],
        passed: ['U PASSED {x}!!! they said the scene was a distraction. NOT 2DAY xD', 'omg {x}?? ur a genius. do mine'],
        got: ['U GOT {x}?!?! pics or it didnt happen', 'wait {x}?? im so jealous im writing a poem about it', '{x}!!! ok when can i come over and stare at it'],
        lost: ['not {x} </3 when did u last see it. b honest. was it the pit', 'u lost {x}?? *lights a candle* *its vanilla* we will find it'],
        broke: ['{x} BROKE?? just like that?? w/o even leaving an away message </3', 'rip {x}. so young xD what happened'],
        crush: ['U LIKE {x}?!?! *falls out of chair* do they KNOW. how long. whats their PROFILE SONG', '{x}!!!! ok i wont tell any1. (i have already opened 3 chat windows) xD'],
        crushMe: ['wait. me?? *signs off* *signs back on* *signs off* hi </3 xD'],
        famDid: ['wait. {x}?? thats a violation of my rights and im not even there', '{x}?!?! *slams door in solidarity* what happened', 'omg {x}?? put that in ur away message. all caps. so they SEE it'],
        famGood: ['aw {x}?? ok thats actually really sweet dont tell any1 i said that', '{x}?!?! can i borrow them'],
        hate: ['ugh {x}. ok i hate {x} 2 now. thats friendship', 'what did {x} do. do i need 2 write a bulletin. i will write a bulletin xD', '{x} was always kinda fake 2 me. never trusted it'],
        loveIt: ['u and {x}. a love story. im playing dashboard over it', 'ok i respect that. whats the best thing about {x}??', '{x}?? *scoots closer 2 monitor* go on'],
        miss: ['aw {x} </3 missing stuff is like 80% of our culture', 'u miss {x}?? put a sad song on and tell me about it'],
        bday: ['ITS UR BIRTHDAY?!?! *sings it in a minor key* HAPPY BIRTHDAY {n}!!! did u get cake or did u get socks', 'HAPPY BDAY {n}!!! 1 yr closer 2 being an old emo. ur gift is a pic comment w/ glitter xD'],
        tired: ['same. i slept 3 hrs. the bags under my eyes have eyeliner on them. what kept u up', 'go 2 bed!! (dont. stay. talk 2 me) xD'],
        hungry: ['go eat something. i recommend {food}', '{food}. trust me. sadness is just hunger w/ bangs xD'],
        mad: ['who r we mad at. give me a name. im already mad', 'good. b mad. type in all caps it helps. WHAT HAPPENED'],
        happy: ['ur HAPPY?? w/ THAT profile song?? tell me everything im so proud', 'yesss!! *throws glitter* *its in the carpet 4ever now* what happened'],
        nervous: ['ok breathe. in 4 a verse. out 4 a chorus. whats the worst part', 'i get like that b4 i raise my hand. ur gonna b fine. what r u nervous about'],
        sick: ['nooo. b dramatic about it u deserve it. do u have soup', 'feel better <3 this is ur chance 2 wear a blanket like a cape and sigh'],
        cold: ['put on a 2nd hoodie. the 1st 1 is 4 fashion'],
        confused: ['same but like in general. what part'],
        sorryU: ['its ok. i already wrote the breakup song but i can change the name xD', 'forgiven. ur back in my top 8. u were out 4 like 40 seconds'],
        feel: ['ur {x}?? since when. did something happen or is it just january', 'aw. {x} is such a track 7 feeling. whats going on', 'ok ur {x}. do we need fries about it'],
        want: ['ok y dont u just {x}. whos stopping u. is it ur mom', 'u should {x}. ill hold ur bag', 'if u {x} im coming w/ u. thats not a question xD'],
        wantThing: ['u deserve {x}. put it in ur away message. some1 will see', 'same i want {x} so bad. all i have is a gift card w/ $1.14 on it </3'],
        going: ['{x}?? take me w/ u. i can b ready in 2 hrs. its the hair', 'omg {x}. if u see any1 we know pretend u didnt and then tell me EVERYTHING'],
        iCan: ['u can {x}?? since WHEN. y is this not on ur profile', 'wait u can {x}?? *looks at u different now*'],
        cant: ['y cant u {x}. who said. give me their screen name', 'mayb nobody can {x}. mayb thats what the song was about'],
        did: ['u {x}?? 1 2 10 how was it. 10 is crying', 'wait u {x} w/o ME?? </3 ok tell me everything', 'u {x}. just like that. on a monday. legend xD'],
        think: ['wait {x}?? huh. *stares at ceiling* mayb', 'honestly i was thinking that 2 but i was scared 2 say it'],
        thirdIs: ['wait {x}?? since WHEN', 'hold on. {x}?? who told u', '{x}?? *drops cereal*'],

        theySaid: ['{x}?? out LOUD?? what did u say back', 'wow. {x}. im writing that on my shoe so i never forgive them', '{x}?!?! *drops cereal*'],
        agreeGood: ['YESSS. {x}!!! *throws glitter*', '{x}!! im so happy 4 u. outwardly i look the same xD'],
        agree: ['ugh {x}. did u tell them that. in all caps', 'RIGHT?? {x}. im making it my away message', '{x}. and every1 just LETS it happen </3'],

        /* to them */
        youDid: ['me?? {x}?? i would NEVER. (i did)', 'ok yes. {x}. and id do it again xD', 'wow so were just saying things now. {x}. ok. fine. its TRUE </3'],
        youShould: ['i SHOULD {x}. y has nobody ever said that 2 me', '{x}?? me?? w/ THESE bangs'],
        comfort: ['i do. im literally right here typing 2 u </3', 'ok thats so not true bc i do and im VERY picky. ask any1 <3'],
        tySoft: ['always <3'],
        nice: ['stop it im gonna smile and i JUST did my face sad <3', 'omg ur so sweet. im printing this out xD', 'nobody has ever said that 2 me. (my grandma has) </3'],
        mean: ['wow. ok. thats going in the blog </3', 'i felt that thru the MONITOR. *moves u down 1 spot*', 'rude. true. but RUDE xD'],
        loveU: ['ily 2 {n} <333 dont make it weird. (make it a little weird)', 'aw. rawr <3 (u know what it means)'],
        missU: ['i miss u 2!! its been like 4 minutes </3'],
        ty: ['np. it cost me my reputation but np <3', 'any time {n}. i mean it. im ALWAYS online'],
        guess: ['WHAT. dont do this 2 me. WHAT', 'u joined a band. ur moving. u got bangs. WHAT IS IT'],

        /* little answers */
        yes: ['yesss. ok and then what', 'omg. say more. im sitting up straight 4 this'],
        yesS: ['I KNEW IT. ok so {s}. start from the beginning', '*grabs cereal* ok go. {s}. everything'],
        no: ['oh. well now i feel silly 4 getting my hopes up xD', 'liar. (i believe u) (mostly)'],
        noS: ['ok so thats a no on {s}. respect. whats the real story then', 'liar. (i believe u) (mostly)'],
        idk: ['nobody knows. thats the whole genre', 'just say the 1st thing. think about it l8r in the shower like me xD', 'thats ok. {s} will make sense in a song someday'],
        ok: ['"k"?? ur giving me a "k"?? what did i DO </3 xD', 'u said that like {s} is nothing'],
        lol: ['im being SERIOUS xD', 'dont laugh this is my LIFE (its a little funny)', 'made u laugh. adding that 2 my about me'],
        same: ['we r literally the same person. xcept i have better bangs xD', 'ugh thats y were friends'],
        omg: ['I KNOW', 'RIGHT?? i was NOT ready'],
        huh: ['sry i type faster than i think. i was still on {s}', 'its ok i dont understand me either xD'],
        really: ['really really. i swear on my hoodie', 'would i lie 2 u. (yes but not about this) xD'],
        nm: ['nothing?? nobody types "nothing" unless its SOMETHING. spill', 'the calm b4 the bulletin. ok tell me something. anything'],
        good: ['good?? suspicious. what happened', 'yay ok 1 of us should b. whats the good news'],
        bad: ['aw what happened. start at the worst part', 'ugh </3 who do i need 2 remove from my top 8'],

        /* when it got heavy: they put the bit down */
        soft: ['im here. keep going <3', '{echo}. ok. im not going anywhere', 'i turned the music down. tell me the rest <3', 'that sounds really hard. do u want me 2 listen or distract u'],

        /* when all else fails, quote you */
        answer: ['ok so {echo}. thats actually kind of deep', '{echo}?? wow i was not ready 4 that answer', 'thats fair. ill think about that in the shower'],
        echo: ['wait. {echo}?? go back. explain', '"{raw}" is going in my away message. im crediting u', 'ok but {echo}?? thats so track 3', 'hold on. {echo}?? and ur just TELLING me this. on a monday'],
        kw: ['hold on go back 2 the {kw} part', 'the {kw} part got me. what happened after that', 'thats a LOT. im stuck on the {kw} part tho. say more'],
        follow: ['wait no im still thinking about {s}', 'ok but back 2 {s}. how do u FEEL about it'],
        reopen: ['hey did anything happen w/ {s}. i was thinking about it in class', 'ok im back. i cant stop thinking about {s}. update me'],
        gossip: ['wait. {who} told me {x}. is that TRUE', 'heyyy so {who} said {x}?? and i had 2 hear it from {who}?? </3']
    };

    const PLAIN = {
        howru: ['Busy, but good. How are you?', "Can't complain. How about you?"], doing: ['{x} You?'], late: ['It is {hour}. Go to bed. I will if you will.'],
        where: ['{city}.'], age: ['{age}. It feels like more on this website.'], faveMusic: ['{x}.'], fave: ['{x}.'], faveSong: ['"{x}." I know. I know.'], name: ['{x}. It says so right there.'],
        job: ['{x}. It is mostly email.'], nojob: ['This, apparently.'], single: ['My profile says "{x}". I will leave it at that.'], crushSelf: ['I am at work.'],
        rankIn: ['You are #{rank}. Do not tell the others.'], rankOut: ['You are not on it. It is not personal. It is eight squares.'], myTop: ['{x}. Please do not start anything.'],
        likeOnProfile: ['Yes, {x} is on my profile. I meant it.'], bandLike: ['{x}? They are good. Loud, but good.'], bandMeh: ['I have heard {x} through a wall. Many walls.'],
        like: ['{x}? Sure. I like that.'], dislike: ['{x}? Not for me.'], meh: ['I have no strong feelings about {x}. That is what being an adult is.'], aboutRank: [''],
        aboutMe: ['You are one of the good ones. You say "xD" out loud, but you are one of the good ones.'], aboutSelf: ['I am a guy with a computer.'], future: ['I do not know what {x} is. Is that something people want?'],
        advice: ['Should you {x}? Sleep on it. Then probably yes.'], choose: ['{x}. Final answer.'], invite: ['{x}? I have work. But thank you for asking.'], canU: ['I can try. No promises before Friday.'],
        whyU: ['Honestly, it seemed like a good idea at the time.'], why: ['I have asked that in several meetings.'], when: ['Soon. Do not hold me to it.'], howto: ['Read the instructions, then {x}. Nobody ever reads the instructions.'],
        yesnoQ: ['Yes, I think so.', 'Probably not.'], who: ['I would have to check.'], whatQ: ['I am not sure what {x} is. I will look into it.'], joke: ['A bassist shows up to load-in on time. That is the joke.'], secret: ['I turn the profile songs off. All of them. First thing.'],
        bored: ['Go outside. Come back. We will still be here.'], bingoCount: ['You have {bingos} bingos. I checked. I do not know why I checked.'], bingoNone: ['Zero bingos so far. No pressure.'],
        rankNow: ['I see I am #{myrank} on your page. Thank you.'], rankGone: ['I noticed I am not in your Top 8. It is fine. It happens every day.'], songNow: ['Your page is playing {song}. I can hear it from here.'],
        remName: ['You are {n}. Of course.'], remFact: ['{x}. I pay attention.'], remNo: ['I do not think you told me.'], remTalk: ['We were talking about {s}.'], remTalkNo: ['Nothing yet.'], learnName: ['{n}. Got it.'],
        learnBand: ['{x}. I will give them a listen.'], learnSong: ['"{x}". Writing that down.'], learnPet: ['{x}. That is a good name.'],
        dumped: ['I am sorry. Are you okay?'], didDump: ['That is hard to do. Was it the right call?'], died: ['I am so sorry about {x}. Tell me about them.'], failed: ['You failed {x}? It happens. There is always another one.'], passed: ['You passed {x}! Good. Really good.'],
        got: ['You got {x}? Nice. Put a photo up.'], lost: ['You lost {x}? Check the last place you sat down.'], broke: ['{x} broke? Did you try turning it off and on?'], crush: ['You like {x}? Then say hi to them. That is the whole trick.'], crushMe: ["That is kind. I am everyone's friend, though. It is a conflict of interest."],
        famDid: ['{x}? What happened right before that?'], famGood: ['{x}? That is nice. Say thank you.'], hate: ['{x}? What did it do?'], loveIt: ['{x} is a good one. What do you like about it?'], miss: ['That is rough. What do you miss most about {x}?'], bday: ['Happy birthday, {n}! Have some cake.'],
        tired: ['Then go to sleep. The internet will be here.'], hungry: ['Eat something. I am having {food}.'], mad: ['What happened?'], happy: ['That is great to hear. What happened?'], nervous: ['That makes sense. What is the worst part?'], sick: ['Get some rest. Soup helps.'], cold: ['Wear a coat over the hoodie.'], confused: ['Which part?'],
        sorryU: ['No harm done.'], feel: ['You are {x}? What is behind that?'], want: ['Then {x}. What is in the way?'], wantThing: ['{x}? Good thing to want.'], cant: ["Why can't you {x}?"], did: ['You {x}? How did it go?'], think: ['{x}? You might be right.'], thirdIs: ['{x}? I had not heard that.'], theySaid: ['{x}? What did you say?'], agree: ['{x}. I can see that.'], hello: ['Hey! How is it going?', 'Hi. What is going on?'], bye: ['Talk to you later.', 'Take it easy.'],
        faveSmall: ['{x}.'], playing: ['"{x}." It has been on for an hour.'], recommend: ['{x}. I liked it.'], whatDo: ['Start with the easy part.'], whatIf: ['Then we deal with it. It is usually fine.'], canI: ['Sure. Just put it back when you are done.', 'I do not see why not.'], going: ['{x}? Have fun. Bring a jacket.'], iCan: ['You can {x}? That is good to know.'], agreeGood: ['Glad to hear it.'],
        youDid: ['I did. In my defense, it was a long week.'], youShould: ['You may be right. I will put it on the list.'], comfort: ['I do. That is at least one, and I am hard to impress.'], tySoft: ['Any time. I mean that.'],
        nice: ['Thank you. That made my day.'], mean: ['Fair enough. I have read worse today.'], loveU: ['Thanks, {n}. You are a good friend.'], missU: ['I have been here the whole time.'], ty: ['Any time.'], guess: ['What?'],
        yes: ['Okay. Go on.'], yesS: ['Okay. So, {s}. Go on.'], no: ['Fair enough.'], noS: ['Alright. We can leave {s} alone.'], idk: ['That is okay. Think about it.'], ok: ['Okay.', 'Good talk.'], lol: ['I am glad somebody laughed.'], same: ['Good. We agree.'], omg: ['I know.'], huh: ['Sorry. I was still on {s}.', 'Sorry. Long day.'], really: ['Really.'],
        nm: ['Enjoy it. Quiet days are rare.'], good: ['Good. Glad to hear it.'], bad: ['Sorry to hear it. What happened?'],
        soft: ['I am here. Take your time.', 'That sounds heavy. Tell me the rest.', 'I am listening. What do you need right now?'], answer: ['Okay. Tell me more about that.'], echo: ['{echo}? Tell me more.', '{echo}? How did that come about?'], kw: ['Go back to the {kw} part.'],
        follow: ['One more thing about {s}. Are you okay with it?'], reopen: ['Did anything come of {s}?'], gossip: ['I heard {x}. You do not have to tell me.']
    };

    root.MSChatLines = { PERSONA: PERSONA, ABOUT: ABOUT, THINGS: THINGS, MOODS: MOODS, SCENE: SCENE, PLAIN: PLAIN };
})(typeof window === 'undefined' ? globalThis : window);
