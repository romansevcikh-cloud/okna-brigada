# Kritika webu, 1. 1. 2027

Po základní verzi (níž) dostal web nový vzhled a tři samostatné, přísnější kritiky. Každý ho vrací, dokud neřekne „hotovo na 100 %“. Údaje, které může dodat jen majitel, se nepočítají.

| Kritik | 1. kolo | 2. kolo | 3. kolo | 4. kolo | 5. kolo | 6. kolo | 7. kolo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Backend | 70 | 91 | 93 | 98 | 95 | 99 | **100** |
| SEO a prodej | 86 | 94 | 98 | 99 | 99 | **100** | |
| Vzhled | 71 | 90 | 94 | 96 | 99 | 99 | **100** |

## Backend, 1. kolo, 22 výtek

1. Formulář bez JavaScriptu končil chybou 405 a poptávka se ztratila. Opraveno (`run_worker_first`), hlídá to test ve skutečném wrangleru.
2. Ostré sestavení nepoznalo chybějící obrázky a film. Opraveno, každý odkazovaný soubor se kontroluje.
3. Past na roboty mohla zahodit skutečnou poptávku. Opraveno, e-mail přijde s označením.
4. Testy chytily jen 2 z 25 schválně vložených chyb. Přepsané, teď jich je 17.
5. Prošlo neúplné telefonní číslo. Opraveno na stránce i na serveru.
6. Zavření stránky mohlo odesílání přerušit. Opraveno (`waitUntil`).
7. Útočník může vyčerpat denní počet e-mailů. Vědomě ponecháno a popsáno v README, v logu je důvod.
8. Návod ke spuštění nestačil neprogramátorovi. Přepsaný.
9. Chyba bez JavaScriptu byla holý text. Opraveno, stránka `/neodeslano` s telefonem.
10. Limit velikosti šel obejít. Opraveno.
11. Dlouhá poznámka s řádky se uřízla. Opraveno.
12. Pomalý Resend mohl vést ke dvěma e-mailům. Opraveno, klíč vzniká z obsahu poptávky.
13. Druhý pokus šel hned. Opraveno, čeká vteřinu.
14. Porucha počítadla shodila poptávku. Opraveno.
15. Limit počítal i neplatné pokusy. Opraveno, zvednutý na 10 za minutu.
16. Prošly nesmyslné údaje a ceny. Opraveno.
17. Uvozovka v údajích by rozbila stránku. Opraveno, sestavení ji odmítne.
18. Zranitelná závislost `ws` při vývoji. Opraveno.
19. Ochrana údajů neříkala všechno. Doplněno.
20. Obrázky se pamatovaly celý den. Zkráceno na hodinu.
21. Chyběla hlavička `Allow`. Doplněno.
22. Chybělo `$schema`. Doplněno.

## Backend, 2. kolo, 11 výtek

Původních 22 potvrdil jako opravené, pět z nich jen zčásti (body 1 až 4 a 10 níž).

1. „Zkusit znovu“ bez JavaScriptu zahodilo vyplněný formulář. Opraveno, stránka radí tlačítko Zpět.
2. Kontrola telefonu odmítla správné zápisy a pustila neúplné číslo. Přepsaná na počítání číslic, společná pro stránku i server.
3. Testy nehlídaly místa, kde by se poptávka ztratila. Doplněné, i pro skript formuláře.
4. Testy by na Windows nejspíš spadly na právech. Opraveno, na Windows neověřeno.
5. Velký požadavek se nejdřív celý načetl. Opraveno, čte se po kouscích a včas přestane.
6. Otevřená adresa `/api/poptavka` tvrdila, že poptávka neodešla. Opraveno.
7. Sestavení pustilo překlep v doméně, telefonu a e-mailu. Opraveno.
8. Cena v úvodu mohla vyjít pod nejmenší zakázkou. Opraveno.
9. Kontrola souborů neviděla `.jpeg`, `.png` a velká písmena. Opraveno.
10. Pomalý Resend mohl zákazníkovi ukázat chybu, i když e-mail odešel. Opraveno, čeká tři vteřiny.
11. Návod neřekl, co odpovědět při zakládání Workeru. Doplněno.

## Backend, 3. kolo, 5 výtek

1. Test ostrého sestavení by spadl i s hotovým filmem a zastavil nasazení. Opraveno.
2. Testy nehlídaly samotný formulář. Opraveno, zkouší chybu, poděkování i opravu telefonu.
3. Telefon majitele se slovy by rozbil odkaz k volání. Opraveno.
4. Špatně napsaný údaj se hlásil jako chybějící. Opraveno.
5. V README chyběly dva soubory. Doplněno.

## SEO a prodej, 1. kolo, 19 výtek

1. Na mobilu nedržela cena dole na obrazovce. Opraveno.
2. Na mobilu nebyl telefon. Opraveno, je v úvodu i nad formulářem.
3. Nebylo jasné, že stačí jedna návštěva. Opraveno.
4. Cena v úvodu neřekla, kolik stojí celý dům. Opraveno.
5. Odhad neříkal, co v něm chybí. Opraveno.
6. Chyběly odpovědi na délku mytí, šmouhy a střešní okna. Doplněno.
7. Nebylo jasné placení, když zákazník není doma. Doplněno.
8. „Co je v ceně“ vedlo na jiný nadpis. Opraveno, obojí je Ceník.
9. Nápověda u okna byla hádanka. Opraveno.
10. Po odeslání formulář vypadal jako neodeslaný. Opraveno.
11. až 14. Data pro vyhledávače neměla celou adresu, rozsah cen, obě ceny terasy a název webu. Doplněno.
15. Náhled pro sdílení neprodával. Předělaný.
16. „Od jara“ by zestárlo. Opraveno.
17. Stránka 404 neměla kontakt. Doplněno.
18. Telefon v patičce se špatně trefoval prstem. Opraveno.
19. Bez JavaScriptu kalkulačka nic neříkala. Doplněno.

## SEO a prodej, 2. kolo, 11 výtek

1. Na běžném mobilu nebylo po „Spočítat cenu“ vidět, co naklikat. Opraveno.
2. Na mobilu chyběl v úvodu odkaz na kontakt. Opraveno.
3. „Víkend bez příplatku“ sliboval jen popis pro vyhledávač. Opraveno, je v úvodu.
4. Kdo přijede, se zákazník dozvěděl až za formulářem. Opraveno, jméno je v úvodu a na mobilu před formulářem.
5. Šmouhy a škody počítaly jen s tím, že je zákazník doma. Doplněno.
6. Dny pro terasu se četly jako pracovní doba. Přepsáno.
7. Popis pro Facebook neměl cenu celého domu. Opraveno.
8. Cena v úvodu neřekla, že je z obou stran. Opraveno.
9. Částka na mobilu vypadala jako „1750“. Opraveno.
10. Po odeslání zůstalo nad poděkováním „Kam mám přijet?“. Opraveno.
11. Povinná „ulice v Černošicích“ odrazovala lidi z okolí. Opraveno.

Sliby, které musí potvrdit majitel, teď hlídá `slibyPotvrzene` v `udaje.json`: bez něj web nejde nasadit.

## SEO a prodej, 3. kolo, 3 výtky

1. Na nižších mobilech ležel odkaz „Zavolat“ přes okno. Opraveno.
2. „Jezdím s ní“ u terasy nedávalo smysl. Přepsáno.
3. Popis pro Facebook psal „1750“ bez mezery. Opraveno.

## Vzhled, 1. kolo, 33 výtek

Všechny opravené, čtyři z nich až napodruhé (body 2, 5, 6 a 7 v 2. kole).

1. Na telefonu nefungoval svislý tah stěrkou, který ukázka předváděla.
2. Pěna na nových oknech domu v kalkulačce se kvůli chybě v animaci nikdy neukázala.
3. Po umytí úvodního okna zmizel kurzor myši.
4. Úvod začínal čistým oknem, pěna na něj skočila až potom.
5. Stěrka se při ukázce a při převzetí myší přemisťovala skokem.
6. Odlesk po umytí přeběhl tak rychle, že nebyl vidět, a svítil i přes sloupek.
7. Odměna za umytí přišla až po odjetí myší z okna.
8. Okna při přidání létala přes fasádu mezi patry.
9. Ve špinavé verzi terasy chyběly u trávníku dlaždice.
10. Tašky, hřebenáč a okap na střeše domu nebyly stejně dlouhé.
11. Levý strom u domu se na okraji rozplýval do mlhy.
12. Pravé sloupce sekcí neměly společnou svislici.
13. Všechny sekce měly stejné rozestupy a stejně velké nadpisy.
14. Obrázky měly chyby a tyč nebyla všude stejná, i když seznam znaků AI tvrdil opak.
15. Podstránky byly holé, bez patičky a s odstavci slitými dohromady.
16. Stěrka a pěna v ceníku a na domě nešly přesně spolu.
17. Kroužek fokusu u počtu oken zasahoval do tlačítek.
18. Odkaz „Nechat rovnou kontakt“ měl ve stínu stromu slabý kontrast.
19. Lampu v úvodu řezal sloupek a závěs vypadal jako laťkový plot.
20. Stěna v úvodu byla moc zkomprimovaná a měla hranaté bloky.
21. Na některých obrazovkách koukal pod úvodem úzký proužek další sekce.
22. Při velkém počtu byla okna na domě drobná a některé druhy zmizely.
23. Jediné okno na fasádě nesedělo na žádnou osu.
24. Nápověda na mobilu byla pod levým křídlem, i když mluvila o pravém.
25. Na malém displeji běžela ukázka z části mimo obraz.
26. Stěrka na konci tyče v postupu přiletěla odděleně od posledního dílu.
27. Pohyb stínu stromu se nikdy nezastavil.
28. Na dotykovém displeji zůstávala tlačítka po klepnutí tmavší.
29. Posuvník terasy neřekl čtečce, co číslo znamená.
30. Mezera v ceně „1 750“ byla moc široká.
31. Nadpisy „Do patra dosáhnu ze země“ a „Umyju vám okna“ se špatně lámaly.
32. Levé půlky několika sekcí zůstávaly prázdné stejným způsobem.
33. CSS mělo dlouhé řádky, nevysvětlená čísla a jedno zdvojené pravidlo.

## Vzhled, 2. kolo, 10 výtek

1. Ukázka v úvodu se zasekla, když přes okno jen někdo přejel. Opraveno, levé křídlo se vždycky domyje.
2. První tah prstem setřel klín místo pruhu. Opraveno.
3. Nadpis Ochrany údajů přišel o úpravu písma. Opraveno.
4. Na telefonu naležato měl stín rovný střih a tlačítko bylo pod okrajem. Opraveno.
5. Pod úvodem na mobilu koukal světlý proužek. Opraveno.
6. Okna v přízemí a v patře měla různé měřítko a osy. Opraveno.
7. Nové okno se na chvíli objevilo přes sousední. Opraveno.
8. Stín stěrky se točil s ní. Opraveno.
9. Jméno a tyč se opakovaly skoro stejnými slovy. Přepsáno.
10. Seznam znaků AI měl jednu zastaralou větu. Opraveno.

## Vzhled, 3. kolo, 7 výtek

1. Okno bylo umyté, ale „Čisto“ nepřišlo. Opraveno, zkontroluje se i po zvednutí prstu.
2. Při návratu na okno stěrka zase skočila. Opraveno.
3. Velká prosklení zmenšila celý dům a nacpala okna doleva. Opraveno.
4. Tah myší zleva začínal klínem. Opraveno.
5. Kytka v úvodním okně vypadala jako duch, listy procházely sklem. Opraveno v modelu.
6. Obrázek pro sdílení měl starý zlom nadpisu. Opraveno.
7. Omezený pohyb nevypnul doklouznutí stěrky. Opraveno.

## Backend, 4. kolo, 2 výtky

1. Ostré sestavení pustilo prázdný soubor, třeba zapomenutý film. Opraveno, prázdný soubor se počítá jako chybějící.
2. Testy nehlídaly hlavičku e-mailu a zkrácení jména, telefonu a odhadu. Doplněno.

Při vlastní kontrole se našlo ještě, že `3d/vse.sh` přišel při úpravách o většinu kroků. Opraveno.

## SEO a prodej, 4. kolo, 2 výtky

1. Pod parapetem v úvodu prosvítal na mobilu druhý, světlý parapet. Opraveno, stín stromu se kreslí na holou zeď.
2. Zákazník s terasou nevěděl, co má připravit. Doplněno do otázek, majitel to ještě potvrdí.

## Backend, 5. kolo, 4 výtky

Skóre kleslo, protože přibyl skutečný film.

1. Film by se v Safari na iPhonu a Macu nepřehrál, protože statické soubory na Cloudflare neumějí posílat části. Opraveno (`src/rozsah.js`), hlídají to testy. Na skutečném iPhonu se ověří po nasazení.
2. Test nehlídal prázdný soubor. Doplněno.
3. Bez JavaScriptu zůstal u terasy posuvník, který nic nedělal. Opraveno.
4. `3d/vse.sh` nevytvořil úvodní obrázek filmu. Opraveno, postup pro `og.jpg` je v README.

## SEO a prodej, 5. kolo, 3 výtky

1. Pěna ve filmu vypadala jako zazděné okno. Opraveno, film je celý nový.
2. U filmu nebylo řečeno, že jde o počítačový model. Doplněno pod film i do patičky.
3. Bez JavaScriptu se text u kalkulačky lepil na okraj. Opraveno.

## Vzhled, 4. kolo, 6 výtek

1. Pěna ve filmu vypadala jako omítka. Opraveno, prosvítá, má bubliny a stékající vodu.
2. V odrazu stromu visely listy ve vzduchu. Opraveno, ve skle se odráží nebe a koruna stromu za plotem.
3. Stěrka se mezi tahy vracela moc rychle a trhaně. Opraveno, návrat trvá půl vteřiny a pohyb je rozmazaný jako u kamery.
4. Úvodní obrázek nenavazoval na začátek filmu. Opraveno, je to první snímek. Rozdělané okno zůstalo pro omezený pohyb.
5. Film byl na velké obrazovce měkký. Opraveno, počítač dostane Full HD, mobil menší verzi.
6. Bez JavaScriptu byl text nalepený na nadpis a okna v ceníku zůstala zapěněná. Opraveno.

## Backend, 6. kolo, 99 %, 1 výtka

1. Po výměně filmu mohl prohlížeč slepit kus starého a kus nového souboru. Opraveno (`If-Range`), hlídá to test.

## Backend, 7. kolo, a SEO a prodej, 6. kolo: hotovo na 100 %

Oba kritici napsali „HOTOVO NA 100 %“. Až po nasazení půjde ověřit doručení poptávky e-mailem, film na skutečném iPhonu, náhled na Facebooku a test strukturovaných dat od Googlu.

## Vzhled, 5. kolo, 2 výtky

1. Na mobilu tlačítko filmu zakrývalo roh právě umytého okna. Opraveno, je pod filmem vedle popisku.
2. Poslední věta patičky spadla sama na druhý řádek. Opraveno, má vlastní celý řádek.

## Vzhled, 6. kolo, 1 výtka

1. Na displeji širokém 320 px stránka po konci filmu poskočila. Opraveno.

## Vzhled, 7. kolo: hotovo na 100 %

Hodnotilo se v Chromiu se simulovaným dotykem. Před spuštěním je potřeba web jednou projít na iPhonu v Safari, hlavně stírání prstem a film.

## Nezávislá kontrola kódu: bez chyb ve fungování

1. Soubor se styly měl 1 151 řádků a míchal sedm částí stránky. Opraveno: každá část má svůj soubor i s úpravami pro mobil.
2. Kontakty v patičce byly opsané v pěti stránkách. Opraveno: jsou jednou v `src/paticka.html`.
3. Komentář v kalkulačce popisoval něco, co kód už nedělá. Opraveno: smazaný.

# Základní verze

Nezávislý kritik hodnotil osm oblastí od 0 do 100, celek je jejich průměr. Údaje, které může dodat jen majitel (jméno, telefon, fotka a podobně), vypisoval zvlášť bez srážky.

| Oblast | 1. kolo | 2. kolo | 3. kolo |
| --- | --- | --- | --- |
| Vzhled a originalita | 84 | 93 | 97 |
| Konverze a srozumitelnost | 80 | 95 | 97 |
| Čeština | 87 | 96 | 98 |
| Mobil | 78 | 92 | 97 |
| Přístupnost | 84 | 88 | 97 |
| SEO a sdílení | 87 | 96 | 97 |
| Kód | 86 | 94 | 98 |
| Spolehlivost, poctivost, právo | 76 | 90 | 96 |
| **Celkem** | **83** | **93** | **97** |

### 1. kolo, 30 výtek

1. Kalkulačka vymazala ve formuláři volbu „Okna z obou stran“. Opraveno.
2. Nasazení propustilo web bez fotky nebo bez ceny. Opraveno.
3. Na 320 px přetékala kalkulačka. Opraveno.
4. Na 360 px se lámala hlavička. Opraveno.
5. Na mobilu nebyla při klikání vidět cena. Opraveno, cena drží dole na obrazovce.
6. Odkaz na kontakt vedl na mobilu moc vysoko nad formulář. Opraveno.
7. Chybělo, kdy se majitel ozve. Místo je připravené, lhůtu určí majitel.
8. U teras chyběl zákaz hluku v neděli. Opraveno.
9. V patičce nebyl vidět fokus klávesnice. Opraveno.
10. V hlavním nadpisu se dotýkalo „y“ a háček. Opraveno.
11. Chyběla informace o mimosoudním řešení sporů. Opraveno.
12. Testy neprocházely sestavení webu. Opraveno.
13. V úvodu chyběla cena. Opraveno.
14. Chybná čárka v ochraně údajů. Opraveno.
15. Ceny se psaly jednou „1500“ a jednou „1 750“. Opraveno.
16. „Na co se lidé ptají“ naznačovalo zákazníky, které web ještě nemá. Opraveno.
17. U chybného pole se ukázaly dvě hlášky. Opraveno.
18. Kalkulačka tiše ořízla počet na 99. Opraveno.
19. Odhad zůstal ve formuláři i po odeslání. Opraveno.
20. Bez JavaScriptu ležela přes okno velká stěrka. Opraveno.
21. Pěna byla na mobilu rozmazaná. Opraveno.
22. Změna velikosti okna smazala umyté sklo. Opraveno.
23. Nepřednačítalo se písmo s háčky. Opraveno.
24. Data pro vyhledávače slibovala provozovny, stránka ne. Opraveno.
25. Ochrana údajů neuváděla všechny údaje. Opraveno.
26. Chybová hláška neobsahovala telefon. Opraveno.
27. Stránka 404 a ochrana údajů byly odbyté. Opraveno, 404 zůstává bez patičky.
28. Pod úvodem vzhled zeslábl. Opraveno, přibyl řez oknem a teleskopická tyč.
29. Náhled pro sdílení neměl popis a cenu. Popis doplněn, cena čeká na schválení.
30. V kódu zůstaly cizí komentáře. Opraveno.

### 2. kolo, 16 výtek

1. Lišta s cenou zakrývala prvek vybraný klávesnicí. Opraveno.
2. Ochrana údajů tvrdila o IP adrese něco, co neplatilo. Opraveno.
3. Fotka vložená podle návodu by se rozbila. Opraveno.
4. „Co je v ceně“ bylo na mobilu moc dlouhé. Opraveno.
5. Lišta s cenou byla na 320 px moc vysoká. Opraveno.
6. Režim vysokého kontrastu skryl ovládání. Opraveno.
7. Po odeslání se ztratilo místo ve formuláři. Opraveno.
8. Nadpisy střídaly zarovnání. Opraveno.
9. Pod hlavičkou prosvítala předchozí sekce. Opraveno.
10. Koleje mizely pod řekou. Opraveno.
11. V seznamu ceny byly věci, které v ní nejsou. Opraveno.
12. U mytí zvenku nebylo jasné, kdy se měří. Opraveno, postup má potvrdit majitel.
13. Cena v úvodu se lámala. Opraveno.
14. Prošlo jméno ze samých mezer. Opraveno.
15. Obrázek pro sdílení byl moc velký. Opraveno.
16. U teras chyběly svátky. Opraveno.

### 3. kolo, 7 drobných výtek

Opravené po hodnocení, kritik už je znovu neposuzoval.

1. Obrázek pro sdílení měl po zmenšení špatné barvy.
2. Ceny sítí a žaluzií byly schované v odstavci.
3. Na 320 px chybělo vysvětlení nejmenší zakázky.
4. Nebylo jasné, jaké minimum platí pro terasu spolu s okny.
5. Delší text na střed se na mobilu hůř četl.
6. Ve vysokém kontrastu bylo slabé „−“ a tlačítko bez obrysu.
7. Nic nepřipomnělo nastavit odesílání e-mailů. Přibyl povinný krok do návodu.

### Co nikdo neověřil

Safari, Firefox a skutečné telefony, doručení poptávky na e-mail, náhled na Facebooku a odkaz na Českou obchodní inspekci.
