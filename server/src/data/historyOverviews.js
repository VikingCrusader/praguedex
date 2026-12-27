// Era-overview cards (cardType 'overview'): one per era, rendered by
// HistoryOverviewCard in place of the era banner. The card shows the era's
// title, years and tagline (from historyEras.js), then this card's `title`
// as a subtitle, then `summary`: a single humorous paragraph that sets the
// era up concretely (real people, real details) without giving away its
// biggest outcomes. Nothing else: no hookLine, sidebar entry, images or
// landmarks. Appended to `historyEvents` in seedHistoryEvents.js. The seed
// is $setOnInsert, so sync an edit by deleting and re-creating the doc.

export const historyOverviews = [
  {
    slug: "era-guide-legends-origins",
    era: "legends-origins",
    cardType: "overview",
    startYear: -600,
    tone: "humorous",
    year: { en: "Prehistory – c. AD 800", cz: "Pravěk – kolem roku 800", zh: "史前 – 约公元800年", de: "Vorgeschichte – um 800 n. Chr." },
    title: {
      en: "Before Anyone Wrote It Down",
      cz: "Dřív, než to kdokoli zapsal",
      zh: "在有人动笔之前",
      de: "Bevor es jemand aufschrieb",
    },
    summary: {
      en: "Before anyone in Bohemia could write, the land was already busy: the Celts left it a name, Germanic tribes came and went, and the Slavs moved in to stay. What happened next was written down centuries later by a priest named Cosmas, who supplied a prophetess on a cliff, a ploughman chosen by a horse, and a war started by women who were tired of taking orders. Later chroniclers added whatever he forgot. Almost none of it can be proven, which has never stopped anyone, least of all the 19th-century sculptors who carved it all in stone.",
      cz: "Dřív, než v Čechách kdokoli uměl psát, bylo v zemi rušno: Keltové jí zanechali jméno, germánské kmeny přišly a zase odešly a Slované se nastěhovali natrvalo. Co se dělo potom, sepsal o staletí později kněz Kosmas, a nešetřil: věštkyně na skále, oráč, kterého vybral kůň, a válka, kterou rozpoutaly ženy, jež už nechtěly poslouchat. Pozdější kronikáři doplnili, na co zapomněl. Skoro nic z toho nejde dokázat, což ještě nikoho nezastavilo, a už vůbec ne sochaře 19. století, kteří to všechno vytesali do kamene.",
      zh: "在波希米亚还没有人会写字的时候，这片土地已经很热闹了：凯尔特人给它留下了名字，日耳曼部落来了又走，斯拉夫人搬进来，就再也没走。接下来的故事，要等好几个世纪后才由一位叫科斯马斯的神父写下来。他笔下有悬崖上的女先知，有被一匹马选中的农夫，还有一场由受够了听命于人的女人们挑起的战争。后来的编年史家又把他漏掉的情节一一补齐。这些几乎都无从证实，可这从来没拦住过任何人，尤其是19世纪那些把它们全刻进石头里的雕塑家。",
      de: "Bevor in Böhmen irgendjemand schreiben konnte, war im Land schon einiges los: Die Kelten hinterließen ihm einen Namen, germanische Stämme kamen und gingen, und die Slawen zogen ein, um zu bleiben. Was danach geschah, schrieb erst Jahrhunderte später ein Priester namens Cosmas auf. Er lieferte eine Seherin auf einem Felsen, einen Pflüger, den ein Pferd auserwählt hatte, und einen Krieg, angezettelt von Frauen, die es satthatten, Befehle entgegenzunehmen. Spätere Chronisten ergänzten, was er vergessen hatte. Beweisen lässt sich davon fast nichts, was noch nie jemanden aufgehalten hat, am wenigsten die Bildhauer des 19. Jahrhunderts, die das alles in Stein meißelten.",
    },
  },
  {
    slug: "era-guide-bohemian-duchy",
    era: "bohemian-duchy",
    cardType: "overview",
    startYear: 870,
    tone: "humorous",
    year: { en: "870–1198", cz: "870–1198", zh: "870年－1198年", de: "870–1198" },
    title: {
      en: "One Family, Three Hundred Years of Arguments",
      cz: "Jedna rodina, tři sta let hádek",
      zh: "一个家族，吵了三百年",
      de: "Eine Familie, dreihundert Jahre Streit",
    },
    summary: {
      en: "Around 870 the fog lifts, and the first duke with a real date turns out to answer to a foreign boss. From there the Přemyslid family spends three centuries running Bohemia the way some families run Christmas dinner. Saints and murderers share the same table, one brother blinds another, a young nobleman solves his marriage problem by kidnapping the bride from a convent, and a carefully drafted succession law mainly gives the fighting better paperwork. Twice Bohemia wins a royal crown, and twice it goes into the grave with the man who wore it. Meanwhile Prague quietly acquires a castle, a bishop and its first stone bridge.",
      cz: "Kolem roku 870 se mlha rozplyne a první kníže se skutečným datem má, jak se ukáže, nad sebou cizího šéfa. Pak Přemyslovci tři sta let vládnou Čechám tak, jak některé rodiny slaví Vánoce. Světci a vrazi sedí u jednoho stolu, bratr oslepí bratra, mladý šlechtic vyřeší svůj sňatek únosem nevěsty z kláštera a pečlivě sepsaný nástupnický řád dodá bojům hlavně lepší papíry. Dvakrát Čechy získají královskou korunu a dvakrát skončí v hrobě s tím, kdo ji nosil. Praha mezitím potichu získá hrad, biskupa a svůj první kamenný most.",
      zh: "870年前后，迷雾散去，第一位有确切年代的公爵登场，结果发现他头上还有个外国老板。此后三百年，普热米斯尔家族治理波希米亚的方式，很像某些家庭过年吃团圆饭：圣徒和凶手坐在同一张桌上，有人亲手弄瞎了自己的哥哥，一位年轻贵族解决婚事的办法是直接从修道院里抢新娘，一部精心起草的继承法，主要作用是让争斗的手续更齐全。波希米亚两次赢来王冠，两次都跟着戴它的人进了坟墓。与此同时，布拉格悄悄有了城堡、主教，还有第一座石桥。",
      de: "Um 870 lichtet sich der Nebel, und der erste Herzog mit einem echten Datum entpuppt sich als Mann, der einem fremden Chef Rechenschaft schuldet. Von da an regieren die Přemysliden Böhmen drei Jahrhunderte lang so, wie manche Familien Weihnachten feiern. Heilige und Mörder sitzen am selben Tisch, ein Bruder blendet den anderen, ein junger Adliger löst sein Heiratsproblem, indem er die Braut aus einem Kloster entführt, und ein sorgfältig ausgearbeitetes Erbfolgegesetz verschafft dem Streit vor allem besseren Papierkram. Zweimal gewinnt Böhmen eine Königskrone, und zweimal geht sie mit dem Mann ins Grab, der sie trug. Nebenbei kommt Prag ganz leise zu einer Burg, einem Bischof und seiner ersten steinernen Brücke.",
    },
  },
  {
    slug: "era-guide-rise-of-a-kingdom",
    era: "rise-of-a-kingdom",
    cardType: "overview",
    startYear: 1199,
    tone: "humorous",
    year: { en: "1199–1306", cz: "1199–1306", zh: "1199年－1306年", de: "1199–1306" },
    title: {
      en: "A Crown Worth Fighting For",
      cz: "Koruna, o kterou stálo za to bojovat",
      zh: "一顶值得争的王冠",
      de: "Eine Krone, um die es sich zu kämpfen lohnt",
    },
    summary: {
      en: "The crown finally stays put, and the Přemyslids immediately start testing how far it can reach. Silver turns up in the hills, German settlers arrive by invitation, and wooden Prague slowly turns to stone. A princess turns down an emperor, a king nicknamed \"Iron and Golden\" collects duchies all the way to the Adriatic, and a boy king turns silver into a coin the whole region ends up copying. For a hundred years it looks as though the Přemyslids will never run out of heirs.",
      cz: "Koruna konečně drží a Přemyslovci okamžitě zkoušejí, kam až dosáhne. V kopcích se objeví stříbro, na pozvání přicházejí němečtí osadníci a dřevěná Praha se pomalu mění v kamennou. Princezna odmítne císaře, král přezdívaný „železný a zlatý“ sbírá vévodství až k Jadranu a chlapec na trůně promění stříbro v minci, kterou nakonec napodobí celý region. Celých sto let to vypadá, že Přemyslovcům dědicové nikdy nedojdou.",
      zh: "王冠终于戴稳了，普热米斯尔家族马上开始试探它的手能伸多远。山里挖出了白银，德意志移民受邀而来，木头搭的布拉格慢慢变成了石头城。一位公主拒绝了皇帝的求婚，一位外号“铁与金”的国王把公国一路收集到了亚得里亚海边，一位少年国王把白银铸成了整个地区后来都照着铸的钱币。整整一百年里，看上去普热米斯尔家族的继承人永远也用不完。",
      de: "Die Krone bleibt endlich, wo sie ist, und die Přemysliden testen sofort, wie weit sie reicht. In den Bergen taucht Silber auf, deutsche Siedler kommen auf Einladung, und das hölzerne Prag wird langsam zu Stein. Eine Prinzessin weist einen Kaiser ab, ein König mit dem Beinamen „der Eiserne und Goldene“ sammelt Herzogtümer bis an die Adria, und ein Kindkönig macht aus Silber eine Münze, die bald die ganze Region nachahmt. Hundert Jahre lang sieht es so aus, als könnten den Přemysliden die Erben nie ausgehen.",
    },
  },
  {
    slug: "era-guide-crown-changes-hands",
    era: "crown-changes-hands",
    cardType: "overview",
    startYear: 1306,
    tone: "humorous",
    year: { en: "1306–1346", cz: "1306–1346", zh: "1306年－1346年", de: "1306–1346" },
    title: {
      en: "Help Wanted: King",
      cz: "Hledá se král",
      zh: "诚聘国王",
      de: "König gesucht",
    },
    summary: {
      en: "With the old dynasty gone, the Bohemian crown goes to whoever can grab it. A Habsburg wears it for less than a year, a duke of Carinthia proves so useless that his own nobles go looking for a replacement, and a teenage princess slips out of Prague in secret to marry the replacement herself. The new family comes from Luxembourg, and its king is fourteen and speaks no Czech. He turns out to be a knight in love with tournaments, crusades and other people's wars, who comes home mostly when he needs money, while his queen, his barons and in the end his own son argue over who actually runs the kingdom.",
      cz: "Starý rod je pryč a česká koruna připadne tomu, kdo ji dokáže urvat. Habsburk ji nosí necelý rok, korutanský vévoda se ukáže tak neschopný, že mu vlastní páni začnou hledat náhradu, a dospívající princezna tajně uprchne z Prahy, aby si tu náhradu sama vzala. Nový rod přichází z Lucemburska a jeho král je čtrnáctiletý a neumí česky. Ukáže se, že je to rytíř zamilovaný do turnajů, křížových výprav a cizích válek, který se domů vrací hlavně tehdy, když potřebuje peníze, zatímco jeho královna, jeho páni a nakonec i vlastní syn se přou o to, kdo tu vlastně vládne.",
      zh: "老王朝没了，波希米亚的王冠成了谁抢到就归谁的东西。一位哈布斯堡家的人戴了不到一年，一位克恩滕公爵无能到连自己手下的贵族都开始替他物色接班人，一位十几岁的公主偷偷逃出布拉格，亲自去嫁给那个接班人。新的家族来自卢森堡，新国王十四岁，一句捷克语也不会说。后来大家发现，他是个迷恋比武、十字军和别人家战争的骑士，缺钱的时候才回家，留下王后、贵族，最后连他自己的儿子，为了到底谁说了算争个不停。",
      de: "Mit dem Ende der alten Dynastie geht die böhmische Krone an den, der sie zu fassen bekommt. Ein Habsburger trägt sie nicht einmal ein Jahr, ein Herzog von Kärnten erweist sich als so nutzlos, dass sich seine eigenen Adligen nach Ersatz umsehen, und eine Prinzessin im Teenageralter schleicht sich heimlich aus Prag, um den Ersatz gleich selbst zu heiraten. Die neue Familie kommt aus Luxemburg, und ihr König ist vierzehn und spricht kein Tschechisch. Er entpuppt sich als Ritter, der Turniere, Kreuzzüge und die Kriege anderer Leute liebt und vor allem dann heimkommt, wenn er Geld braucht, während seine Königin, seine Barone und am Ende sein eigener Sohn darüber streiten, wer das Königreich eigentlich regiert.",
    },
  },
  {
    slug: "era-guide-kingdom-golden-age",
    era: "kingdom-golden-age",
    cardType: "overview",
    startYear: 1346,
    tone: "humorous",
    year: { en: "1346–1378", cz: "1346–1378", zh: "1346年－1378年", de: "1346–1378" },
    title: {
      en: "One Man's Building Site",
      cz: "Staveniště jednoho muže",
      zh: "一个人的工地",
      de: "Die Baustelle eines Mannes",
    },
    summary: {
      en: "Charles begins his reign sneaking home disguised as his own servant, because half of Germany won't recognise him. Thirty-two years later he dies as Holy Roman Emperor, and Prague has become the leading city of the Empire. In between he founds a New Town, a university and a castle in a single year, starts a stone bridge at a minute picked by the stars, and writes the rulebook for electing emperors. He rarely wins on a battlefield. He wins with weddings, money and paperwork. Look around Prague today and you'll notice he was not modest about naming things.",
      cz: "Karel začíná vládu tak, že se domů plíží převlečený za vlastního sluhu, protože ho polovina Německa neuznává. O dvaatřicet let později umírá jako císař Svaté říše římské a Praha je předním městem říše. Mezitím během jediného roku založí Nové Město, univerzitu i hrad, začne stavět kamenný most v minutě vybrané podle hvězd a sepíše pravidla pro volbu císařů. Na bojišti vítězí málokdy. Vítězí svatbami, penězi a listinami. Rozhlédněte se dnes po Praze a zjistíte, že v pojmenovávání skromný nebyl.",
      zh: "查理的统治，是从乔装成自己的侍从、偷偷溜回家开始的，因为半个德意志都不承认他。三十二年后，他以神圣罗马帝国皇帝的身份离世，布拉格也成了帝国的头号城市。这中间，他在一年之内建起新城、创办大学、修了一座城堡，按星象挑了一分钟给石桥奠基，还给皇帝选举写了一部规则手册。他很少在战场上赢，他靠的是婚礼、金钱和文书。今天在布拉格四下看看，你会发现，给东西起名这件事，他一点也不谦虚。",
      de: "Karl beginnt seine Herrschaft damit, als sein eigener Diener verkleidet nach Hause zu schleichen, weil ihn halb Deutschland nicht anerkennen will. Zweiunddreißig Jahre später stirbt er als römisch-deutscher Kaiser, und Prag ist die erste Stadt des Reiches geworden. Dazwischen gründet er in einem einzigen Jahr eine Neustadt, eine Universität und eine Burg, beginnt eine steinerne Brücke zu einer Minute, die die Sterne bestimmt haben, und schreibt das Regelwerk für die Wahl der Kaiser. Auf dem Schlachtfeld gewinnt er selten. Er gewinnt mit Hochzeiten, Geld und Papierkram. Schau dich heute in Prag um, und du wirst merken: Beim Benennen von Dingen war er nicht bescheiden.",
    },
  },
  {
    slug: "era-guide-before-the-storm",
    era: "before-the-storm",
    cardType: "overview",
    startYear: 1378,
    tone: "humorous",
    year: { en: "1378–1419", cz: "1378–1419", zh: "1378年－1419年", de: "1378–1419" },
    title: {
      en: "Two Popes and a Preacher",
      cz: "Dva papežové a kazatel",
      zh: "两位教皇，一位布道者",
      de: "Zwei Päpste und ein Prediger",
    },
    summary: {
      en: "Charles IV leaves his son two crowns and a Church with two popes. The son prefers hunting to deciding anything, so his own lords lock him up, and later his own brother does the same. A vicar general who crosses him ends up in the Vltava and, centuries later, on the bridge as a saint. Meanwhile, in Prague's Bethlehem Chapel, a preacher starts saying in Czech that forgiveness shouldn't be for sale. The Church invites him to explain himself at a council far from home, with a safe-conduct from the king's own brother in his pocket.",
      cz: "Karel IV. zanechá synovi dvě koruny a církev se dvěma papeži. Syn má raději lov než rozhodování, a tak ho vlastní páni zavřou a později totéž udělá i jeho bratr. Generální vikář, který se mu postaví, skončí ve Vltavě a o staletí později jako světec na mostě. Mezitím v pražské Betlémské kapli začne kazatel česky říkat, že odpuštění by se nemělo prodávat. Církev ho pozve, aby se vysvětlil na koncilu daleko od domova, s ochranným listem od králova vlastního bratra v kapse.",
      zh: "查理四世给儿子留下了两顶王冠，外加一个同时有两位教皇的教会。这个儿子比起拿主意，更喜欢去打猎，于是他被自己的贵族关了起来，后来，连他的亲弟弟也这么干了一回。一位跟他作对的总代理主教被扔进了伏尔塔瓦河，几百年后，又以圣人的身份站上了查理大桥。与此同时，布拉格伯利恒礼拜堂里的一位布道者，开始用捷克语说：赦罪不该拿来卖钱。教会请他去远方的一场公会议上把话说清楚，他兜里还揣着国王亲弟弟签发的安全通行证。",
      de: "Karl IV. hinterlässt seinem Sohn zwei Kronen und eine Kirche mit zwei Päpsten. Der Sohn geht lieber auf die Jagd, als irgendetwas zu entscheiden, also sperren ihn seine eigenen Herren ein, und später tut sein eigener Bruder dasselbe. Ein Generalvikar, der sich mit ihm anlegt, landet in der Moldau und Jahrhunderte später als Heiliger auf der Brücke. Unterdessen beginnt in der Prager Bethlehemskapelle ein Prediger, auf Tschechisch zu sagen, dass Vergebung nicht käuflich sein sollte. Die Kirche lädt ihn ein, sich auf einem Konzil fern der Heimat zu erklären, mit einem Geleitbrief vom Bruder des Königs in der Tasche.",
    },
  },
  {
    slug: "era-guide-religious-turmoil",
    era: "religious-turmoil",
    cardType: "overview",
    startYear: 1419,
    tone: "humorous",
    year: { en: "1419–1437", cz: "1419–1437", zh: "1419年－1437年", de: "1419–1437" },
    title: {
      en: "Out of the Window, Into the Wagons",
      cz: "Z okna k vozům",
      zh: "从窗口到战车",
      de: "Aus dem Fenster, auf die Wagen",
    },
    summary: {
      en: "In the summer of 1419 Prague takes up the cause of its burned preacher in its own way: town councillors go out of a window, and within weeks the king is dead. Then peasants with farm wagons and the first handguns hold off crusade after crusade, led by a one-eyed general who never loses a battle. The war over a cup of communion wine outlasts nearly everyone who started it, and the enemy who finally beats the Hussite armies is one nobody had expected.",
      cz: "V létě 1419 se Praha ujme věci svého upáleného kazatele po svém: konšelé letí z okna a za pár týdnů je po králi. Pak sedláci s hospodářskými vozy a prvními ručnicemi odrážejí jednu křížovou výpravu za druhou pod vedením jednookého vojevůdce, který neprohraje jedinou bitvu. Válka o kalich vína přežije skoro všechny, kdo ji začali, a nepřítel, který husitská vojska nakonec porazí, je ten, se kterým nikdo nepočítal.",
      zh: "1419年夏天，布拉格用自己的方式，接过了那位被烧死的布道者的主张：市议员们被扔出了窗外，没过几个星期，国王也死了。接着，赶着自家大车、拿着最早一批手铳的农民，在一位从未输过一仗的独眼将军带领下，一次又一次挡住了十字军。这场为一杯圣餐葡萄酒打响的战争，比挑起它的几乎所有人都活得更久。而最终打垮胡斯派大军的，是一个谁也没料到的对手。",
      de: "Im Sommer 1419 nimmt sich Prag der Sache seines verbrannten Predigers auf eigene Art an: Ratsherren fliegen aus einem Fenster, und binnen Wochen ist der König tot. Dann halten Bauern mit Ackerwagen und den ersten Handfeuerwaffen einen Kreuzzug nach dem anderen auf, angeführt von einem einäugigen Feldherrn, der nie eine Schlacht verliert. Der Krieg um einen Kelch mit Abendmahlswein überdauert fast alle, die ihn begonnen haben, und der Feind, der die hussitischen Heere am Ende schlägt, ist einer, mit dem niemand gerechnet hatte.",
    },
  },
  {
    slug: "era-guide-lone-king",
    era: "lone-king",
    cardType: "overview",
    startYear: 1437,
    tone: "humorous",
    year: { en: "1437–1471", cz: "1437–1471", zh: "1437年－1471年", de: "1437–1471" },
    title: {
      en: "Not Born to Be King",
      cz: "Králem se nenarodil",
      zh: "生来不是王",
      de: "Nicht zum König geboren",
    },
    summary: {
      en: "The Habsburg the Czechs elect in 1437 lasts less than two years, and dies of dysentery on campaign against the Turks before he has had time to make enemies in Prague. His son is born four months after his father's death, which gives him a claim to two kingdoms and a Habsburg guardian with no intention of handing him over. So Bohemia spends the 1440s with no king at all, run by regional leagues of lords who meet, argue and now and then besiege one another. One of them is a young lord from Poděbrady who fought at Lipany at fourteen, on the side that won. He has no royal blood, an Utraquist's faith and a knack for getting into Prague at night. The pope he will eventually have to deal with is an old acquaintance: Aeneas Silvius Piccolomini, the man who wrote Sigismund's epitaph, who has his own views about the chalice.",
      cz: "Habsburk, kterého Češi v roce 1437 zvolí, vydrží na trůnu necelé dva roky a umře na úplavici na tažení proti Turkům dřív, než si v Praze stihne udělat nepřátele. Jeho syn se narodí čtyři měsíce po otcově smrti, a tak má nárok na dvě království a habsburského poručníka, který ho nehodlá nikomu vydat. Čechy proto prožijí čtyřicátá léta úplně bez krále. Spravují je krajské landfrídy pánů, kteří se scházejí, hádají a tu a tam se navzájem obléhají. Jedním z nich je mladý pán z Poděbrad, který ve čtrnácti bojoval u Lipan, na straně, která vyhrála. Královskou krev nemá, je kališník a má talent dostat se do Prahy potmě. Papež, se kterým bude jednou muset jednat, je starý známý: Enea Silvio Piccolomini, autor Zikmundova epitafu, který má o kalichu své vlastní mínění.",
      zh: "捷克人在1437年选出的那位哈布斯堡国王，只坐了不到两年，还没来得及在布拉格结下什么仇，就在征讨土耳其人的路上死于痢疾。他的儿子在父亲死后四个月才出生，一落地就有了两个王国的继承权，外加一位哈布斯堡亲戚当监护人，而这位亲戚压根没打算把孩子交出来。于是整个15世纪40年代，波希米亚干脆没有国王，各地由贵族结成的地区同盟管着，大家开会、吵架，偶尔互相围城。其中有一位来自波杰布拉迪的年轻贵族，十四岁就上过利帕尼战场，站的是赢的那一边。他没有王室血统，信的是圣杯派，还特别擅长趁夜摸进布拉格。日后要跟他打交道的那位教皇，是我们的老熟人：埃涅阿斯·西尔维乌斯·皮科洛米尼，当年给西吉斯蒙德写盖棺之论的那位，而他对圣杯自有一番看法。",
      de: "Der Habsburger, den die Tschechen 1437 wählen, hält keine zwei Jahre durch und stirbt auf einem Feldzug gegen die Türken an der Ruhr, bevor er Zeit hatte, sich in Prag Feinde zu machen. Sein Sohn kommt vier Monate nach dem Tod des Vaters zur Welt, was ihm Ansprüche auf zwei Königreiche einbringt und einen habsburgischen Vormund, der nicht daran denkt, ihn herauszugeben. Also verbringt Böhmen die 1440er Jahre ganz ohne König, regiert von regionalen Herrenbünden, die sich treffen, streiten und hin und wieder gegenseitig belagern. Einer ihrer Anführer ist ein junger Herr aus Poděbrady, der mit vierzehn bei Lipany gekämpft hat, auf der Seite der Sieger. Er hat kein königliches Blut, den Glauben eines Utraquisten und ein Händchen dafür, nachts nach Prag hineinzukommen. Der Papst, mit dem er es eines Tages zu tun bekommen wird, ist ein alter Bekannter: Aeneas Silvius Piccolomini, der Mann, der Sigismunds Grabschrift verfasst hat und seine ganz eigene Meinung zum Kelch hat.",
    },
  },
  {
    slug: "era-guide-rule-of-the-lords",
    era: "rule-of-the-lords",
    cardType: "overview",
    startYear: 1471,
    tone: "humorous",
    year: { en: "1471–1526", cz: "1471–1526", zh: "1471年－1526年", de: "1471–1526" },
    title: {
      en: "The King Who Said \"Fine\"",
      cz: "Král Dobře",
      zh: "国王说“好”",
      de: "Der König, der „gut“ sagte",
    },
    summary: {
      en: "The fifteen-year-old Polish prince the Czechs crown in 1471 inherits a kingdom, a war and a rival who still calls himself King of Bohemia from Buda, and it will take years of fighting and one very creative compromise before the two of them stop. Vladislaus is gentle, pious and so reluctant to refuse anyone that he answers almost every request with a single Latin word, bene, \"fine\", which is how the Czechs come to call him King Dobře, King Fine. The lords of Bohemia find this an excellent quality in a monarch. While they divide offices, castles and crown lands among themselves and quarrel with the royal towns over who gets to brew beer, Prague shows that it has not forgotten its favourite way of settling arguments, and the king builds the largest hall in Central Europe at Prague Castle, with a staircase wide enough for knights to ride up it on horseback. The Utraquists and the Catholics, meanwhile, sign a peace at Kutná Hora and discover they can live with each other after all. Up in the Ore Mountains a silver mine starts striking a big new coin, whose name will one day cross the ocean as the dollar. And somewhere to the south-east, the Turks have not gone away.",
      cz: "Patnáctiletý polský princ, kterého Češi roku 1471 korunují, zdědí království, válku a soka, který se z Budína dál tituluje českým králem, a potrvá léta bojů a jeden velmi vynalézavý kompromis, než toho oba nechají. Vladislav je mírný, zbožný a tak nerad někoho odmítá, že skoro na každou žádost odpoví jediným latinským slovem, bene, a tak mu Češi začnou říkat Král Dobře. Čeští páni považují tuto vlastnost u panovníka za výbornou. Zatímco si mezi sebou dělí úřady, hrady a korunní statky a hádají se s královskými městy o to, kdo smí vařit pivo, Praha ukáže, že nezapomněla na svůj oblíbený způsob, jak řešit spory, a král dá na Pražském hradě postavit největší sál ve střední Evropě, se schodištěm tak širokým, že po něm rytíři mohou vyjet na koni. Kališníci a katolíci mezitím uzavřou v Kutné Hoře mír a zjistí, že spolu nakonec vyjít dokážou. Nahoře v Krušných horách začne stříbrný důl razit velkou novou minci, jejíž jméno jednou přepluje oceán jako dolar. A kdesi na jihovýchodě Turci pořád nikam neodešli.",
      zh: "1471年加冕的这位十五岁波兰王子，接手的是一个王国、一场战争，外加一个还在布达自称“波希米亚国王”的对手；两人要打上好些年，再加上一个极富创意的妥协，才算罢手。弗拉迪斯拉夫性情温和、虔诚，又特别不好意思拒绝人，几乎对什么请求都只回一个拉丁词：bene，“好”。于是捷克人管他叫“好的国王”。波希米亚的贵族们觉得，这真是一位君主最难得的美德。他们忙着瓜分官职、城堡和王室领地，还跟王室城市吵谁有权酿啤酒；布拉格则证明，它还没忘记自己最拿手的解决争端的办法；国王呢，在布拉格城堡盖起了中欧最大的大厅，楼梯宽得能让骑士直接骑着马上去。与此同时，圣杯派和天主教徒在库特纳霍拉签了和约，发现原来彼此也能过得下去。北边的克鲁什内山里，一座银矿开始铸造一种大个头的新银币，它的名字有一天会漂洋过海，变成“美元”。而在东南方的某个地方，土耳其人一直都没走。",
      de: "Der fünfzehnjährige polnische Prinz, den die Tschechen 1471 krönen, erbt ein Königreich, einen Krieg und einen Rivalen, der sich von Buda aus weiterhin König von Böhmen nennt, und es braucht Jahre des Kämpfens und einen sehr einfallsreichen Kompromiss, bis die beiden aufhören. Wladislaw ist sanft, fromm und schlägt so ungern jemandem etwas ab, dass er fast jede Bitte mit einem einzigen lateinischen Wort beantwortet, bene, „gut“, weshalb ihn die Tschechen König Dobře nennen, König Gut. Die böhmischen Herren finden das eine ausgezeichnete Eigenschaft an einem Monarchen. Während sie Ämter, Burgen und Krongüter unter sich aufteilen und mit den königlichen Städten darüber streiten, wer Bier brauen darf, zeigt Prag, dass es seine liebste Art, Streit beizulegen, nicht vergessen hat, und der König baut auf der Prager Burg den größten Saal Mitteleuropas, mit einer Treppe, so breit, dass Ritter hoch zu Ross hinaufreiten können. Utraquisten und Katholiken schließen derweil in Kutná Hora Frieden und stellen fest, dass sie doch miteinander leben können. Oben im Erzgebirge beginnt ein Silberbergwerk, eine große neue Münze zu prägen, deren Name eines Tages als Dollar über den Ozean wandern wird. Und irgendwo im Südosten sind die Türken nicht verschwunden.",
    },
  },
  {
    slug: "era-guide-habsburgs-move-in",
    era: "habsburgs-move-in",
    cardType: "overview",
    startYear: 1526,
    tone: "humorous",
    year: { en: "1526–1583", cz: "1526–1583", zh: "1526年－1583年", de: "1526–1583" },
    title: {
      en: "The Guest Who Came to Stay",
      cz: "Host, který zůstal",
      zh: "来了就不走的客人",
      de: "Der Gast, der blieb",
    },
    summary: {
      en: "In the autumn of 1526 the Bohemian estates sit down and solemnly elect a new king, Archduke Ferdinand of Austria, and make him sign a paper confirming that the crown was given by election, not inheritance. Ferdinand signs it cheerfully, then turns round and explains that the crown actually came to him as the dowry of his wife Anne, the very girl who, eleven years earlier in Vienna, had been married to his grandfather. Each side is sure it has won, and the understanding holds for quite a while. The first thing the new king does that Prague remembers is to show Jan Pašek the door of the town hall. Then he starts building his queen an Italian summer palace in the garden north of the castle; before it is finished, the castle and the Lesser Town burn down, and with them the land registry of the whole kingdom, so the lords have to re-declare their own estates from memory and whatever copies they can find. One day the estates finally work up the courage to take on the king, and the result is written on the square in front of the castle. The king's second son comes to Prague as governor, builds a hunting lodge in the shape of a six-pointed star and secretly marries a merchant's daughter from Augsburg; the Jesuits arrive too, take over a monastery in the Old Town and open a school. Utraquists, Lutherans, the Brethren and Catholics crowd into one city, each saying their own prayers, until the next king promises, out loud only, that everyone may believe as they please; why he never writes it down, he does not explain. And all of this, once again, happens under a king who does not live in Prague. The last one lived in Buda; this one lives in Vienna.",
      cz: "Na podzim 1526 zasednou čeští stavové a slavnostně zvolí nového krále, rakouského arcivévodu Ferdinanda, a nechají ho podepsat listinu, že korunu dostal volbou, ne dědictvím. Ferdinand ji ochotně podepíše, pak se otočí a vysvětlí, že koruna mu vlastně připadla jako věno jeho ženy Anny, té dívky, kterou si před jedenácti lety ve Vídni vzal jeho dědeček. Obě strany jsou si jisté, že vyhrály, a tahle shoda vydrží docela dlouho. První věc, kterou si Praha z nového krále zapamatuje, je, že Janu Paškovi ukáže dveře radnice. Pak začne své královně stavět v zahradě severně od hradu italský letohrádek; než ho dostaví, vyhoří hrad i Malá Strana a s nimi zemské desky celého království, takže páni musejí své statky přiznávat znovu, zpaměti a z opisů, které se kde najdou. Jednoho dne stavové konečně seberou odvahu a postaví se králi, a jak to dopadne, se dá přečíst na náměstí před hradem. Králův druhý syn přijde do Prahy jako místodržitel, postaví si letohrádek ve tvaru šesticípé hvězdy a tajně se ožení s dcerou augsburského kupce; přijdou i jezuité, zaberou klášter na Starém Městě a otevřou školu. Kališníci, luteráni, bratři a katolíci se tísní v jednom městě a každý se modlí po svém, dokud další král neslíbí, ovšem jen ústně, že každý smí věřit, jak chce; proč to nikdy nedá písemně, nevysvětlí. A to všechno se zase jednou děje pod vládou krále, který v Praze nebydlí. Ten minulý bydlel v Budíně, tenhle bydlí ve Vídni.",
      zh: "1526年秋天，波希米亚的等级们坐下来，郑重其事地选了一位新国王：奥地利大公斐迪南，还特意让他签字承认，这顶王冠是选出来的，不是继承来的。斐迪南痛痛快快地签了，转过身又跟大家解释，这顶王冠其实是他妻子安娜带过来的嫁妆。安娜，就是十一年前在维也纳嫁给了他爷爷的那个小新娘。两边都认定自己赢了，这份默契居然维持了好些年。新国王头一件让布拉格人记住的事，是把扬·帕谢克请出了市政厅。接着，他在城堡北边的花园里给王后盖一座意大利式的夏宫；夏宫还没盖完，城堡和小城先烧了一场大火，整个王国的地产登记簿也跟着烧没了，老爷们只好凭着记忆和东拼西凑的抄本，把自家的田产重新报一遍。后来，等级们终于鼓起勇气，跟国王较了一回劲，结果就写在城堡前面的广场上。国王的二儿子来布拉格当总督，盖了一座六角星形的猎宫，还偷偷娶了一位奥格斯堡商人的女儿；耶稣会士也来了，在老城占下一座修道院，办起了学校。圣杯派、路德派、弟兄会和天主教徒挤在同一座城里，各念各的经，直到下一任国王开口答应：大家爱信什么就信什么。只不过是口头答应，至于为什么不写下来，他没解释。而这一切，又一次发生在一个不住在布拉格的国王治下。上一位住在布达，这一位住在维也纳。",
      de: "Im Herbst 1526 setzen sich die böhmischen Stände zusammen, wählen feierlich einen neuen König, Erzherzog Ferdinand von Österreich, und lassen ihn ein Papier unterschreiben, das bestätigt, dass die Krone durch Wahl verliehen wurde und nicht durch Erbe. Ferdinand unterschreibt gut gelaunt, dreht sich dann um und erklärt, die Krone sei ihm eigentlich als Mitgift seiner Frau Anna zugefallen, ebenjenes Mädchens, das elf Jahre zuvor in Wien mit seinem Großvater verheiratet worden war. Jede Seite ist sicher, gewonnen zu haben, und die Abmachung hält eine ganze Weile. Das Erste, was Prag von dem neuen König in Erinnerung behält: Er zeigt Jan Pašek die Tür des Rathauses. Dann beginnt er, seiner Königin im Garten nördlich der Burg ein italienisches Lustschloss zu bauen; bevor es fertig ist, brennen die Burg und die Kleinseite ab, und mit ihnen die Landtafel des ganzen Königreichs, sodass die Herren ihre eigenen Güter aus dem Gedächtnis und aus allen Abschriften, die sie finden können, neu eintragen müssen. Eines Tages fassen sich die Stände endlich ein Herz und legen sich mit dem König an, und das Ergebnis steht auf dem Platz vor der Burg geschrieben. Der zweite Sohn des Königs kommt als Statthalter nach Prag, baut ein Jagdschloss in Form eines sechszackigen Sterns und heiratet heimlich eine Kaufmannstochter aus Augsburg; auch die Jesuiten kommen, übernehmen ein Kloster in der Altstadt und eröffnen eine Schule. Utraquisten, Lutheraner, Böhmische Brüder und Katholiken drängen sich in einer Stadt, jeder mit seinen eigenen Gebeten, bis der nächste König verspricht, allerdings nur mündlich, dass jeder glauben darf, was er will; warum er es nie aufschreibt, erklärt er nicht. Und all das geschieht, wieder einmal, unter einem König, der nicht in Prag wohnt. Der letzte wohnte in Buda; dieser wohnt in Wien.",
    },
  },
  {
    slug: "era-guide-age-of-wonders",
    era: "age-of-wonders",
    cardType: "overview",
    startYear: 1583,
    tone: "humorous",
    year: { en: "1583–1618", cz: "1583–1618", zh: "1583年－1618年", de: "1583–1618" },
    title: {
      en: "The Emperor Who Collected Everything",
      cz: "Císař, který sbíral všechno",
      zh: "什么都收的皇帝",
      de: "Der Kaiser, der alles sammelte",
    },
    summary: {
      en: "In 1583 a young emperor who had worn the crown since his mid-twenties, but could never quite work up any enthusiasm for governing, decided that Vienna was unbearably dull and moved the entire imperial court to Prague. Overnight Prague became the capital of the Holy Roman Empire, and the castle soon filled up with the emperor's favourite kind of people: painters, clockmakers, gem cutters, astronomers, astrologers, and a whole crowd of alchemists who claimed they could turn lead into gold, one of whom had reportedly lost his ears for forgery and prospered all the same. The emperor's cabinet of curiosities held unicorn horns (narwhal tusks, in fact), bezoar stones said to cure any poison and clocks with figures that moved by themselves, and a lion lived at the castle. An Italian painter made the emperor's portrait entirely out of fruit and vegetables, and the emperor, so it is said, was delighted. A Danish astronomer with a metal nose arrived, and is said to have died because he would not leave a banquet table to relieve himself; his German assistant inherited his observations and worked out that the planets travel round the sun in ellipses. The Jewish Town had its own golden age, and the later legend of a rabbi and his man of clay is set in exactly these decades. The emperor never married, put off every decision he could, and when things upset him shut himself away and saw no one. His younger brother Matthias lost patience and began collecting the emperor's crowns, one at a time. The Bohemians seized their chance and got from him a piece of paper they had been waiting for for over thirty years. The paper was signed, but nobody slept any easier for it, and in the end a few lords at the castle began to take a keen interest in a certain window.",
      cz: "Roku 1583 se mladý císař, který nosil korunu od svých pětadvaceti let, ale vládnutí ho nikdy moc nebavilo, rozhodl, že Vídeň je k nevydržení nudná, a přestěhoval celý císařský dvůr do Prahy. Ze dne na den se Praha stala hlavním městem Svaté říše římské a hrad se brzy zaplnil lidmi, jaké měl císař nejradši: malíři, hodináři, brusiči drahokamů, astronomy, astrology a celým zástupem alchymistů, kteří tvrdili, že umějí udělat z olova zlato; jednomu z nich prý za padělání uřízli uši, a dařilo se mu i tak. V císařově kunstkomoře ležely rohy jednorožců (ve skutečnosti kly narvala), bezoárové kameny, které prý léčily jakýkoli jed, a hodiny s figurkami, které se hýbaly samy, a na hradě žil lev. Italský malíř složil císařův portrét celý z ovoce a zeleniny a císař byl prý nadšený. Přijel dánský astronom s kovovým nosem a údajně zemřel, protože nechtěl od hostiny odejít ulevit si; jeho německý pomocník zdědil jeho pozorování a přišel na to, že planety obíhají kolem Slunce po elipsách. Židovské Město zažilo svůj zlatý věk a pozdější pověst o rabínovi a jeho hliněném muži se odehrává právě v těch desetiletích. Císař se nikdy neoženil, každé rozhodnutí odkládal, jak jen to šlo, a když ho něco rozrušilo, zavřel se a nikoho k sobě nepustil. Jeho mladší bratr Matyáš ztratil trpělivost a začal mu sbírat koruny, jednu po druhé. Češi se chopili příležitosti a dostali od něj kus papíru, na který čekali přes třicet let. Papír byl podepsán, jenže klidněji kvůli tomu nikdo nespal, a nakonec se několik pánů na hradě začalo nápadně zajímat o jedno okno.",
      zh: "1583年，一位二十五岁上下就戴上皇冠、却怎么也提不起劲来治国的年轻皇帝，觉得维也纳实在无聊透顶，干脆把整个帝国宫廷搬到了布拉格。布拉格一夜之间成了神圣罗马帝国的首都，城堡里很快挤满了这位皇帝最喜欢的那种人：画家、钟表匠、宝石匠、天文学家、占星师，还有一大群自称能把铅炼成金子的炼金术士，其中一位据说因为造假被割掉了耳朵，照样混得风生水起。皇帝的珍奇屋里，摆着独角兽的角（其实是一角鲸的牙）、据说能解百毒的胃石，还有小人会自己动的机械钟；城堡里，还养着一头狮子。一位意大利画家用水果和蔬菜拼出了皇帝的肖像，据说皇帝看了还挺高兴。一位戴着金属假鼻子的丹麦天文学家来了，据说后来是在宴席上憋着不肯离席，活活憋死的；他的德意志助手接过他的观测记录，算出了行星绕着太阳走的是椭圆。犹太城迎来了自己的黄金时代，后来那个拉比捏泥人的传说，讲的正是这几十年里的事。皇帝一辈子没结婚，国事能拖就拖，遇到烦心事，就把自己关在屋里谁也不见。他的弟弟马蒂亚斯看不下去了，开始把哥哥的王冠一顶一顶地收走。波希米亚人趁机从他手里讨来了一张等了三十多年的纸。纸是签了，可谁也没因此睡得更踏实；到了最后，城堡里有几位老爷，开始格外留意起一扇窗户来。",
      de: "1583 beschloss ein junger Kaiser, der die Krone schon seit Mitte zwanzig trug, sich fürs Regieren aber nie so recht begeistern konnte, dass Wien unerträglich langweilig sei, und verlegte den gesamten Kaiserhof nach Prag. Über Nacht wurde Prag zur Hauptstadt des Heiligen Römischen Reiches, und die Burg füllte sich bald mit der Sorte Mensch, die der Kaiser am liebsten mochte: Maler, Uhrmacher, Steinschneider, Astronomen, Astrologen und eine ganze Schar von Alchemisten, die behaupteten, Blei in Gold verwandeln zu können, darunter einer, der wegen Fälscherei angeblich seine Ohren verloren hatte und trotzdem gut im Geschäft war. Die Kunstkammer des Kaisers barg Einhornhörner (in Wahrheit Narwalzähne), Bezoarsteine, die angeblich gegen jedes Gift halfen, und Uhren mit Figuren, die sich von selbst bewegten, und auf der Burg lebte ein Löwe. Ein italienischer Maler setzte das Porträt des Kaisers ganz aus Obst und Gemüse zusammen, und der Kaiser war, so heißt es, entzückt. Ein dänischer Astronom mit einer Nase aus Metall traf ein und soll gestorben sein, weil er die Tafel bei einem Bankett nicht verlassen wollte, um sich zu erleichtern; sein deutscher Assistent erbte seine Beobachtungen und fand heraus, dass die Planeten auf Ellipsen um die Sonne laufen. Die Judenstadt erlebte ihr eigenes goldenes Zeitalter, und die spätere Sage von einem Rabbi und seinem Mann aus Lehm spielt genau in diesen Jahrzehnten. Der Kaiser heiratete nie, schob jede Entscheidung auf, die sich aufschieben ließ, und wenn ihn etwas verstimmte, schloss er sich ein und empfing niemanden. Sein jüngerer Bruder Matthias verlor die Geduld und begann, die Kronen des Kaisers einzusammeln, eine nach der anderen. Die Böhmen nutzten die Gelegenheit und erhielten vom Kaiser ein Stück Papier, auf das sie seit über dreißig Jahren gewartet hatten. Das Papier wurde unterschrieben, doch ruhiger schlief deshalb niemand, und am Ende begannen sich ein paar Herren auf der Burg lebhaft für ein gewisses Fenster zu interessieren.",
    },
  },
  // 2026-10-18, the user asked for a slightly more restrained voice for this
  // era. Hints rather than names (White Mountain, the 1621 executions,
  // Wallenstein); the defenestration's survivors are kept for the opening card.
  {
    slug: "era-guide-fire-and-ashes",
    era: "fire-and-ashes",
    cardType: "overview",
    startYear: 1618,
    tone: "serious",
    year: { en: "1618–1648", cz: "1618–1648", zh: "1618年－1648年", de: "1618–1648" },
    title: {
      en: "It Began at a Window",
      cz: "Začalo to oknem",
      zh: "从一扇窗开始",
      de: "Es begann an einem Fenster",
    },
    summary: {
      en: "One May morning in 1618, a window was thrown open in Prague Castle. The war that began at that window lasted thirty years. The Bohemian estates stopped recognising their Habsburg king and fetched a young Protestant prince from Germany to wear the crown instead; people later gave him a nickname, saying he had been king for a single winter. In the autumn of 1620, on a low hill on the western edge of Prague, a battle of about two hours decided what the kingdom would look like for centuries to come. The following summer a scaffold went up on the Old Town Square. After that Prague changed its masters and its faith: some changed their religion, some stayed and kept their mouths shut, and some packed their books and their children and left home, never to return. A general born in Bohemia rose high on the war and built himself a palace in the Lesser Town grander than the castle, though his end was anything but grand. The fire spread from Bohemia across half of Europe and, in its very last year, came back to Prague: in the summer of 1648 Swedish soldiers climbed into the Lesser Town and the castle and loaded the treasures the emperors had spent decades collecting onto their wagons, while across the river the students, townsmen and Jews of the Old Town held the stone bridge until word came that a peace had been signed far away. The war began in Prague, and it ended in Prague.",
      cz: "Jednoho květnového rána roku 1618 se na Pražském hradě otevřelo okno. Válka, která tím oknem začala, trvala třicet let. Čeští stavové přestali uznávat svého habsburského krále a z Německa si přivedli mladého protestantského knížete, aby místo něj nosil korunu; lidé mu později dali přezdívku, podle níž byl králem jedinou zimu. Na podzim 1620 rozhodla na nízkém návrší na západním okraji Prahy bitva, která trvala asi dvě hodiny, o tom, jak bude království vypadat na staletí dopředu. Příštího léta vyrostlo na Staroměstském náměstí popraviště. Od té doby Praha vyměnila pány i víru: někdo změnil vyznání, někdo zůstal a mlčel a někdo sbalil knihy a děti a odešel z domova, aby se už nikdy nevrátil. Generál, rodák z Čech, vystoupal na té válce vysoko a postavil si na Malé Straně palác okázalejší než hrad, i když jeho konec byl všechno, jen ne okázalý. Požár se z Čech rozšířil přes půl Evropy a v úplně posledním roce se vrátil do Prahy: v létě 1648 přelezli švédští vojáci na Malou Stranu a na hrad a naložili na vozy poklady, které císaři celá desetiletí shromažďovali, zatímco na druhém břehu drželi studenti, měšťané a Židé ze Starého Města kamenný most, dokud nepřišla zpráva, že kdesi daleko byl podepsán mír. Válka začala v Praze a v Praze také skončila.",
      zh: "1618年5月的一个早晨，布拉格城堡里的一扇窗户被推开了。从这扇窗开始的战争，打了整整三十年。波希米亚的等级们不再承认哈布斯堡家的国王，从德意志请来一位年轻的新教亲王，把王冠戴到了他的头上；后来人们给他起了个外号，说他只当了一个冬天的国王。1620年秋天，布拉格西郊一座不高的山岗上，一场打了两个钟头左右的仗，决定了这个王国此后几百年的样子。第二年夏天，老城广场上搭起了刑台。从那以后，布拉格换了主人，也换了信仰：有人改了宗，有人留了下来、闭上了嘴，也有人带着书和孩子离开了家乡，再也没能回来。一位出身波希米亚的将军借着这场战争飞黄腾达，在小城盖起了一座比城堡还气派的宫殿，结局却一点也不体面。战火从波希米亚一直烧到了半个欧洲，又在最后一年烧回了布拉格：1648年夏天，瑞典兵翻进了小城和城堡，把皇帝们攒了几十年的珍宝装上了马车；河对岸，老城的学生、市民和犹太人守着那座石桥，一直守到远方签订和约的消息传来。这场战争从布拉格开始，也在布拉格结束。",
      de: "An einem Maimorgen 1618 wurde auf der Prager Burg ein Fenster aufgestoßen. Der Krieg, der an diesem Fenster begann, dauerte dreißig Jahre. Die böhmischen Stände erkannten ihren habsburgischen König nicht mehr an und holten stattdessen einen jungen protestantischen Fürsten aus Deutschland, der die Krone tragen sollte; später gab man ihm einen Spitznamen und sagte, er sei nur einen Winter lang König gewesen. Im Herbst 1620 entschied auf einer flachen Anhöhe am westlichen Stadtrand von Prag eine Schlacht von etwa zwei Stunden, wie das Königreich für Jahrhunderte aussehen würde. Im folgenden Sommer wurde auf dem Altstädter Ring ein Schafott errichtet. Danach wechselte Prag seine Herren und seinen Glauben: Manche wechselten die Religion, manche blieben und schwiegen, und manche packten ihre Bücher und ihre Kinder und verließen die Heimat für immer. Ein in Böhmen geborener General stieg durch den Krieg hoch auf und baute sich auf der Kleinseite einen Palast, prächtiger als die Burg, auch wenn sein Ende alles andere als prächtig war. Das Feuer griff von Böhmen auf halb Europa über und kehrte in seinem allerletzten Jahr nach Prag zurück: Im Sommer 1648 stiegen schwedische Soldaten in die Kleinseite und die Burg ein und luden die Schätze, die die Kaiser jahrzehntelang gesammelt hatten, auf ihre Wagen, während jenseits des Flusses Studenten, Bürger und Juden der Altstadt die steinerne Brücke hielten, bis die Nachricht kam, dass weit entfernt ein Frieden unterzeichnet worden war. Der Krieg begann in Prag, und er endete in Prag.",
    },
  },
  // 2026-10-28. Ends on the 1689 fire without naming who was blamed for it
  // (the user's call: no spoiler). Hints: the 1654 university merger, the
  // Berní rula, Balbín's unpublished defence of Czech, Marci sending the
  // Voynich manuscript to Kircher, Leopold I fleeing the Vienna plague to
  // Prague (1679-80) and the 1680 peasant revolt, the first statue on
  // Charles Bridge (St John of Nepomuk, 1683).
  {
    slug: "era-guide-voiceless-years",
    era: "voiceless-years",
    cardType: "overview",
    startYear: 1648,
    tone: "serious",
    year: { en: "1648–1689", cz: "1648–1689", zh: "1648年－1689年", de: "1648–1689" },
    title: {
      en: "Keep Your Voice Down",
      cz: "Mluvte potichu",
      zh: "说话小声点",
      de: "Nicht so laut",
    },
    summary: {
      en: "The Swedes went home and Prague began to clear up. The emperor put up a column on the Old Town Square to thank the Virgin, then wrapped the city in a new ring of star-shaped walls so that the next enemy would stay outside. The Jesuits merged the old university with their own college and gave it a new name: the first half for Charles IV, who founded it, the second for the reigning emperor, Ferdinand. In the countryside, tax commissioners went from village to village with their ledgers, filling page after page with deserted farms; in town, the nobles raced each other to build Baroque palaces and switched to German in their drawing rooms. One Jesuit father had fallen in love with the Czech language and wrote a whole book in its defence, then did not dare send it to the printer. A court physician posted a strange book that nobody could read to a friend in Rome, and nobody can read it to this day. An emperor fleeing the plague in Vienna came to Prague, and the plague followed him; that same year the peasants out in the country took up their sticks. In 1683 the first statue went up on Charles Bridge, and the bridge has never been empty since. So life went carefully on, and people's voices grew quieter and quieter, until one summer day in 1689 a fire of suspicious origin burned down a great part of the Old Town and the Jewish Town.",
      cz: "Švédové odtáhli domů a Praha začala uklízet. Císař postavil na Staroměstském náměstí sloup jako díky Panně Marii a pak obehnal město novým věncem hvězdicových hradeb, aby příští nepřítel zůstal venku. Jezuité spojili starou univerzitu se svou kolejí a dali jí nové jméno: první půlku po Karlu IV., který ji založil, druhou po panujícím císaři Ferdinandovi. Na venkově obcházeli berní komisaři ves za vsí s účetními knihami a plnili stránku za stránkou pustými usedlostmi; ve městě se šlechta předháněla v stavbě barokních paláců a ve svých salonech přecházela na němčinu. Jeden jezuitský páter se zamiloval do češtiny a napsal na její obranu celou knihu, a pak se ji neodvážil dát do tisku. Dvorní lékař poslal příteli do Říma podivnou knihu, kterou nikdo nedokázal přečíst, a nikdo ji nedokáže přečíst dodnes. Císař, který utíkal před vídeňským morem, přijel do Prahy a mor šel za ním; téhož roku se na venkově chopili sedláci klacků. Roku 1683 stanula na Karlově mostě první socha a od té doby už most nikdy nebyl prázdný. Tak se žilo opatrně dál a hlasy lidí byly čím dál tišší, až jednoho letního dne roku 1689 požár podezřelého původu spálil velkou část Starého Města a Židovského Města.",
      zh: "瑞典人回家了，布拉格开始收拾残局。皇帝在老城广场立起一根柱子感谢圣母，又给城市围上了一圈新的星形城墙，好让下一回的敌人进不来。耶稣会士把老大学和自己的学院并成了一所，还换了个新名字：前一半给建校的查理四世，后一半给在位的皇帝斐迪南。乡下，税务官带着账本一村一村地登记，荒掉的农庄写满了一页又一页；城里，贵族们比赛似的盖起巴洛克府邸，在自家客厅里改说了德语。一位耶稣会神父偏偏爱上了捷克语，写了一整本书替它辩护，写完了，却不敢拿去付印。一位御医把一本谁也读不懂的怪书寄给了罗马的朋友，这本书到今天也还没人读懂。一位皇帝为了躲维也纳的瘟疫跑到布拉格，瘟疫也跟着来了；就在同一年，乡下的农民抄起了棍棒。1683年，查理大桥上立起了第一尊雕像，从那以后，桥上就再也没空过。日子就这样小心翼翼地往前过，人们说话的声音越来越轻，直到1689年夏天的一天，一场来历蹊跷的大火，把老城和犹太城烧掉了一大片。",
      de: "Die Schweden zogen heim, und Prag begann aufzuräumen. Der Kaiser stellte auf dem Altstädter Ring eine Säule auf, um der Jungfrau Maria zu danken, und legte dann einen neuen Ring sternförmiger Mauern um die Stadt, damit der nächste Feind draußen bliebe. Die Jesuiten vereinigten die alte Universität mit ihrem eigenen Kolleg und gaben ihr einen neuen Namen: die erste Hälfte für ihren Gründer Karl IV., die zweite für den regierenden Kaiser Ferdinand. Auf dem Land zogen Steuerkommissare mit ihren Büchern von Dorf zu Dorf und füllten Seite um Seite mit verlassenen Höfen; in der Stadt bauten die Adligen um die Wette Barockpaläste und sprachen in ihren Salons nun Deutsch. Ein Jesuitenpater hatte sich in die tschechische Sprache verliebt und schrieb ein ganzes Buch zu ihrer Verteidigung, wagte dann aber nicht, es in Druck zu geben. Ein Hofarzt schickte einem Freund in Rom ein seltsames Buch, das niemand lesen konnte, und das bis heute niemand lesen kann. Ein Kaiser, der in Wien vor der Pest floh, kam nach Prag, und die Pest folgte ihm; im selben Jahr griffen draußen auf dem Land die Bauern zu den Knüppeln. 1683 wurde die erste Statue auf der Karlsbrücke aufgestellt, und seitdem war die Brücke nie wieder leer. So ging das Leben vorsichtig weiter, und die Stimmen der Menschen wurden leiser und leiser, bis an einem Sommertag 1689 ein Feuer verdächtiger Herkunft einen großen Teil der Altstadt und der Judenstadt niederbrannte.",
    },
  },
  // 2026-10-29. Opens on the rebuilding after the 1689 fire (the user's plan:
  // the era's first card is the rebuilding, see CLAUDE.md). Hints without
  // spoiling: the Dientzenhofers and St Nicholas (dome finished only 1751),
  // the Charles Bridge statues (1706–1714), the 1713 plague and the Lesser
  // Town plague column, the 1719 opening of Nepomuk's grave and the
  // canonization (not named), the Pragmatic Sanction (Bohemian diet 1720) and
  // the 1723 Prague coronation with Fux's Costanza e Fortezza, Czech in the
  // villages, secret Protestants emigrating to Saxony/Prussia; ends on Charles
  // VI's death (20 Oct 1740) without saying what followed.
  {
    slug: "era-guide-baroque-and-darkness",
    era: "baroque-and-darkness",
    cardType: "overview",
    startYear: 1689,
    tone: "humorous",
    year: { en: "1689–1740", cz: "1689–1740", zh: "1689年－1740年", de: "1689–1740" },
    title: {
      en: "Look Up",
      cz: "Dívejte se nahoru",
      zh: "抬头看",
      de: "Schau nach oben",
    },
    summary: {
      en: "Prague came out of the fire and got down to building. Fathers and sons of the Dientzenhofer family began raising domes over the Lesser Town, sculptors filled Charles Bridge with saints until there was hardly room left on the parapets, and the nobility bought up burnt plots for palaces with terraced gardens climbing the hill below the castle. Inside the churches the ceilings opened into painted heavens, and the faithful had to tip their heads right back to see them. In 1713 the plague came back, killed thousands, and left behind a new column in the Lesser Town square. A few years later a commission opened a grave in St Vitus that was more than three hundred years old, studied what it found inside, and set about making its owner a saint. The emperor, who had no son, spent years collecting signatures from every land he ruled and every court in Europe on a document saying his daughter could inherit; the Bohemian estates signed too, and in 1723 he came to Prague to be crowned, with a grand opera at the castle to mark the day. Out in the villages, meanwhile, people still spoke Czech, prayed from books the Jesuits had approved and hid the ones they had not, and now and then a family packed up quietly in the night and left for Saxony or Prussia to keep its old faith. The light grew brighter and the shadows deeper, just as the Baroque painters liked it, until in the autumn of 1740 the emperor died and it was time to find out what all those signatures were worth.",
      cz: "Praha vyšla z požáru a pustila se do stavění. Otcové a synové z rodu Dientzenhoferů začali nad Malou Stranou zvedat kupole, sochaři zaplnili Karlův most světci, až na zábradlí skoro nezbylo místo, a šlechta skupovala vypálené parcely pro paláce s terasovitými zahradami, které šplhaly do svahu pod hradem. V kostelech se stropy otevřely do malovaných nebes a věřící museli zaklonit hlavu, aby je viděli. Roku 1713 se vrátil mor, zabil tisíce lidí a zanechal po sobě nový sloup na malostranském náměstí. O pár let později otevřela komise ve svatovítské katedrále přes tři sta let starý hrob, prozkoumala, co v něm našla, a dala se do toho, aby z jeho majitele udělala světce. Císař, který neměl syna, sbíral celá léta podpisy všech svých zemí i všech evropských dvorů pod listinu, podle níž po něm smí dědit dcera; podepsali i čeští stavové a roku 1723 přijel do Prahy ke korunovaci, kterou na hradě oslavila velkolepá opera. Na venkově zatím lidé dál mluvili česky, modlili se z knížek, které schválili jezuité, a schovávali ty, které neschválili, a tu a tam se nějaká rodina potichu v noci sbalila a odešla do Saska nebo do Pruska, aby si uchovala starou víru. Světla přibývalo a stíny houstly, přesně jak to měli rádi barokní malíři, až na podzim roku 1740 císař zemřel a nastal čas zjistit, kolik všechny ty podpisy doopravdy stojí.",
      zh: "布拉格从大火里走出来，动手盖房子。丁岑霍费尔家的父子开始在小城上空架起穹顶，雕塑家们往查理大桥上一尊接一尊地摆圣人，摆到桥栏上快没地方了，贵族们买下烧光的地皮，盖起府邸，后花园一层一层爬上城堡下的山坡。教堂里，天花板化成了画出来的天堂，信徒们得把头仰到最后面才看得见。1713年，瘟疫又来了，死了几千人，在小城广场上留下了一根新的柱子。又过了几年，一个委员会在圣维特大教堂里打开了一座三百多年的老坟，仔细研究了里面的东西，然后着手把坟的主人封成圣人。没有儿子的皇帝，花了好些年，让他统治的每一块领地、欧洲的每一个宫廷都在一份文件上签字，承认他的女儿可以继承一切；波希米亚的等级们也签了，1723年他来布拉格加冕，城堡里还上演了一出盛大的歌剧来庆贺。与此同时，乡下的人还说着捷克语，念着耶稣会士批准的祈祷书，把没批准的藏起来；时不时有一家人趁着夜色悄悄收拾好行李，去了萨克森或普鲁士，好守住祖上的信仰。光越来越亮，影子也越来越深，正合巴洛克画家的口味。直到1740年秋天，皇帝去世了，那些签名到底值多少，就要见分晓了。",
      de: "Prag kam aus dem Feuer und machte sich ans Bauen. Väter und Söhne der Familie Dientzenhofer begannen, Kuppeln über der Kleinseite zu wölben, Bildhauer füllten die Karlsbrücke mit Heiligen, bis auf den Brüstungen kaum noch Platz war, und der Adel kaufte abgebrannte Grundstücke für Paläste mit Terrassengärten, die den Hang unterhalb der Burg hinaufklettern. In den Kirchen öffneten sich die Decken zu gemalten Himmeln, und die Gläubigen mussten den Kopf weit in den Nacken legen, um sie zu sehen. 1713 kehrte die Pest zurück, tötete Tausende und hinterließ eine neue Säule auf dem Kleinseitner Ring. Ein paar Jahre später öffnete eine Kommission im Veitsdom ein über dreihundert Jahre altes Grab, untersuchte, was sie darin fand, und machte sich daran, seinen Bewohner heiligsprechen zu lassen. Der Kaiser, der keinen Sohn hatte, sammelte jahrelang in jedem Land, das er regierte, und an jedem Hof Europas Unterschriften unter ein Dokument, nach dem seine Tochter erben durfte; auch die böhmischen Stände unterschrieben, und 1723 kam er zur Krönung nach Prag, mit einer großen Oper auf der Burg zur Feier des Tages. Draußen in den Dörfern sprachen die Menschen unterdessen noch Tschechisch, beteten aus Büchern, die die Jesuiten erlaubt hatten, und versteckten die, die sie nicht erlaubt hatten, und hin und wieder packte eine Familie nachts leise ihre Sachen und ging nach Sachsen oder Preußen, um ihren alten Glauben zu behalten. Das Licht wurde heller und die Schatten tiefer, ganz wie die Barockmaler es mochten, bis im Herbst 1740 der Kaiser starb und es Zeit wurde herauszufinden, was all diese Unterschriften wert waren.",
    },
  },
  {
    slug: "era-guide-prague-under-siege",
    era: "prague-under-siege",
    cardType: "overview",
    startYear: 1740,
    tone: "humorous",
    year: {
      en: "1740–1763",
      cz: "1740–1763",
      zh: "1740年－1763年",
      de: "1740–1763",
    },
    title: {
      en: "One Queen Against Half of Europe",
      cz: "Jedna královna proti půl Evropě",
      zh: "一个女王，对半个欧洲",
      de: "Eine Königin gegen halb Europa",
    },
    summary: {
      en: "Maria Theresa was twenty-three when she inherited all her father's lands, and with them an empty treasury, a battered army and a set of neighbours whose signatures turned out to mean nothing. From the west came the elector of Bavaria with a French army behind him, convinced that the Bohemian crown would suit his head rather well; from the north came Saxony; and the youngest and least polite of them all, the king of Prussia, came back again and again and never seemed to want to leave. Outside Prague's walls the uniforms changed colour, then changed again, and the townspeople had barely learned which flag to doff their hats to before they had to learn another. The queen fought one war after another and had one baby after another; she went to the Hungarians for help, put on the crown of Bohemia in St Vitus, and saw her husband made emperor while she went on doing the work herself. Ordinary Praguers worried less about crowns than about who would be quartered in their houses, who would requisition the grain, and whether the cannonballs would come through their own roofs; in the end not even St Vitus was spared. Battle followed battle and treaty followed treaty, until in 1763 the exhausted powers sat down once more and signed yet another piece of paper. Whether the signatures meant anything this time depended on how many soldiers each of them had left.",
      cz: "Marii Terezii bylo třiadvacet, když zdědila všechny otcovy země a s nimi prázdnou pokladnu, zbídačenou armádu a sousedy, jejichž podpisy nakonec nic neznamenaly. Od západu přitáhl bavorský kurfiřt s francouzským vojskem v zádech, přesvědčený, že česká koruna by mu na hlavě docela slušela; od severu přišlo Sasko; a nejmladší a nejméně zdvořilý ze všech, pruský král, se vracel znovu a znovu a nikdy se mu nechtělo odejít. Pod pražskými hradbami měnily uniformy barvu, a pak zase, a sotva se měšťané naučili, před kterou vlajkou smeknout, museli se učit novou. Královna vedla jednu válku za druhou a rodila jedno dítě za druhým; zajela si k Uhrům pro pomoc, ve Svatém Vítu si nasadila českou korunu a dočkala se, že jejího manžela zvolili císařem, zatímco práci dál dělala sama. Obyčejné Pražany ale koruny trápily méně než to, kdo se jim nastěhuje do domu, kdo jim zabaví obilí a jestli jim dělové koule proletí vlastní střechou; nakonec nebyl ušetřen ani Svatý Vít. Bitva střídala bitvu a smlouva smlouvu, až se roku 1763 vyčerpané mocnosti znovu sešly a podepsaly další kus papíru. Jestli podpisy tentokrát něco znamenaly, záviselo na tom, kolik vojáků komu zbylo.",
      zh: "玛丽亚·特蕾莎二十三岁那年，继承了父亲的全部家业，也一并继承了一座空空的国库、一支打残了的军队，和一群说话不算数的邻居。西边，巴伐利亚选帝侯带着法国大军来了，他觉得波希米亚的王冠戴在自己头上也挺合适；北边，萨克森也来了；最年轻、也最不讲客气的普鲁士国王，更是来了一回又一回，每次都像是不打算走了。布拉格城墙外的军装换了一种颜色，又换了一种颜色，城里人刚学会该对哪面旗子脱帽，就又得重新学。女王一边打仗，一边生孩子，仗一场接一场，孩子一个接一个；她跑去匈牙利求援，在圣维特大教堂戴上了波希米亚王冠，看着丈夫当上了皇帝，活儿却还是她自己干。布拉格的老百姓关心的倒不是王冠，而是谁要住进自家屋子、谁来征粮、炮弹会不会砸穿自家屋顶；到后来，连圣维特大教堂也没能幸免。仗打了一场又一场，和约签了一份又一份，到1763年，筋疲力尽的各国又坐到了一起，又签了一张纸。这一回签下的字算不算数，就看各家手里还剩下多少兵了。",
      de: "Maria Theresia war dreiundzwanzig, als sie alle Länder ihres Vaters erbte und mit ihnen eine leere Staatskasse, ein angeschlagenes Heer und eine Reihe von Nachbarn, deren Unterschriften sich als wertlos erwiesen. Von Westen kam der Kurfürst von Bayern mit einem französischen Heer im Rücken, überzeugt, dass ihm die böhmische Krone recht gut stehen würde; von Norden kam Sachsen; und der jüngste und unhöflichste von allen, der König von Preußen, kam wieder und wieder und schien nie gehen zu wollen. Vor Prags Mauern wechselten die Uniformen die Farbe und dann noch einmal, und kaum hatten die Bürger gelernt, vor welcher Fahne sie den Hut zu ziehen hatten, mussten sie schon die nächste lernen. Die Königin führte einen Krieg nach dem anderen und bekam ein Kind nach dem anderen; sie bat die Ungarn um Hilfe, setzte sich im Veitsdom die böhmische Krone auf und sah zu, wie ihr Mann Kaiser wurde, während sie die Arbeit weiter selbst erledigte. Die einfachen Prager sorgten sich weniger um Kronen als darum, wer bei ihnen einquartiert würde, wer das Getreide beschlagnahmen würde und ob die Kanonenkugeln durch ihr eigenes Dach kommen würden; am Ende blieb nicht einmal der Veitsdom verschont. Schlacht folgte auf Schlacht und Vertrag auf Vertrag, bis sich 1763 die erschöpften Mächte noch einmal zusammensetzten und ein weiteres Stück Papier unterschrieben. Ob die Unterschriften diesmal etwas bedeuteten, hing davon ab, wie viele Soldaten jedem von ihnen geblieben waren.",
    }
  },
  {
    slug: "era-guide-age-of-absolutism",
    era: "age-of-absolutism",
    cardType: "overview",
    startYear: 1763,
    tone: "humorous",
    year: {
      "en": "1763–1790",
      "cz": "1763–1790",
      "zh": "1763年－1790年",
      "de": "1763–1790"
    },
    title: {
      "en": "A Mother, a Son and a Mountain of Decrees",
      "cz": "Matka, syn a hora dekretů",
      "zh": "一对母子，和一大堆诏令",
      "de": "Eine Mutter, ein Sohn und ein Berg von Dekreten"
    },
    summary: {
      "en": "The guns fell silent, and Maria Theresa turned to the one enemy she had never had time for: disorder at home. In 1765 her husband died and her eldest son Joseph became her co-ruler; from then on two people in Vienna wanted to put the world to rights, she one step at a time, he preferably by next Tuesday. They argued about nearly everything, but both believed that a state could be mended like a clock, provided you first took it apart and counted the pieces. So Prague was counted, house by house and head by head. Officials arrived with forms, then with school benches, then with instructions on what to teach. The Jesuits, who had run the city's best classrooms for two centuries, were about to find out that nobody was too important for a decree. Out in the villages the harvests failed, and people who had never been asked anything before began to have opinions on forced labour. At last the son was left alone at the desk, and the decrees came down so fast that hardly anyone had finished reading one before the next was nailed up over it: on who might pray where, on which monasteries were of any use, on how many towns Prague really was, and on the language in which to complain about all this. He meant it well, and he was seldom thanked. In between, Prague built itself a new theatre and fell head over heels for a composer from Vienna, which nobody had ordered at all.",
      "cz": "Děla umlkla a Marie Terezie se obrátila proti jedinému nepříteli, na kterého nikdy neměla čas: proti nepořádku doma. Roku 1765 jí zemřel manžel a nejstarší syn Josef se stal jejím spoluvladařem; od té chvíle chtěli ve Vídni napravovat svět dva lidé, ona krok za krokem, on nejraději do příštího úterý. Hádali se skoro o všem, ale oba věřili, že stát se dá opravit jako hodiny, jen se musí nejdřív rozebrat a součástky spočítat. A tak se počítala i Praha, dům po domu a hlava po hlavě. Úředníci přicházeli s formuláři, potom se školními lavicemi a potom s pokyny, co se má učit. Jezuité, kteří dvě stě let vedli nejlepší učebny ve městě, měli brzy zjistit, že na dekret není nikdo dost důležitý. Na venkově se nedařila úroda a lidé, kterých se nikdy nikdo na nic neptal, začínali mít na robotu vlastní názor. Nakonec zůstal syn u psacího stolu sám a dekrety se sypaly tak rychle, že sotva kdo dočetl jeden, už přes něj přibíjeli další: kdo se kde smí modlit, které kláštery jsou k něčemu dobré, kolik měst je vlastně Praha a jakým jazykem si na to všechno stěžovat. Myslel to dobře a vděku se dočkal málokdy. Mezitím si Praha postavila nové divadlo a po uši se zamilovala do skladatele z Vídně, a to jí nikdo nenařídil.",
      "zh": "炮声停了，玛丽亚·特蕾莎终于腾出手来，对付那个她一直没空理会的敌人：家里的一团乱。1765年，她的丈夫去世，长子约瑟夫成了共治者。从此，维也纳有两个人想把世界理顺，母亲打算一步一步来，儿子恨不得下星期二就办完。两人几乎什么都吵，但都相信国家像一座钟，拆开来，把零件数清楚，就能修好。于是布拉格也被数了一遍，一栋房子一栋房子地数，一个人一个人地数。官员们先是带着表格来，后来带着课桌来，再后来连课上教什么都写好了送来。耶稣会士管了两百年全城最好的课堂，这时也快要明白，在诏令面前，谁都没有那么重要。乡下收成不好，从来没人问过意见的农民，对劳役渐渐有了自己的看法。最后，书桌前只剩下儿子一个人，诏令下得飞快，这一张还没读完，下一张已经钉在上面了：谁可以在哪里祷告，哪些修道院算是有用，布拉格到底算几座城，还有，该用哪种语言来抱怨这一切。他是一片好心，却很少有人领情。这中间，布拉格给自己盖了一座新剧院，还一头迷上了一位从维也纳来的作曲家，这件事倒是谁也没有下过命令。",
      "de": "Die Kanonen verstummten, und Maria Theresia wandte sich dem einen Feind zu, für den sie nie Zeit gehabt hatte: der Unordnung im eigenen Haus. 1765 starb ihr Mann, und der älteste Sohn Joseph wurde ihr Mitregent; von nun an wollten in Wien zwei Menschen die Welt in Ordnung bringen, sie Schritt für Schritt, er am liebsten bis nächsten Dienstag. Sie stritten über fast alles, doch beide glaubten, dass sich ein Staat reparieren lässt wie eine Uhr, wenn man ihn nur erst zerlegt und die Teile zählt. Also wurde auch Prag gezählt, Haus für Haus und Kopf für Kopf. Beamte kamen mit Formularen, dann mit Schulbänken, dann mit Anweisungen, was zu lehren sei. Die Jesuiten, die zweihundert Jahre lang die besten Klassenzimmer der Stadt geführt hatten, sollten bald erfahren, dass für ein Dekret niemand zu wichtig ist. Auf dem Land missrieten die Ernten, und Menschen, die nie jemand nach etwas gefragt hatte, bekamen allmählich eine eigene Meinung über die Robot. Schließlich saß der Sohn allein am Schreibtisch, und die Dekrete kamen so schnell, dass kaum jemand eines zu Ende gelesen hatte, bevor das nächste darübergenagelt wurde: wer wo beten durfte, welche Klöster zu etwas nütze waren, wie viele Städte Prag eigentlich war und in welcher Sprache man sich über all das zu beschweren hatte. Er meinte es gut, und gedankt wurde es ihm selten. Zwischendurch baute sich Prag ein neues Theater und verliebte sich Hals über Kopf in einen Komponisten aus Wien, und das hatte nun wirklich niemand angeordnet."
    }
  },
  {
    slug: "era-guide-revival-industrialization",
    era: "revival-industrialization",
    cardType: "overview",
    startYear: 1790,
    tone: "humorous",
    year: {"en":"1790–1848","cz":"1790–1848","zh":"1790年－1848年","de":"1790–1848"},
    title: {"en":"A Language Looks for Its Words","cz":"Jazyk hledá slova","zh":"一门语言，到处找词","de":"Eine Sprache sucht ihre Wörter"},
    summary: {"en":"By 1790 a gentleman in Prague did business in German, flirted in French and prayed in Latin, and kept Czech for the cook and the coachman. A few priests, teachers and librarians thought this a pity. They were not dangerous people. They met in back rooms, borrowed each other's books and argued for years over a single letter. The first of them wrote about Czech in German, because otherwise nobody learned would have read it. When a word was missing they looked for it among the Poles and the Russians, or simply made one up, and some of those words are in the newspaper every morning today. Meanwhile emperors came and went, Napoleon rearranged the map more than once, and armies marched through Bohemia in uniforms of every colour. In Vienna they were afraid of revolution and read other people's letters, but what harm could there be in a dictionary? So Prague was left with its museums, its almanacs and its balls, and with a new dance that turned out to be quicker than any decree. One evening a comedy was put on that was soon forgotten, apart from one song in it. And one summer day a train steamed into the city, with a great many people on the platform cheering, in both languages.","cz":"Kolem roku 1790 pražský pán obchodoval německy, dvořil se francouzsky, modlil se latinsky a češtinu si nechával pro kuchařku a kočího. Několika kněžím, učitelům a knihovníkům to přišlo líto. Nebyli to nebezpeční lidé. Scházeli se v zadních pokojích, půjčovali si knihy a celé roky se přeli o jediné písmeno. Ti první psali o češtině německy, protože jinak by je nikdo učený nečetl. Když jim slovo chybělo, poohlédli se po něm u Poláků a u Rusů, nebo si ho prostě vymysleli, a některá z těch slov jsou dnes každé ráno v novinách. Císařové se zatím střídali, Napoleon několikrát přerovnal mapu a Čechami táhla vojska v uniformách všech barev. Ve Vídni se báli revoluce a četli cizí dopisy, ale co zlého by mohlo být na slovníku? A tak Praze zůstala muzea, almanachy a plesy a k tomu nový tanec, rychlejší než kterýkoli dekret. Jednoho večera se hrála fraška, na kterou se brzy zapomnělo, až na jednu písničku. A jednoho letního dne přijel do města vlak a na nástupišti jásala spousta lidí, a to v obou jazycích.","zh":"1790年前后，布拉格的体面人谈生意用德语，献殷勤用法语，祷告用拉丁语，捷克语留给厨娘和车夫。几位神父、教师和图书管理员觉得这很可惜。他们不是什么危险人物，只是在后屋里碰头，互相借书，为了一个字母能争上好几年。最早的几位，写捷克语的事用的还是德语，不然有学问的人根本不会看。缺了哪个词，他们就去波兰语和俄语里找，找不到就自己造一个，其中有些词，今天每天早上都印在报纸上。这期间，皇帝换了又换，拿破仑把地图重画了好几遍，穿着各色军装的军队从波希米亚开过去。维也纳害怕革命，忙着拆别人的信，可一本词典能有什么害处呢？于是布拉格留下了自己的博物馆、年刊和舞会，还有一种新舞步，跑得比哪道诏令都快。有天晚上，剧院里演了一出喜剧，戏很快就没人记得了，只剩下里面的一首歌。又有一个夏天，一列火车冒着蒸汽开进城里，站台上挤满了欢呼的人，两种语言都有。","de":"Um 1790 machte ein Prager Herr seine Geschäfte auf Deutsch, den Hof auf Französisch und seine Gebete auf Latein, und Tschechisch blieb für die Köchin und den Kutscher. Ein paar Priester, Lehrer und Bibliothekare fanden das schade. Gefährliche Leute waren sie nicht. Sie trafen sich in Hinterzimmern, liehen einander Bücher und stritten jahrelang über einen einzigen Buchstaben. Die Ersten von ihnen schrieben über das Tschechische auf Deutsch, weil es sonst kein Gelehrter gelesen hätte. Fehlte ein Wort, sahen sie sich bei den Polen und den Russen um oder erfanden einfach eines, und manche dieser Wörter stehen heute jeden Morgen in der Zeitung. Unterdessen kamen und gingen die Kaiser, Napoleon zeichnete die Landkarte mehr als einmal um, und Heere in Uniformen aller Farben zogen durch Böhmen. In Wien fürchtete man die Revolution und las fremde Briefe, aber was konnte an einem Wörterbuch schon Schlimmes sein? So blieben Prag seine Museen, seine Almanache und seine Bälle, und dazu ein neuer Tanz, der schneller war als jeder Erlass. Eines Abends gab man eine Posse, die bald vergessen war, bis auf ein Lied darin. Und an einem Sommertag dampfte ein Zug in die Stadt, und auf dem Bahnsteig jubelten sehr viele Menschen, in beiden Sprachen."},
  },
  {
    slug: "era-guide-chimneys-and-song",
    era: "chimneys-and-song",
    cardType: "overview",
    startYear: 1848,
    tone: "humorous",
    year: {"en": "1848–1918", "cz": "1848–1918", "zh": "1848年－1918年", "de": "1848–1918"},
    title: {"en": "The Machines Are Loud, and So Is the Singing", "cz": "Stroje duní a lidé zpívají", "zh": "机器响了，歌也响了", "de": "Die Maschinen dröhnen, und die Leute singen"},
    summary: {"en": "In 1848 Prague tried out a revolution, and afterwards it went to work. Peasants who no longer owed anyone forced labour packed their bundles and moved to where the chimneys were. The suburbs grew faster than the city, the air grew thicker, and most of the newcomers spoke Czech. When the shift was over, they sang. There were choirs, clubs and gymnasts for everything, and usually two of each, because the Germans had theirs and the Czechs had theirs. The Czechs collected money for a theatre of their own, coin by coin, and discovered that building one is only half the trouble. A composer wrote music about a river he could no longer hear flowing. A painter gave the old clock twelve new months. The city put up iron towers, pulled down whole streets and quarrelled over the language of the street signs. In the coffee houses sat people who would later be in every encyclopedia; at the time they mostly could not decide what to order. Far away in Vienna an emperor got up before dawn every morning to read files, and he had been doing it for so long that nobody could imagine anyone else at that desk.", "cz": "Roku 1848 si Praha zkusila revoluci a potom šla do práce. Rolníci, kteří už nikomu nedlužili robotu, sbalili ranec a stěhovali se tam, kde stály komíny. Předměstí rostla rychleji než město, vzduch houstl a většina nově příchozích mluvila česky. Po šichtě se zpívalo. Na všechno byly sbory, spolky a cvičenci, a většinou dvakrát, protože Němci měli své a Češi své. Češi si po krejcaru skládali na vlastní divadlo a zjistili, že postavit ho je jen polovina starostí. Jeden skladatel napsal hudbu o řece, kterou už sám neslyšel téct. Jeden malíř dal starému orloji dvanáct nových měsíců. Město stavělo železné věže, bouralo celé ulice a hádalo se, v jakém jazyce mají být cedule. V kavárnách sedávali lidé, kteří budou jednou v každé encyklopedii; tehdy se většinou nemohli rozhodnout, co si dát. Daleko ve Vídni vstával jeden císař každé ráno před svítáním ke svým spisům, a dělal to už tak dlouho, že si za tím stolem nikdo neuměl představit nikoho jiného.", "zh": "1848年，布拉格试了一回革命，然后就上工去了。农民不用再给谁服劳役，卷起铺盖，搬到有烟囱的地方去。郊区长得比城里还快，空气越来越浓，新来的人大多说捷克语。下了工，大家就唱歌。干什么都有合唱团、协会和体操队，而且往往一式两份，因为德意志人有德意志人的，捷克人有捷克人的。捷克人一个铜板一个铜板地凑钱，要盖一座自己的剧院，后来才知道，盖起来只算操心了一半。一位作曲家写了一条河，河水流动的声音，他自己已经听不见了。一位画家给老钟添上了十二个新的月份。这座城竖起铁塔，拆掉整条整条的街，还为路牌上该写哪种语言吵个不停。咖啡馆里坐着一些人，日后每本百科全书里都有他们，当时他们多半还没想好要点什么。远在维也纳，有一位皇帝每天天不亮就起床看公文，看了太多年，谁也想象不出那张书桌后面还能坐别人。", "de": "1848 probierte Prag eine Revolution aus, und danach ging es zur Arbeit. Bauern, die niemandem mehr Robot schuldeten, schnürten ihr Bündel und zogen dorthin, wo die Schornsteine standen. Die Vorstädte wuchsen schneller als die Stadt, die Luft wurde dicker, und die meisten Neuankömmlinge sprachen Tschechisch. Nach der Schicht wurde gesungen. Für alles gab es Chöre, Vereine und Turner, und meistens gleich doppelt, denn die Deutschen hatten ihre und die Tschechen hatten ihre. Die Tschechen sammelten Kreuzer für Kreuzer für ein eigenes Theater und stellten fest, dass das Bauen nur die halbe Mühe ist. Ein Komponist schrieb Musik über einen Fluss, den er selbst nicht mehr rauschen hörte. Ein Maler schenkte der alten Uhr zwölf neue Monate. Die Stadt stellte eiserne Türme auf, riss ganze Straßen ab und stritt darüber, in welcher Sprache die Schilder sein sollten. In den Kaffeehäusern saßen Leute, die später in jedem Lexikon stehen würden; damals konnten sie sich meist nicht entscheiden, was sie bestellen sollten. Und weit weg in Wien stand ein Kaiser jeden Morgen vor Tagesanbruch auf, um Akten zu lesen, und er tat es schon so lange, dass sich niemand jemand anderen an diesem Schreibtisch vorstellen konnte."},
  },
  {
    slug: "era-guide-brief-independence",
    era: "brief-independence",
    cardType: "overview",
    startYear: 1918.96,
    tone: "humorous",
    year: {"en": "1918–1938", "cz": "1918–1938", "zh": "1918年－1938年", "de": "1918–1938"},
    title: {"en": "A New Country, Pleased to Meet You", "cz": "Nový stát, těší nás", "zh": "新国家，请多关照", "de": "Ein neuer Staat, sehr erfreut"},
    summary: {"en": "At the end of 1918 Prague was the capital of a country that nobody had ever governed before. The president was a professor nearly seventy years old, the Castle had stood half empty for generations, and nobody was quite sure how a president ought to sit in it. There was no constitution yet, the money still had the wrong emperor on it, and the first flag looked very much like somebody else's. All of it had to be thought up, printed, sewn and voted on, preferably by Monday. The neighbours had to be told where the country began and ended, and some of them had other ideas. So did a good many of the people inside it, who had gone to bed in one state and woken up in another without being asked. Still, the trams ran, the coffee houses were full, and women were going to vote for the first time. Architects wanted to build everything out of glass and right angles, or at least out of cubes. A writer needed a name for an artificial worker, and his brother suggested a word that the whole world still uses. It was a young country, and it was very eager to make a good impression.", "cz": "Koncem roku 1918 byla Praha hlavním městem státu, kterému ještě nikdy nikdo nevládl. Prezidentem byl skoro sedmdesátiletý profesor, Hrad stál po generace poloprázdný a nikdo si nebyl docela jistý, jak v něm má prezident sedět. Ústava ještě nebyla, na penězích byl nesprávný císař a první vlajka se nápadně podobala té cizí. Všechno se muselo vymyslet, vytisknout, ušít a odhlasovat, pokud možno do pondělka. Sousedům bylo třeba oznámit, kde stát začíná a kde končí, a někteří na to měli jiný názor. Jiný názor měla i spousta lidí uvnitř, kteří usnuli v jednom státě a probudili se v druhém, aniž se jich kdo ptal. Tramvaje ale jezdily, kavárny byly plné a ženy měly poprvé jít k volbám. Architekti chtěli stavět všechno ze skla a pravých úhlů, nebo aspoň z krychlí. Jeden spisovatel potřeboval jméno pro umělého dělníka a bratr mu poradil slovo, které dodnes používá celý svět. Byl to mladý stát a moc mu záleželo na tom, aby udělal dobrý dojem.", "zh": "1918年年底，布拉格成了一个国家的首都，而这个国家，以前从来没有人治理过。总统是一位快七十岁的教授，城堡半空着，已经空了好几代人，谁也说不准，一位总统该怎么在里面坐。宪法还没有，钞票上印的还是不该印的那位皇帝，第一面国旗又跟别人家的像得很。这些东西统统要现想、现印、现缝、现表决，最好星期一以前办完。还得告诉邻居们，这个国家从哪里开始，到哪里为止，有几家邻居不大同意。国境里面也有不少人不同意，他们睡下时在一个国家，醒来时在另一个国家，没有人问过他们。不过，电车照样开，咖啡馆照样满，女人们头一回要去投票了。建筑师想把什么都盖成玻璃和直角的，再不然，盖成方块的也行。一位作家要给人造的工人起个名字，他哥哥随口出了个主意，那个词全世界一直用到今天。这是个年轻的国家，很想给大家留个好印象。", "de": "Ende 1918 war Prag die Hauptstadt eines Staates, den noch nie jemand regiert hatte. Der Präsident war ein fast siebzigjähriger Professor, die Burg hatte seit Generationen halb leer gestanden, und niemand war sich ganz sicher, wie ein Präsident darin zu sitzen hatte. Eine Verfassung gab es noch nicht, auf dem Geld war der falsche Kaiser, und die erste Fahne sah der eines anderen Landes sehr ähnlich. Das alles musste erdacht, gedruckt, genäht und beschlossen werden, möglichst bis Montag. Den Nachbarn musste man mitteilen, wo der Staat anfing und wo er aufhörte, und einige sahen das anders. Anders sahen es auch viele Menschen im Inneren, die in einem Staat eingeschlafen und in einem anderen aufgewacht waren, ohne dass man sie gefragt hätte. Doch die Straßenbahnen fuhren, die Kaffeehäuser waren voll, und die Frauen sollten zum ersten Mal wählen gehen. Architekten wollten alles aus Glas und rechten Winkeln bauen oder wenigstens aus Würfeln. Ein Schriftsteller brauchte einen Namen für einen künstlichen Arbeiter, und sein Bruder schlug ein Wort vor, das bis heute die ganze Welt benutzt. Es war ein junger Staat, und er wollte unbedingt einen guten Eindruck machen."},
  },
];
