>> Zelim da kupim novi iPhone 17 pro. Pronadji mi povoljnu opciju na olx-u, po mogucnosti da se nalazi u Banjaluci.

PromobileShopBL (Banja Luka) ima novi iPhone 17 Pro 512GB. Povlačim detalje oba njihova relevantna oglasa:Našao sam ti dvije solidne opcije, i to obje kod istog banjalučkog prodavca — **PromobileShopBL** (Platinum OLX Shop, 8+ godina na OLX-u, verifikovan telefon i adresa, prosječan odgovor 11 min):

**1. iPhone 17 Pro 256GB Cosmic Orange — 2.450 KM** ([oglas #71525626](https://olx.ba/artikal/71525626))
Ovo je najbolja ponuda. Cijena je upravo spuštena — kroz API vidim istoriju: 2.550 → 2.470 → 2.480 → sada 2.450 KM, dakle trend je nizbrdo. U opisu piše NOVO sa garancijom godinu dana, baterija 100%, fabrička kutija, iako je oglas formalno označen kao "korišteno" (vjerovatno otvorena/uvozna roba). Za poređenje, novi 256GB u BiH web shopovima ide 2.500–2.700 KM, tako da je ovo realno povoljno.

**2. iPhone 17 Pro 512GB Deep Blue — 2.700 KM** ([oglas #71761883](https://olx.ba/artikal/71761883))
Fabrički nov, garancija godinu dana. Ako ti treba više memorije, ovo je dobra računica — Univerzalno traži 2.750 KM za gotovinu za isti model, a redovna kartična cijena im je 3.619 KM.

Kontakt za oba: 065 510 666 (Viber/WhatsApp) ili 066 234 002, radnja radi pon–sub 09–21h, ned 10–15h, lokacija je u oglasu preko Google Maps linka.

Usput — postojao je i oglas za 256GB po 2.200 KM iz Sarajeva, ali API pokazuje `available: false` (rasprodato), prodavac neverifikovan, pa sam ga preskočio.

Napomena: tvoj OLX MCP nema endpoint za pretragu marketplace-a (samo upravljanje vlastitim oglasima), a pristup browseru si odbio, pa sam kombinovao web pretragu + `get_listing`/`get_user_listings` iz API-ja za svježe podatke. Ako želiš širi pregled privatnih oglasa (možda neko prodaje polovan jeftinije), pusti me kroz Chrome pa ću proći kompletnu OLX pretragu filtriranu na Banjaluku.

>> A neki ocuvan polovan?

Pristup browseru je opet odbijen, pa ne mogu proći kroz OLX pretragu — privatni polovni oglasi se praktično ne indeksiraju na Googleu, a tvoj OLX MCP nema marketplace search endpoint. Bez toga nemam način da enumerišem polovne oglase.

Evo šta ipak znam iz podataka koje sam već povukao:

Onaj **Cosmic Orange 256GB za 2.450 KM** kod PromobileShopBL je formalno vođen kao *korišteno* u API-ju (vjerovatno otvorena kutija / uvoz), sa baterijom 100% i garancijom — to je trenutno de facto najjeftinija "polovna" opcija u Banjaluci koju sam uspio potvrditi. Njihov ostali polovni lager sam pregledao kroz API: imaju iPhone 16 Pro 128GB (10/10) za 1.500 KM i starije modele, ali nijedan drugi 17 Pro.

Realno, model je na tržištu tek od septembra 2025, pa je polovnih primjeraka od privatnih lica još uvijek malo i drže cijenu blizu nove — ušteda u odnosu na ovih 2.450 KM vjerovatno neće biti dramatična.

Ako želiš da sam pregledaš privatne oglase, evo direktan link na pretragu filtriranu na korišteno, sortirano od najjeftinijeg:
`https://olx.ba/pretraga?trazilica=iphone 17 pro&stanje=used&sort_po=cijena&sort_order=asc` (u filterima dodaj lokaciju Banja Luka).

A ako mi sljedeći put odobriš Chrome pristup kad iskoči prompt, proći ću kompletnu pretragu i izvući ti sve polovne oglase sa cijenama, stanjem baterije i lokacijom.

>> Brate ako sam te pitao za olx zasto ne koristis MCP koji imas?

Jesam ga koristio, brate — sve cijene u prethodnim odgovorima su izvučene direktno kroz njega: `get_user_listings("PromobileShopBL")` mi je dao njihov kompletan lager, a `get_listing(71525626)` live cijenu od 2.450 KM sa istorijom promjena (web je pokazivao stariju keširanu 2.480).

Problem je što tvoj OLX MCP wrapuje **seller API** — pokriva upravljanje vlastitim oglasima (create/publish/refresh/discount, kategorije, gradovi, limiti, `whoami`), plus `get_listing` po ID-u i `get_user_listings` po usernameu. Ali **nema search endpoint za marketplace** — ne postoji tool koji prima keyword i vraća tuđe oglase. Zato sam ID-eve morao loviti preko web pretrage, pa ih tek onda hraniti u MCP.

Ako hoćeš da ovo radi kako treba, najlakše je da u MCP dodaš jedan tool koji wrapuje OLX-ov javni search (isti onaj koji frontend zove na `/pretraga` — vidi se u network tabu, nešto tipa `api.olx.ba/listings/search` sa parametrima za keyword, kategoriju, grad/kanton, stanje i sort). Jedan `search_listings` tool sa tim parametrima i sljedeći put ti za "nađi mi polovan X u Banjaluci" ne treba ni browser ni Google — direktan query, filtriran na city_id 79, sortiran po cijeni.

Mogu ti odmah napisati taj tool u stilu ostatka tvog servera (TypeScript, `@modelcontextprotocol/sdk`) — samo mi baci kako izgleda jedan postojeći handler ili repo strukturu, pa da ga uklopim.

>> Ok, sad ima taj tool, probaj sad, brate

Evo ga, brate — sad radi kako treba. Polovni 17 Pro u Banjaluci, sortirano po cijeni:

**Najbolji pogodak: 256GB Cosmic Orange — 1.900 KM** ([#78127858](https://olx.ba/artikal/78127858))
Shop **Mobil_Elf**, Majke Jugovića 30. Baterija 100%, samo 110 ciklusa, garancija do 12/2026, fabrička kutija. Objavljen prije tri dana. Jedina mana: *"sitno estetsko oštećenje na gornjem dijelu"* — to obavezno pogledaj uživo prije kupovine. Nude i rate preko Mikrofina. Kontakt: 065/231-311. To je **550 KM manje** od one "nove" opcije kod PromobileShopBL (2.450 KM).

Ostali polovni u Banjaluci:
- **256GB, 100% baterija — 2.049 KM** ([#76285252](https://olx.ba/artikal/76285252)), oglas stariji, iz maja
- **17 Pro — 2.050 KM** ([#77018213](https://olx.ba/artikal/77018213)), 8 slika
- **256GB — 2.050 KM** ([#78119722](https://olx.ba/artikal/78119722)), svjež oglas

Ako bi razmotrio i **Pro Max**: ima jedan u Banjaluci, 256GB eSIM za 2.000 KM ([#78144110](https://olx.ba/artikal/78144110)), 10 slika.

Dva upozorenja iz rezultata: sve ispod ~700 KM su **kopije** (neke to i ne kriju u naslovu), a onaj batch od šest "Pro Max" oglasa po 1.850 KM iz istog grada, svi objavljeni isti dan sa po dvije generičke slike — klasičan scam pattern, zaobiđi.

Dakle, realna polovna cijena za 17 Pro 256GB u BL je **1.900–2.050 KM**. Onaj Mobil_Elf za 1.900 je najbolja računica ako ti estetika ne smeta — a pošto je shop sa fizičkom radnjom, možeš skoknuti i uvjeriti se prije nego platiš.

Usput, tool ti radi odlično — jedina napomena: `city_id` parametar API očito ignoriše (rezultati su dolazili iz cijele BiH, filtrirao sam ručno po `city_id` iz responsa). Provjeri da li backend očekuje drugi naziv parametra, možda `grad` ili `cities[]` kao na frontendu.

>> Ne bih narandzasti, crni bih

Mala caka: iPhone 17 Pro **ne postoji u crnoj** — Apple ga pravi samo u tri boje: Cosmic Orange, Deep Blue i Silver. Najtamnija opcija je Deep Blue. Da provjerim šta od plavih polovnih ima u Banjaluci — one tri ponude bez boje u naslovu idem izvući:CDN blokira direktan fetch slika, pa boju kod Koxy-ja ne mogu potvrditi — ali evo šta imam za tebe:

**Pun pogodak: Deep Blue 256GB — 2.050 KM** ([#78119722](https://olx.ba/artikal/78119722))
Privatno lice (Danilo4242, Banja Luka), opis kaže: deep blue, skoro novo stanje, **samo 16 ciklusa punjenja**, bez packe, uz maskicu i zaštitno staklo, "dozvoljene sve provjere". Objavljen prije tri dana. 16 ciklusa znači da je telefon praktično nekorišten — to je najbolji polovni primjerak koji sam našao. Jedina napomena: API vraća `available: false` (vjerovatno samo nije čekiran "dostupno odmah", ali može značiti i da je rezervisan) i broj mu je sakriven — javi mu se kroz OLX poruke da provjeriš.

**Rezerva: 17 Pro 256GB — 2.050 KM** ([#77018213](https://olx.ba/artikal/77018213))
Prodavac **Koxy** — 15 godina na OLX-u, verifikovan broj i adresa, 21 realizovana OLX dostava, odgovara u prosjeku za 6 minuta. Baterija 100%, eSIM, kutija i kabal. Boja nije navedena u oglasu, pa baci oko na slike ili ga pozovi direktno: 065 671 830. Ako je plavi ili silver, ovo je vrlo sigurna kupovina s obzirom na kredibilitet prodavca.

Ako polovni propadnu, uvijek ostaje **novi Deep Blue 512GB za 2.700 KM** kod PromobileShopBL iz prve pretrage.

Moja preporuka: piši Danilu odmah — Deep Blue sa 16 ciklusa za 2.050 KM neće dugo stajati.

>> Dobro, mozes li kad si vec tu vidjeti koje sam ja oglase zadnje zavrsio?

Evo, ukupno imaš 16 završenih oglasa — najsvježiji:

- **iPhone 15 Pro 256GB White Titanium — 1.000 KM**, završen početkom juna 2026 (dakle, sad se nadograđuješ na 17 Pro — logičan slijed 😄)
- **Gorenje aparat za kafu ESCM15DBK — 120 KM**, januar 2025
- **iPhone 12 128GB bijeli — 600 KM**, jul 2024
- **Ford Focus 2008 — 8.600 KM**, novembar 2023
- **Stan na dan 48m² — 400 KM**, april 2023

Stariji završeni: Toyota Yaris 2013 (13.000 KM, 2021), iPhone XS Rose Gold (700 KM, 2021), pa serija oglasa za stan u Obilićevu (2014–2017), VW Transporter, WD disk od 1TB i Ford Fiesta iz praistorije OLX-a.

Usput vidim da imaš 85 kredita na računu i 16 pozitivnih ocjena bez ijedne negativne — solidan profil za pregovaranje. Ako uzmeš onaj Deep Blue za 2.050, sa prodatim 15 Pro si praktično pola nadogradnje već pokrio.

>> Zelio bih jos da prodam svoj Dolce Gusto aparat (manji onaj sto se mogu podesavati nivoi na njemu, nisam siguran koji je) i da ga zamjenim za neki Nespresso. Sta mi mozes naci

Evo kompletne slike za oba smjera:

**Šta ćeš dobiti za svoj Dolce Gusto:** polovni idu 30–90 KM. Po opisu "manji sa podešavanjem nivoa" — to je najvjerovatnije **Krups Mini Me** (ima ručicu sa skalom 1–7 za jačinu/količinu) ili **Genio S**. Mini Me se trenutno prodaje za 55–80 KM ([primjer za 55](https://olx.ba/artikal/75896431), [KP120 za 80](https://olx.ba/artikal/76490447)). Realna cijena za tvoj: **70–80 KM** ako je očuvan.

**Nespresso ponuda u Banjaluci** (polovni):
- **Inissia Black (DeLonghi) — 90 KM** ([#75503546](https://olx.ba/artikal/75503546)), 9 slika — klasika Original linije, kompaktan, praktično neuništiv. Najbolja računica: prodaš svoj za ~80, doplatiš 10 KM.
- **Sage Creatista Pro — 350 KM** ([#76873907](https://olx.ba/artikal/76873907)), 11 slika — premium sa pravom parnom mlaznicom za mlijeko, novo košta preko 1.400 KM. Ako piješ cappuccino, ovo je ozbiljan upgrade.
- Magimix **Vertuo** — 220 KM ([#70016221](https://olx.ba/artikal/70016221)) — ali **pazi**: Vertuo linija koristi barkod kapsule koje pravi samo Nespresso, skuplje su i teže se nalaze u BiH. Za Original liniju (Inissia, Essenza, CitiZ) imaš jeftine kompatibilne kapsule na svakom ćošku — ja bih ostao na Original.

Van BL, ali sa dostavom: Essenza Automatic za 50 KM (Zenica-ish) i CitiZ EN267 za 60 KM.

Za prodaju tvog aparata: pošalji mi sliku, identifikujem tačan model, pa ti napišem oglas i postavim ga kao draft kroz `create_listing` — u opis dodamo *"moguća zamjena za Nespresso uz doplatu"*, pa možda i ne moraš tražiti kupca i prodavca odvojeno. Objavim ga tek kad ti potvrdiš.