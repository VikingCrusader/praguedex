// One wry line per filter, shown under the map on Explore at 2K while that filter
// is on (2026-11-08, user's call). The rarity lines are short versions of
// RARITY_BLURB, which stays for the Guide. War, memorial and Jewish labels are
// deliberately plain. A new label needs a line here (filterBlurbs.test.js).
export const LABEL_BLURB = {
  cultural: {
    en: 'Theatres, galleries and concert halls: where Prague goes to feel things indoors.',
    cz: 'Divadla, galerie a koncertní síně: tady se Praha dojímá pod střechou.',
    zh: '剧院、画廊、音乐厅：布拉格专门用来在室内感动自己的地方。',
    de: 'Theater, Galerien und Konzertsäle: Hier geht Prag hin, um drinnen etwas zu fühlen.',
  },
  museum: {
    en: 'History, behind glass and politely asking you not to touch.',
    cz: 'Dějiny za sklem, které vás zdvořile prosí, abyste nesahali.',
    zh: '历史都在玻璃后面，并礼貌地请你别碰。',
    de: 'Geschichte hinter Glas, die dich höflich bittet, nichts anzufassen.',
  },
  monument: {
    en: 'Stone, bronze and names: what the city decided must not be forgotten.',
    cz: 'Kámen, bronz a jména: to, na co město nechce zapomenout.',
    zh: '石头、青铜和名字：这座城市不肯忘记的事。',
    de: 'Stein, Bronze und Namen: was die Stadt beschlossen hat, nicht zu vergessen.',
  },
  sculpture: {
    en: 'The residents who never move and still get all the photos.',
    cz: 'Obyvatelé, kteří se nikdy nehnou, a přesto mají všechny fotky.',
    zh: '一动不动的居民，照片却都被他们抢了。',
    de: 'Bewohner, die sich nie bewegen und trotzdem alle Fotos abbekommen.',
  },
  communism: {
    en: 'Forty-one years of the future, preserved in concrete.',
    cz: 'Čtyřicet jedna let budoucnosti, zalitých do betonu.',
    zh: '整整四十一年的“美好未来”，都浇筑在混凝土里了。',
    de: 'Einundvierzig Jahre Zukunft, in Beton konserviert.',
  },
  prehistory: {
    en: 'Princesses with prophecies, and archaeologists asking for sources.',
    cz: 'Kněžny s věštbami a archeologové, kteří chtějí vidět prameny.',
    zh: '公主负责预言，考古学家负责要证据。',
    de: 'Fürstinnen mit Prophezeiungen und Archäologen, die nach Quellen fragen.',
  },
  medieval: {
    en: 'Kings, plagues and walls thick enough to outlast both.',
    cz: 'Králové, mor a zdi dost tlusté na to, aby přežily obojí.',
    zh: '国王、瘟疫，还有比这两样都活得久的厚墙。',
    de: 'Könige, Seuchen und Mauern, dick genug, um beide zu überdauern.',
  },
  'early-modern': {
    en: 'Habsburgs, alchemists and a fresh use for windows.',
    cz: 'Habsburkové, alchymisté a nové využití oken.',
    zh: '哈布斯堡、炼金术士，以及窗户的新用法。',
    de: 'Habsburger, Alchemisten und eine neue Verwendung für Fenster.',
  },
  'national-revival': {
    en: 'A nation rediscovers its language and immediately builds a theatre.',
    cz: 'Národ si vzpomene na svůj jazyk a hned staví divadlo.',
    zh: '一个民族想起了自己的语言，然后立刻盖了座剧院。',
    de: 'Ein Volk entdeckt seine Sprache wieder und baut sofort ein Theater.',
  },
  'world-wars': {
    en: 'Two wars, and the places that still carry them.',
    cz: 'Dvě války a místa, která je nesou dodnes.',
    zh: '两场战争，和至今还背负着它们的地方。',
    de: 'Zwei Kriege und die Orte, die sie bis heute tragen.',
  },
  romanesque: {
    en: 'Thick walls, small windows, and no patience for decoration.',
    cz: 'Tlusté zdi, malá okna a žádná trpělivost na ozdoby.',
    zh: '墙厚，窗小，对装饰毫无耐心。',
    de: 'Dicke Mauern, kleine Fenster und keine Geduld für Schmuck.',
  },
  gothic: {
    en: 'Pointing at heaven since the Middle Ages, in case heaven forgot.',
    cz: 'Od středověku ukazuje do nebe, kdyby nebe náhodou zapomnělo.',
    zh: '从中世纪起就一直指着天，生怕上帝没注意到。',
    de: 'Zeigt seit dem Mittelalter zum Himmel, falls der Himmel es vergessen hat.',
  },
  renaissance: {
    en: "Italy's good manners, with facades scratched to look like cut stone.",
    cz: 'Italské způsoby a fasády vyškrábané tak, aby vypadaly jako tesaný kámen.',
    zh: '意大利来的好教养，外加把墙面刮出石块模样的手艺。',
    de: 'Italienische Manieren und Fassaden, so gekratzt, dass sie wie behauener Stein aussehen.',
  },
  baroque: {
    en: 'If a surface is still empty, add an angel.',
    cz: 'Zbyla prázdná plocha? Přidejte anděla.',
    zh: '哪儿还空着，就往哪儿加个天使。',
    de: 'Ist noch eine Fläche frei, kommt ein Engel drauf.',
  },
  classicism: {
    en: 'Columns, symmetry and a firm belief that the Greeks were right.',
    cz: 'Sloupy, symetrie a pevná víra, že Řekové měli pravdu.',
    zh: '柱子、对称，以及坚信希腊人说得都对。',
    de: 'Säulen, Symmetrie und der feste Glaube, dass die Griechen recht hatten.',
  },
  historicism: {
    en: 'Every past style at once, and none of them actually old.',
    cz: 'Všechny minulé slohy najednou a žádný z nich doopravdy starý.',
    zh: '过去的风格全都来一遍，而且没有一样是真老。',
    de: 'Alle früheren Stile auf einmal, und keiner davon wirklich alt.',
  },
  'art-nouveau': {
    en: 'The moment architects discovered curves and could not stop.',
    cz: 'Chvíle, kdy architekti objevili křivky a nedokázali přestat.',
    zh: '建筑师发现了曲线，然后就再也停不下来了。',
    de: 'Der Moment, als Architekten die Kurve entdeckten und nicht mehr aufhören konnten.',
  },
  cubism: {
    en: 'Elsewhere Cubism stayed in the paintings. Prague moved in.',
    cz: 'Jinde zůstal kubismus na plátně. Praha se do něj nastěhovala.',
    zh: '别处的立体主义待在画布上，布拉格直接住了进去。',
    de: 'Anderswo blieb der Kubismus auf der Leinwand. Prag ist eingezogen.',
  },
  functionalism: {
    en: 'Flat roofs, big windows, and an ornament ban strictly enforced.',
    cz: 'Plochá střecha, velká okna a přísný zákaz ozdob.',
    zh: '平屋顶、大窗户，装饰一律严禁入内。',
    de: 'Flachdach, große Fenster und ein streng durchgesetztes Ornamentverbot.',
  },
  brutalism: {
    en: 'Concrete with nothing to hide and no wish to be liked.',
    cz: 'Beton, který nemá co skrývat a nestojí o vaši přízeň.',
    zh: '混凝土，没什么好隐瞒，也不打算讨你喜欢。',
    de: 'Beton, der nichts zu verbergen hat und nicht gemocht werden will.',
  },
  contemporary: {
    en: "Prague's newest buildings, still waiting for locals to forgive them.",
    cz: 'Nejnovější stavby Prahy, které ještě čekají, až jim místní odpustí.',
    zh: '布拉格最新的房子，还在等本地人原谅它们。',
    de: 'Prags neueste Gebäude, die noch darauf warten, dass die Einheimischen ihnen verzeihen.',
  },
  church: {
    en: "In one of Europe's least religious countries, a remarkable number of towers.",
    cz: 'V jedné z nejméně věřících zemí Evropy nápadně mnoho věží.',
    zh: '在欧洲最不信教的国家之一，塔尖却多得出奇。',
    de: 'In einem der am wenigsten religiösen Länder Europas bemerkenswert viele Türme.',
  },
  bridge: {
    en: 'The Vltava keeps getting in the way. These are the polite replies.',
    cz: 'Vltava pořád překáží. Tohle jsou zdvořilé odpovědi.',
    zh: '伏尔塔瓦河总挡路，这些是布拉格的礼貌回应。',
    de: 'Die Moldau ist ständig im Weg. Das hier sind die höflichen Antworten.',
  },
  academy: {
    en: "Central Europe's oldest university, and students still late for it.",
    cz: 'Nejstarší univerzita ve střední Evropě a studenti na ni pořád chodí pozdě.',
    zh: '中欧最古老的大学，学生至今还在迟到。',
    de: 'Die älteste Universität Mitteleuropas, und die Studenten kommen immer noch zu spät.',
  },
  landmark: {
    en: 'The places you tell your friends you definitely saw.',
    cz: 'Místa, o kterých přátelům řeknete, že jste je určitě viděli.',
    zh: '回去跟朋友吹牛时，一定要提的那些地方。',
    de: 'Die Orte, von denen du deinen Freunden erzählst, dass du sie ganz bestimmt gesehen hast.',
  },
  palace: {
    en: 'Nobles competing with their neighbours, one staircase at a time.',
    cz: 'Šlechtici soutěží se sousedy, schodiště po schodišti.',
    zh: '贵族们跟邻居较劲，一段楼梯接一段楼梯地较。',
    de: 'Adelige im Wettstreit mit den Nachbarn, Treppenhaus um Treppenhaus.',
  },
  villa: {
    en: "One family, several architects, and a garden that knows it's being looked at.",
    cz: 'Jedna rodina, pár architektů a zahrada, která ví, že se na ni díváte.',
    zh: '一户人家，几位建筑师，还有一座知道你在看它的花园。',
    de: 'Eine Familie, mehrere Architekten und ein Garten, der weiß, dass man ihn anschaut.',
  },
  monastery: {
    en: 'Silence, beer and very good libraries.',
    cz: 'Ticho, pivo a velmi dobré knihovny.',
    zh: '安静、啤酒，还有好得过分的图书馆。',
    de: 'Stille, Bier und sehr gute Bibliotheken.',
  },
  park: {
    en: 'Where Prague goes to sit down.',
    cz: 'Sem si Praha chodí sednout.',
    zh: '布拉格坐下来歇脚的地方。',
    de: 'Wo Prag sich hinsetzt.',
  },
  nature: {
    en: "Proof the city has an outdoors, and that it's uphill.",
    cz: 'Důkaz, že i Praha má přírodu a že vede do kopce.',
    zh: '证明这座城市也有户外，而且是上坡路。',
    de: 'Der Beweis, dass die Stadt ein Draußen hat, und dass es bergauf geht.',
  },
  'village-and-town': {
    en: 'Places where the pub, the church and the gossip share one square.',
    cz: 'Místa, kde hospoda, kostel a drby sdílejí jedno náměstí.',
    zh: '酒馆、教堂和闲话，共用一个广场的地方。',
    de: 'Orte, an denen sich Wirtshaus, Kirche und Klatsch einen Platz teilen.',
  },
  city: {
    en: "Whole towns, each convinced it's the real capital of something.",
    cz: 'Celá města a každé přesvědčené, že je hlavním městem něčeho.',
    zh: '一座座城市，个个都觉得自己才是某方面的首都。',
    de: 'Ganze Städte, jede überzeugt, die wahre Hauptstadt von irgendetwas zu sein.',
  },
  'restaurants-and-cafes': {
    en: 'Historic interiors, serious cakes, and waiters in no particular hurry.',
    cz: 'Historické interiéry, vážně míněné dorty a číšníci, kteří nikam nespěchají.',
    zh: '老派的内饰，认真的蛋糕，和完全不赶时间的服务员。',
    de: 'Historische Interieurs, ernsthafte Torten und Kellner ohne besondere Eile.',
  },
  cafe: {
    en: "Somewhere to spend the afternoon you told everyone you'd spend working.",
    cz: 'Kde strávit odpoledne, o kterém jste všem tvrdili, že budete pracovat.',
    zh: '用来度过那个你跟所有人说要加班的下午。',
    de: 'Für den Nachmittag, von dem du allen erzählt hast, du würdest arbeiten.',
  },
  'hidden-gem': {
    en: "Not on the tour. Please don't tell the tour.",
    cz: 'V průvodci to není. Průvodci to prosím neříkejte.',
    zh: '旅行团不来这儿。请别告诉旅行团。',
    de: 'Steht in keinem Reiseprogramm. Bitte verrat es den Reisegruppen nicht.',
  },
  square: {
    en: 'A big empty space that history keeps borrowing.',
    cz: 'Velký prázdný prostor, který si dějiny pořád půjčují.',
    zh: '一大片空地，历史总爱来借用。',
    de: 'Eine große leere Fläche, die sich die Geschichte immer wieder ausleiht.',
  },
  transport: {
    en: "Prague's finest architecture is sometimes where you change trains.",
    cz: 'Nejlepší pražská architektura je občas tam, kde přestupujete.',
    zh: '布拉格最好的建筑，有时就在你换乘的地方。',
    de: 'Prags schönste Architektur steht manchmal genau dort, wo du umsteigst.',
  },
  tower: {
    en: 'A lot of stairs, and a very good argument for them at the top.',
    cz: 'Spousta schodů a nahoře velmi dobrý důvod, proč je vyjít.',
    zh: '楼梯很多，但顶上的风景很会讲道理。',
    de: 'Viele Stufen, und oben ein sehr gutes Argument dafür.',
  },
  street: {
    en: 'The neighbourhoods themselves: no entry ticket, plenty of corners.',
    cz: 'Samotné čtvrti a ulice: žádné vstupné, spousta rohů.',
    zh: '街区本身：不要门票，拐角管够。',
    de: 'Die Viertel selbst: kein Eintritt, jede Menge Ecken.',
  },
  municipal: {
    en: 'Offices, stamps and remarkably beautiful staircases.',
    cz: 'Úřady, razítka a překvapivě krásná schodiště.',
    zh: '办公室、公章，还有漂亮得不像话的楼梯。',
    de: 'Ämter, Stempel und erstaunlich schöne Treppenhäuser.',
  },
  factory: {
    en: 'Prague used to make things here. Now it makes flat whites.',
    cz: 'Tady Praha kdysi vyráběla věci. Dnes vyrábí flat white.',
    zh: '布拉格以前在这儿造机器，现在在这儿做咖啡。',
    de: 'Früher stellte Prag hier Dinge her. Heute stellt es Flat Whites her.',
  },
  embassy: {
    en: 'A small piece of abroad, usually in a very good palace.',
    cz: 'Kousek ciziny, obvykle ve velmi dobrém paláci.',
    zh: '一小块外国，通常住在一座很不错的宫殿里。',
    de: 'Ein kleines Stück Ausland, meist in einem sehr guten Palais.',
  },
  ruin: {
    en: 'Buildings that have stopped trying and look better for it.',
    cz: 'Stavby, které to vzdaly, a sluší jim to.',
    zh: '放弃了挣扎的建筑，反而更好看了。',
    de: 'Gebäude, die es aufgegeben haben und dadurch besser aussehen.',
  },
  jewish: {
    en: 'A thousand years of a community, and what it left standing.',
    cz: 'Tisíc let jedné obce a to, co po ní zůstalo stát.',
    zh: '一个社群的千年，和它留下的东西。',
    de: 'Tausend Jahre einer Gemeinde und das, was von ihr stehen geblieben ist.',
  },
  waterbody: {
    en: "Ponds, rivers and the odd reservoir: Bohemia's answer to having no sea.",
    cz: 'Rybníky, řeky a sem tam přehrada: česká odpověď na chybějící moře.',
    zh: '池塘、河流，偶尔一座水库：波希米亚对没有海的回应。',
    de: 'Teiche, Flüsse und hier und da ein Stausee: Böhmens Antwort darauf, kein Meer zu haben.',
  },
  geology: {
    en: "Rocks older than any of Prague's arguments.",
    cz: 'Skály starší než všechny pražské spory.',
    zh: '比布拉格所有争吵都古老的石头。',
    de: 'Felsen, älter als jeder Prager Streit.',
  },
  homestead: {
    en: 'A house, a yard, some geese, and centuries of opinions on the neighbours.',
    cz: 'Dům, dvůr, pár hus a staletí názorů na sousedy.',
    zh: '一座房子，一个院子，几只鹅，和几百年来对邻居的意见。',
    de: 'Ein Haus, ein Hof, ein paar Gänse und Jahrhunderte voller Meinungen über die Nachbarn.',
  },
  gate: {
    en: 'Built to keep people out. These days, mostly where they arrange to meet.',
    cz: 'Postavené, aby nikoho nepustily dovnitř. Dnes se u nich hlavně schází.',
    zh: '当初修来把人挡在外面，如今主要用来约人见面。',
    de: 'Gebaut, um Leute draußen zu halten. Heute verabredet man sich vor allem dort.',
  },
  island: {
    en: 'Ten minutes from the Old Town, and you are a castaway.',
    cz: 'Deset minut od Starého Města a jste trosečník.',
    zh: '离老城十分钟，你就成了荒岛余生的人。',
    de: 'Zehn Minuten von der Altstadt, und du bist ein Schiffbrüchiger.',
  },
  outside: {
    en: 'Beyond the tram lines, where the map starts to feel ambitious.',
    cz: 'Za koncem tramvají, kde začíná být mapa ambiciózní.',
    zh: '电车到不了的地方，地图开始变得有野心。',
    de: 'Jenseits der Straßenbahnlinien, wo der Stadtplan ehrgeizig wird.',
  },
  'castle and fortress': {
    en: 'Built to keep everyone out; now charging them admission.',
    cz: 'Postaveno, aby se nikdo nedostal dovnitř. Dnes se tam vybírá vstupné.',
    zh: '当年修来不让人进，如今收门票请人进。',
    de: 'Gebaut, um alle draußen zu halten; heute verlangen sie Eintritt.',
  },
  chateau: {
    en: 'Castles for people who had stopped expecting a siege.',
    cz: 'Hrady pro ty, kdo už žádné obléhání nečekali.',
    zh: '给不再担心被围城的贵族住的城堡。',
    de: 'Burgen für Leute, die nicht mehr mit einer Belagerung rechneten.',
  },
  house: {
    en: 'Before street numbers, a golden pear over the door was the address.',
    cz: 'Než přišla čísla popisná, adresou byla zlatá hruška nad dveřmi.',
    zh: '没有门牌号的年代，门楣上的金梨就是地址。',
    de: 'Vor den Hausnummern war eine goldene Birne über der Tür die Adresse.',
  },
  commercial: {
    en: 'Banks, shops and offices: the city at work, occasionally in marble.',
    cz: 'Banky, obchody a kanceláře: město při práci, občas v mramoru.',
    zh: '银行、商店和写字楼：上班中的城市，偶尔穿着大理石。',
    de: 'Banken, Läden und Büros: die Stadt bei der Arbeit, gelegentlich in Marmor.',
  },
  cemetery: {
    en: 'Where the city keeps its names.',
    cz: 'Tady si město uchovává svá jména.',
    zh: '这座城市安放名字的地方。',
    de: 'Wo die Stadt ihre Namen aufbewahrt.',
  },
  viewpoint: {
    en: 'Places to stop, catch your breath and count the spires.',
    cz: 'Místa, kde se zastavíte, vydechnete a spočítáte věže.',
    zh: '停下来，喘口气，数一数尖塔。',
    de: 'Orte zum Stehenbleiben, Durchatmen und Türmezählen.',
  },
  underground: {
    en: 'Tunnels, bunkers and cellars: the Prague you walk on without seeing.',
    cz: 'Tunely, kryty a sklepy: Praha, po které chodíte, aniž byste ji viděli.',
    zh: '隧道、地堡和地窖：你每天踩在脚下却从没见过的布拉格。',
    de: 'Tunnel, Bunker und Keller: das Prag, über das du läufst, ohne es zu sehen.',
  },
  theatre: {
    en: 'Velvet seats, gilded boxes and a city that still dresses up for the opera.',
    cz: 'Sametová křesla, zlacené lóže a město, které se do opery pořád svátečně obléká.',
    zh: '丝绒座椅、镀金包厢，还有一座去看歌剧依然要盛装的城市。',
    de: 'Samtsitze, vergoldete Logen und eine Stadt, die sich für die Oper immer noch schick macht.',
  },
  sports: {
    en: 'Where Prague shouts, mostly at referees.',
    cz: 'Tady Praha křičí, většinou na rozhodčí.',
    zh: '布拉格放声大喊的地方，大多是冲着裁判。',
    de: 'Wo Prag schreit, meistens den Schiedsrichter an.',
  },
  brewery: {
    en: 'The national industry, practised with great seriousness since the Middle Ages.',
    cz: 'Národní obor, provozovaný s velkou vážností už od středověku.',
    zh: '国民产业，从中世纪起就被认真对待。',
    de: 'Die Nationalindustrie, seit dem Mittelalter mit großem Ernst betrieben.',
  },
  hospital: {
    en: 'Old walls that have seen more of the city at its worst, and its best, than any square.',
    cz: 'Staré zdi, které viděly město v jeho nejhorších i nejlepších chvílích víc než kterékoli náměstí.',
    zh: '这些老墙见过的人间悲喜，比哪个广场都多。',
    de: 'Alte Mauern, die die Stadt in ihren schlimmsten und besten Stunden öfter gesehen haben als jeder Platz.',
  },
  mill: {
    en: 'Every stream in Prague once had a job, and this was it.',
    cz: 'Každý pražský potok kdysi chodil do práce. Tohle byla ta práce.',
    zh: '布拉格的每条小溪当年都有份工作，就是这个。',
    de: 'Jeder Prager Bach hatte früher einen Job, und das hier war er.',
  },
  fountain: {
    en: 'Water, stone and somebody mythological getting splashed.',
    cz: 'Voda, kámen a nějaká mytologická postava, která je celá mokrá.',
    zh: '水、石头，再加一位被溅了一身的神话人物。',
    de: 'Wasser, Stein und irgendeine mythologische Gestalt, die nass gespritzt wird.',
  },
  vineyard: {
    en: 'Charles IV planted vines here, and Prague never quite gave them up.',
    cz: 'Karel IV. tu sázel vinnou révu a Praha se jí nikdy úplně nevzdala.',
    zh: '查理四世在这里种下葡萄，布拉格就再也没舍得拔掉。',
    de: 'Karl IV. pflanzte hier Reben, und Prag hat sie nie ganz aufgegeben.',
  },
  housing: {
    en: 'Panel blocks by the thousand, and a third of the city calls them home.',
    cz: 'Paneláky po tisících a třetina města jim říká domov.',
    zh: '成千上万的板楼，三分之一的布拉格人管这里叫家。',
    de: 'Plattenbauten zu Tausenden, und ein Drittel der Stadt nennt sie Zuhause.',
  },
};

export const PACK_BLURB = {
  en: 'One walkable corner of the city per pack. Three cards tear it open, all of them pay properly.',
  cz: 'Co balíček, to jeden kout města na procházku. Tři karty ho roztrhnou, všechny se pořádně vyplatí.',
  zh: '一个卡包，一片走得完的街区。收集三张就能撕开，集齐才有大奖。',
  de: 'Jedes Paket ist eine Ecke der Stadt, die man zu Fuß schafft. Drei Karten reißen es auf, und alle zahlen sich richtig aus.',
};

export const TREASURE_BLURB = {
  en: 'These ones had no address, only clues.',
  cz: 'Tyhle karty neměly adresu, jen stopy.',
  zh: '这些卡片没有地址，只有线索。',
  de: 'Diese hier hatten keine Adresse, nur Hinweise.',
};

export const RARITY_QUIP = {
  common: {
    en: "Printed on plain cream paper, because this is Prague's everyday scenery: the church you pass, the old house on the corner, the small park down the road. Tour groups skip them, yet they are what the city is really made of. Anywhere else, each one would be a postcard.",
    cz: 'Tištěné na obyčejném krémovém papíře, protože tohle je každodenní pražská kulisa: kostel, kolem kterého chodíte, starý dům na rohu, malý park o ulici dál. Zájezdy je míjejí, a přitom z nich město doopravdy je. Kdekoli jinde by každé z nich bylo pohlednicí.',
    zh: '印在朴素的米色纸上，因为这是布拉格的日常风景：路过的教堂、街角的老楼、社区里的小公园。旅行团不会来，这座城市却正是由它们组成的。放到别的城市，每一处都够格上明信片。',
    de: 'Gedruckt auf schlichtem cremefarbenem Papier, denn das ist Prags Alltagskulisse: die Kirche, an der du vorbeigehst, das alte Haus an der Ecke, der kleine Park die Straße runter. Reisegruppen lassen sie links liegen, dabei besteht die Stadt eigentlich aus ihnen. Anderswo wäre jeder dieser Orte eine Postkarte.',
  },
  rare: {
    en: "Places that make you look twice in the street, for an unusual shape or a good story behind them. You'll walk past, stop, and walk back. Carefully: they're porcelain.",
    cz: 'Místa, kvůli kterým se na ulici ohlédnete, ať už pro neobvyklý tvar, nebo pro dobrý příběh. Projdete kolem, zastavíte se a vrátíte se. Opatrně, jsou z porcelánu.',
    zh: '走在街上会让你忍不住多看一眼的地方，要么造型别致，要么背后藏着一段好故事。你会走过去，停下来，再退回来。轻拿轻放，它们是瓷做的。',
    de: 'Orte, nach denen du dich auf der Straße umdrehst, wegen einer ungewöhnlichen Form oder einer guten Geschichte dahinter. Du gehst vorbei, bleibst stehen und gehst zurück. Vorsicht: Sie sind aus Porzellan.',
  },
  superior: {
    en: 'Cut from jade, one step above rare: just as eye-catching, only better at hiding. They wait at the back of a courtyard, the end of a lane or the far side of a hill, and finding one feels like a small personal victory.',
    cz: 'Vybroušené z nefritu, o stupeň výš než vzácné: upoutají stejně, jen se umí lépe schovat. Čekají v hloubi dvora, na konci uličky nebo za kopcem a najít je je malé osobní vítězství.',
    zh: '玉石雕成，比稀有再高一级，一样吸引眼球，只是更会躲。它们藏在院子深处、巷子尽头或者山坡背面，找到的时候难免有点得意。',
    de: 'Aus Jade geschnitten, eine Stufe über selten: genauso auffällig, nur besser im Verstecken. Sie warten hinten im Hof, am Ende einer Gasse oder auf der anderen Seite eines Hügels, und einen davon zu finden fühlt sich an wie ein kleiner persönlicher Sieg.',
  },
  epic: {
    en: 'Grand and lavish, usually the most striking building for streets around, with a story to match the scale. The whole neighbourhood gives directions by it. They come in amethyst, the stone bishops wear on their rings, which suits a building that grand.',
    cz: 'Velkolepé a honosné, obvykle nejnápadnější stavba v širokém okolí, s příběhem odpovídajícím rozměrům. Podle ní popisuje cestu celá čtvrť. Je z ametystu, kamene biskupských prstenů, jak se na takovou nádheru sluší.',
    zh: '宏伟华丽，往往是一片城区里最醒目的建筑，背后的故事也撑得起这份气派。整片街区指路都要靠它。它们用的是紫水晶，主教戒指上的那种宝石，配得上这份排场。',
    de: 'Prachtvoll und üppig, meist das auffälligste Gebäude weit und breit, mit einer Geschichte, die zur Größe passt. Das ganze Viertel beschreibt den Weg danach. Sie sind aus Amethyst, dem Stein der Bischofsringe, und das passt zu einem so prächtigen Bau.',
  },
  mythic: {
    en: "Hard to find and rarely visited, yet they carry real historical or cultural weight. Plenty of locals couldn't tell you where they are. You won't stumble on these: you have to mean it. Fittingly, they come in Bohemian garnet, a homegrown stone the locals know and the tourists mostly don't.",
    cz: 'Těžko k nalezení a málo navštěvované, a přece historicky či kulturně zásadní. Mnohý Pražan by vám neřekl, kde jsou. Náhodou sem nezabloudíte, musíte chtít. Příhodně jsou z českého granátu, domácího kamene, který místní znají a turisté většinou ne.',
    zh: '极难寻觅，鲜有人至，却承载着重要的历史或文化意义。不少地方连本地人都说不清在哪儿。不会碰巧路过，得是真心要来。它们配的是波希米亚石榴石，本地人都认得、游客大多不知道的本土宝石。',
    de: 'Schwer zu finden und selten besucht, und doch von echtem historischem oder kulturellem Gewicht. Viele Einheimische könnten dir nicht sagen, wo sie liegen. Darüber stolperst du nicht zufällig: Du musst es wirklich wollen. Passenderweise sind sie aus böhmischem Granat, einem heimischen Stein, den die Einheimischen kennen und die Touristen meist nicht.',
  },
  legend: {
    en: "The most magnificent landmarks of Prague. Look out over the skyline from any high point and they are the first things you see, and they turn up on every postcard. If you haven't been here, you haven't really been to Prague. And they come in gold, naturally: this is Golden Prague.",
    cz: 'Nejvelkolepější památky Prahy. Při pohledu na panorama z výšky je uvidíte jako první a nechybějí na žádné pohlednici. Kdo tu nebyl, jako by v Praze nebyl. A jsou ze zlata, jak jinak: tohle je zlatá Praha.',
    zh: '布拉格最宏伟的地标。站在高处眺望天际线，一眼就能认出它们，它们也是明信片上的常客。没来过这里，就等于没来过布拉格。它们当然是金的：这可是“金色布拉格”。',
    de: 'Die prächtigsten Wahrzeichen Prags. Wer von einem beliebigen Aussichtspunkt über die Dächer schaut, sieht sie zuerst, und auf keiner Postkarte fehlen sie. Wer nicht hier war, war nicht wirklich in Prag. Und sie sind natürlich aus Gold: Das hier ist das Goldene Prag.',
  },
  expedition: {
    en: 'Beyond Prague, castles, old towns and open country are waiting. The further from Charles Bridge, the more XP, the card going from silver to amber to platinum, and the stone in the frame tells you what the trip is worth. Bring a sandwich. The tram does not go this far.',
    cz: 'Za Prahou čekají hrady, stará města a volná krajina. Čím dál od Karlova mostu, tím víc XP, karta se mění ze stříbra v jantar a pak v platinu, a kámen v rámu prozradí, kolik ta cesta stojí. Vezměte si svačinu. Tramvaj tak daleko nejede.',
    zh: '出了布拉格，还有城堡、古镇和山野在等你。离查理大桥越远，经验越多，卡片也从白银变成琥珀，再变成铂金，框上的宝石会告诉你这一趟值多少。带上三明治吧，电车到不了这儿。',
    de: 'Jenseits von Prag warten Burgen, Altstädte und offenes Land. Je weiter von der Karlsbrücke, desto mehr XP, die Karte wird von Silber zu Bernstein zu Platin, und der Stein im Rahmen verrät, was die Reise wert ist. Pack ein Butterbrot ein. So weit fährt die Straßenbahn nicht.',
  },
  // Not in ALL_RARITIES (no filter offers it); shown on a secret card's own note.
  secret: {
    en: 'These places are on no map in the app. They turn up only on the History page, beside the events they belong to, and they pay more than any expedition. You found this one by reading. Hence the obsidian: dark glass that keeps its secrets.',
    cz: 'Tato místa v aplikaci nenajdete na žádné mapě. Objeví se jen na stránce Historie, u událostí, ke kterým patří, a vynesou víc než jakákoli výprava. Tohle jste našli čtením. Proto obsidián: tmavé sklo, které si svá tajemství nechá pro sebe.',
    zh: '这些地方不在应用的任何一张地图上，只会出现在“城史”里，就在它们所属的历史事件旁边，经验也比任何远征卡都多。这一张，是你读书读出来的。所以它是黑曜石做的：一块守得住秘密的黑玻璃。',
    de: 'Diese Orte sind in der App auf keinem Stadtplan zu sehen. Sie tauchen nur auf der Seite Geschichte auf, neben den Ereignissen, zu denen sie gehören, und sie bringen mehr als jede Expedition. Diesen hier hast du durch Lesen gefunden. Daher der Obsidian: dunkles Glas, das seine Geheimnisse für sich behält.',
  },
};

// Shown under the map when no filter is on and the player's position isn't known
// or isn't in Prague; one per visit.
export const EXPLORE_TIPS = [
  {
    en: 'Click the map to see only that area\'s cards. It beats reading a list of 112 place names.',
    cz: 'Klikněte do mapy a uvidíte jen karty dané oblasti. Lepší než číst seznam 112 názvů.',
    zh: '点一下地图，只看那个区的卡片。总比读 112 个地名的列表强。',
    de: 'Klick in den Stadtplan, dann siehst du nur die Karten dieses Gebiets. Besser, als eine Liste mit 112 Ortsnamen zu lesen.',
  },
  {
    en: 'Choose All (incl. outside), then click outside Prague. Only the expedition cards will be left.',
    cz: 'Zvolte Vše (i mimo Prahu) a klikněte mimo Prahu. Zůstanou jen karty z výprav.',
    zh: '选“全部（含市外）”，再点布拉格外面，就只剩远征卡了。',
    de: 'Wähl „Alle (auch außerhalb)“ und klick dann außerhalb von Prag. Übrig bleiben nur die Expeditionskarten.',
  },
  {
    en: 'Right-click a card you have collected to admire it up close. You walked there, you may show off.',
    cz: 'Pravým kliknutím si sesbíranou kartu prohlédnete zblízka. Došli jste si pro ni, můžete se chlubit.',
    zh: '右键点击收集过的卡片，可以凑近欣赏。路是你走的，炫耀一下不过分。',
    de: 'Klick mit der rechten Maustaste auf eine gesammelte Karte, um sie aus der Nähe zu bewundern. Du bist hingelaufen, du darfst angeben.',
  },
  {
    en: 'Labels add up: the more you pick, the fewer cards survive. Gothic and bridge is a short list.',
    cz: 'Štítky se sčítají: čím víc jich vyberete, tím méně karet přežije. Gotika a most je krátký seznam.',
    zh: '标签可以叠加，选得越多，卡片越少。又是哥特式又是桥的，可没几座。',
    de: 'Kategorien summieren sich: Je mehr du wählst, desto weniger Karten bleiben übrig. Gotik plus Brücke ist eine kurze Liste.',
  },
  {
    en: 'In the cadastral map, scroll to zoom in. The village names appear once you are close enough.',
    cz: 'V katastrální mapě přiblížíte kolečkem myši. Názvy se objeví, až budete dost blízko.',
    zh: '地籍区地图可以用滚轮放大，凑得够近，地名就出来了。',
    de: 'Im Katasterplan zoomst du mit dem Mausrad. Die Ortsnamen erscheinen, sobald du nah genug dran bist.',
  },
];

// What a guest reads under the map instead of a tip: the Guide in brief, the most
// tempting parts only. One paragraph per line.
export const GUEST_INTRO = {
  en: "This is your Prague dex: over a thousand real places, each a card that starts as a question mark.\nWalk within 100 m to collect it and read its story.\nCards pay XP, rarer ones more. Achievements, Bronze to Diamond, pay extra.\nA card pack is one walkable area: three of its cards open it, all of them pay a bonus.\nOnce a day a card hides: find it for up to 10× the XP.\nSign up and go and get your first card!",
  cz: "Tohle je vaše pražské sběratelské album: přes tisíc skutečných míst, každé jako karta, která začíná jako otazník.\nDojděte do 100 metrů a karta je vaše, i s příběhem.\nKarty přinášejí XP, vzácnější víc. Úspěchy od bronzu po diamant přidávají další.\nBalíček je jedna oblast na procházku: tři karty ho otevřou, za všechny je bonus.\nJednou denně se karta ukryje: za nález až 10× víc XP.\nZaregistrujte se a vyrazte pro svou první kartu!",
  zh: "这是你的布拉格图鉴：一千多个真实地点，每个都是一张卡，一开始全是问号。\n走到100米内就能收下它，读到完整的故事。\n卡片给经验，越稀有越多；从青铜到钻石的成就还有额外奖励。\n卡包是一片走得完的街区：集三张就能撕开，集齐有大奖。\n每天有一张卡会藏起来，跟着线索找到它，最多拿十倍经验。\n注册，出门收下你的第一张卡吧！",
  de: 'Das ist dein Prager Dex: über tausend echte Orte, jeder eine Karte, die als Fragezeichen beginnt.\nGeh auf 100 m heran, um sie zu sammeln und ihre Geschichte zu lesen.\nKarten bringen XP, seltenere mehr. Erfolge von Bronze bis Diamant bringen noch etwas obendrauf.\nEin Kartenpaket ist ein Gebiet zum Ablaufen: Drei seiner Karten öffnen es, alle zusammen bringen einen Bonus.\nEinmal am Tag versteckt sich eine Karte: Finde sie für bis zu 10× XP.\nRegistrier dich und hol dir deine erste Karte!',
};
