// Achievements and the History Timeline events they belong to, picked by hand:
// matching on shared places would tie every Old Town card to every Old Town set.
// A timeline event shows these as related achievements, and an achievement's
// detail links back to the event. A slug that doesn't exist is dropped.
export const ACHIEVEMENT_HISTORY_EVENTS = {
  mind_the_window: ['the-first-defenestration-1419', 'the-good-old-bohemian-way-1618'],
  chalice_be_with_you: ['the-rise-of-tabor-1419', 'lipany-1434', 'what-did-the-compacts-grant-1436'],
  charles_iv: ['the-great-year-1348', 'once-a-year-down-from-karlstejn-1356', 'the-great-bridge-1357', 'father-of-the-fatherland-1378'],
  after_white_mountain: ['two-hours-1620'],
  iron_and_golden_king: ['iron-and-golden-king-1266', 'battle-of-marchfeld-1278'],
  generalissimo: ['war-feeds-war-1625', 'the-stars-saw-it-coming-1630', 'the-night-at-eger-1634'],
  cabinet_of_curiosities: ['the-vegetable-emperor-1591'],
  hradcany_conqueror: ['please-vacate-the-castle-1836', 'an-emperor-at-midnight-1848', 'a-democratic-castle-1929'],
  aeiou: ['the-habsburgs-come-in-1526', 'queen-and-stepmother-1780', 'the-emperor-who-failed-at-everything-1790', 'one-more-crown-1804', 'the-empire-is-gone-1806', 'napoleons-father-in-law-1812', 'the-congress-that-never-met-1813', 'the-congress-dances-1814', 'change-nothing-1835', 'please-vacate-the-castle-1836', 'an-emperor-at-midnight-1848', 'the-prussians-are-back-1866', 'the-iron-chancellor-1866', 'a-dual-monarchy-minus-the-czechs-1867', 'the-emperor-nobody-noticed-1868', 'open-for-three-days-1914', 'a-wrong-turn-1914', 'half-past-three-1916', 'even-the-bells-1918', 'closed-for-the-revolution-1918', 'the-column-falls-1918', 'let-him-finish-his-soup-1921'],
  seven_bridges: ['the-great-bridge-1357', 'cattle-first-1841', 'charles-bridge-breaks-1890', 'open-for-three-days-1914'],
  // Smíchov's factories.
  manchester_of_prague: ['the-machine-breakers-1844', 'the-manchester-of-bohemia-1870'],
  made_in_prague: ['a-language-we-understand-1925', 'look-dont-buy-1928'],
  // Add the Negrelli Viaduct (1850) and the later stations when those events exist.
  trainspotter: ['the-train-comes-to-town-1845', 'the-walls-retire-1870', 'from-prague-to-new-york-1892'],
  barrandes_apprentice: ['citizens-of-prague-400-million-years-ago-1846'],
  aula_regia: ['aula-regia-1292'],
  king_died_of_anger: ['the-king-who-was-frightened-to-death-1419'],
  // Charles University: its founding, Hus as rector (the 1409 decree is told
  // there) and the 1654 merger, and the first chair of Czech (1791), Bolzano's dismissal (1819). Add 1882, 1939 and 1989 when those eras exist.
  alma_mater: ['central-europes-first-university-1348', 'who-is-jan-hus-1412', 'two-schools-become-one-1654', 'the-crown-comes-home-1791', 'a-christmas-present-from-the-emperor-1819', 'the-university-gets-a-divorce-1882', 'the-other-madmen-1911', 'give-back-the-sceptres-1934', 'nine-1939'],
  // Czechs and Slovaks: how they got together. Add the split of 1992 when it is written.
  the_ex: ['two-nations-one-state-1918', 'the-airman-comes-home-1919'],
  // The people on the banknotes, one event each (Palacký: his farewell; user's call 2026-12-27).
  wallet_celebrities: ['father-of-the-fatherland-1378', 'comenius-last-years-1656', 'the-woman-on-the-five-hundred-1862', 'farewell-to-the-father-of-the-nation-1876', 'no-voice-at-all-1930', 'fifty-years-would-be-enough-1937'],
  hundred_days_of_constitution: ['bread-and-a-constitution-1848', 'revolution-at-the-baths-1848', 'they-say-it-was-in-german-1848', 'after-the-mass-1848', 'straw-on-the-wheels-1848'],
  art_lover: ['the-nobles-open-a-gallery-1796', 'twelve-months-on-the-clock-1866', 'mucha-free-of-charge-1912'],
  // "A dictionary, a history, a theatre, a museum": add those events when they are written.
  truth_prevails: ['short-of-words-1805', 'ancient-poems-freshly-written-1817', 'as-if-there-were-no-museum-1818', 'even-if-i-were-the-last-1819', 'two-languages-at-the-mill-1816', 'where-is-my-home-1834', 'not-czech-enough-1836', 'from-a-to-z-1839', 'dancing-in-czech-1840', 'the-censor-writes-history-too-1845', 'thank-you-but-i-am-not-a-german-1848', 'the-woman-on-the-five-hundred-1862', 'gentlemen-next-door-1865', 'everyone-brings-a-stone-1868', 'a-meeting-on-the-mountain-1868', 'two-debts-1871', 'farewell-to-the-father-of-the-nation-1876', 'my-homeland-1874', 'tales-of-the-lesser-town-1878', 'one-fire-two-openings-1881', 'patriotic-fakes-1886', 'convicted-by-prejudice-1899', 'the-professor-is-not-coming-back-1915', 'professor-teacher-airman-1916', 'czechs-on-both-sides-1917', 'two-nations-one-state-1918', 'independent-for-a-day-1918', 'closed-for-the-revolution-1918', 'the-professor-comes-home-1918', 'learning-to-be-president-1918', 'one-flag-is-not-enough-1920', 'fifty-years-would-be-enough-1937', 'the-so-called-protectorate-1939', 'the-poets-second-funeral-1939'],
  lesser_town_not_less: ['tales-of-the-lesser-town-1878', 'say-something-1927'],
  // Czechs and Germans in one city. Add 1848, the university split of 1882, the German theatre of 1888 and 1945 when those events exist.
  bohmische_dorfer: ['two-languages-at-the-mill-1816', 'a-christmas-present-from-the-emperor-1819', 'call-me-brother-1862', 'twelve-months-on-the-clock-1866', 'the-exhibition-without-the-germans-1891', 'from-shouting-to-martial-law-1897', 'the-other-madmen-1911', 'colonists-put-on-a-play-1918', 'the-vote-they-could-not-cast-1919', 'drawing-maps-in-paris-1919', 'now-everyone-is-here-1920', 'the-tickets-were-already-printed-1920', 'the-german-who-taught-czech-1926', 'the-films-spoke-german-1930', 'how-to-be-a-refugee-1933', 'two-oaths-1935', 'my-word-of-honour-1938', 'the-last-summer-1938', 'give-us-weapons-1938', 'six-hours-to-leave-1938', 'peace-for-our-time-1938', 'the-train-back-to-eger-1938', 'the-two-gorings-1939', 'the-lights-come-on-1945'],
  prague_understands_me: ['my-praguers-understand-me-1787', 'prague-says-goodbye-to-mozart-1791', 'beethoven-didnt-turn-up-1812', 'my-homeland-1874', 'one-fire-two-openings-1881', 'from-prague-to-new-york-1892'],
  golem_in_the_attic: ['knocked-down-and-started-again-1893', 'convicted-by-prejudice-1899', 'then-call-them-robots-1921'],
  a_mere_twenty_two: ['greater-prague-1922'],
  metamorphosis: ['the-metamorphosis-1912', 'those-who-left-1939'],
  children_of_prague: ['we-dont-know-why-1914', 'home-before-the-leaves-fall-1914', 'children-of-prague-1915', 'czechs-on-both-sides-1917', 'the-war-is-over-1918'],
  little_eiffel: ['the-exhibition-without-the-germans-1891'],
  // The resistance at home. Add 28 October and 17 November 1939, and later cards of the era, when they are written.
  into_battle: ['the-list-in-the-briefcase-1939', 'read-it-and-pass-it-on-1939', 'empty-trams-1939', 'work-as-usual-1939', 'dont-look-back-1939', 'nine-1939', 'only-an-ox-would-believe-it-1941', 'work-slowly-1941', 'the-butcher-arrives-1941', 'sugar-and-the-whip-1941', 'a-coat-for-the-front-1941', 'a-toast-to-the-weather-1943', 'a-warning-example-1944'],
  // The Prague Uprising. Add the later cards of May 1945 when they are written.
  may_barricades: ['set-for-monday-1945', 'barricades-in-may-1945', 'not-the-americans-1945', 'the-men-on-the-bridge-1945', 'ninety-kilometres-1945', 'before-they-left-1945'],
  operation_anthropoid: ['operation-anthropoid-1941', 'the-families-who-hid-them-1942', 'the-bend-1942', 'ten-million-crowns-1942', 'the-village-that-vanished-1942', 'when-will-i-be-shot-1942', 'seven-hours-1942', 'i-shall-live-a-little-longer-1942'],
  eighty_two_children: ['the-village-that-vanished-1942'],
  // The children's trains (user's call 2026-12-29). Add the deportations of 1941 and after when those events exist.
  never_forget: ['going-on-a-trip-1939', 'princesses-with-a-golden-star-1941', 'the-neighbours-taken-away-1941', 'terezin-1941', 'a-town-for-eight-hours-1944', 'every-evening-at-seven-1944'],
};
