# Search-led pages: what to build, what not to, and Finnish drafts

## 1. The short answer

**Yes to a few strong pages, one per real intent. No to one page per keyword, per neighbourhood or per competitor.**

People searching "coworking spaces in helsinki", "tapahtumatila vallila" or "galleria vuokra" have a real need ODDspace can meet, so ODDspace should have a page that answers it well, in the language they search in. Most of those pages already exist **in English**: `/oddspace/venue/` (venue hire) and `/oddspace/membership/` (coworking). What's missing is the **Finnish** version, plus the use cases people actually type (pikkujoulut, launches, workshops) inside those pages.

What not to build:

- **Near-identical pages per keyword or district** ("coworking Kallio", "coworking Pasila", "coworking Sörnäinen"). Google's spam policies call these doorway pages and can demote the whole site (from Google's spam policies; not re-checked on 2 December 2026). They also split the authority the real page should get.
- **Competitor-name pages** ("ODDspace vs Wonderland", "Workery alternative"). They rarely rank, they read as thin to search engines and AI systems, and they invite trademark trouble. Buying ads on competitors' names is a separate, paid decision, not part of organic.

What works instead of competitor pages:

1. **Be listed where comparisons happen**: Venuu, Happens.fi, MyHelsinki, Stadissa and Google Maps, the sites that ranked for those searches on 2 December 2026 (see `offsite-actions.md` §3).
2. **State the differences plainly on the pages you own**, so people and AI answers can compare: flat €150 a month with 24/7 access; event rooms in the same building; a revenue-share option for creative organisers; a creative community across fields; Vallila. Don't name competitors.

## 2. The page map

| Intent cluster (Finnish searches are [Hypothesis]; check them in Keyword Planner, Finland/Finnish, and with a native speaker)                   | Page                                                         | Status                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Venue hire (en): event venue Helsinki, gallery hire, launch venue, workshop space                                                               | `/oddspace/venue/`                                           | Exists. Add a capacity table and accessibility facts (audit F8)             |
| Venue hire (fi): tapahtumatila Helsinki / Vallila, juhlatila, pikkujoulupaikka, kokoustila, seminaaritila, galleria vuokrattavana, näyttelytila | **`/fi/oddspace/tapahtumatila/`**                            | **New**, draft below                                                        |
| Coworking (en): coworking Helsinki, coworking for creatives, studio space Helsinki                                                              | `/oddspace/membership/`                                      | Exists                                                                      |
| Coworking (fi): coworking Helsinki / Vallila, työtila, yhteistyötila, luova työtila                                                             | **`/fi/oddspace/jasenyys/`**                                 | **New**, draft below                                                        |
| ODDspace overall (fi)                                                                                                                           | **`/fi/oddspace/`**                                          | New: short hub linking to the two pages above, translated from `/oddspace/` |
| Music studio (fi/en): studio vuokra, äänitysstudio tuntihinta, podcast studio Helsinki                                                          | `/oddstudio/` (+ Finnish later)                              | Exists in English. Finnish version is P2                                    |
| Seasonal: pikkujoulut                                                                                                                           | A section on `/fi/oddspace/tapahtumatila/`, not its own page | Make it a separate evergreen page only if Search Console shows the demand   |
| ODDfest attendees (fi/en): tapahtumat Helsinki huhtikuu, Helsinki creative week, ODDfest ohjelma                                                | `/oddfest/` → programme pages when the programme exists      | P2 (audit E1)                                                               |

**Measure**: Finnish queries and clicks in Search Console (filter on pages starting `/fi/`), and booking or membership enquiries by landing page (GA4 `booking_enquiry_submit` and `membership_submit`). Review 8 weeks after launch.

## 3. Drafts for native review

These are drafts, not final copy. They were written from facts on allthingsodd.co (2 December 2026) and **must be edited by a native Finnish speaker** before publishing. Items marked **[VAHVISTETTAVA]** ("to be confirmed") are facts the site doesn't state yet. Prices are copied from the English pages; if those change, these change too.

### 3a. `/fi/oddspace/tapahtumatila/`

**Title** (60 characters max): Tapahtumatila Vallilassa – galleria, auditorio ja työpajatila | ODDspace

**Meta description**: ODDspace on vuokrattava tapahtumatila Vallilassa, Helsingissä: galleria jopa 150 hengelle, auditorio, työpajatila ja musiikkistudio. Näyttelyt, lanseeraukset, työpajat ja yritysjuhlat.

**H1**: Järjestä tapahtumasi ODDspacessa.

**Ingressi**: ODDspace on toimiva luova tila Vallilassa, ja sen tapahtumatiloja voi vuokrata ilman jäsenyyttä. Täällä on järjestetty näyttelyitä, lanseerauksia, työpajoja, puheenvuoroja, näytöksiä, kuvauksia, klubi-iltoja ja yritystilaisuuksia. Tila on raaempi ja joustavampi kuin perinteinen kokouspaikka. Kerro meille päivä ja mitä suunnittelet, niin kerromme, sopiiko tila siihen.

**Mihin tila sopii**: näyttelyt ja avajaiset · tuote- ja brändilanseeraukset · työpajat ja virkistyspäivät · puheenvuorot, paneelit ja näytökset · kuvaukset · esitykset ja klubi-illat · pikkujoulut, yritysjuhlat ja yksityistilaisuudet

**Tilat**

| Tila                      | Kenelle                                                                                                                                                                                                       | Koko                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Galleria                  | Katutason iso tila, jossa on korotettu, kaareva lattia. Avajaiset, vastaanotot, lanseeraukset, keikat, klubi-illat ja esitykset. Seinillä on yleensä taidetta, joten kerro ajoissa, jos tarvitset ne tyhjinä. | Enintään 150 henkeä, 320 m²   |
| Aula                      | Vieraiden saapuminen: ilmoittautuminen, narikka ja juomat. Varataan yleensä gallerian kanssa.                                                                                                                 | 30 henkeä                     |
| Tapahtuma- ja työpajatila | Toisessa kerroksessa, lähempänä olohuonetta kuin juhlasalia: sohvia, isot kaiuttimet ja päivänvaloa. Seminaarit, työpajat, virkistyspäivät, illalliset ja pienemmät juhlat.                                   | Enintään 150 henkeä           |
| Auditorio                 | Porrastettu, kiinteä istumajärjestys. Puheenvuorot, paneelit, näytökset ja esitykset.                                                                                                                         | [VAHVISTETTAVA: istumapaikat] |
| ODDstudio                 | Musiikkistudio äänityksiin, podcasteihin ja live-sessioihin. Varataan erikseen.                                                                                                                               | Alkaen 30 €/h                 |

**Hinnat** (alkaen, + alv 25,5 %)

- **Luovat toimijat** (yhdistykset, kollektiivit, kuraattorit, taiteilijat, promoottorit): kiinteä tilavuokra alkaen 300 €, tai tulonjako ilman ennakkomaksua: ensimmäiset 350 € nettolipputuloista kattavat tilan.
- **Yritykset ja organisaatiot**: puolipäivä (enintään 5 h) alkaen 750 €, koko päivä tai ilta (enintään 10 h) alkaen 1 200 €, ja lisätunnit 150 €/h.
- Pystytys ja purku mahtuvat varattuihin tunteihin. Siivouksen, cateringin, anniskelun ja riggauksen järjestätte itse, tai hinnoittelemme ne erikseen. Hinnat ovat lähtöhintoja: hinnoittelemme jokaisen tapahtuman sen tarpeiden mukaan.

**Pikkujoulut ja yritysjuhlat**: Tuokaa oma ruoka ja juoma tai oma pitopalvelu. Tilassa on kahvipiste ja jääkaappi, mutta ei ammattikeittiötä. Kuinka myöhään tila voi olla auki: [VAHVISTETTAVA].

**Esteettömyys**: [VAHVISTETTAVA: sisäänkäynnit, hissit ja esteetön wc tilakohtaisesti. Vuoden 2026 jatkojen sivun mukaan sisäänkäynnillä on neljä porrasta.] Kirjoita tähän tosiasiat, älä vakuutteluja.

**Saapuminen**: Galleria, aula sekä tapahtuma- ja työpajatila: sisäänkäynti Teollisuuskatu 9D. Auditorio: Sturenkadun puolelta rakennuksen pääovista. Raitiovaunut ja bussit pysähtyvät Teollisuuskadulla ja Sturenkadulla. Vieraspysäköintiä ei ole, joten ohjaa vieraat julkisilla.

**Näin varaat**

1. Kerro päivä ja idea: mitä suunnittelet, milloin, noin kuinka monelle ja mitä tilalta tarvitset.
2. Vastaamme saatavuudella ja hinnalla: onko päivä vapaa, mikä tila sopii, mitä tila voi tehdä ja mitä se maksaa.
3. Vahvistamme kirjallisesti: ajat, kulkuoikeudet, pystytys ja se, mitä hintaan sisältyy.

**Usein kysyttyä**

- _Pitääkö olla jäsen?_ Ei. Tapahtumatiloja voi vuokrata kuka tahansa.
- _Saako oman ruoan ja juoman tuoda?_ Kyllä, tai oman pitopalvelun.
- _Voiko tapahtuma olla maksullinen?_ Kyllä. Luovat toimijat voivat valita tulonjaon, jolloin ennakkomaksua ei ole.
- _Onko tila esteetön?_ [VAHVISTETTAVA]
- _Kuinka myöhään tapahtuma voi jatkua?_ [VAHVISTETTAVA]

**Painike**: Onko päivä vapaa? → the existing booking form (`/oddspace/venue/#booking-form`, with the form UI in Finnish)

### 3b. `/fi/oddspace/jasenyys/`

**Title**: Coworking Vallilassa – jäsenyys 150 €/kk, pääsy 24/7 | ODDspace

**Meta description**: ODDspacen jäsenyys: työtila Vallilassa, Helsingissä 150 €/kk. Pääsy 24/7, kokoushuoneet, keittiö ja yhteisö taiteen, designin, musiikin, median ja teknologian tekijöille. Ei sitoutumisaikaa.

**H1**: Yksi jäsenyys. Paikka tehdä töitä, tavata ja pysyä yhteydessä.

**Ingressi**: Jäsenyys tuo sinulle arjen pääsyn ODDspaceen: paikan tehdä töitä, kokoushuoneet tarvittaessa ja ihmisiä taiteen, designin, musiikin, median, teknologian ja liiketoiminnan parista samojen seinien sisällä. Yksi kiinteä hinta, ei tasoja eikä pitkää sitoutumista.

**Hintaan sisältyy**

- Pääsy coworking-tilaan 24/7
- Yhteiset työskentelyalueet, wifi ja keittiö
- Kokoushuoneet tarvittaessa
- Jäsenhinnat tapahtumatiloihin: galleria koko päivä 200 €, auditorio puolipäivä 100 €
- Jäsen- ja yhteisötapahtumat

**Ei sisälly**: ODDstudio (lisää jäsenyyteen 100 €/kk tai varaa jäsenhinnalla 20 €/h) · omat tapahtumavaraukset (jäsenhinnoin) · oma toimisto tai kiinteä, varattu työpiste.

**Hinta**: 150 €/kk, tai 250 €/kk ODDstudion kanssa. Pilottivaihe: jäseniä otetaan jatkuvasti, niin kauan kuin tilaa on.

**Kenelle**: itsensä työllistäjät (freelancerit, taiteilijat, suunnittelijat, tuottajat ja yrittäjät) · pienet tiimit, jotka tarvitsevat paikan ilman toimitilan vuokrasopimusta · projektien välissä olevat · äänen parissa työskentelevät.

**Näin liityt**

1. Valitse aika tutustumiselle: 30 minuutin esittely tai ilmainen kokeilupäivä.
2. Näytämme tilan: tapaat jonkun täällä työskentelevän ja näet tavallisen työpäivän.
3. Aloita: saat kulkuoikeudet ja perehdytyksen, ja ovikoodi toimii ympäri vuorokauden ensimmäisestä päivästä alkaen.

**Usein kysyttyä**

- _Mitä jäsenyys maksaa?_ 150 €/kk, yksi kiinteä hinta.
- _Onko sitoutumisaikaa?_ Ei. Jäsenyys on joustava kuukausijäsenyys.
- _Voinko kokeilla ensin?_ Kyllä, pyydä ilmainen kokeilupäivä.

### 3c. Implementation notes for Ronny

- Routes: `src/pages/fi/oddspace/index.astro`, `…/tapahtumatila.astro` and `…/jasenyys.astro`, each with its own content JSON. Pages should only reuse sections whose UI strings are in content, so no English leaks into a Finnish page.
- `Layout` needs a `lang` prop (`<html lang="fi">`) and an hreflang block: each page lists itself and its English twin, plus `x-default` → English, with absolute URLs.
- Add a visible "Suomeksi / In English" link on the English and Finnish twins. No automatic redirect by browser language (Google advises against it).
- The forms' labels and error messages need Finnish strings. The API payload stays the same.
- Check with `python scripts/hreflang_audit.py` (in the nordic-organic-growth-lead skill) against the preview, and request indexing after launch.
