# OLX MCP — primjer korištenja u praksi

> Stvarna konverzacija sa Claudeom (Claude.ai) uz OLX MCP server.
> Zadatak: pronaći iPhone 17 Pro na OLX.ba, uporediti nove i polovne opcije u Banjaluci,
> pregledati vlastite završene oglase i istražiti tržište aparata za kafu.
>
> Lični podaci (email, telefon, datum rođenja) su redigovani.

---

## 1. Prvi pokušaj — MCP bez search endpointa

**Korisnik:** *"Želim da kupim novi iPhone 17 Pro. Pronađi mi povoljnu opciju na OLX-u, po mogućnosti da se nalazi u Banjaluci."*

Prvobitna verzija MCP servera pokrivala je samo **seller API** (upravljanje vlastitim oglasima:
`create_listing`, `publish_listing`, `refresh_listing`, `get_listing`, `get_user_listings`...) —
**bez pretrage marketplace-a**. Claude je zato morao kombinovati:

1. **Web pretragu** → pronalazak ID-eva oglasa indeksiranih na Googleu
2. **`get_listing(id)`** → live podaci (cijena, istorija cijena, atributi, prodavac)
3. **`get_user_listings(username)`** → kompletan lager pronađenog shopa

```text
web_search("olx.ba iPhone 17 Pro Banja Luka")
  → oglas #71525626 (PromobileShopBL, Banja Luka)

get_user_listings(user: "PromobileShopBL")
  → 1218 oglasa, među njima iPhone 17 Pro 512GB Deep Blue (novo, 2.700 KM)

get_listing(id: 71525626)
  → iPhone 17 Pro 256GB Cosmic Orange — 2.450 KM
  → price_history: 2.550 → 2.470 → 2.550 → 2.480 → 2.450 KM (trend pada!)
  → baterija 100%, garancija 1 god, Platinum OLX Shop
```

**Zapažanje:** Google keš je pokazivao staru cijenu (2.480 KM), a MCP live poziv aktuelnu
(2.450 KM) plus kompletnu istoriju promjena — podatak koji ni web stranica ne prikazuje ovako pregledno.

Bonus nalaz: oglas iz Sarajeva "novo za 2.200 KM" je kroz API imao `available: false`
i neverifikovanog prodavca — preskočen.

---

## 2. Dodavanje `search_listings` toola

Nakon pitanja *"ako sam te pitao za OLX, zašto ne koristiš MCP?"* — dijagnoza:
MCP wrapuje seller API, ali OLX ima **javni search endpoint** (`GET /search`, isti koji
frontend zove na `/pretraga`). Dodan je novi tool:

```typescript
// search_listings — parametri
{
  q?: string,            // full-text upit
  category_id?: number,  // npr. 31 = Mobiteli, 831 = Kafe aparati
  city_id?: number,      // ⚠️ vidi "Naučene lekcije"
  price_from?: number,
  price_to?: number,
  state?: number,        // 2 = korišteno
  sort_by?: string,      // "price" | "date"
  sort_order?: "asc" | "desc",
  page?: number,
  per_page?: number,
  extra_params?: object  // prolaz za attr filtere itd.
}
```

---

## 3. Pretraga polovnih — sa filterima

**Korisnik:** *"A neki očuvan polovan?"*

```text
search_listings(q: "iphone 17 pro", category_id: 31, state: 2,
                price_from: 1600, price_to: 2700,
                sort_by: "price", sort_order: "asc", per_page: 40)
```

Rezultat: 219 oglasa. Filtriranje po `city_id: 79` (Banja Luka) iz responsa:

| Oglas | Cijena | Detalji |
|---|---|---|
| [#78127858](https://olx.ba/artikal/78127858) | 1.900 KM | 256GB Cosmic Orange, 100% bat, 110 ciklusa, garancija 12/2026, shop Mobil_Elf |
| [#78119722](https://olx.ba/artikal/78119722) | 2.050 KM | 256GB **Deep Blue, 16 ciklusa**, bez packe, privatno lice |
| [#76285252](https://olx.ba/artikal/76285252) | 2.049 KM | 256GB, 100% baterija |
| [#77018213](https://olx.ba/artikal/77018213) | 2.050 KM | prodavac 15 god na OLX-u, 21 dostava |

Uočeni obrasci u rezultatima (korisno za automatsko filtriranje):
- sve ispod ~700 KM su **kopije** (često i naznačeno u naslovu)
- batch identičnih oglasa istog dana, ista cijena, 2 generičke slike → **scam pattern**

Follow-up: `get_listing` na kandidate radi opisa, atributa (boja, ciklusi) i kredibiliteta
prodavca (medalje, verifikacije, prosječno vrijeme odgovora).

Usput naučeno: iPhone 17 Pro ne postoji u crnoj boji — samo Cosmic Orange, Deep Blue i Silver.

---

## 4. Autentifikovani pozivi — vlastiti profil i oglasi

**Korisnik:** *"Možeš li vidjeti koje sam ja oglase zadnje završio?"*

```text
whoami()
  → user id: 214606, username: dkasipovic, Banja Luka
  → 15+ godina na OLX-u, 16 pozitivnih ocjena, 85 kredita
  → [email/telefon/datum rođenja redigovani]

get_user_listings(user: "214606", state: "finished")
  → 16 završenih oglasa
```

Najnoviji završeni: iPhone 15 Pro 256GB (1.000 KM, jun 2026), Gorenje aparat za kafu
(120 KM), iPhone 12 (600 KM), Ford Focus 2008 (8.600 KM), Toyota Yaris 2013 (13.000 KM)...

> Napomena o API-ju: za `state: active` endpoint prima **username**,
> za ostala stanja (finished/inactive/expired/hidden) prima **user id**.

---

## 5. Istraživanje tržišta — prodaja + kupovina u jednom potezu

**Korisnik:** *"Želio bih prodati svoj Dolce Gusto i zamijeniti ga za neki Nespresso."*

Dvije paralelne pretrage za benchmark cijena:

```text
search_listings(q: "dolce gusto", state: 2, sort_by: "price")
  → 70 oglasa, polovni aparati 30–90 KM
  → Mini Me: 55–80 KM  → preporučena cijena oglasa: 70–80 KM

search_listings(q: "nespresso", category_id: 831, state: 2, sort_by: "price")
  → 38 oglasa; u Banjaluci: Inissia Black 90 KM, Sage Creatista Pro 350 KM
```

Zaključak iz podataka: prodaja Dolce Gusta (~80 KM) + doplata 10 KM = Nespresso Inissia.
Plus savjet: izbjegavati **Vertuo** liniju u BiH (barkod kapsule, samo originalne, teže dostupne)
u korist **Original** linije (jeftine kompatibilne kapsule).

Sljedeći korak (uz eksplicitnu potvrdu korisnika): `create_listing` → draft →
`upload_listing_image` → `publish_listing`.

---

## Naučene lekcije

1. **`city_id` filter na `/search` ne radi** — API ga ignoriše, rezultati dolaze iz cijele BiH.
   Workaround: filtrirati po `city_id` iz response objekata. Frontend koristi drugačije
   parametre (`kanton`, vjerovatno i drugačiji naziv za grad) — provjeriti u network tabu.
2. **Search je full-text i "širok"** — "iphone 17 pro" hvata i Pro Max, kopije, opremu.
   Kombinacija `price_from`/`price_to` + `state` drastično čisti rezultate.
3. **`available: false` je dvosmislen** — može značiti "prodato/rezervisano" ali i samo
   isključen flag "dostupno odmah". Ne tretirati kao definitivno prodato.
4. **`price_history` je zlato** — pokazuje pregovaračku poziciju (cijena koja pada = motivisan prodavac).
5. **Medalje i verifikacije prodavca** iz `get_listing.user` su odličan signal kredibiliteta
   (godine na platformi, verifikovan telefon/adresa, broj realizovanih dostava, avg. vrijeme odgovora).
6. **Seller API vs. public API** — vrijedi wrapovati oba: seller API za upravljanje vlastitim
   oglasima (autentifikovano), public `/search` za discovery (radi bez kredencijala).

---

## Korišteni MCP tools

| Tool | Namjena | Auth |
|---|---|---|
| `search_listings` | Full-text pretraga marketplace-a sa filterima | ne |
| `get_listing` | Detalji jednog oglasa (cijena, istorija, atributi, prodavac) | ne |
| `get_user_listings` | Oglasi korisnika po stanju (active/finished/...) | ne* |
| `whoami` | Trenutno prijavljeni korisnik | da |
| `create_listing` / `publish_listing` / ... | Upravljanje vlastitim oglasima | da |

\* za ne-aktivna stanja vlastitih oglasa potreban je user id iz `whoami`

---

*Server: TypeScript + `@modelcontextprotocol/sdk`, Streamable HTTP transport iza Caddy reverse proxyja.*