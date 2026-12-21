
"use strict";
/* =====================================================================
   Beleggingsleeromgeving v6.3 — applicatielogica
   Local-first, geen frameworks, één bestand.
   ===================================================================== */

/* ---- Constanten & opslagsleutels ---- */
const APP_VERSIE = '6.3';
const SLEUTEL = 'beleggingslogboek';                 // v6.2: regels
const K_BUDGET = SLEUTEL + '-budget';                // v6.2: instellingen
const K_PLATFORMEN = SLEUTEL + '-platformen';        // v6.2: platformen
const K_TIPS = 'beleggingslogboek-tips';             // v6.2: tips
const K_INSTRUMENTEN = SLEUTEL + '-instrumenten';    // v6.3: nieuw
const K_MARKTDATA = SLEUTEL + '-marktdata';          // v6.5: geïmporteerde koersdata (prestaties)

const LEERDOELEN = ['Ordertype leren','ETF leren begrijpen','Valutarisico ervaren','Koersschommelingen volgen','Dividend onderzoeken','Eigen keuze'];
// Checklist vóór een aankoop (sleutel, tekst) — gedeeld door het formulier en Inzichten.
const CHECKLIST = [
 ['begrijp','Ik begrijp wát ik koop (bedrijf/ETF) en hoe het geld verdient.'],
 ['hypothese','Mijn hypothese staat opgeschreven: waarom verwacht ik dat dit werkt?'],
 ['exitplan','Mijn exitplan is duidelijk: winstdoel én verliesgrens — in % én in euro\u2019s.'],
 ['budget','Het orderbedrag past binnen mijn oefenbudget (niet alles in één keer).'],
 ['ordertype','Ik weet welk ordertype ik gebruik en waarom (markt/limiet/stop).'],
 ['risico','Ik heb risico meegenomen: spreiding, valuta (FX) en concentratie.'],
 ['geenFomo','Ik koop niet uit FOMO en heb geen haast.'],
 ['leerdoel','Ik heb een leerdoel aan deze transactie gekoppeld.']
];
const checklistScore = r => (r && r.checks) ? String(r.checks).split(',').filter(Boolean).length : 0;
function checklistBadge(r){
 if(!r || r.soort !== 'Koop') return '<small>—</small>';
 const n = checklistScore(r), tot = CHECKLIST.length;
 const cls = n >= tot ? 'niveau-b' : (n > 0 ? 'niveau-g' : '');
 return `<span class="badge ${cls}">${n}/${tot}</span>`;
}
const HOUDPERIODES = ['1 dag','1 week','1 maand','3 maanden','1 jaar','5 jaar','Onbekend'];
const TYPES = {
 'Aandeel':'Stukje eigendom van één bedrijf. Kan dividend geven en stemrecht. Koers kan sterk schommelen.',
 'ETF':'Fonds op de beurs dat vaak een index volgt. In één keer gespreid over veel bedrijven of obligaties. Lage jaarkosten. Let op: is het UCITS, en fysiek of synthetisch?',
 'ETN':'Schuldbewijs van een bank of uitgever dat een koers volgt. Je bezit het onderliggende niet; gaat de uitgever failliet, dan kun je je geld kwijt zijn.',
 'ETC':'Beursproduct voor grondstoffen, verwant aan een ETN. Is een schuldbewijs, vaak met onderpand.',
 'CFD':'Contract op een koersverschil, met hefboom. Je bezit niets. Zeer risicovol (hoort niet bij Invest).',
 'Optie':'Recht (geen plicht) om tegen een vaste prijs te kopen of te verkopen tot/op een datum. Kan waardeloos aflopen.',
 'Derivaat':'Verzamelnaam voor producten waarvan de waarde van iets anders afhangt (CFD, optie, …).',
 'Forex':'Handel in valuta (bijv. euro tegen dollar). Vaak met hefboom en daardoor zeer risicovol.',
 'Crypto':'Digitale munten. Zeer grote koersschommelingen en minder bescherming.',
 'Grondstof':'Goud, olie, graan en dergelijke. Geeft geen dividend; meestal via derivaten of beursproducten.',
 'Overig':'Overige beursproducten.'
};
const UITLEG = {
 Koop:'Je koopt een aandeel (stukje van een bedrijf) of ETF (mandje met veel aandelen).',
 Verkoop:'Je verkoopt (een deel van) wat je hebt. Pas dan staat winst of verlies vast.',
 Dividend:'Een uitkering van een bedrijf of fonds aan wie het bezit.',
 Koers:'De prijs van nu. Noteer die af en toe om je waarde bij te werken.',
 Gebeurtenis:'Nieuws dat koersen kan bewegen, zoals kwartaalcijfers of een rentebesluit.'
};
const BEKENDE_NAMEN = {
 'VWCE':'Vanguard FTSE All-World (Acc)','VWRL':'Vanguard FTSE All-World (Dist)','IWDA':'iShares Core MSCI World','ACWI':'iShares MSCI ACWI','URTH':'iShares MSCI World','VT':'Vanguard Total World',
 'SPY':'SPDR S&P 500','VOO':'Vanguard S&P 500','VTI':'Vanguard Total US','QQQ':'Invesco Nasdaq-100','IWM':'iShares Russell 2000','EEM':'iShares MSCI Emerging Markets','VWO':'Vanguard FTSE Emerging','IEMG':'iShares Core MSCI EM','VGK':'Vanguard FTSE Europe','IEV':'iShares Europe','EWJ':'iShares MSCI Japan','MCHI':'iShares MSCI China','KWEB':'KraneShares China Internet','EXSA':'iShares STOXX Europe 600',
 'XLK':'Tech Select Sector','XLE':'Energie Select Sector','XLF':'Financials Select Sector','XLV':'Gezondheidszorg Select Sector','XLY':'Consument cyclisch Select Sector','XLP':'Consument basis Select Sector','XLI':'Industrie Select Sector','XLB':'Materialen Select Sector','XLU':'Nutsbedrijven Select Sector','XLRE':'Vastgoed Select Sector','XLC':'Communicatie Select Sector',
 'GLD':'SPDR Gold Shares','IAU':'iShares Gold Trust','SLV':'iShares Silver Trust','GDX':'VanEck Gold Miners','GDXJ':'VanEck Junior Gold Miners','USO':'United States Oil Fund','BNO':'United States Brent Oil','UNG':'United States Natural Gas','DBC':'Invesco DB Commodity','PDBC':'Invesco Optimum Yield',
 'TLT':'iShares 20+ Year Treasury','IEF':'iShares 7-10 Year Treasury','SHY':'iShares 1-3 Year Treasury','AGG':'iShares Core US Aggregate Bond','BND':'Vanguard Total Bond','LQD':'iShares iBoxx IG Corporate','HYG':'iShares iBoxx High Yield',
 'SCHD':'Schwab US Dividend Equity','VYM':'Vanguard High Dividend Yield','MTUM':'iShares Momentum','QUAL':'iShares Quality','VTV':'Vanguard Value','IWF':'iShares Russell 1000 Growth','USMV':'iShares Min Vol',
 'NVDA':'Nvidia','NVD':'Nvidia','AMD':'AMD','INTC':'Intel','TSM':'TSMC','AVGO':'Broadcom','QCOM':'Qualcomm','TXN':'Texas Instruments','MU':'Micron','ASML':'ASML','AMAT':'Applied Materials','ORCL':'Oracle','CRM':'Salesforce','ADBE':'Adobe','SAP':'SAP','NOW':'ServiceNow','IBM':'IBM','INTU':'Intuit','SNOW':'Snowflake','PLTR':'Palantir','ARM':'Arm Holdings','MSFT':'Microsoft','AAPL':'Apple','AMZN':'Amazon','GOOGL':'Alphabet (Class A)','GOOG':'Alphabet (Class C)','META':'Meta Platforms','NFLX':'Netflix','TSLA':'Tesla','SHOP':'Shopify','UBER':'Uber','ABNB':'Airbnb','BKNG':'Booking','SPOT':'Spotify','PYPL':'PayPal','COIN':'Coinbase',
 'JPM':'JPMorgan Chase','BAC':'Bank of America','WFC':'Wells Fargo','GS':'Goldman Sachs','MS':'Morgan Stanley','C':'Citigroup','V':'Visa','MA':'Mastercard','BLK':'BlackRock','SCHW':'Charles Schwab','AXP':'American Express','ING':'ING','INGA':'ING','ABN':'ABN AMRO','BNP':'BNP Paribas','SAN':'Santander','UBS':'UBS','ISP':'Intesa Sanpaolo','BBVA':'BBVA','ALV':'Allianz',
 'XOM':'Exxon Mobil','CVX':'Chevron','SHELL':'Shell','SHEL':'Shell','BP':'BP','TTE':'TotalEnergies','COP':'ConocoPhillips','SLB':'Schlumberger','ENI':'Eni','OCI':'OCI',
 'JNJ':'Johnson & Johnson','PFE':'Pfizer','MRK':'Merck','LLY':'Eli Lilly','ABBV':'AbbVie','NVO':'Novo Nordisk','AZN':'AstraZeneca','GILD':'Gilead','AMGN':'Amgen','UNH':'UnitedHealth','BAY':'Bayer','PHIA':'Philips','NOVN':'Novartis','ROG':'Roche',
 'KO':'Coca-Cola','PEP':'PepsiCo','PG':'Procter & Gamble','WMT':'Walmart','COST':'Costco','MCD':'McDonald\u2019s','NKE':'Nike','SBUX':'Starbucks','DIS':'Disney','HD':'Home Depot','LOW':'Lowe\u2019s','BUD':'AB InBev','HEIA':'Heineken','NESN':'Nestl\u00e9',
 'BA':'Boeing','CAT':'Caterpillar','GE':'GE Aerospace','HON':'Honeywell','LMT':'Lockheed Martin','RTX':'RTX','DE':'Deere','AIR':'Airbus','WKL':'Wolters Kluwer','SIE':'Siemens','DSY':'Dassault Syst\u00e8mes',
 'AF':'Air France-KLM','DAL':'Delta Air Lines','UAL':'United Airlines','LUV':'Southwest','RYA':'Ryanair','IAG':'IAG',
 'BAS':'BASF','BHP':'BHP','RIO':'Rio Tinto','FCX':'Freeport-McMoRan','NEM':'Newmont','ENEL':'Enel','IBE':'Iberdrola','NEE':'NextEra','DUK':'Duke Energy',
 'ADYEN':'Adyen','PRX':'Prosus','ASM':'ASM International','BESI':'Besi','UMG':'Universal Music','MC':'LVMH','OR':'L\u2019Or\u00e9al','RMS':'Herm\u00e8s','BMW':'BMW','MBG':'Mercedes-Benz','VOW3':'Volkswagen','F':'Ford','GM':'General Motors','STLA':'Stellantis','TEF':'Telef\u00f3nica'
};
const PV = ['Bedrijf en vestiging','Toezichthouder en vergunning','Banken voor mijn geld','Bescherming','Kosten','Ordertypes en handelstijden','Contact en klantenservice','Waar bewaar ik de documenten','Vragen en afwijkingen','Laatst gecontroleerd'];
const DEFAULT_PLATFORM = {'Trading 212':['Trading 212 EU GmbH, Ratingen (Duitsland)','BaFin, nummer 10109603','J.P. Morgan SE en Sparkasse (verzamelrekening)','Bank valt om: tot € 100.000. Trading 212 in gebreke: 90% tot € 20.000 (EdW). Geen dekking van koersverlies.','Geen commissie op aandelen en ETF\u2019s; 0,15% bij valutawissel (te verlagen/vermijden via multivaluta). Min. orderwaarde € 1.','Ordertypes: markt, limiet, stop, stop-limiet. Nederlandse wintertijd: Amsterdam en Xetra 9.00\u201317.30; VS regulier 15.30\u201322.00, voorbeurs vanaf 03.00, nabeurs 22.00\u201302.00, nacht (beperkt) 02.00\u201303.00. Controleer de tijden in de app.','EdW (compensatie): mail@e-d-w.de','','Welke bank(en) krijgen mijn geld, en gaat er iets naar geldmarktfondsen?','13-12-2026']};

/* ---- State ---- */
let regels = [];
let instrumenten = {};
let platformen = {};
let tips = [];
let instellingen = {eigenBudget:10, platformSaldo:5000, standaardBroker:'Trading 212', standaardValuta:'EUR'};
let mag = true, tmag = true, pmag = true, imag = true;
let actievePagina = 'dashboard';
let portSortering = {key:'waarde', asc:false};
let instKies = '';
let marktdata = null;                                  // {symbols, dates, series, formaat, geladen}
const prestKeuze = { toon:null, groepen:null, bench1:'', bench2:'', gbench:'', periode:180, modus:'relatief', basis:'venster', vergelijking:'cumulatief', ylog:false, van:null, tot:null, belicht:new Set() };

/* ---- Helpers ---- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const getal = s => { const v = Number(String(s ?? '').trim().replace(',', '.')); return Number.isFinite(v) ? v : 0; };
const heeftGetal = s => String(s ?? '').trim() !== '' && Number.isFinite(Number(String(s).trim().replace(',', '.')));
const eur = n => (Number.isFinite(n) ? n : 0).toLocaleString('nl-NL', {style:'currency', currency:'EUR'});
const pct = (n, dec=1) => (Number.isFinite(n) ? n : 0).toLocaleString('nl-NL', {minimumFractionDigits:dec, maximumFractionDigits:dec}) + '%';
const kleur = n => `<span class="${n < -0.005 ? 'min' : n > 0.005 ? 'plus' : ''}">${eur(n)}</span>`;
const opTijd = l => [...l].sort((a,b) => String(a.datum).localeCompare(String(b.datum)));
const nu = () => new Date(Date.now() - new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);
const isEigen = r => r.rekening === 'Demo' && (r.eigenBudget === true || r.eigenBudget === 'true' || r.eigenBudget === '1');
const volledigeNaam = r => r.volledigeNaam || BEKENDE_NAMEN[String(r.naam||'').toUpperCase()] || (instrumenten[String(r.naam||'').toUpperCase()]?.naam) || '';
const datumKort = d => String(d || '').replace('T',' ');
const sleutelVan = r => `${r.naam} (${r.platform||'Trading 212'}, ${r.rekening||'Demo'}, ${isEigen(r)?'Eigen budget':'Buiten budget'})`;
let meldTimer;
function meld(t){ const el=$('#melding'); el.textContent=t; el.classList.add('toon'); clearTimeout(meldTimer); meldTimer=setTimeout(()=>el.classList.remove('toon'),2600); }

/* ---- Domeinlogica ---- */
function orderGegevens(r){
 const n = getal(r.aantal);
 const ko = getal(r.koers);
 const lim = heeftGetal(r.limietPrijs) ? getal(r.limietPrijs) : null;
 const c = getal(r.kosten);
 const stukPrijs = ko > 0 ? ko : (lim && lim > 0 ? lim : 0);
 const orderBedrag = n > 0 && stukPrijs > 0 ? n * stukPrijs : 0;
 const totaal = r.soort === 'Koop' ? orderBedrag + c : Math.max(0, orderBedrag - c);
 const wPct = heeftGetal(r.winstPct) ? getal(r.winstPct) : null;
 const vPct = heeftGetal(r.verliesPct) ? getal(r.verliesPct) : null;
 const winstDoelBedrag = orderBedrag > 0 && wPct !== null ? orderBedrag * (wPct/100) : null;
 const verliesGrensBedrag = orderBedrag > 0 && vPct !== null ? orderBedrag * (vPct/100) : null;
 const winstKoers = stukPrijs > 0 && wPct !== null ? stukPrijs * (1 + wPct/100) : null;
 const verliesKoers = stukPrijs > 0 && vPct !== null ? stukPrijs * (1 - vPct/100) : null;
 return {n, ko, lim, c, stukPrijs, orderBedrag, totaal, wPct, vPct, winstDoelBedrag, verliesGrensBedrag, winstKoers, verliesKoers};
}

function berekenPortefeuille(lijst){
 const p = {}, laatst = {};
 let gerealiseerd = 0, dividend = 0, kostenTotaal = 0;
 for(const r of opTijd(lijst)){
  if(!r.naam || r.soort === 'Gebeurtenis') continue;
  const og = orderGegevens(r);
  if(og.stukPrijs > 0) laatst[r.naam] = og.stukPrijs;
  const k = sleutelVan(r);
  const x = p[k] ??= {sleutel:k, naam:r.naam, volledigeNaam:volledigeNaam(r), beurs:r.beurs||'', type:r.type||'', platform:r.platform||'Trading 212', rekening:r.rekening||'Demo', eigen:isEigen(r), n:0, inleg:0, winst:0, div:0, notitie:''};
  if(r.volledigeNaam) x.volledigeNaam = r.volledigeNaam;
  if(r.beurs) x.beurs = r.beurs;
  if(r.type) x.type = r.type;
  const n = og.n, ko = og.stukPrijs, c = og.c;
  if(r.soort === 'Koop'){ x.n += n; x.inleg += n*ko + c; kostenTotaal += c; }
  if(r.soort === 'Verkoop' && x.n > 0){
   const deel = Math.min(n, x.n), kost = x.inleg / x.n * deel;
   const w = deel*ko - c - kost;
   x.winst += w; gerealiseerd += w; kostenTotaal += c;
   x.inleg -= kost; x.n -= deel;
  }
  if(r.soort === 'Dividend'){ const b = getal(r.bedrag); x.div += b; dividend += b; }
 }
 let openInleg = 0, marktWaarde = 0;
 for(const x of Object.values(p)){
  const prof = instrumenten[String(x.naam).toUpperCase()] || {};
  x.risico = prof.risico || '';
  x.notitie = prof.notities || '';
  x.koers = laatst[x.naam] || 0;
  x.gemiddeldePrijs = x.n > 0 ? x.inleg / x.n : 0;
  x.waarde = x.n * x.koers;
  x.papierWinst = x.waarde - x.inleg;
  openInleg += x.inleg;
  marktWaarde += x.waarde;
 }
 return {posities:p, openInleg, marktWaarde, gerealiseerd, dividend, kostenTotaal};
}

// Aantal "open orders": Koop-regels zonder volledige latere verkoop (nog open posities) op instrument met aantal>0 en geen latere verkoop = informeel; we tonen aantal posities met resterend aantal.
function telOpenOrders(){
 // Een "open order" beschouwen we als een Koop waarvan nog geen (deel)verkoop is vastgelegd voor dat sub-account.
 const bezitPerSleutel = {};
 for(const r of opTijd(regels)){
  if(!r.naam) continue;
  const k = sleutelVan(r);
  if(r.soort === 'Koop') bezitPerSleutel[k] = (bezitPerSleutel[k]||0) + getal(r.aantal);
  if(r.soort === 'Verkoop') bezitPerSleutel[k] = (bezitPerSleutel[k]||0) - getal(r.aantal);
 }
 return Object.values(bezitPerSleutel).filter(v => v > 1e-9).length;
}
function leerdoelenAfgerond(){
 const afgerond = new Set();
 for(const r of regels){
  if(r.soort === 'Verkoop' && r.leerdoel && (r.evalHypothese || r.evalPlan || r.evalLes)) afgerond.add(r.leerdoel);
 }
 return afgerond;
}

/* ---- Kennis: Leercentrum (begrippen als kaarten) ---- */
const CATS = ['Producten','Orders','Markt & Resultaat','Risico','Fondsen & Zekerheden','Trading212','Psychologie'];
const BEGRIPPEN = [
 // Producten
 {t:'Aandeel',c:'Producten',n:'Beginner',u:'Een stukje eigendom van één bedrijf. Je kunt dividend ontvangen en stemrecht hebben. De koers kan sterk schommelen.'},
 {t:'ETF',c:'Producten',n:'Beginner',u:'Fonds op de beurs dat vaak een index volgt. In één keer gespreid over veel bedrijven of obligaties, met lage jaarkosten. Let op: UCITS, en fysiek of synthetisch?'},
 {t:'ETN',c:'Producten',n:'Gevorderd',u:'Schuldbewijs van een bank of uitgever dat een koers volgt. Je bezit het onderliggende niet; gaat de uitgever failliet, dan kun je je geld kwijt zijn (tenzij er onderpand is).'},
 {t:'ETC',c:'Producten',n:'Gevorderd',u:'Beursproduct voor grondstoffen, verwant aan een ETN. Is een schuldbewijs, vaak met onderpand.'},
 {t:'CFD',c:'Producten',n:'Expert',u:'Contract op een koersverschil, met hefboom. Je bezit niets. Winst en verlies worden uitvergroot en het is zeer risicovol. Dit hoort niet bij een Invest-rekening.'},
 {t:'Optie',c:'Producten',n:'Expert',u:'Recht (geen plicht) om tegen een vaste prijs te kopen (call) of te verkopen (put) tot of op een datum. Kan waardeloos aflopen; schrijven geeft verplichtingen.'},
 {t:'Derivaat',c:'Producten',n:'Expert',u:'Verzamelnaam voor producten waarvan de waarde van iets anders afhangt, zoals CFD\u2019s en opties.'},
 {t:'Grondstof',c:'Producten',n:'Gevorderd',u:'Goud, olie, graan en dergelijke. Geeft geen dividend; meestal verhandeld via derivaten of beursproducten.'},
 {t:'Crypto',c:'Producten',n:'Gevorderd',u:'Digitale munten zoals bitcoin. Zeer grote koersschommelingen en minder bescherming dan bij aandelen.'},
 {t:'Fractioneel beleggen',c:'Producten',n:'Beginner',u:'Een deel (fractie) van een aandeel of ETF kopen vanaf een laag bedrag (bij Trading 212 Invest vanaf € 1), in plaats van een heel stuk te betalen.'},
 // Orders
 {t:'Marktorder',c:'Orders',n:'Beginner',u:'Meteen kopen of verkopen tegen de beste prijs van dat moment. Bij een gesloten beurs wordt de order uitgevoerd zodra de markt opent; de exacte prijs kan dan afwijken.'},
 {t:'Limietorder',c:'Orders',n:'Beginner',u:'Alleen uitvoeren tegen jouw opgegeven maximumprijs (koop) of minimumprijs (verkoop), of beter. Kan onuitgevoerd blijven.'},
 {t:'Stoporder',c:'Orders',n:'Gevorderd',u:'Wordt een marktorder zodra de koers jouw grens raakt, bijvoorbeeld om verlies te beperken. De uitvoeringsprijs is niet gegarandeerd.'},
 {t:'Stop-limietorder',c:'Orders',n:'Gevorderd',u:'Wordt bij jouw grens een limietorder. Kan onuitgevoerd blijven als de koers door de limiet heen schiet.'},
 {t:'Spread',c:'Orders',n:'Beginner',u:'Het verschil tussen de koop- en verkoopprijs op hetzelfde moment. Een deel van de spread betaal je indirect.'},
 {t:'Ticker & beurs (bijv. VWCE - XETR)',c:'Orders',n:'Beginner',u:'De korte beurscode van een product (VWCE) gevolgd door de beurs (XETR = Xetra). Dezelfde ETF kan op meerdere beurzen en in verschillende valuta noteren.'},
 // Markt & Resultaat
 {t:'Koers',c:'Markt & Resultaat',n:'Beginner',u:'De prijs van één stuk op dit moment op de beurs.'},
 {t:'Index',c:'Markt & Resultaat',n:'Beginner',u:'Een berekend cijfer dat de koersen van een groep samenvat, zoals de AEX of FTSE All-World. Je kunt een index niet zelf kopen, wel een ETF die hem volgt.'},
 {t:'Rendement',c:'Markt & Resultaat',n:'Beginner',u:'Wat je belegging oplevert (koersverandering plus dividend, min kosten), meestal in procenten van je inleg. Kan negatief zijn.'},
 {t:'Geannualiseerde prestatie',c:'Markt & Resultaat',n:'Gevorderd',u:'Het gemiddelde rendement omgerekend per jaar over een langere periode. Geeft een rustiger beeld dan één losse dag, maar geen garantie voor de toekomst.'},
 {t:'YTD (Year to Date)',c:'Markt & Resultaat',n:'Beginner',u:'Het behaalde rendement vanaf 1 januari van het lopende jaar tot vandaag.'},
 {t:'Dividend',c:'Markt & Resultaat',n:'Beginner',u:'Uitkering van winst aan aandeelhouders of fondsbezitters. Niet gegarandeerd; de koers daalt vaak met ongeveer dat bedrag op de ex-dividenddag.'},
 {t:'Accumulerend (Acc)',c:'Markt & Resultaat',n:'Gevorderd',u:'Dividend wordt niet uitbetaald maar door het fonds direct herbelegd. De waarde per deel groeit mee.'},
 {t:'Uitkerend (Dist)',c:'Markt & Resultaat',n:'Beginner',u:'Het fonds betaalt ontvangen dividend periodiek uit op je beleggingsrekening.'},
 {t:'Koersverlies',c:'Markt & Resultaat',n:'Beginner',u:'De koers is lager dan waarvoor je kocht. Definitief wordt het pas bij verkoop.'},
 {t:'TER (Totale Kostenratio)',c:'Markt & Resultaat',n:'Gevorderd',u:'De jaarlijkse lopende fondskosten van een ETF of fonds (bijv. 0,22% per jaar). Je betaalt ze niet apart; ze zitten al in de koers verwerkt.'},
 {t:'Trackingverschil',c:'Markt & Resultaat',n:'Gevorderd',u:'Het verschil tussen het werkelijke rendement van een ETF (na kosten) en het rendement van de index die het fonds volgt.'},
 // Risico
 {t:'Risico',c:'Risico',n:'Beginner',u:'De kans dat het anders loopt dan je hoopt, en hoeveel je dan kunt verliezen.'},
 {t:'Risiconiveau (KID 1-7)',c:'Risico',n:'Gevorderd',u:'Gestandaardiseerde risicoklasse 1 (lager) tot 7 (hoger) in het Essentieel informatiedocument, gebaseerd op historische koersschommelingen. Geen garantie tegen verlies.'},
 {t:'Aanbevolen houdperiode',c:'Risico',n:'Beginner',u:'Indicatie in het KID hoe lang je een product minimaal zou moeten aanhouden (bijv. 5 jaar bij een aandelen-ETF) om tussentijdse koersdalingen op te vangen.'},
 {t:'Volatiliteit',c:'Risico',n:'Beginner',u:'Hoe sterk een koers op en neer schommelt. Veel schommeling is een vorm van risico, maar niet de enige.'},
 {t:'Spreiding',c:'Risico',n:'Beginner',u:'Je geld verdelen over veel bedrijven, sectoren en landen, zodat één tegenvaller minder hard aankomt.'},
 {t:'Fondstoewijzing',c:'Risico',n:'Gevorderd',u:'De verdeling van het vermogen binnen een fonds over de grootste onderliggende bedrijven, sectoren of landen (bijv. hoeveel procent in Nvidia of Apple zit).'},
 {t:'Hefboom',c:'Risico',n:'Expert',u:'Met weinig inleg een grotere positie innemen. Vergroot winst én verlies.'},
 {t:'Concentratierisico',c:'Risico',n:'Gevorderd',u:'Te veel van je geld in één instrument of sector. Als dat tegenvalt, raakt het je hele portefeuille. Spreiding verkleint dit.'},
 // Fondsen & Zekerheden
 {t:'UCITS',c:'Fondsen & Zekerheden',n:'Gevorderd',u:'Europese regels voor fondsen, onder meer over spreiding. De bezittingen staan apart bij een bewaarder. Beschermt niet tegen koersverlies.'},
 {t:'KID (Essentieel informatiedocument)',c:'Fondsen & Zekerheden',n:'Beginner',u:'Kort officieel overzicht van doelen, risico\u2019s en kosten van een product. Lees dit vóór je koopt.'},
 {t:'Fysieke replicatie',c:'Fondsen & Zekerheden',n:'Gevorderd',u:'Het fonds koopt de aandelen of obligaties uit de index echt (soms een representatieve selectie), in plaats van een ruilcontract te gebruiken.'},
 {t:'Synthetische ETF',c:'Fondsen & Zekerheden',n:'Expert',u:'Het fonds bootst de index na met een ruilcontract (swap). Extra risico als de tegenpartij omvalt.'},
 {t:'Swap (ruilcontract)',c:'Fondsen & Zekerheden',n:'Expert',u:'Afspraak met een bank: zij levert het rendement van de index, het fonds geeft daar iets voor terug.'},
 {t:'Effecten uitlenen',c:'Fondsen & Zekerheden',n:'Expert',u:'Een fonds leent zijn aandelen tijdelijk uit tegen een vergoeding en onderpand. Klein risico als de lener niet teruggeeft.'},
 {t:'Gedekte en ongedekte ETN',c:'Fondsen & Zekerheden',n:'Expert',u:'Gedekt: er ligt onderpand apart. Ongedekt: je hebt alleen de belofte van de uitgever.'},
 {t:'NAV (Intrinsieke waarde)',c:'Fondsen & Zekerheden',n:'Gevorderd',u:'Net Asset Value: de werkelijke waarde van alle bezittingen in het fonds min schulden, gedeeld door het aantal uitstaande delen.'},
 {t:'Fondsgrootte (AUM)',c:'Fondsen & Zekerheden',n:'Gevorderd',u:'Het totale vermogen dat beleggers samen in een fonds hebben gestoken. Grote fondsen (miljarden) zijn doorgaans goed verhandelbaar en worden minder snel opgeheven.'},
 {t:'Beheerstijl (passief vs. actief)',c:'Fondsen & Zekerheden',n:'Gevorderd',u:'Passief volgt een vaste index tegen lage kosten; actief probeert een beheerder de markt te verslaan, meestal tegen hogere kosten.'},
 // Trading212
 {t:'Invest-account',c:'Trading212',n:'Beginner',u:'Het account waarmee je aandelen en ETF\u2019s koopt (zonder hefboom). Geen commissie op aandelen en ETF\u2019s bij Trading 212.'},
 {t:'CFD-account',c:'Trading212',n:'Expert',u:'Een apart account met hefboomproducten. Je bezit niets en riskeert meer dan je inleg. Niet bedoeld om mee te beginnen.'},
 {t:'Crypto-account',c:'Trading212',n:'Gevorderd',u:'Apart account voor digitale munten. Zeer grote koersschommelingen en andere bescherming dan bij aandelen.'},
 {t:'Valutarisico (FX)',c:'Trading212',n:'Gevorderd',u:'Als je in een andere valuta dan euro belegt, kan de wisselkoers je rendement beïnvloeden, los van de koers van het product.'},
 {t:'FX-kosten',c:'Trading212',n:'Beginner',u:'Valutawisselkosten wanneer je koopt of verkoopt in een andere valuta dan euro (bij Trading 212 Invest tot 0,15%).'},
 {t:'Multivaluta',c:'Trading212',n:'Gevorderd',u:'Functie waarmee je naast euro ook andere valuta (zoals USD) op je rekening aanhoudt, zodat je niet bij elke transactie automatisch omwisselt (en minder FX-kosten betaalt).'},
 {t:'Depositobescherming',c:'Trading212',n:'Gevorderd',u:'Bescherming van geld dat op de rekening staat: bij een omvallende bank tot € 100.000. Dekt geen koersverlies van je beleggingen.'},
 {t:'Beleggersbescherming (EdW)',c:'Trading212',n:'Expert',u:'Als de broker zelf in gebreke blijft, vergoedt het EdW-systeem (Duitsland) tot 90% van je vordering tot € 20.000. Geen dekking van koersverlies.'},
 // Psychologie
 {t:'Verliesaversie',c:'Psychologie',n:'Gevorderd',u:'Verlies voelt zwaarder dan een even grote winst. Daardoor houd je verliezers te lang vast en neem je winst te vroeg.'},
 {t:'Bevestigingsbias',c:'Psychologie',n:'Gevorderd',u:'Je zoekt vooral informatie die je mening bevestigt en negeert het tegendeel. Schrijf je hypothese op om dit tegen te gaan.'},
 {t:'FOMO (angst om iets te missen)',c:'Psychologie',n:'Beginner',u:'Kopen omdat anderen winst lijken te maken, zonder plan. Vaak koop je dan te duur.'},
 {t:'Overtrading',c:'Psychologie',n:'Gevorderd',u:'Te vaak handelen. Elke transactie kan kosten en spread met zich meebrengen, en meer handelen betekent niet meer rendement.'},
 {t:'Narratieve valkuil',c:'Psychologie',n:'Expert',u:'Een mooi verhaal geloven zonder de cijfers te controleren. Een goed verhaal is geen garantie voor een goed rendement.'},
 {t:'Recency-bias',c:'Psychologie',n:'Gevorderd',u:'Te veel waarde hechten aan recente gebeurtenissen. Een paar goede weken zeggen weinig over de lange termijn.'},
 {t:'Discipline en plan',c:'Psychologie',n:'Beginner',u:'Bepaal vóór de aankoop je winstdoel en verliesgrens, en houd je eraan. Een plan beschermt je tegen emoties.'}
];

const RISICO = [['Brede wereld-ETF',2,2],['Sector- of thema-ETF',3,3],['Los aandeel',3,3],['Grondstofproduct',4,4],['ETN',4,4],['Crypto',5,5],['Forex met hefboom',5,3],['Optie',5,5],['CFD',5,5]];

/* ---- Kennis: Trading 212 kennisbank ---- */
const KB = [
 {id:'overzicht',titel:'Trading 212 overzicht',html:`
  <p>Trading 212 is een beleggingsplatform met aparte rekeningen voor verschillende producten. Voor een beginnende belegger is <strong>Invest</strong> de juiste keuze.</p>
  <h4>Drie rekeningen</h4>
  <ul>
   <li><strong>Invest</strong> — aandelen en ETF's, zonder hefboom en zonder commissie op aandelen/ETF's. Hier begin je.</li>
   <li><strong>CFD</strong> — hefboomproducten. Je bezit niets en kunt meer verliezen dan je inleg. Niet voor beginners.</li>
   <li><strong>Crypto</strong> — digitale munten. Zeer grote koersschommelingen.</li>
  </ul>
  <h4>Praktijkaccount (Practice)</h4>
  <p>Met een oefenrekening kun je met virtueel geld (vaak € 5.000) het echte orderproces oefenen. Gebruik in deze tool je <em>eigen oefenbudget</em> om op realistische schaal te leren.</p>
  <h4>Wat is gratis?</h4>
  <p>Bij Invest zijn aankopen en verkopen van aandelen en ETF's commissievrij. Er kunnen wel kosten zijn bij <em>valutawissel (FX)</em>. Lees altijd de actuele voorwaarden.</p>`},
 {id:'invest',titel:'Invest-account',html:`
  <p>De Invest-rekening is bedoeld voor het kopen en verkopen van <strong>aandelen en ETF's</strong> (en sommige ETC's/ETN's) zonder hefboom.</p>
  <h4>Kenmerken</h4>
  <ul>
   <li>Geen commissie op aandelen en ETF's.</li>
   <li>Minimale orderwaarde € 1 (fractioneel beleggen mogelijk).</li>
   <li>FX-kosten bij valuta anders dan euro (tot 0,15%), te verlagen/vermijden via multivaluta.</li>
   <li>Je bezit de aandelen/ETF's echt; de koers kan dalen.</li>
  </ul>
  <h4>Waarom Invest en niet CFD?</h4>
  <p>Bij Invest is je maximale verlies je inleg. Bij CFD met hefboom kun je meer verliezen dan je inleg. Voor leren en lange termijn is Invest geschikt.</p>`},
 {id:'cfd',titel:'CFD-account',html:`
  <p>Een <strong>CFD</strong> (Contract for Difference) is een overeenkomst op het <em>verschil</em> in koers. Je koopt het product niet echt.</p>
  <h4>Belangrijke punten</h4>
  <ul>
   <li>Werkt met <strong>hefboom</strong>: met weinig inleg een grote positie. Winst én verlies worden uitvergroot.</li>
   <li>Je kunt <strong>meer verliezen dan je inleg</strong>.</li>
   <li>Er kunnen nachtelijke financieringskosten en spreads gelden.</li>
   <li>De meeste beginnende beleggers verliezen geld met CFD's (ook de toezichthouders waarschuwen hiervoor).</li>
  </ul>
  <p>Advies: gebruik een apart CFD-account alleen als je de risico's volledig begrijpt. Voor deze leeromgeving laten we CFD buiten beschouwing.</p>`},
 {id:'crypto',titel:'Crypto-account',html:`
  <p>Het crypto-account is bedoeld voor digitale munten (bijv. bitcoin, ethereum).</p>
  <h4>Kenmerken</h4>
  <ul>
   <li>Zeer <strong>grote koersschommelingen</strong> (soms tientallen procenten per dag).</li>
   <li>Andere regelgeving en bescherming dan bij aandelen.</li>
   <li>Geschikt voor wie het risico begrijpt en er maar een klein deel van het vermogen in steekt.</li>
  </ul>
  <p>Begin met aandelen en ETF's om de basis te leren; crypto is een aparte, risicovolle wereld.</p>`},
 {id:'ordertypes',titel:'Ordertypes',html:`
  <h4>Marktorder</h4>
  <p>Direct kopen of verkopen tegen de beste beschikbare prijs. Snel, maar de prijs is niet gegarandeerd (vooral bij een gesloten beurs of weinig handel).</p>
  <h4>Limietorder</h4>
  <p>Je stelt een grensprijs in. Bij een koop wordt alleen uitgevoerd tegen jouw prijs of lager; bij een verkoop tegen jouw prijs of hoger. Voordeel: prijscontrole. Nadeel: kan onuitgevoerd blijven.</p>
  <h4>Stoporder</h4>
  <p>Wordt een marktorder zodra de koers jouw grenswaarde raakt. Vaak gebruikt om verlies te beperken. De uiteindelijke prijs is niet gegarandeerd.</p>
  <h4>Stop-limietorder</h4>
  <p>Wordt bij jouw grens een limietorder. Je hebt meer prijscontrole, maar er is kans dat de order niet wordt uitgevoerd als de koers snel door je limiet heen beweegt.</p>
  <h4>Welke kies ik?</h4>
  <ul>
   <li>Langetermijn, klein bedrag, EUR: <strong>marktorder</strong> is meestal prima.</li>
   <li>Prijs belangrijk of markt gesloten: <strong>limietorder</strong>.</li>
   <li>Automatisch verlies beperken: <strong>stop(-limiet)order</strong>.</li>
  </ul>`},
 {id:'fractioneel',titel:'Fractioneel beleggen',html:`
  <p>Een <strong>fractie</strong> is een deel van een aandeel of ETF. Je hoeft dus niet de prijs van een heel stuk te betalen.</p>
  <h4>Waarom handig?</h4>
  <ul>
   <li>Je kunt vanaf een klein bedrag (bij Trading 212 Invest vanaf € 1) beleggen.</li>
   <li>Je kunt een vast bedrag spreiden in plaats van losse hele stukken.</li>
  </ul>
  <h4>Aandachtspunten</h4>
  <ul>
   <li>Je bezit een deel, geen stemrecht (bij aandelen).</li>
   <li>De koers beweegt even hard mee; een klein bedrag is niet minder risico.</li>
  </ul>`},
 {id:'fx',titel:'FX-kosten',html:`
  <p>Bij beleggen in een andere valuta dan de euro (bijv. Amerikaanse aandelen in dollars) moet er worden gewisseld. Daarvoor rekent Trading 212 bij Invest tot <strong>0,15%</strong> valutawisselkosten (FX).</p>
  <h4>Rekenvoorbeeld</h4>
  <p>Koopt je voor € 100 een aandeel in USD, dan kan er ongeveer € 0,15 aan FX-kosten bijkomen. Verkoopt je het later weer, dan kan er nogmaals zo'n bedrag komen. Bij een klein budget telt dat relatief zwaar.</p>
  <h4>Zo beperk je het</h4>
  <ul>
   <li>Beleg in producten in <strong>euro</strong> als je geen valutarisico wilt.</li>
   <li>Gebruik <strong>multivaluta</strong> om vooraf valuta te wisselen (minder vaak omwisselen).</li>
   <li>Handel niet onnodig vaak; elke wissel kan kosten met zich meebrengen.</li>
  </ul>`},
 {id:'multivaluta',titel:'Multivaluta',html:`
  <p>Met <strong>multivaluta</strong> kun je naast euro ook andere valuta (zoals USD of GBP) op je rekening aanhouden.</p>
  <h4>Waarom?</h4>
  <ul>
   <li>Je wisselt niet bij elke transactie automatisch om (minder FX-kosten).</li>
   <li>Je kunt geld in de vreemde valuta laten staan voor een volgende transactie.</li>
  </ul>
  <h4>Aandachtspunten</h4>
  <ul>
   <li>Je houdt dan ook een <em>valutapositie</em> aan: de wisselkoers kan mee- of tegenvallen.</li>
   <li>Er kunnen kosten zitten aan het wisselen zelf; wissel niet vaker dan nodig.</li>
  </ul>`},
 {id:'bescherming',titel:'Deposito- en beleggersbescherming',html:`
  <h4>Geld op de rekening (deposito)</h4>
  <p>Geld dat op je rekening staat, valt onder het <strong>depositogarantiestelsel</strong>: bij een omvallende bank tot € 100.000 per persoon per bank.</p>
  <h4>Beleggingen (beleggersbescherming)</h4>
  <p>Als de <strong>broker</strong> zelf in gebreke blijft (bijv. faillissement of fraude), vergoedt het beleggerscompensatiestelsel (EdW, Duitsland) tot <strong>90% van je vordering tot € 20.000</strong>.</p>
  <h4>Belangrijk</h4>
  <ul>
   <li>Deze bescherming dekt <strong>geen koersverlies</strong>. Als je aandelen dalen, ben je dat geld kwijt.</li>
   <li>Je effecten worden apart bewaard (bij een bewaarder), wat bescherming biedt bij problemen bij de broker.</li>
  </ul>`},
 {id:'handelstijden',titel:'Handelstijden',html:`
  <p>Beurzen zijn niet altijd open. Buiten de openingstijden kun je wel order plaatsen, maar worden ze pas uitgevoerd als de markt opent (vaak tegen de openingsprijs).</p>
  <h4>Indicatie (Nederlandse wintertijd)</h4>
  <ul>
   <li><strong>Amsterdam / Xetra:</strong> circa 09.00–17.30.</li>
   <li><strong>VS regulier:</strong> circa 15.30–22.00; voorbeurs vanaf 03.00, nabeurs 22.00–02.00, nacht (beperkt) 02.00–03.00.</li>
  </ul>
  <p>Controleer de actuele tijden altijd in de app: zomer-/wintertijd en feestdagen kunnen afwijken.</p>
  <h4>Let op</h4>
  <p>Buiten reguliere uren is er minder handel en meer schommeling: de koop- en verkoopprijs liggen verder uit elkaar (grotere spread).</p>`},
 {id:'beginnersfouten',titel:'Praktische beginnersfouten',html:`
  <h4>1. Blind een "hot tip" volgen</h4>
  <p>Koop alleen iets waarvan je zelf begrijpt waarom. Schrijf je <em>hypothese</em> op vóór de aankoop.</p>
  <h4>2. Geen exitplan</h4>
  <p>Bepaal vooraf bij welk percentage je winst neemt en bij welk percentage je verlies beperkt. Zonder plan reageer je op emotie.</p>
  <h4>3. Te weinig spreiding</h4>
  <p>Alles in één aandeel of sector vergroot het risico. Een brede ETF spreidt automatisch.</p>
  <h4>4. Vergeten dat dividend geen gratis geld is</h4>
  <p>Op de ex-dividenddag daalt de koers vaak met ongeveer het dividend.</p>
  <h4>5. Valuta onderschatten</h4>
  <p>Beleggen in USD kan rendement toevoegen of juist afsnoepen, en kost FX-kosten.</p>
  <h4>6. Te vaak handelen</h4>
  <p>Vaak handelen betekent vaak kosten en spread betalen. Minder, bewuster handelen is meestal beter.</p>
  <h4>7. Resultaat vergelijken met de verkeerde maatstaf</h4>
  <p>Vergelijk je resultaat met simpelweg een brede ETF kopen en niets doen.</p>`}
];

/* ---- Migratie & normalisatie (backwards compatibility) ---- */
// Splits eventueel een beurs-code tussen haakjes van de ticker: "NVD (XETR)" -> naam "NVD", beurs "XETR".
function splitsTicker(naam, beurs){
 const n = String(naam || '').trim();
 const b = String(beurs || '').trim();
 const m = n.match(/^(.+?)\s*\(([A-Za-z0-9]{2,6})\)$/);
 if(m) return { naam: m[1].trim().toUpperCase(), beurs: b ? b.toUpperCase() : m[2].toUpperCase() };
 return { naam: n.toUpperCase(), beurs: b.toUpperCase() };
}
function normaliseerRegel(r){
 const o = {...r};
 o.id = String(o.id ?? Date.now()).replace(/\W/g,'') || String(Date.now());
 for(const k of ['soort','datum','naam','volledigeNaam','beurs','type','platform','rekening','valuta','order','aantal','koers','kosten','bedrag','limietPrijs','winstPct','verliesPct','reden','plan','terugblik','tekst','bron','instrumentId','hypothese','leerdoel','houdperiode','evalHypothese','evalPlan','evalGeluk','evalLes']){
  if(o[k] === undefined || o[k] === null) o[k] = '';
 }
 o.naam = String(o.naam||'').toUpperCase();
 o.type = o.type || '';
 if(!('eigenBudget' in o) || o.eigenBudget === undefined){
  o.eigenBudget = o.rekening === 'Demo';
 } else {
  o.eigenBudget = (o.eigenBudget === true || o.eigenBudget === 'true' || o.eigenBudget === '1');
 }
 return o;
}
function normaliseerInstrument(i){
 const o = {...i};
 o.ticker = String(o.ticker||'').toUpperCase();
 o.naam = o.naam || '';
 o.beurs = o.beurs || '';
 o.valuta = o.valuta || 'EUR';
 o.type = o.type || '';
 for(const k of ['isin','risico','houdperiode','notities','bronnen','dividendbeleid','replicatie','beheerstijl','ucits','ter','trackingDifference','aum','sector','land','dividendhistorie']){
  if(o[k] === undefined || o[k] === null) o[k] = '';
 }
 return o;
}
// Bouw een basisinstrumentprofiel uit bestaande transacties (v6.2 -> v6.3).
function instrumentUitRegels(){
 for(const r of regels){
  const tk = String(r.naam||'').toUpperCase();
  if(!tk) continue;
  if(!instrumenten[tk]){
   instrumenten[tk] = normaliseerInstrument({
    ticker: tk,
    naam: r.volledigeNaam || BEKENDE_NAMEN[tk] || '',
    beurs: r.beurs || '',
    valuta: r.valuta || 'EUR',
    type: r.type || ''
   });
  }
 }
}

/* ---- Opslag ---- */
function veiligZet(sleutel, waarde, foutmelding){
 try { localStorage.setItem(sleutel, JSON.stringify(waarde)); return true; }
 catch(e){ if(foutmelding) meld(foutmelding); return false; }
}
function leesJson(sleutel, fallback, magVlag){
 try { const raw = localStorage.getItem(sleutel); if(raw === null) return fallback; return JSON.parse(raw); }
 catch(e){ if(magVlag) magVlag.v = false; return fallback; }
}
function bewaarRegels(){ if(mag) veiligZet(SLEUTEL, regels, 'Opslaan van regels lukt niet. Maak nu een back-up.'); }
function bewaarInstrumenten(){ veiligZet(K_INSTRUMENTEN, instrumenten, 'Opslaan van instrumenten lukt niet. Maak een back-up.'); }
function bewaarPlatformen(){ if(pmag) veiligZet(K_PLATFORMEN, platformen, 'Opslaan van platformen lukt niet.'); }
function bewaarTips(){ if(tmag) veiligZet(K_TIPS, tips, 'Opslaan van tips lukt niet.'); }
function bewaarInstellingen(){ veiligZet(K_BUDGET, instellingen, 'Opslaan van instellingen lukt niet.'); }

function laad(){
 // regels (v6.2)
 const vlag = {v:true};
 const rawRegels = leesJson(SLEUTEL, [], vlag);
 if(!vlag.v){ mag = false; meld('Opgeslagen gegevens zijn niet te lezen. Er wordt niets overschreven; maak een back-up.'); }
 regels = Array.isArray(rawRegels) ? rawRegels.filter(r => r && typeof r === 'object').map(normaliseerRegel) : [];
 // instellingen / budget (v6.2)
 const b = leesJson(K_BUDGET, null);
 if(b && typeof b === 'object'){
  instellingen = {
   eigenBudget: getal(b.eigenBudget) > 0 ? getal(b.eigenBudget) : 10,
   platformSaldo: b.platformSaldo !== undefined ? getal(b.platformSaldo) : 5000,
   standaardBroker: b.standaardBroker || 'Trading 212',
   standaardValuta: b.standaardValuta || 'EUR'
  };
  // behoud eventuele onbekende velden (toekomstbestendig)
  for(const k of Object.keys(b)) if(!(k in instellingen)) instellingen[k] = b[k];
 }
 // platformen (v6.2)
 const p = leesJson(K_PLATFORMEN, null, null);
 platformen = (p && typeof p === 'object') ? p : JSON.parse(JSON.stringify(DEFAULT_PLATFORM));
 if(platformen['Trading 212'] && !platformen['Trading 212'][5]){
  platformen['Trading 212'][5] = DEFAULT_PLATFORM['Trading 212'][5];
 }
 // tips (v6.2)
 const STARTTIPS = [
  ['Koop','Buiten reguliere handelstijden is er minder handel en meer schommeling, dus liggen koop- en verkoopprijs verder uit elkaar.','Helpcentrum Trading 212'],
  ['Koop','Met een limietorder houd je de prijs in de hand. Hij kan wel onuitgevoerd blijven.'],
  ['Koop','Kies in Invest een gewoon aandeel of ETF, geen CFD.'],
  ['Koop','Bepaal vooraf wanneer je verkoopt, bij winst en bij verlies (en bereken vooraf wat dat in euro\u2019s betekent).'],
  ['Koop','Let bij een klein budget extra op de valuta: bij aankoop buiten EUR rekent Trading 212 Invest 0,15% FX-kosten (tenzij je multivaluta gebruikt).','Voorwaarden Trading 212 Invest'],
  ['Koop','Bij Trading 212 Invest is de minimale orderwaarde voor aandelen en ETF\u2019s € 1.','Voorwaarden Trading 212 Invest'],
  ['Verkoop','Kijk terug: klopte je reden, of had ik geluk of pech?'],
  ['Dividend','Op de ex-dividenddag daalt de koers vaak met ongeveer het dividend. Dividend is dus geen gratis geld.'],
  ['Algemeen','Vaak handelen betekent vaak kosten betalen (zoals FX-kosten of spread).'],
  ['Algemeen','Vergelijk je resultaat met simpelweg een brede ETF kopen en niets doen.']
 ].map((t,i) => ({id:'t'+i, bij:t[0], tekst:t[1], bron:t[2]||''}));
 const tRaw = leesJson(K_TIPS, null, null);
 tips = Array.isArray(tRaw) ? tRaw : STARTTIPS;
 // instrumenten (v6.3, nieuw)
 const iRaw = leesJson(K_INSTRUMENTEN, null, null);
 if(iRaw && typeof iRaw === 'object'){
  instrumenten = {};
  for(const [k,v] of Object.entries(iRaw)) instrumenten[String(k).toUpperCase()] = normaliseerInstrument(v);
 }
}
function migreer(){
 // 1) Schone tickers: "NVD (XETR)" -> naam "NVD" + beurs "XETR" (eenmalige opruiming).
 let gewijzigd = false;
 for(const r of regels){
  const s = splitsTicker(r.naam, r.beurs);
  if(s.naam && s.naam !== r.naam){ r.naam = s.naam; gewijzigd = true; }
  if(s.beurs && s.beurs !== r.beurs){ r.beurs = s.beurs; gewijzigd = true; }
  if(r.instrumentId && /\([A-Za-z0-9]{2,6}\)$/.test(r.instrumentId)){ r.instrumentId = r.instrumentId.replace(/\s*\([A-Za-z0-9]{2,6}\)$/, '').toUpperCase(); gewijzigd = true; }
 }
 // 2) Hernoem instrumentprofielen met "(EXCH)" in de ticker (voorkomt duplicaten).
 for(const key of Object.keys(instrumenten)){
  if(/\([A-Za-z0-9]{2,6}\)$/.test(key)){
   const nieuw = key.replace(/\s*\([A-Za-z0-9]{2,6}\)$/, '').toUpperCase();
   if(nieuw){ if(!instrumenten[nieuw]) instrumenten[nieuw] = {...instrumenten[key], ticker: nieuw}; delete instrumenten[key]; gewijzigd = true; }
  }
 }
 // 3) Bouw ontbrekende instrumentprofielen uit bestaande transacties.
 const voor = Object.keys(instrumenten).length;
 instrumentUitRegels();
 if(gewijzigd){ bewaarRegels(); bewaarInstrumenten(); }
 else if(Object.keys(instrumenten).length !== voor){ bewaarInstrumenten(); }
}

/* ---- Navigatie ---- */
const PAGINA_INFO = {
 dashboard:{titel:'Dashboard',sub:'Overzicht van je oefenbudget, portefeuille en voortgang'},
 inzichten:{titel:'Inzichten & leren',sub:'Wat leren je transacties je? Terugblik, lessen en een checklist'},
 prestaties:{titel:'Prestaties',sub:'Relatieve prestatie van aandelen t.o.v. een benchmark (bv. URTH of QQQ)'},
 portfolio:{titel:'Portfolio',sub:'Huidige posities, sorteerbaar en doorzoekbaar'},
 transacties:{titel:'Transacties',sub:'Nieuwe regels vastleggen en je dagboek'},
 instrumenten:{titel:'Instrumentbibliotheek',sub:'Eén profiel per instrument — de bron van waarheid'},
 trading212:{titel:'Trading 212 kennisbank',sub:'Vaste naslag over het platform, offline beschikbaar'},
 leercentrum:{titel:'Leercentrum',sub:'Begrippen, uitleg en niveau'},
 platformen:{titel:'Platformen',sub:'Broker-naslagwerk: entiteit, toezicht, dekking en kosten'},
 instellingen:{titel:'Instellingen',sub:'Budget, standaardwaarden, back-ups en app-info'}
};
const RENDERERS = {};
const scrollPos = {};
function navigeer(id){
 const oud = actievePagina;
 if(oud && oud !== id) scrollPos[oud] = window.scrollY || window.pageYOffset || 0;
 actievePagina = id;
 $$('.page').forEach(p => p.hidden = (p.id !== 'page-'+id));
 $$('#nav button').forEach(b => b.classList.toggle('active', b.dataset.p === id));
 const info = PAGINA_INFO[id] || {};
 $('#pagina-titel').textContent = info.titel || '';
 $('#pagina-sub').textContent = info.sub || '';
 try { (RENDERERS[id] || (()=>{}))(); }
 catch(e){ meld('Fout bij laden van '+id+': '+e.message); if(window.console) console.error(e); }
 // Scrollpositie per pagina behouden
 window.scrollTo(0, scrollPos[id] || 0);
 $('#scrim').classList.remove('toon');
 $('#sidebar').classList.remove('open');
}

/* ---- Gedeelde cijfers ---- */
function berekenCijfers(){
 const stEigen = berekenPortefeuille(regels.filter(isEigen));
 const stDemo = berekenPortefeuille(regels.filter(r => r.rekening === 'Demo'));
 const stAlles = berekenPortefeuille(regels);
 const startEigen = instellingen.eigenBudget;
 const vrijEigen = startEigen - stEigen.openInleg + stEigen.gerealiseerd + stEigen.dividend;
 const totaalWaardeEigen = vrijEigen + stEigen.marktWaarde;
 const resultaatEigen = totaalWaardeEigen - startEigen;
 const startPlatform = instellingen.platformSaldo;
 const vrijPlatform = startPlatform - stDemo.openInleg + stDemo.gerealiseerd + stDemo.dividend;
 return {stEigen, stDemo, stAlles, startEigen, vrijEigen, totaalWaardeEigen, resultaatEigen, startPlatform, vrijPlatform};
}

/* ---- Dashboard ---- */
RENDERERS.dashboard = function renderDashboard(){
 const c = berekenCijfers();
 const posities = Object.values(c.stAlles.posities).filter(x => x.n > 1e-9);
 const openPosities = posities.length;
 const openOrders = regels.filter(r => r.soort === 'Koop' && r.datum && r.datum > nu()).length;
 const leerdoelen = leerdoelenAfgerond();
 const aantalTransacties = regels.filter(r => ['Koop','Verkoop','Dividend'].includes(r.soort)).length;
 const pctIngezet = c.startEigen > 0 ? (c.stEigen.openInleg / c.startEigen) * 100 : 0;

 $('#dash-kaarten').innerHTML = `
  <div class="kpi accent"><span class="label">Eigen oefenbudget</span><span class="val">${eur(c.startEigen)}</span><span class="sub">Je beoogde startbedrag om realistisch te oefenen.</span></div>
  <div class="kpi"><span class="label">Nog vrij budget</span><span class="val">${kleur(c.vrijEigen)}</span><span class="sub">Belegd: ${eur(c.stEigen.openInleg)} (${pct(pctIngezet)}) van je budget.</span></div>
  <div class="kpi"><span class="label">Virtuele portefeuillewaarde</span><span class="val">${eur(c.totaalWaardeEigen)}</span><span class="sub">Vrij geld + belegde waarde (eigen budget).</span></div>
  <div class="kpi"><span class="label">Resultaat t.o.v. start</span><span class="val">${kleur(c.resultaatEigen)}</span><span class="sub">${c.startEigen > 0 ? pct((c.resultaatEigen / c.startEigen) * 100) : '0,0%'} op je eigen budget.</span></div>
  <div class="kpi"><span class="label">Open posities</span><span class="val">${openPosities}</span><span class="sub">Instrumenten met een openstaand aantal.</span></div>
  <div class="kpi"><span class="label">Open orders</span><span class="val">${openOrders}</span><span class="sub">Koopregels met een datum in de toekomst (nog niet uitgevoerd).</span></div>
  <div class="kpi"><span class="label">Transacties vastgelegd</span><span class="val">${aantalTransacties}</span><span class="sub">Kopen, verkopen en dividenden samen.</span></div>
  <div class="kpi"><span class="label">Leerdoelen afgerond</span><span class="val">${leerdoelen.size}<span class="u-zacht14"> / ${LEERDOELEN.length}</span></span><span class="sub">Een doel is afgerond als je er een evaluatie aan koppelde.</span></div>`;

 // Waarschuwing
 const w = [];
 if(c.vrijEigen < -0.005) w.push(`Je zit <strong>${eur(Math.abs(c.vrijEigen))}</strong> boven je eigen oefenbudget van ${eur(c.startEigen)}. In het echt zou je dit niet kunnen kopen zonder bij te storten.`);
 else if(c.stEigen.openInleg > 0 && c.vrijEigen < 1) w.push(`Je hebt nog <strong>${eur(c.vrijEigen)}</strong> over binnen je eigen budget. Bij Trading 212 Invest geldt een minimale orderwaarde van € 1.`);
 $('#dash-waarschuwing').innerHTML = w.length ? `<div class="waarschuwing">${w.join('<br>')}</div>` : '';

 // Inzichten
 const inz = [];
 if(!regels.length){ inz.push('Er zijn nog geen regels. Begin met een <strong>Koop</strong> in Transacties om je eerste leerdoel vast te leggen.'); }
 else {
  if(openPosities){
   const grootste = posities.slice().sort((a,b) => b.waarde - a.waarde)[0];
   const totaalMarkt = posities.reduce((s,x) => s + x.waarde, 0);
   const aandeel = totaalMarkt > 0 ? (grootste.waarde / totaalMarkt) * 100 : 0;
   inz.push(`Grootste positie: <strong>${esc(grootste.naam)}</strong> — ${eur(grootste.waarde)} (${pct(aandeel)} van je belegde waarde).`);
   if(aandeel > 40) inz.push(`Let op <strong>concentratierisico</strong>: meer dan 40% zit in één instrument. Spreiding verkleint dit risico.`);
  }
  const echt = regels.filter(r => r.rekening === 'Echt').length;
  inz.push(`Regels: <strong>${regels.length}</strong> waarvan <strong>${echt}</strong> met echt geld en <strong>${regels.length - echt}</strong> in de oefenmodus (Demo).`);
  if(leerdoelen.size) inz.push(`Afgeronde leerdoelen: ${[...leerdoelen].map(x => '<strong>'+esc(x)+'</strong>').join(', ')}.`);
  else if(regels.some(r => r.leerdoel)) inz.push('Je hebt leerdoelen gekoppeld aan transacties. Rond ze af door bij een <strong>Verkoop</strong> de evaluatie in te vullen.');
  const vreemdeValuta = regels.filter(r => (r.valuta && r.valuta !== 'EUR') && ['Koop','Verkoop'].includes(r.soort));
  if(vreemdeValuta.length) inz.push(`Je hebt transacties in een andere valuta dan de euro. Let op <strong>FX-kosten</strong> en valutarisico.`);
  const zonderExit = regels.filter(r => r.soort === 'Koop' && !heeftGetal(r.winstPct) && !heeftGetal(r.verliesPct));
  if(zonderExit.length) inz.push(`${zonderExit.length} aankoop/aankopen zonder winstdoel of verliesgrens. Zonder exitplan reageer je al snel op emotie.`);
 }
 $('#dash-inzichten').innerHTML = inz.map(t => `<li>${t}</li>`).join('');

 // Laatste activiteit
 const laatste = opTijd(regels).reverse().slice(0,6);
 $('#dash-activiteit').innerHTML = laatste.length
  ? '<div class="scroll"><table>'+laatste.map(r => `<tr><td><small>${esc(datumKort(r.datum))}</small><br><span class="badge ${r.soort.toLowerCase()}">${esc(r.soort)}</span> <strong>${esc(r.naam||'—')}</strong>${r.leerdoel?'<br><small>Leerdoel: '+esc(r.leerdoel)+'</small>':''}</td></tr>`).join('')+'</table></div>'
  : '<p class="u-zacht">Nog geen activiteit.</p>';
};

/* ---- Inzichten & leren ---- */
RENDERERS.inzichten = function renderInzichten(){
 const c = berekenCijfers();
 const verkopen = regels.filter(r => r.soort === 'Verkoop');
 const geevalueerd = verkopen.filter(r => r.evalHypothese || r.evalPlan || r.evalGeluk || r.evalLes);
 const pctVan = (n, tot) => tot > 0 ? pct((n / tot) * 100, 0) : '—';
 const tel = (vel, waarde) => geevalueerd.filter(r => r[vel] === waarde).length;
 const met = vel => geevalueerd.filter(r => r[vel]).length;

 const kopen = regels.filter(r => r.soort === 'Koop');
 const metChecks = kopen.filter(r => checklistScore(r) > 0);
 const gemScore = metChecks.length ? (metChecks.reduce((s,r) => s + checklistScore(r), 0) / metChecks.length) : 0;
 $('#inz-kaarten').innerHTML = [
  ['Verkopen vastgelegd', String(verkopen.length), 'Aantal verkopen in je dagboek.'],
  ['Met evaluatie', geevalueerd.length + ' / ' + verkopen.length, 'Verkopen waaraan je een terugblik koppelde.'],
  ['Hypothese klopte', pctVan(tel('evalHypothese','Ja'), met('evalHypothese')), 'Percentage "Ja" van de ingevulde antwoorden.'],
  ['Plan gevolgd', pctVan(tel('evalPlan','Ja'), met('evalPlan')), 'Percentage "Ja" van de ingevulde antwoorden.'],
  ['Geluk speelde mee', pctVan(tel('evalGeluk','Ja'), met('evalGeluk')), 'Bij hoeveel verkopen was het (deels) geluk?'],
  ['Checklist gemiddeld', metChecks.length ? (gemScore.toFixed(1).replace('.', ',') + ' / ' + CHECKLIST.length) : '—', metChecks.length + ' van ' + kopen.length + ' aankopen met een ingevulde checklist.'],
  ['Gerealiseerd resultaat', eur(c.stAlles.gerealiseerd), 'Som van winst/verlies na verkoop (alle rekeningen).']
 ].map(x => `<div class="kpi"><span class="label">${esc(x[0])}</span><span class="val">${x[1]}</span><span class="sub">${esc(x[2])}</span></div>`).join('');

 if(!verkopen.length){
  $('#inz-lessen').innerHTML = '<p class="u-zacht">Nog geen verkopen. Leg eerst een <strong>Koop</strong> vast en rond die later af met een <strong>Verkoop</strong> inclusief evaluatie — dan verschijnen hier je lessen.</p>';
 } else if(!geevalueerd.length){
  $('#inz-lessen').innerHTML = '<p class="u-zacht">Je hebt nog geen verkopen geëvalueerd. Ga naar <strong>Transacties</strong>, wijzig een verkoop en vul het <em>evaluatiegedeelte</em> in (hypothese juist? plan gevolgd? geluk? belangrijkste les?).</p>';
 } else {
  const items = geevalueerd.slice().sort((a,b) => String(b.datum).localeCompare(String(a.datum)));
  $('#inz-lessen').innerHTML = '<ul class="lessen">' + items.map(r => {
   const les = r.evalLes ? esc(r.evalLes) : '<em>geen les ingevuld</em>';
   const meta = [r.evalHypothese && 'hypothese: ' + esc(r.evalHypothese), r.evalPlan && 'plan: ' + esc(r.evalPlan), r.evalGeluk && 'geluk: ' + esc(r.evalGeluk)].filter(Boolean).join(' · ');
   return `<li><small>${esc(datumKort(r.datum))} · ${esc(r.naam)}</small><br>${les}${meta ? '<br><small>' + meta + '</small>' : ''}</li>`;
  }).join('') + '</ul>';
 }

 const doelen = LEERDOELEN.map(d => {
  const gerelateerd = regels.filter(r => r.leerdoel === d);
  const afgerond = gerelateerd.some(r => r.soort === 'Verkoop' && (r.evalHypothese || r.evalPlan || r.evalLes));
  return {d, aantal: gerelateerd.length, afgerond};
 });
 $('#inz-leerdoelen').innerHTML = '<div class="scroll"><table><thead><tr><th>Leerdoel</th><th>Trans.</th><th>Status</th></tr></thead><tbody>'
  + doelen.map(x => `<tr><td>${esc(x.d)}</td><td>${x.aantal}</td><td>${x.afgerond ? '<span class="badge niveau-b">afgerond</span>' : (x.aantal ? '<span class="badge niveau-g">loopt</span>' : '<span class="badge">nog niet gestart</span>')}</td></tr>`).join('')
  + '</tbody></table></div>';

 $('#inz-checklist').innerHTML = '<ul class="checklist">' + CHECKLIST.map(x => '<li>' + esc(x[1]) + '</li>').join('') + '</ul>';

 const REF = [
  'Was mijn hypothese juist — of had ik vooral geluk of pech?',
  'Volgde ik mijn plan, of liet ik emoties winnen?',
  'Wat zou ik de volgende keer hetzelfde doen? En wat anders?',
  'Welke aanname bleek onjuist, en hoe had ik dat eerder kunnen weten?'
 ];
 $('#inz-reflectie').innerHTML = '<ul class="checklist">' + REF.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>';
};

/* ---- Prestaties: CSV-import + relatieve sterkte (dependency-vrij, volledig offline) ---- */
function ffill(a){ let last=null; return a.map(v => { if(v===null || v===undefined || !Number.isFinite(v)) return last; last=v; return v; }); }
function kortDatum(d){ return String(d||'').slice(5); }
function venster(n, len){ return (n>0 && n<len) ? [len-n, len] : [0, len]; }
function rendementPct(arr){ const a=arr.filter(Number.isFinite); if(a.length<2) return null; return (a[a.length-1]/a[0]-1)*100; }
function relSterkte(series, sym, bench, s0, s1){
 const A=series[sym], B=series[bench];
 if(!A || !B || A.length!==B.length || !A.length) return null;
 const a=A.slice(s0,s1), b=B.slice(s0,s1);
 const globaal = prestKeuze.basis === 'start';
 const ja=(globaal?A:a).find(Number.isFinite), jb=(globaal?B:b).find(Number.isFinite);
 if(!Number.isFinite(ja) || !Number.isFinite(jb) || ja===0 || jb===0) return null;
 return a.map((v,i) => (Number.isFinite(v)&&Number.isFinite(b[i])) ? ((v/ja)/(b[i]/jb)-1)*100 : null);
}
function absReeks(series, sym, s0, s1){
 const A = series[sym]; if(!A || !A.length) return null;
 const a = A.slice(s0,s1);
 const globaal = prestKeuze.basis === 'start';
 const base = (globaal?A:a).find(Number.isFinite);
 if(!Number.isFinite(base) || base===0) return null;
 return a.map(v => Number.isFinite(v) ? (v/base - 1)*100 : null);
}
// Basis-uitleg (voor de tekst onder de grafiek).
function basisLabel(){ return prestKeuze.basis === 'start' ? 'de eerste dag van de reeks' : 'de eerste dag van het venster'; }
function basisDatum(){ if(!marktdata || !marktdata.dates.length) return '—'; const [s0]=vensterVan(); return prestKeuze.basis === 'start' ? marktdata.dates[0] : marktdata.dates[s0]; }
// Maand-segmenten binnen het venster (voor de "per maand"-weergave).
function maandEindes(s0, s1){
 const out=[]; let seg=s0;
 for(let i=s0+1;i<=s1;i++){
  const vorige = marktdata.dates[i-1].slice(0,7);
  const huidige = i<s1 ? marktdata.dates[i].slice(0,7) : null;
  if(i===s1 || (huidige && huidige !== vorige)){ out.push([seg, i-1]); seg=i; }
 }
 return out;
}
// Relatief rendement per maand (onafhankelijk van de gekozen basis).
function maandReeks(bron, sym, bench, segs){
 const A=bron[sym], B=bron[bench];
 if(!A || !B) return null;
 return segs.map(([a,b]) => {
  const a0=A[a], a1=A[b], b0=B[a], b1=B[b];
  if(![a0,a1,b0,b1].every(Number.isFinite) || a0===0 || b0===0) return null;
  return ((a1/a0)/(b1/b0) - 1)*100;
 });
}
// Bouwt labels + reeksen volgens de gekozen vergelijking (cumulatief of per maand) en weergave (relatief/absoluut).
function bouwPrestSeries(bron, symbols, bench, s0, s1){
 const maand = prestKeuze.vergelijking === 'maand';
 const absoluut = prestKeuze.modus === 'absoluut' && !maand;
 const segs = maand ? maandEindes(s0, s1) : null;
 const labels = maand ? segs.map(([a,b]) => marktdata.dates[b]) : marktdata.dates.slice(s0, s1);
 const series=[]; let ci=0;
 for(const s of symbols){
  let w=null;
  if(maand) w = maandReeks(bron, s, bench, segs);
  else if(absoluut) w = absReeks(bron, s, s0, s1);
  else w = relSterkte(bron, s, bench, s0, s1);
  if(w) series.push({naam:s, waarden:w, kleur:'c'+(ci++%12)});
 }
 if(absoluut){ const wb = absReeks(bron, bench, s0, s1); if(wb) series.push({naam:bench, waarden:wb, kleur:'bb'}); }
 return {labels, series, maand, absoluut};
}
// Actief venster op de tijdlijn: expliciet [van,tot] of anders de laatste `periode` datapunten.
function vensterVan(){
 const len = marktdata ? marktdata.dates.length : 0;
 if(Number.isFinite(prestKeuze.van) && Number.isFinite(prestKeuze.tot) && prestKeuze.tot > prestKeuze.van) return [prestKeuze.van, Math.min(prestKeuze.tot + 1, len)];
 return venster(+prestKeuze.periode, len);
}
function eindWaarde(arr){ if(!arr) return null; const v=[...arr].reverse().find(Number.isFinite); return Number.isFinite(v)?v:null; }
const BEKENDE_ETF = new Set(['URTH','QQQ','SPY','VOO','VTI','ACWI','VT','VWCE','VWRL','VWRA','IWDA','IWM','EEM','VWO','IEMG','VGK','IEV','EWJ','MCHI','KWEB','EXSA','XLK','XLE','XLF','XLV','XLY','XLP','XLI','XLB','XLU','XLRE','XLC','SCHD','VYM','MTUM','QUAL','VTV','IWF','USMV','GLD','IAU','SLV','GDX','GDXJ','USO','BNO','UNG','DBC','PDBC','TLT','IEF','SHY','AGG','BND','LQD','HYG']);
const BEKENDE_GRONDSTOF = new Set(['GLD','IAU','SLV','GDX','GDXJ','USO','BNO','DBC','PDBC','GSG','UNG','WEAT','CORN']);
const BEKENDE_OBLIGATIE = new Set(['TLT','AGG','BND','IEF','SHY','LQD','HYG']);
const SECTOR_GROEP = {'XLK':'Tech','QQQ':'Tech','XLE':'Energie','XLF':'Financials','XLV':'Gezondheidszorg','XLY':'Consument cyclisch','XLP':'Consument basis','XLI':'Industrie','XLB':'Materialen','XLU':'Nutsbedrijven','XLRE':'Vastgoed','XLC':'Communicatie','GLD':'Goud','IAU':'Goud','GDX':'Goudmijnen','GDXJ':'Goudmijnen','SLV':'Zilver','USO':'Olie','BNO':'Olie','UNG':'Gas','URTH':'Wereld','IWDA':'Wereld','VWCE':'Wereld','VWRL':'Wereld','ACWI':'Wereld','VT':'Wereld','SPY':'VS','VOO':'VS','VTI':'VS','IWM':'VS','EEM':'Opkomende markten','VWO':'Opkomende markten','IEMG':'Opkomende markten','VGK':'Europa','IEV':'Europa','EXSA':'Europa','EWJ':'Japan','MCHI':'China','KWEB':'China','TLT':'Obligaties','IEF':'Obligaties','SHY':'Obligaties','AGG':'Obligaties','BND':'Obligaties','LQD':'Obligaties','HYG':'Obligaties','SCHD':'Dividend','VYM':'Dividend','MTUM':'Factoren','QUAL':'Factoren','VTV':'Factoren','IWF':'Factoren','USMV':'Factoren'};
// Bekende aandelen → standaardgroep (sector-benadering; zelf aan te passen in de app).
const STOCK_GROEP = {
 'GOOGL':'Communicatie','GOOG':'Communicatie','META':'Communicatie','NFLX':'Communicatie','DIS':'Communicatie','SPOT':'Communicatie','UMG':'Communicatie','TEF':'Communicatie',
 'AMZN':'Consument cyclisch','TSLA':'Consument cyclisch','SHOP':'Consument cyclisch','ABNB':'Consument cyclisch','BKNG':'Consument cyclisch','HD':'Consument cyclisch','LOW':'Consument cyclisch','NKE':'Consument cyclisch','SBUX':'Consument cyclisch','MCD':'Consument cyclisch','MC':'Consument cyclisch','RMS':'Consument cyclisch','BMW':'Consument cyclisch','MBG':'Consument cyclisch','VOW3':'Consument cyclisch','F':'Consument cyclisch','GM':'Consument cyclisch','STLA':'Consument cyclisch','PRX':'Consument cyclisch',
 'KO':'Consument basis','PEP':'Consument basis','PG':'Consument basis','WMT':'Consument basis','COST':'Consument basis','BUD':'Consument basis','HEIA':'Consument basis','NESN':'Consument basis','OR':'Consument basis',
 'JPM':'Financials','BAC':'Financials','WFC':'Financials','GS':'Financials','MS':'Financials','C':'Financials','V':'Financials','MA':'Financials','BLK':'Financials','SCHW':'Financials','AXP':'Financials','ING':'Financials','INGA':'Financials','ABN':'Financials','BNP':'Financials','SAN':'Financials','UBS':'Financials','ISP':'Financials','BBVA':'Financials','ALV':'Financials','PYPL':'Financials','COIN':'Financials',
 'XOM':'Energie','CVX':'Energie','SHELL':'Energie','SHEL':'Energie','BP':'Energie','TTE':'Energie','COP':'Energie','SLB':'Energie','ENI':'Energie','OCI':'Energie',
 'JNJ':'Gezondheidszorg','PFE':'Gezondheidszorg','MRK':'Gezondheidszorg','LLY':'Gezondheidszorg','ABBV':'Gezondheidszorg','NVO':'Gezondheidszorg','AZN':'Gezondheidszorg','GILD':'Gezondheidszorg','AMGN':'Gezondheidszorg','UNH':'Gezondheidszorg','BAY':'Gezondheidszorg','PHIA':'Gezondheidszorg','NOVN':'Gezondheidszorg','ROG':'Gezondheidszorg',
 'NVDA':'Tech','NVD':'Tech','AMD':'Tech','INTC':'Tech','TSM':'Tech','AVGO':'Tech','QCOM':'Tech','TXN':'Tech','MU':'Tech','ASML':'Tech','AMAT':'Tech','ORCL':'Tech','CRM':'Tech','ADBE':'Tech','SAP':'Tech','NOW':'Tech','IBM':'Tech','INTU':'Tech','SNOW':'Tech','PLTR':'Tech','ARM':'Tech','MSFT':'Tech','AAPL':'Tech','ADYEN':'Tech','ASM':'Tech','BESI':'Tech',
 'BA':'Industrie','CAT':'Industrie','GE':'Industrie','HON':'Industrie','LMT':'Industrie','RTX':'Industrie','DE':'Industrie','AIR':'Industrie','WKL':'Industrie','SIE':'Industrie','DSY':'Industrie','UBER':'Industrie',
 'AF':'Luchtvaart','DAL':'Luchtvaart','UAL':'Luchtvaart','LUV':'Luchtvaart','RYA':'Luchtvaart','IAG':'Luchtvaart',
 'BAS':'Materialen','BHP':'Materialen','RIO':'Materialen','FCX':'Materialen','NEM':'Materialen',
 'ENEL':'Nutsbedrijven','IBE':'Nutsbedrijven','NEE':'Nutsbedrijven','DUK':'Nutsbedrijven'
};
function standaardType(sym){ if(BEKENDE_GRONDSTOF.has(sym)) return 'Grondstof'; if(BEKENDE_OBLIGATIE.has(sym)) return 'Obligatie'; if(BEKENDE_ETF.has(sym)) return 'ETF'; return 'Aandeel'; }
function standaardGroep(sym){ return STOCK_GROEP[sym] || SECTOR_GROEP[sym] || ''; }
function naamVan(sym){ return (marktdata && marktdata.meta && marktdata.meta[sym] && marktdata.meta[sym].naam) || BEKENDE_NAMEN[sym] || sym; }
function parseMarktCSV(tekst){
 const regels = String(tekst||'').replace(/\r/g,'').split('\n').filter(l => l.trim() !== '');
 if(regels.length < 2) return null;
 const sep = (regels[0].split(';').length > regels[0].split(',').length) ? ';' : ',';
 const kommaDec = sep === ';';
 const split = l => { const out=[]; let cur='', q=false;
  for(let i=0;i<l.length;i++){ const c=l[i];
   if(q){ if(c === '"'){ if(l[i+1] === '"'){ cur+='"'; i++; } else q=false; } else cur+=c; }
   else if(c === '"') q=true;
   else if(c === sep){ out.push(cur); cur=''; }
   else cur+=c; }
  out.push(cur); return out.map(s=>s.trim()); };
 const num = v => { let x=String(v).trim().replace(/\s/g,''); if(kommaDec) x=x.replace(/\./g,''); x=x.replace(',', '.'); const n=Number(x); return Number.isFinite(n)?n:null; };
 const datum = d => { d=String(d).trim(); let m;
  if((m=d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
  if((m=d.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/))) return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
  return ''; };
 const header = split(regels[0]); const rows = regels.slice(1).map(split);
 const hl = header.map(h => h.toLowerCase());
 const iD = hl.findIndex(h => ['date','datum','time','timestamp'].includes(h));
 const iS = hl.findIndex(h => ['symbol','symbool','ticker','naam','name'].includes(h));
 const iC = hl.findIndex(h => ['close','koers','price','laatste','adj close','adjusted close'].includes(h));
 const iT = hl.findIndex(h => ['type','soort','assetclass','asset class','klasse'].includes(h));
 const iG = hl.findIndex(h => ['groep','group','sector','categorie','category','markt','thema','theme'].includes(h));
 const iN = hl.findIndex(h => ['naam','name','bedrijf','fund','fonds','omschrijving'].includes(h));
 let symbols=[], dates=[], series={}, formaat, meta={};
 if(iD>=0 && iS>=0 && iC>=0){
  formaat='lang'; const map={}, dset=new Set();
  for(const row of rows){
   const d=datum(row[iD]); const s=String(row[iS]||'').toUpperCase(); const c=num(row[iC]);
   if(!d||!s||c===null) continue;
   (map[s] ??= {}); map[s][d]=c; dset.add(d);
   if(iT>=0 || iG>=0 || iN>=0){ meta[s]=meta[s]||{}; if(iT>=0 && row[iT]) meta[s].type=String(row[iT]).trim(); if(iG>=0 && row[iG]) meta[s].groep=String(row[iG]).trim(); if(iN>=0 && row[iN]) meta[s].naam=String(row[iN]).trim(); }
  }
  symbols=Object.keys(map); dates=[...dset].sort();
  for(const s of symbols) series[s]=dates.map(d => map[s][d] !== undefined ? map[s][d] : null);
 } else {
  formaat='breed';
  symbols = header.slice(1).map(s => s.toUpperCase());
  const cols = symbols.map(()=>[]); const dd=[];
  for(const row of rows){ const d=datum(row[0]); if(!d) continue; dd.push(d); symbols.forEach((s,j)=>cols[j].push(num(row[j+1]))); }
  const idx = dd.map((d,i)=>i).sort((a,b)=> dd[a]<dd[b]?-1:dd[a]>dd[b]?1:0);
  dates = idx.map(i=>dd[i]); symbols.forEach((s,j)=> series[s]=idx.map(i=>cols[j][i]));
 }
 if(!symbols.length || dates.length<2) return null;
 for(const s of symbols) series[s]=ffill(series[s]);
 for(const s of symbols){ meta[s]=meta[s]||{}; if(!meta[s].type) meta[s].type=standaardType(s); if(!meta[s].groep) meta[s].groep=standaardGroep(s); if(!meta[s].naam) meta[s].naam=BEKENDE_NAMEN[s]||''; }
 return {symbols, dates, series, meta, formaat, geladen: nu()};
}
function laadMarktdata(){ try{ const o=JSON.parse(localStorage.getItem(K_MARKTDATA)||'null'); marktdata = (o && o.series && o.dates) ? o : null; }catch(e){ marktdata=null; } }
function bewaarMarktdata(){ veiligZet(K_MARKTDATA, marktdata, 'Opslaan van koersdata lukt niet.'); }
function vulPrestSelects(){
 const syms = marktdata ? marktdata.symbols : [];
 const opties = syms.map(s => `<option value="${esc(s)}">${esc(s)}${naamVan(s) !== s ? ' — ' + esc(naamVan(s)) : ''}</option>`).join('');
 if(!syms.length){
  $$('[data-ctl="bench1"]').forEach(sel => sel.innerHTML = '');
  $$('[data-ctl="bench2"]').forEach(sel => sel.innerHTML = '');
  $$('[data-ctl="gbench"]').forEach(sel => sel.innerHTML = '');
  return;
 }
 if(!prestKeuze.bench1 || !syms.includes(prestKeuze.bench1)) prestKeuze.bench1 = syms.includes('URTH') ? 'URTH' : (syms.includes('QQQ') ? 'QQQ' : syms[0]);
 if(prestKeuze.bench2 && !syms.includes(prestKeuze.bench2)) prestKeuze.bench2 = '';
 if(!prestKeuze.gbench || !syms.includes(prestKeuze.gbench)) prestKeuze.gbench = prestKeuze.bench1;
 $$('[data-ctl="bench1"]').forEach(sel => { sel.innerHTML = opties; sel.value = prestKeuze.bench1; });
 $$('[data-ctl="bench2"]').forEach(sel => { sel.innerHTML = '<option value="">— geen —</option>' + opties; sel.value = prestKeuze.bench2 || ''; });
 $$('[data-ctl="gbench"]').forEach(sel => { sel.innerHTML = opties; sel.value = prestKeuze.gbench; });
}
function vulPrestControls(){
 if(!marktdata) return;
 const len = marktdata.dates.length;
 const [s0,s1] = vensterVan();
 $$('[data-ctl="van"]').forEach(el => { el.min='0'; el.max=String(len-1); el.value=String(s0); });
 $$('[data-ctl="tot"]').forEach(el => { el.min='0'; el.max=String(len-1); el.value=String(s1-1); });
 $$('[data-ctl="van-lbl"]').forEach(el => el.textContent = marktdata.dates[s0] || '—');
 $$('[data-ctl="tot-lbl"]').forEach(el => el.textContent = marktdata.dates[Math.max(0,s1-1)] || '—');
 $$('[data-ctl="periode"]').forEach(el => el.value = String(prestKeuze.periode));
 $$('[data-ctl="modus"]').forEach(el => el.value = prestKeuze.modus);
 $$('[data-ctl="basis"]').forEach(el => el.value = prestKeuze.basis);
 $$('[data-ctl="vergelijking"]').forEach(el => el.value = prestKeuze.vergelijking);
 $$('[data-ctl="ylog"]').forEach(el => el.value = prestKeuze.ylog ? 'log' : '');
}
function vulPrestMultiselect(){
 if(!marktdata){ $('#prest-ms-lijst').innerHTML=''; $('#prest-ms-knop').textContent='Aandelen kiezen…'; return; }
 const syms = marktdata.symbols;
 if(!prestKeuze.toon) prestKeuze.toon = new Set(syms.filter(s => s!==prestKeuze.bench1 && s!==prestKeuze.bench2));
 prestKeuze.toon = new Set([...prestKeuze.toon].filter(s => syms.includes(s)));
 const q = ($('#prest-ms-zoek').value || '').toLowerCase();
 const lijst = syms.filter(s => !q || (s + ' ' + naamVan(s)).toLowerCase().includes(q));
 $('#prest-ms-lijst').innerHTML = lijst.length
  ? lijst.map(s => `<label class="ms-item"><input type="checkbox" data-sym="${esc(s)}"${prestKeuze.toon.has(s)?' checked':''}><span>${esc(naamVan(s))} <small>${esc(s)}</small></span></label>`).join('')
  : '<p class="u-zacht">Niets gevonden.</p>';
 $('#prest-ms-knop').textContent = 'Aandelen kiezen (' + prestKeuze.toon.size + ' van ' + syms.length + ' geselecteerd)';
}
function svgLijn(labels, series){
 const W=920,H=340,pad={l:56,r:14,t:14,b:34}, n=labels.length;
 const log = !!prestKeuze.ylog;
 const veilig = v => log ? Math.max(0.01, 1 + v/100) : v;   // log kan alleen op de groeifactor (>0)
 const tv = v => log ? Math.log10(veilig(v)) : v;            // waarde → plotcoördinaat
 const vVanT = x => log ? (Math.pow(10, x) - 1) * 100 : x;   // plotcoördinaat → waarde (voor labels)
 const vals = series.flatMap(s=>s.waarden).filter(Number.isFinite);
 let t0 = 0, t1 = 0;
 for(const v of vals){ const x = tv(v); if(x < t0) t0 = x; if(x > t1) t1 = x; }
 if(!vals.length){ t0 = -1; t1 = 1; }
 if(t0 === t1){ t0 -= 0.5; t1 += 0.5; }
 const marge = (t1 - t0) * 0.08; t0 -= marge; t1 += marge;
 const X=i=>pad.l + (n<=1?0:i*(W-pad.l-pad.r)/(n-1));
 const yT=x=>pad.t + (t1 - x)*(H-pad.t-pad.b)/(t1-t0);
 const Y=v=>yT(tv(v));
 let g='';
 for(let k=0;k<=5;k++){ const x=t0+(t1-t0)*k/5; g+=`<line class="gb" x1="${pad.l}" y1="${yT(x).toFixed(1)}" x2="${W-pad.r}" y2="${yT(x).toFixed(1)}"/><text class="at" x="${pad.l-8}" y="${(yT(x)+4).toFixed(1)}" text-anchor="end">${vVanT(x).toFixed(0)}%</text>`; }
 // X-as: aantal labels en datumnotatie passen zich aan de lengte van het venster aan.
 const ticks = Math.min(7, Math.max(2, Math.round(n/50)+1));
 const fmtX = d => n > 240 ? String(d).slice(0,7) : String(d).slice(5);
 let xt='';
 for(let k=0;k<ticks;k++){ const i=Math.round(k*(n-1)/((ticks-1)||1)); xt+=`<text class="at" x="${X(i).toFixed(1)}" y="${H-12}" text-anchor="middle">${esc(fmtX(labels[i]))}</text>`; }
 let ln='';
 for(const s of series){ const pts=[]; s.waarden.forEach((v,i)=>{ if(Number.isFinite(v)) pts.push(X(i).toFixed(1)+','+Y(v).toFixed(1)); }); if(pts.length>1) ln+=`<polyline class="${s.kleur} ln${s.gedimd?' gedimd':''}${s.actief?' actief':''}" data-sym="${esc(s.naam)}" points="${pts.join(' ')}"/>`; }
 const y0=Y(0);
 return `<div class="chart-wrap" data-min="${t0}" data-max="${t1}" data-log="${log?1:0}"><svg class="grafiek" viewBox="0 0 ${W} ${H}" role="img" aria-label="Prestatie">${g}<line class="baseline" x1="${pad.l}" y1="${y0.toFixed(1)}" x2="${W-pad.r}" y2="${y0.toFixed(1)}"/>${xt}${ln}<line class="cursor verborgen" x1="0" y1="${pad.t}" x2="0" y2="${H-pad.b}"/><rect class="hover" x="${pad.l}" y="${pad.t}" width="${W-pad.l-pad.r}" height="${H-pad.t-pad.b}" fill="transparent"/></svg><div class="chart-tip verborgen"></div></div>`;
}
// Belichting (isoleren van lijnen) via legenda of door op een lijn te klikken.
function wisselBelicht(sym){ if(!prestKeuze.belicht) prestKeuze.belicht = new Set(); if(prestKeuze.belicht.has(sym)) prestKeuze.belicht.delete(sym); else prestKeuze.belicht.add(sym); tekenPrestaties(); }
function zetBelicht(lijst){ prestKeuze.belicht = new Set(lijst); tekenPrestaties(); }
// Legenda met klikbare items; niet-belichte lijnen worden uitgegrijsd (blijven staan).
function legendHtml(series, bench, absoluut, isGroep){
 const bel = prestKeuze.belicht || new Set();
 const ls = [...series].sort((a,b)=>{ const va=eindWaarde(a.waarden), vb=eindWaarde(b.waarden); return (Number.isFinite(vb)?vb:-Infinity)-(Number.isFinite(va)?va:-Infinity); });
 const mk = (key,label,sub,kleur) => `<button type="button" class="lg-item${(bel.size>0 && !bel.has(key))?' gedimd':''}" data-leg="${esc(key)}" title="Klik om te isoleren"><i class="${kleur} sw"></i>${esc(label)} <small>${sub}</small></button>`;
 let h = ls.map(s => { const last=eindWaarde(s.waarden); const label = isGroep ? s.naam : naamVan(s.naam); return mk(s.naam, label, esc(s.naam)+' · '+(Number.isFinite(last)?pct(last,1):'—'), s.kleur); }).join('');
 if(!absoluut) h += mk(bench, naamVan(bench), esc(bench)+' · 0,0%', 'bb');
 const wis = bel.size>0 ? ' <button type="button" class="klein" data-wis="1">Selectie wissen</button>' : '';
 return '<div class="legend">' + h + '</div><p class="u-zacht">Klik op een aandeel in de legenda of op een lijn in de grafiek om te isoleren; nogmaals klikken heft het op.' + wis + '</p>';
}
function koppelHover(card, meta){
 const W=920,H=340,pad={l:56,r:14,t:14,b:34};
 const svg=card.querySelector('svg'); if(!svg) return;
 const wrap=card.querySelector('.chart-wrap');
 const mn=parseFloat(wrap.dataset.min), mx=parseFloat(wrap.dataset.max);
 const log = wrap.dataset.log === '1';
 const cursor=svg.querySelector('.cursor'), tip=card.querySelector('.chart-tip');
 const X=i=>pad.l + (meta.labels.length<=1?0:i*(W-pad.l-pad.r)/(meta.labels.length-1));
 const stap=(X(1)-X(0)) || 1;
 const lbl = s => meta.groep ? s.naam : naamVan(s.naam);
 const punt = (ev) => {
  const rect=svg.getBoundingClientRect();
  const px=(ev.clientX-rect.left)*(W/rect.width);
  const py=(ev.clientY-rect.top)*(H/rect.height);
  let i=Math.round((px-pad.l)/stap); i=Math.max(0, Math.min(meta.labels.length-1, i));
  const t = mx - (py - pad.t) * (mx-mn)/(H-pad.t-pad.b);
  const vCur = log ? (Math.pow(10, t) - 1) * 100 : t;
  return {rect, i, vCur};
 };
 svg.addEventListener('mousemove', ev => {
  const {rect, i, vCur} = punt(ev);
  const x=X(i);
  cursor.setAttribute('x1', x.toFixed(1)); cursor.setAttribute('x2', x.toFixed(1)); cursor.classList.remove('verborgen');
  tip.classList.remove('verborgen');
  const rijen = meta.series.map(s => { const v=s.waarden[i]; return {s, v, d: Math.abs((Number.isFinite(v)?v:vCur)-vCur)}; }).sort((a,b)=>a.d-b.d);
  tip.innerHTML = '<strong>'+esc(datumKort(meta.labels[i]))+'</strong>' + rijen.map((e,idx) => `<br>${idx===0?'<span class="tip-pijl">&#9656;</span>':''}<i class="${e.s.kleur} sw"></i> ${esc(lbl(e.s))}: <strong>${Number.isFinite(e.v)?pct(e.v,1):'—'}</strong>`).join('');
  tip.style.left = Math.min(Math.max(0, (x/W)*rect.width + 12), Math.max(0, rect.width-10))+'px';
  tip.style.top = '6px';
 });
 svg.addEventListener('mouseleave', () => { cursor.classList.add('verborgen'); tip.classList.add('verborgen'); });
 svg.addEventListener('click', ev => {
  const {rect, i, vCur} = punt(ev);
  if(!Number.isFinite(vCur)) return;
  const px=(ev.clientX-rect.left)*(W/rect.width);
  if(px < pad.l || px > W-pad.r){ if((prestKeuze.belicht||new Set()).size) zetBelicht([]); return; }
  let best=null, bd=Infinity;
  for(const s of meta.series){ const v=s.waarden[i]; if(!Number.isFinite(v)) continue; const d=Math.abs(v-vCur); if(d<bd){ bd=d; best=s; } }
  if(best) wisselBelicht(best.naam);
 });
 // Muiswiel = in-/uitzoomen op de tijdlijn (rond de cursor).
 svg.addEventListener('wheel', ev => {
  if(!marktdata) return;
  ev.preventDefault();
  const [s0g, s1g] = vensterVan();
  const breedte = s1g - s0g;
  if(breedte <= 0) return;
  const {i} = punt(ev);
  if(!Number.isFinite(i)) return;
  const gi = s0g + i;
  const factor = ev.deltaY < 0 ? 0.85 : 1/0.85;
  let nieuw = Math.round(breedte * factor);
  nieuw = Math.max(3, Math.min(marktdata.dates.length, nieuw));
  if(nieuw === breedte) return;
  const frac = (gi - s0g) / breedte;
  let ns0 = Math.round(gi - frac * nieuw);
  let ns1 = ns0 + nieuw;
  if(ns0 < 0){ ns0 = 0; ns1 = nieuw; }
  if(ns1 > marktdata.dates.length){ ns1 = marktdata.dates.length; ns0 = ns1 - nieuw; }
  prestKeuze.van = Math.max(0, ns0); prestKeuze.tot = ns1 - 1; prestKeuze.periode = -1;
  tekenPrestaties();
 }, { passive:false });
}
let prestSortering = { key:'rel', asc:false };
function prestatieTabel(bench){
 if(!marktdata) return '';
 const [s0,s1]=vensterVan();
 const rend = s => rendementPct((marktdata.series[s]||[]).slice(s0,s1));
 const rb = rend(bench);
 const meta = marktdata.meta || {};
 const data = [...prestKeuze.toon].filter(s => s!==bench && marktdata.series[s]).map(s => {
  const rs=rend(s); const rel=(Number.isFinite(rs)&&Number.isFinite(rb))?(((rs/100+1)/(rb/100+1))-1)*100:null;
  const m = meta[s] || {};
  return { s, naam:naamVan(s), type:m.type||'', groep:m.groep||'', rs, rel };
 });
 const key = prestSortering.key, asc = prestSortering.asc;
 data.sort((a,b) => {
  let va=a[key], vb=b[key];
  if(typeof va==='string' || typeof vb==='string'){ va=String(va||'').toLowerCase(); vb=String(vb||'').toLowerCase(); return va<vb?(asc?-1:1):va>vb?(asc?1:-1):0; }
  va=Number.isFinite(va)?va:-Infinity; vb=Number.isFinite(vb)?vb:-Infinity; return asc?va-vb:vb-va;
 });
 const kol = [['s','Ticker'],['naam','Naam'],['type','Type'],['groep','Groep'],['rs','Rendement'],['rel','Verschil (rel.)']];
 const kop = kol.map(([k,t]) => `<th class="sorteer${k===key?(asc?' asc':' desc'):''}" data-pk="${k}">${t}</th>`).join('');
 const rijen = data.map(r => `<tr><td><strong>${esc(r.s)}</strong></td><td>${esc(r.naam||'—')}</td><td>${esc(r.type||'—')}</td><td>${esc(r.groep||'—')}</td><td class="num">${Number.isFinite(r.rs)?pct(r.rs,1):'—'}</td><td class="num">${Number.isFinite(r.rel)?((r.rel>=0?'+':'')+pct(r.rel,1)):'—'}</td></tr>`).join('');
 const cap = `<p class="u-zacht">Benchmark <strong>${esc(bench)}</strong>: <strong>${Number.isFinite(rb)?pct(rb,1):'—'}</strong> (absoluut). Klik op een kolomkop om te sorteren.</p>`;
 return cap + `<table><thead><tr>${kop}</tr></thead><tbody>${rijen || '<tr><td colspan="6">Geen aandelen geselecteerd.</td></tr>'}</tbody></table>`;
}
function tekenPrestaties(){
 if(!marktdata){ $('#prest-charts').innerHTML='<p class="u-zacht">Nog geen koersdata.</p>'; $('#prest-tabel').innerHTML=''; return; }
 vulPrestSelects(); vulPrestMultiselect(); vulPrestSymbolen(); vulPrestControls();
 const absoluut = prestKeuze.modus === 'absoluut';
 const benches=[prestKeuze.bench1, prestKeuze.bench2].filter(Boolean).filter((b,i,a)=>a.indexOf(b)===i);
 if(!benches.length){ $('#prest-charts').innerHTML='<p class="u-zacht">Kies minstens één benchmark.</p>'; $('#prest-tabel').innerHTML=''; return; }
 const [s0,s1]=vensterVan();
 const labels=marktdata.dates.slice(s0,s1);
 let html=''; const meta=[];
 for(const bench of benches){
  const syms=[...prestKeuze.toon].filter(s => s!==bench);
  const bouw = bouwPrestSeries(marktdata.series, syms, bench, s0, s1);
  const labels = bouw.labels, series = bouw.series, maand = bouw.maand, abs2 = bouw.absoluut;
  if(!series.length){ html+=`<div class="card u-mt16" data-bench="${esc(bench)}"><h3>Geen data</h3><p class="u-zacht">Geen data voor de gekozen aandelen in deze periode.</p></div>`; continue; }
  const bel = prestKeuze.belicht || new Set();
  series.forEach(s => { s.gedimd = bel.size>0 && !bel.has(s.naam); s.actief = bel.size>0 && bel.has(s.naam); });
  const legend = legendHtml(series, bench, abs2, false);
  const eindB = eindWaarde(absReeks(marktdata.series, bench, s0, s1));
  const context = Number.isFinite(eindB) ? `${esc(bench)} deed in deze periode <strong>${pct(eindB,1)}</strong> (absoluut).` : '';
  const cap = maand
   ? `<p class="u-zacht">Elk punt = het rendement <strong>in die maand</strong> t.o.v. ${esc(bench)} (0% = gelijk). Deze weergave is <strong>onafhankelijk van de startdatum/basis</strong>. ${context}</p>`
   : (abs2
     ? `<p class="u-zacht">Eigen rendement sinds ${basisLabel()} (${esc(basisDatum())}); <strong>0% = start</strong>. ${context}</p>`
     : `<p class="u-zacht"><strong>0% = net zo goed als ${esc(bench)}</strong> op ${basisLabel()} (${esc(basisDatum())}); <strong>+7% = 7% beter</strong>, −7% = 7% slechter. ${context}</p>`);
  const titel = maand
   ? `Relatief per maand t.o.v. ${esc(bench)} <small>(${labels.length} maanden)</small>`
   : (abs2 ? `Absoluut rendement <small>(laatste ${labels.length} datapunten)</small>` : `Relatieve prestatie t.o.v. ${esc(bench)} <small>(laatste ${labels.length} datapunten)</small>`);
  html+=`<div class="card u-mt16" data-bench="${esc(bench)}"><h3>${titel}</h3>${legend}${svgLijn(labels, series)}${cap}</div>`;
  meta.push({labels, series});
 }
 $('#prest-charts').innerHTML=html;
 [...$('#prest-charts').querySelectorAll('[data-bench]')].forEach((card,i)=>{ if(meta[i]) koppelHover(card, meta[i]); });
 $('#prest-tabel').innerHTML = prestatieTabel(benches[0]);
 tekenGroepen();
}
function vulPrestSymbolen(){
 if(!marktdata){ $('#prest-symbolen').innerHTML=''; return; }
 marktdata.meta = marktdata.meta || {};
 const types = ['Aandeel','ETF','Fonds','Index','Grondstof','Obligatie','Crypto','Overig'];
 $('#prest-symbolen').innerHTML = '<table><thead><tr><th>Ticker</th><th>Naam</th><th>Type</th><th>Groep</th></tr></thead><tbody>'+marktdata.symbols.map(s => {
  const m = marktdata.meta[s] || {};
  const opties = types.map(t => `<option${m.type===t?' selected':''}>${t}</option>`).join('');
  return `<tr><td><strong>${esc(s)}</strong></td><td><input data-sym="${esc(s)}" data-veld="naam" value="${esc(m.naam||'')}" placeholder="bv. Nvidia"></td><td><select data-sym="${esc(s)}" data-veld="type">${opties}</select></td><td><input data-sym="${esc(s)}" data-veld="groep" list="prest-groepnamen" value="${esc(m.groep||'')}" placeholder="bv. Tech"></td></tr>`;
 }).join('')+'</tbody></table>';
}
function groepReeks(groep){
 const meta = marktdata.meta || {};
 const leden = marktdata.symbols.filter(s => (meta[s]||{}).groep === groep);
 if(!leden.length) return null;
 const n = marktdata.dates.length;
 const som = new Array(n).fill(0), cnt = new Array(n).fill(0);
 for(const s of leden){
  const arr = marktdata.series[s]; if(!arr) continue;
  const base = arr.find(Number.isFinite); if(!Number.isFinite(base) || base===0) continue;
  for(let i=0;i<n;i++){ if(Number.isFinite(arr[i])){ som[i]+=arr[i]/base; cnt[i]++; } }
 }
 if(!cnt.some(c=>c>0)) return null;
 return som.map((v,i) => cnt[i] ? v/cnt[i] : null);
}
function tekenGroepen(){
 if(!marktdata){ $('#prest-groepen').innerHTML=''; $('#prest-groep-charts').innerHTML=''; return; }
 const meta = marktdata.meta || {};
 const groepen = [...new Set(marktdata.symbols.map(s => (meta[s]||{}).groep).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'nl'));
 if(!groepen.length){ $('#prest-groepen').innerHTML=''; $('#prest-groep-charts').innerHTML='<p class="u-zacht">Nog geen groepen. Vul bij <strong>stap 3 (Symbolen indelen in groepen)</strong> een groep in — bijv. <em>Tech</em>, <em>Energie</em> of <em>Goud</em>.</p>'; return; }
 if(!prestKeuze.groepen) prestKeuze.groepen = new Set(groepen);
 prestKeuze.groepen = new Set([...prestKeuze.groepen].filter(g => groepen.includes(g)));
 if(!prestKeuze.groepen.size) groepen.forEach(g => prestKeuze.groepen.add(g));
 $('#prest-groepen').innerHTML = groepen.map(g => `<button type="button" data-groep="${esc(g)}" class="${prestKeuze.groepen.has(g)?'active':''}">${esc(g)}</button>`).join('');
 const bench = prestKeuze.gbench || prestKeuze.bench1;
 if(!bench || !marktdata.series[bench]){ $('#prest-groep-charts').innerHTML='<p class="u-zacht">Kies eerst een benchmark (onder de grafiek).</p>'; return; }
 const synth = { [bench]: marktdata.series[bench] };
 for(const g of prestKeuze.groepen){ const r = groepReeks(g); if(r) synth[g]=r; }
 const [s0,s1]=vensterVan();
 const groepenLijst = [...prestKeuze.groepen].filter(g => synth[g]);
 const bouw = bouwPrestSeries(synth, groepenLijst, bench, s0, s1);
 const labels = bouw.labels, series = bouw.series, maand = bouw.maand, abs2 = bouw.absoluut;
 if(!series.length){ $('#prest-groep-charts').innerHTML='<p class="u-zacht">Geen groepsdata voor deze periode.</p>'; return; }
 const bel = prestKeuze.belicht || new Set();
 series.forEach(s => { s.gedimd = bel.size>0 && !bel.has(s.naam); s.actief = bel.size>0 && bel.has(s.naam); });
 const legend = legendHtml(series, bench, abs2, true);
 const eindB = eindWaarde(absReeks(synth, bench, s0, s1));
 const context = Number.isFinite(eindB) ? `${esc(bench)} deed in deze periode <strong>${pct(eindB,1)}</strong> (absoluut).` : '';
 const cap = maand
  ? `<p class="u-zacht">Elk punt = het rendement van het mandje <strong>in die maand</strong> t.o.v. ${esc(bench)} (0% = gelijk), <strong>onafhankelijk van de startdatum/basis</strong>. ${context}</p>`
  : (abs2
  ? `<p class="u-zacht">Eigen rendement sinds ${basisLabel()} (${esc(basisDatum())}); <strong>0% = start</strong>. ${context}</p>`
  : `<p class="u-zacht"><strong>0% = net zo goed als ${esc(bench)}</strong> op ${basisLabel()} (${esc(basisDatum())}); <strong>+7% = 7% beter</strong>, −7% = 7% slechter. ${context}</p>`);
 const titel = maand
  ? `Groepen: relatief per maand t.o.v. ${esc(bench)} <small>(${labels.length} maanden)</small>`
  : (abs2 ? `Groepen: absoluut rendement <small>(gelijkgewogen; laatste ${labels.length} datapunten)</small>` : `Groepen t.o.v. ${esc(bench)} <small>(gelijkgewogen mandjes; laatste ${labels.length} datapunten)</small>`);
 $('#prest-groep-charts').innerHTML = `<div class="card u-mt16" data-bench="__groepen__"><h3>${titel}</h3>${legend}${svgLijn(labels, series)}${cap}</div>`;
 const card = $('#prest-groep-charts').querySelector('[data-bench]');
 if(card) koppelHover(card, {labels, series, groep:true});
}
RENDERERS.prestaties = function(){
 $('#prest-periode').value=String(prestKeuze.periode);
 $('#prest-modus').value=prestKeuze.modus;
 if(!marktdata) laadMarktdata();
 if(!marktdata){
  $('#prest-status').innerHTML='<p class="u-zacht">Nog geen koersdata geladen.</p>';
  $('#prest-ms-lijst').innerHTML=''; $('#prest-ms-knop').textContent='Aandelen kiezen…'; $('#prest-charts').innerHTML='<p class="u-zacht">Plak of upload hierboven een CSV met koersen.</p>'; $('#prest-tabel').innerHTML='';
  $('#prest-symbolen').innerHTML=''; $('#prest-groepen').innerHTML=''; $('#prest-groep-charts').innerHTML='';
  vulPrestSelects(); return;
 }
 $('#prest-status').innerHTML=`<div class="uitlegkader">Geladen: <strong>${marktdata.symbols.length}</strong> symbolen · <strong>${marktdata.dates.length}</strong> datums (${esc(marktdata.dates[0])} – ${esc(marktdata.dates[marktdata.dates.length-1])}) · formaat: ${esc(marktdata.formaat||'—')}.</div>`;
 tekenPrestaties();
};
$('#prest-laden').onclick = () => {
 const data = parseMarktCSV($('#prest-csv').value);
 if(!data){ meld('Kon de CSV niet lezen (te weinig regels of geen herkenbare datum-/koerskolom).'); return; }
 marktdata = data; bewaarMarktdata();
 prestKeuze.toon=null; prestKeuze.bench1=''; prestKeuze.bench2=''; prestKeuze.gbench='';
 meld('Koersdata geladen: ' + data.symbols.length + ' symbolen, ' + data.dates.length + ' datums.');
 RENDERERS.prestaties();
};
$('#prest-bestand').onchange = async e => { const f=e.target.files[0]; if(!f) return; try{ $('#prest-csv').value = await f.text(); $('#prest-laden').click(); }catch(err){ meld('Bestand lezen mislukt.'); } e.target.value=''; };
$('#prest-wissen').onclick = () => { if(!confirm('Koersdata wissen?')) return; marktdata=null; try{ localStorage.removeItem(K_MARKTDATA); }catch(e){} prestKeuze.toon=null; meld('Koersdata gewist.'); RENDERERS.prestaties(); };
// Besturing onder de grafiek: gedelegeerd via data-ctl, zodat beide blokken (losse aandelen én groepen) werken.
document.getElementById('page-prestaties').addEventListener('change', e => {
 if(!marktdata) return;
 const c = e.target.dataset.ctl; if(!c) return;
 if(c === 'bench1'){ prestKeuze.bench1 = e.target.value; prestKeuze.toon = null; tekenPrestaties(); }
 else if(c === 'bench2'){ prestKeuze.bench2 = e.target.value; tekenPrestaties(); }
 else if(c === 'gbench'){ prestKeuze.gbench = e.target.value; tekenPrestaties(); }
 else if(c === 'periode'){ prestKeuze.periode = +e.target.value; prestKeuze.van = null; prestKeuze.tot = null; tekenPrestaties(); }
 else if(c === 'modus'){ prestKeuze.modus = e.target.value; tekenPrestaties(); }
 else if(c === 'basis'){ prestKeuze.basis = e.target.value; tekenPrestaties(); }
 else if(c === 'vergelijking'){ prestKeuze.vergelijking = e.target.value; tekenPrestaties(); }
 else if(c === 'ylog'){ prestKeuze.ylog = e.target.value === 'log'; tekenPrestaties(); }
});
document.getElementById('page-prestaties').addEventListener('input', e => {
 if(!marktdata) return;
 const c = e.target.dataset.ctl; if(c !== 'van' && c !== 'tot') return;
 const blok = e.target.closest('.chart-controls') || document;
 const len = marktdata.dates.length;
 let v = +blok.querySelector('[data-ctl="van"]').value;
 let t = +blok.querySelector('[data-ctl="tot"]').value;
 if(c === 'van' && v >= t) v = Math.max(0, t-1);
 if(c === 'tot' && t <= v) t = Math.min(len-1, v+1);
 prestKeuze.van = v; prestKeuze.tot = t; prestKeuze.periode = -1;
 tekenPrestaties();
});
$('#prest-ms-knop').onclick = () => { const p=$('#prest-ms-paneel'); p.classList.toggle('verborgen'); $('#prest-ms-knop').setAttribute('aria-expanded', p.classList.contains('verborgen')?'false':'true'); };
$('#prest-ms-zoek').oninput = () => vulPrestMultiselect();
$('#prest-ms-alles').onclick = () => { if(!prestKeuze.toon) prestKeuze.toon = new Set(); marktdata.symbols.forEach(s => prestKeuze.toon.add(s)); tekenPrestaties(); };
$('#prest-ms-niets').onclick = () => { prestKeuze.toon = new Set(); tekenPrestaties(); };
$('#prest-ms-lijst').onchange = e => { const s = e.target.dataset.sym; if(!s) return; if(!prestKeuze.toon) prestKeuze.toon = new Set(); if(e.target.checked) prestKeuze.toon.add(s); else prestKeuze.toon.delete(s); tekenPrestaties(); };
$('#prest-tabel').onclick = e => { const k = e.target.dataset.pk; if(!k) return; if(prestSortering.key === k) prestSortering.asc = !prestSortering.asc; else { prestSortering.key = k; prestSortering.asc = false; } $('#prest-tabel').innerHTML = prestatieTabel(prestKeuze.bench1); };
$('#prest-charts').onclick = e => { if(e.target.closest('[data-wis]')){ zetBelicht([]); return; } const b = e.target.closest('button[data-leg]'); if(!b) return; wisselBelicht(b.dataset.leg); };
$('#prest-groep-charts').onclick = e => { if(e.target.closest('[data-wis]')){ zetBelicht([]); return; } const b = e.target.closest('button[data-leg]'); if(!b) return; wisselBelicht(b.dataset.leg); };
$('#prest-symbolen').onchange = e => {
 const s = e.target.dataset.sym, veld = e.target.dataset.veld;
 if(!s || !veld || !marktdata) return;
 marktdata.meta = marktdata.meta || {};
 marktdata.meta[s] = marktdata.meta[s] || {};
 marktdata.meta[s][veld] = e.target.value;
 bewaarMarktdata();
 tekenPrestaties();
};
$('#prest-groepen').onclick = e => {
 const b = e.target.closest('button[data-groep]'); if(!b) return;
 const g = b.dataset.groep;
 if(!prestKeuze.groepen) prestKeuze.groepen = new Set();
 if(prestKeuze.groepen.has(g)) prestKeuze.groepen.delete(g); else prestKeuze.groepen.add(g);
 tekenGroepen();
};


/* ---- Portfolio ---- */
const PORT_KOLOMMEN = [
 {k:'naam', t:'Ticker'}, {k:'volledigeNaam', t:'Naam'}, {k:'beurs', t:'Beurs'}, {k:'type', t:'Type'},
 {k:'n', t:'Aantal'}, {k:'gemiddeldePrijs', t:'Gem. aankoopprijs'}, {k:'koers', t:'Laatste koers'},
 {k:'waarde', t:'Waarde'}, {k:'papierWinst', t:'Papier W/V'}, {k:'winst', t:'Gerealiseerd'},
 {k:'div', t:'Dividend'}, {k:'risico', t:'Risico'}, {k:'notitie', t:'Eigen notitie'}
];
RENDERERS.portfolio = function renderPortfolio(){
 const weergave = $('#port-weergave').value;
 const q = ($('#port-zoek').value || '').toLowerCase();
 const gefilterd = regels.filter(r => {
  if(weergave === 'eigen') return isEigen(r);
  if(weergave === 'demo_all') return r.rekening === 'Demo';
  if(weergave === 'echt') return r.rekening === 'Echt';
  return true;
 });
 const st = berekenPortefeuille(gefilterd);
 let rijen = Object.values(st.posities).filter(x => x.n > 1e-9 || x.winst !== 0 || x.div !== 0);
 if(q) rijen = rijen.filter(x => [x.naam, x.volledigeNaam, x.beurs, x.type].join(' ').toLowerCase().includes(q));
 const key = portSortering.key, asc = portSortering.asc;
 rijen.sort((a,b) => {
  let va = a[key], vb = b[key];
  if(typeof va === 'string' || typeof vb === 'string'){ va = String(va||'').toLowerCase(); vb = String(vb||'').toLowerCase(); return va < vb ? (asc?-1:1) : va > vb ? (asc?1:-1) : 0; }
  va = Number(va||0); vb = Number(vb||0); return asc ? va-vb : vb-va;
 });
 const kop = PORT_KOLOMMEN.map(c => `<th class="sorteer${c.k===key?(asc?' asc':' desc'):''}" data-k="${c.k}">${c.t}</th>`).join('');
 const body = rijen.map(x => {
  const badge = x.eigen ? '<span class="badge eigen">Eigen budget</span>' : (x.rekening === 'Demo' ? '<span class="badge">Buiten budget</span>' : '<span class="badge">Echt</span>');
  const risico = x.risico ? `<span class="badge">${esc(x.risico)}/5</span>` : '<small>—</small>';
  return `<tr>
   <td><strong>${esc(x.naam)}</strong><br>${badge}</td>
   <td>${esc(x.volledigeNaam||'—')}<br><small>${esc(x.platform)} · ${esc(x.rekening)}</small></td>
   <td>${esc(x.beurs||'—')}</td>
   <td>${esc(x.type||'—')}</td>
   <td>${+x.n.toFixed(6)}</td>
   <td>${eur(x.gemiddeldePrijs)}</td>
   <td>${x.koers>0?eur(x.koers):'—'}</td>
   <td>${eur(x.waarde)}</td>
   <td>${kleur(x.papierWinst)}<br><small>${x.inleg>0?pct((x.papierWinst/x.inleg)*100):'0,0%'}</small></td>
   <td>${kleur(x.winst)}</td>
   <td>${eur(x.div)}</td>
   <td>${risico}</td>
   <td><small>${esc(x.notitie||'—')}</small></td>
  </tr>`;
 }).join('');
 $('#port-tabel').innerHTML = rijen.length
  ? `<table><thead><tr>${kop}</tr></thead><tbody>${body}</tbody></table>`
  : '<p class="u-zacht">Nog geen posities in deze selectie. Begin met een Koop.</p>';
 $('#port-samenvatting').innerHTML = rijen.length
  ? `<div class="uitlegkader u-mt12">Posities: <strong>${rijen.length}</strong> · Belegd: <strong>${eur(st.openInleg)}</strong> · Marktwaarde: <strong>${eur(st.marktWaarde)}</strong> · Papieren resultaat: <strong>${kleur(st.marktWaarde - st.openInleg)}</strong> · Gerealiseerd: <strong>${kleur(st.gerealiseerd)}</strong> · Dividend: <strong>${eur(st.dividend)}</strong></div>`
  : '';
};


/* ---- Transacties (dagboek, tips, koppelingen) ---- */
function vulInstrumentSelect(){
 const sel = $('#f_instrument');
 const huidig = sel.value;
 const opties = Object.values(instrumenten).sort((a,b) => a.ticker.localeCompare(b.ticker,'nl'))
  .map(i => `<option value="${esc(i.ticker)}">${esc(i.ticker)}${i.naam?' — '+esc(i.naam):''}</option>`).join('');
 sel.innerHTML = '<option value="">— kies of typ hieronder —</option>' + opties;
 if(instrumenten[huidig]) sel.value = huidig;
}
function vulNaamDatalist(){
 const namen = [...new Set([...Object.keys(BEKENDE_NAMEN), ...Object.keys(instrumenten), ...Object.values(berekenPortefeuille(regels).posities).map(x => x.naam)])];
 $('#namen').innerHTML = namen.filter(Boolean).map(n => `<option value="${esc(n)}">`).join('');
}
function renderLog(){
 const q = ($('#log-zoek').value || '').toLowerCase();
 const filter = $('#log-filter').value;
 const l = opTijd(regels).reverse()
  .filter(r => {
   if(filter === 'eigen' && !isEigen(r)) return false;
   if(filter === 'buiten' && !(r.rekening === 'Demo' && !isEigen(r))) return false;
   if(filter === 'echt' && r.rekening !== 'Echt') return false;
   return true;
  })
  .filter(r => {
   if(!q) return true;
   const verrijkt = {...r, volledigeNaam:volledigeNaam(r), instrumentNaam:(instrumenten[String(r.naam).toUpperCase()]?.naam)||''};
   return Object.values(verrijkt).join(' ').toLowerCase().includes(q);
  })
  .map(r => {
   const og = orderGegevens(r);
   const soortBadge = `<span class="badge ${r.soort.toLowerCase()}">${esc(r.soort)}</span>`;
   const rekening = r.rekening === 'Demo' ? (isEigen(r) ? '<span class="badge eigen">Eigen budget</span>' : '<span class="badge">Demo</span>') : '<span class="badge">Echt</span>';
   const naamCel = `<strong>${esc(r.naam)}</strong>${volledigeNaam(r)?'<br><small>'+esc(volledigeNaam(r))+'</small>':''}`;
   const typeCel = r.type || r.valuta ? `${esc(r.type||'—')}${r.valuta?'<br><small>'+esc(r.valuta)+'</small>':''}` : '—';
   const platformCel = r.platform ? esc(r.platform) : '—';
   const orderCel = r.order ? esc(r.order) : '—';
   const aantalCel = r.soort === 'Dividend' ? '—' : (og.n > 0 ? esc(r.aantal) : '—');
   const koersCel = og.stukPrijs > 0 ? eur(og.stukPrijs) : '—';
   const bedragCel = r.soort === 'Dividend' ? eur(getal(r.bedrag)) : (og.orderBedrag > 0 ? eur(og.orderBedrag) : '—');
   const kostenCel = og.c > 0 ? eur(og.c) : '—';
   const limietCel = (og.lim !== null && og.lim > 0) ? eur(og.lim) : '—';
   const doelen = [];
   if(r.soort === 'Koop'){
    if(og.wPct !== null) doelen.push(`<span class="badge niveau-b">winst +${pct(og.wPct,2)}</span>${og.winstKoers!==null?'<br><small>koers '+eur(og.winstKoers)+(og.winstDoelBedrag!==null?' · +'+eur(og.winstDoelBedrag):'')+'</small>':''}`);
    if(og.vPct !== null) doelen.push(`<span class="badge niveau-e">verlies -${pct(Math.abs(og.vPct),2)}</span>${og.verliesKoers!==null?'<br><small>stop '+eur(og.verliesKoers)+(og.verliesGrensBedrag!==null?' · -'+eur(og.verliesGrensBedrag):'')+'</small>':''}`);
   }
   const doelenCel = doelen.length ? doelen.join('<br>') : '—';
   const checkCel = checklistBadge(r);
   const hypoTxt = r.hypothese || '';
   const planTxt = r.plan || '';
   const redenTxt = r.reden || '';
   const leerdoelCel = r.leerdoel || r.houdperiode ? `${r.leerdoel?esc(r.leerdoel):'—'}${r.houdperiode?'<br><small>'+esc(r.houdperiode)+'</small>':''}` : '—';
   const ev = [];
   if(r.soort === 'Verkoop'){
    if(r.evalHypothese) ev.push('Hypothese: <strong>'+esc(r.evalHypothese)+'</strong>');
    if(r.evalPlan) ev.push('Plan: <strong>'+esc(r.evalPlan)+'</strong>');
    if(r.evalGeluk) ev.push('Geluk: <strong>'+esc(r.evalGeluk)+'</strong>');
    if(r.evalLes) ev.push('Les: '+esc(r.evalLes));
    if(r.terugblik) ev.push(esc(r.terugblik));
   } else if(r.tekst){ ev.push(esc(r.tekst)); }
   if(r.bron) ev.push('<small>Bron: '+esc(r.bron)+'</small>');
   const evalHtml = ev.length ? ev.join('<br>') : '—';
   const evalTxt = [r.evalHypothese && 'Hypothese: '+r.evalHypothese, r.evalPlan && 'Plan: '+r.evalPlan, r.evalGeluk && 'Geluk: '+r.evalGeluk, r.evalLes && 'Les: '+r.evalLes, r.terugblik, r.tekst, r.bron && 'Bron: '+r.bron].filter(Boolean).join(' | ');
   const txt = (plain, html) => `<td class="txt" title="${esc(plain)}"><div class="clamp">${html}</div></td>`;
   return `<tr>
    <td class="num">${esc(datumKort(r.datum))}</td>
    <td>${soortBadge}</td>
    <td>${naamCel}</td>
    <td>${typeCel}</td>
    <td>${platformCel}</td>
    <td>${rekening}</td>
    <td>${orderCel}</td>
    <td class="num">${aantalCel}</td>
    <td class="num">${koersCel}</td>
    <td class="num">${bedragCel}</td>
    <td class="num">${kostenCel}</td>
    <td class="num">${limietCel}</td>
    <td>${doelenCel}</td>
    <td>${checkCel}</td>
    <td>${leerdoelCel}</td>
    ${txt(hypoTxt, hypoTxt ? esc(hypoTxt) : '—')}
    ${txt(planTxt, planTxt ? esc(planTxt) : '—')}
    ${txt(redenTxt, redenTxt ? esc(redenTxt) : '—')}
    ${txt(evalTxt, evalHtml)}
    <td class="acties"><button class="klein" data-w="${r.id}">Wijzig</button><br><button class="klein" data-d="${r.id}">Wis</button></td>
   </tr>`;
  }).join('');
 $('#log-tabel').innerHTML = l
  ? `<table class="log-tabel"><thead><tr><th>Wanneer</th><th>Soort</th><th>Naam</th><th>Type</th><th>Platform</th><th>Rekening</th><th>Ordertype</th><th>Aantal</th><th>Koers</th><th>Bedrag</th><th>Kosten</th><th>Limiet</th><th>Doelen</th><th>Checklist</th><th>Leerdoel</th><th class="txt">Hypothese</th><th class="txt">Plan</th><th class="txt">Reden</th><th class="txt">Evaluatie</th><th></th></tr></thead><tbody>${l}</tbody></table>`
  : '<p class="u-zacht">Geen regels in deze selectie.</p>';
}
function renderTips(){
 const q = ($('#tzoek').value || '').toLowerCase();
 $('#tips-lijst').innerHTML = tips
  .filter(t => (t.bij+' '+t.tekst+' '+(t.bron||'')).toLowerCase().includes(q))
  .sort((a,b) => a.bij.localeCompare(b.bij,'nl'))
  .map(t => `<li><b>${esc(t.bij)}:</b> ${esc(t.tekst)} <small>${esc(t.bron||'')}</small> <button type="button" class="klein" data-t="${esc(t.id)}">Wis</button></li>`).join('') || '<li>Nog geen tips.</li>';
}
RENDERERS.transacties = function(){
 vulInstrumentSelect();
 vulNaamDatalist();
 renderLog();
 renderTips();
};

/* ---- Instrumenten ---- */
function instTypeToggle(){
 const t = $('#inst-type').value;
 $('#inst-etf').hidden = t !== 'ETF';
 $('#inst-aandeel').hidden = t !== 'Aandeel';
}
function vulInstForm(i){
 const f = $('#inst-form');
 if(!f) return;
 for(const k of ['ticker','naam','beurs','valuta','type','isin','risico','houdperiode','dividendbeleid','replicatie','beheerstijl','ucits','ter','trackingDifference','aum','sector','land','dividendhistorie','notities','bronnen']){
  if(f[k]) f[k].value = i[k] || '';
 }
 $('#inst-verwijder').hidden = !i.ticker;
 $('#inst-kop').textContent = i.ticker ? ('Profiel: '+i.ticker) : 'Instrumentprofiel';
 instTypeToggle();
}
function leegInstForm(){ instKies=''; vulInstForm({}); $('#inst-kop').textContent='Nieuw instrumentprofiel'; }
RENDERERS.instrumenten = function renderInstrumenten(){
 // type-opties
 if(!$$('#inst-type option').length){
  $('#inst-type').innerHTML = '<option value="">— kies —</option>' + Object.keys(TYPES).map(t => `<option>${t}</option>`).join('');
 }
 // lijst
 const q = ($('#inst-zoek').value || '').toLowerCase();
 const posities = berekenPortefeuille(regels).posities;
 const bezet = new Set(Object.values(posities).filter(x => x.n > 1e-9).map(x => String(x.naam).toUpperCase()));
 const lijst = Object.values(instrumenten)
  .filter(i => !q || [i.ticker,i.naam,i.beurs,i.type,i.sector].join(' ').toLowerCase().includes(q))
  .sort((a,b) => a.ticker.localeCompare(b.ticker,'nl'));
 $('#inst-lijst').innerHTML = lijst.length
  ? '<table><thead><tr><th>Ticker</th><th>Naam</th><th>Beurs</th><th>Type</th><th>Valuta</th><th>Risico</th><th>Houdperiode</th><th></th></tr></thead><tbody>'+lijst.map(i => {
    const inPort = bezet.has(i.ticker);
    return `<tr><td><strong>${esc(i.ticker)}</strong>${inPort?' <span class="badge eigen">in portefeuille</span>':''}</td><td>${esc(i.naam||'—')}</td><td>${esc(i.beurs||'—')}</td><td>${esc(i.type||'—')}</td><td>${esc(i.valuta||'—')}</td><td>${esc(i.risico||'—')}</td><td>${esc(i.houdperiode||'—')}</td><td><button class="klein" data-inst="${esc(i.ticker)}">Bewerken</button></td></tr>`;
   }).join('')+'</tbody></table>'
  : '<p class="u-zacht">Nog geen instrumenten. Voeg ze toe of leg eerst een transactie vast.</p>';
 // formulier bijwerken indien een keuze aanwezig
 if(instKies && instrumenten[instKies]) vulInstForm(instrumenten[instKies]);
 else if(!instKies) instTypeToggle();
};


/* ---- Platformen ---- */
function ptoon(){
 const w = platformen[$('#pkies').value] || [];
 $('#pvelden').innerHTML = PV.map((t,i) => `<label class="breed">${t}<textarea rows="2">${esc(w[i]||'')}</textarea></label>`).join('');
}
function plijst(kies){
 if(!Object.keys(platformen).length) platformen = JSON.parse(JSON.stringify(DEFAULT_PLATFORM));
 const o = Object.keys(platformen).map(n => `<option>${esc(n)}</option>`).join('');
 const fp = $('#f select[name="platform"]');
 const h = fp ? fp.value : '';
 $('#pkies').innerHTML = o;
 if(fp){ fp.innerHTML = o; if(platformen[h]) fp.value = h; }
 $('#pkies').value = (kies && platformen[kies]) ? kies : Object.keys(platformen)[0];
 ptoon();
}
RENDERERS.platformen = function(){
 plijst($('#pkies').value);
};

/* ---- Instellingen ---- */
RENDERERS.instellingen = function renderInstellingen(){
 $('#i_eigen').value = String(instellingen.eigenBudget).replace('.', ',');
 $('#i_platform').value = String(instellingen.platformSaldo).replace('.', ',');
 const namen = Object.keys(platformen).length ? Object.keys(platformen) : ['Trading 212'];
 $('#i_broker').innerHTML = namen.map(n => `<option>${esc(n)}</option>`).join('');
 if(namen.includes(instellingen.standaardBroker)) $('#i_broker').value = instellingen.standaardBroker;
 $('#i_valuta').value = instellingen.standaardValuta || 'EUR';
 let gebruik = 0;
 for(const k of [SLEUTEL, K_BUDGET, K_PLATFORMEN, K_TIPS, K_INSTRUMENTEN, K_MARKTDATA]){
  try { const v = localStorage.getItem(k); if(v) gebruik += v.length; } catch(e){}
 }
 $('#app-info').innerHTML = `
  <tr><th>Versie</th><td>${esc(APP_VERSIE)}</td></tr>
  <tr><th>Opslagsleutels</th><td><code>${esc(SLEUTEL)}</code>, <code>${esc(K_BUDGET)}</code>, <code>${esc(K_PLATFORMEN)}</code>, <code>${esc(K_TIPS)}</code>, <code>${esc(K_INSTRUMENTEN)}</code>, <code>${esc(K_MARKTDATA)}</code></td></tr>
  <tr><th>Opslaggebruik</th><td>${(gebruik/1024).toFixed(1)} kB van je browseropslag</td></tr>
  <tr><th>Regels</th><td>${regels.length}</td></tr>
  <tr><th>Instrumenten</th><td>${Object.keys(instrumenten).length}</td></tr>
  <tr><th>Platformen</th><td>${Object.keys(platformen).length}</td></tr>
  <tr><th>Tips</th><td>${tips.length}</td></tr>
  <tr><th>Koersdata (prestaties)</th><td>${marktdata ? (marktdata.symbols.length + ' symbolen · ' + marktdata.dates.length + ' datums') : '—'}</td></tr>`;
 $('#versies').innerHTML = '<table><thead><tr><th>Versie</th><th>Omschrijving</th></tr></thead><tbody>'
  +'<tr><td><strong>v6.3</strong></td><td>Leeromgeving + dagboek + kennisbank + broker-naslagwerk. Sidebar-navigatie, dashboard, portfolio met sortering, instrumentbibliotheek, Trading 212-kennisbank, leercentrum met niveaus, instellingenpagina. Volledig backwards compatible met v6.2.</td></tr>'
  +'<tr><td>v6.2</td><td>Logboek met oefenbudget, tips, begrippen, platformen en JSON/CSV-export.</td></tr>'
  +'</tbody></table>';
};

/* ---- Leercentrum ---- */
let lcCat = '';
function tekenRisico(k){
 $('#lc-risico').innerHTML = '<table><thead><tr><th>Product</th><th>Risico</th><th>Schommeling</th></tr></thead><tbody>'
  + [...RISICO].sort((a,b) => a[k]-b[k]).map(r => `<tr><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')
  + '</tbody></table>';
}
function renderLeercentrum(){
 if($('#lc-categorieen').dataset.gebouwd !== '1'){
  $('#lc-categorieen').innerHTML = ['', ...CATS].map(c => `<button data-cat="${esc(c)}"${c===''?' class="active"':''}>${c===''?'Alle categorieën':esc(c)}</button>`).join('');
  $('#lc-categorieen').dataset.gebouwd = '1';
 }
 const q = ($('#lc-zoek').value || '').toLowerCase();
 const niveau = $('#lc-niveau').value;
 const lijst = BEGRIPPEN.filter(b => (!lcCat || b.c === lcCat) && (!niveau || b.n === niveau) && (!q || (b.t + ' ' + b.u).toLowerCase().includes(q)))
  .sort((a,b) => a.t.localeCompare(b.t,'nl'));
 $('#lc-teller').textContent = `${lijst.length} begrip(pen) getoond`;
 $('#lc-kaarten').innerHTML = lijst.length ? lijst.map(b => {
  const nb = b.n === 'Beginner' ? 'niveau-b' : b.n === 'Gevorderd' ? 'niveau-g' : 'niveau-e';
  return `<div class="know"><h4>${esc(b.t)}</h4><p>${esc(b.u)}</p><div class="meta"><span class="badge">${esc(b.c)}</span><span class="badge ${nb}">${esc(b.n)}</span></div></div>`;
 }).join('') : '<p class="u-zacht">Niets gevonden. Pas je zoekterm of filter aan.</p>';
 tekenRisico(1);
}
RENDERERS.leercentrum = renderLeercentrum;

/* ---- Trading 212 kennisbank ---- */
let kbActief = KB[0].id;
function renderKB(){
 if($('#kb-tabs').dataset.gebouwd !== '1'){
  $('#kb-tabs').innerHTML = KB.map(k => `<button data-kb="${esc(k.id)}">${esc(k.titel)}</button>`).join('');
  $('#kb-inhoud').innerHTML = KB.map(k => `<div class="card kb-pagina" id="kb-${esc(k.id)}">${k.html}</div>`).join('');
  $('#kb-tabs').dataset.gebouwd = '1';
 }
 $$('#kb-tabs button').forEach(b => b.classList.toggle('active', b.dataset.kb === kbActief));
 $$('.kb-pagina').forEach(p => p.classList.toggle('active', p.id === 'kb-'+kbActief));
}
RENDERERS.trading212 = renderKB;

/* ---- Formulier ---- */
const FORM = document.getElementById('f');
// Robuuste veldtoegang: browsers ondersteunen form.<naam> native (legacy named
// access). Deze shim zorgt dat FORM.<naam> ook werkt waar dat ontbreekt
// (bijv. in testomgevingen), zonder de rest van de code te wijzigen.
if(typeof FORM.soort === 'undefined'){
 for(let i = 0; i < FORM.elements.length; i++){
  const el = FORM.elements[i];
  if(el.name && !(el.name in FORM)){
   const nm = el.name;
   Object.defineProperty(FORM, nm, {get(){ return FORM.elements.namedItem(nm); }, configurable:true});
  }
 }
}
function uitlegType(){ $('#tiptekst').textContent = TYPES[FORM.type.value] || 'Kies een type om de kenmerken te zien.'; }
function velden(){
 const s = FORM.soort.value;
 $$('[data-v]').forEach(e => e.hidden = !e.dataset.v.split(' ').includes(s));
 $('#lbl-eigen-budget').hidden = FORM.rekening.value !== 'Demo';
 $('#uitleg').textContent = UITLEG[s] || '';
 $('#ftips').innerHTML = tips.filter(t => t.bij === s).map(t => `<li>${esc(t.tekst)}</li>`).join('');
 uitlegType();
 updateLiveCheck();
}
function updateLiveCheck(){
 const box = $('#live-check');
 const s = FORM.soort.value;
 if(s !== 'Koop' && s !== 'Verkoop'){ box.innerHTML = ''; return; }
 const r = Object.fromEntries(new FormData(FORM));
 const og = orderGegevens(r);
 const eigen = FORM.rekening.value === 'Demo' && FORM.eigenBudget.checked;
 const valuta = FORM.valuta.value;
 const regelsCheck = [];
 if(og.orderBedrag > 0){
  const weging = instellingen.eigenBudget > 0 ? (og.totaal/instellingen.eigenBudget)*100 : 0;
  regelsCheck.push(`Orderwaarde: <strong>${eur(og.orderBedrag)}</strong> (prijs 1 volledig stuk: <strong>${eur(og.stukPrijs)}</strong>)${og.c>0?` · incl. ${eur(og.c)} kosten = <strong>${eur(og.totaal)}</strong>`:''}${eigen?` — <strong>${pct(weging)}</strong> van je ${eur(instellingen.eigenBudget)} oefenbudget.`:''}`);
  if(og.lim !== null && og.lim > 0) regelsCheck.push(`Ingestelde prijslimiet: <strong>${eur(og.lim)}</strong> per stuk (orderwaarde op limiet: <strong>${eur(og.n*og.lim)}</strong>).`);
  if(s === 'Koop'){
   const planDelen = [];
   if(og.wPct !== null && og.winstDoelBedrag !== null) planDelen.push(`Winstdoel <strong>+${pct(og.wPct,2)}</strong> ≈ <strong class="plus">+${eur(og.winstDoelBedrag)}</strong> (koersdoel ca. ${eur(og.winstKoers)})`);
   if(og.vPct !== null && og.verliesGrensBedrag !== null) planDelen.push(`Verliesgrens <strong>-${pct(Math.abs(og.vPct),2)}</strong> ≈ <strong class="min">-${eur(og.verliesGrensBedrag)}</strong> (ondergrens ca. ${eur(og.verliesKoers)})`);
   if(planDelen.length) regelsCheck.push(`Planberekening op ${eur(og.orderBedrag)}: ${planDelen.join(' · ')}.`);
   else regelsCheck.push(`Tip: vul bij <em>Winstdoel (%)</em> en <em>Verliesgrens (%)</em> je exit-percentages in zodat je direct het bedrag in euro\u2019s ziet.`);
   // Risico-check: concentratie/spreiding na deze aankoop (maakt het checklistpunt 'risico' concreet).
   const tk = String(r.naam || '').toUpperCase();
   if(tk){
    const pos = Object.values(berekenPortefeuille(regels).posities);
    let totaal = 0, bestaand = 0;
    for(const x of pos){ const w = x.n * x.koers; totaal += w; if(x.naam === tk) bestaand += w; }
    if(totaal > 0){
     const nieuw = totaal + og.orderBedrag;
     const aandeel = nieuw > 0 ? ((bestaand + og.orderBedrag) / nieuw) * 100 : 0;
     regelsCheck.push(`Concentratie-check (risico): na deze aankoop is <strong>${esc(tk)}</strong> ongeveer <strong>${pct(aandeel,0)}</strong> van je belegde waarde.${aandeel > 40 ? ' <strong>Let op concentratierisico</strong> — spreid over meerdere instrumenten.' : ''}`);
    }
   }
  }
  if(og.orderBedrag < 1) regelsCheck.push(`Let op: bij Trading 212 Invest is de minimale handelswaarde voor aandelen en ETF\u2019s <strong>€ 1,00</strong>.`);
  if(eigen && s === 'Koop' && og.totaal > instellingen.eigenBudget) regelsCheck.push(`Waarschuwing: deze enkele order (${eur(og.totaal)}) is al groter dan je volledige eigen oefenbudget (${eur(instellingen.eigenBudget)}).`);
 }
 if(valuta !== 'EUR'){
  const fx = og.orderBedrag * 0.0015;
  regelsCheck.push(`Valuta-check (${esc(valuta)}): Trading 212 rekent bij Invest tot <strong>0,15% FX-kosten</strong>${og.orderBedrag>0?` (ca. ${eur(fx)} op deze order)`:''}, tenzij je vooraf valuta wisselde via multivaluta.`);
 }
 if(FORM.type.value === 'CFD') regelsCheck.push(`Let op: je hebt <strong>CFD</strong> gekozen. Dit is een risicovol hefboomproduct en hoort niet bij de Invest-rekening.`);
 box.innerHTML = regelsCheck.length ? `<div class="waarschuwing">${regelsCheck.join('<br>')}</div>` : '';
}
let bewerk = null;
function leeg(){
 FORM.reset();
 bewerk = null;
 FORM.datum.value = nu();
 FORM.eigenBudget.checked = true;
 FORM.instrument.value = '';
 $('#form-kop').textContent = 'Nieuwe regel';
 velden();
}


function vulBekendeNaam(){
 const tk = FORM.naam.value.trim().toUpperCase();
 const i = instrumenten[tk];
 if(i){
  if(i.naam && !FORM.volledigeNaam.value) FORM.volledigeNaam.value = i.naam;
  if(i.beurs && !FORM.beurs.value) FORM.beurs.value = i.beurs;
  if(i.type && !FORM.type.value) FORM.type.value = i.type;
  if(i.valuta) FORM.valuta.value = i.valuta;
 }
 const match = regels.find(x => x.naam === tk);
 if(match){
  if(match.type && !FORM.type.value) FORM.type.value = match.type;
  if(match.beurs && !FORM.beurs.value) FORM.beurs.value = match.beurs;
  if(match.volledigeNaam && !FORM.volledigeNaam.value) FORM.volledigeNaam.value = match.volledigeNaam;
 }
 if(BEKENDE_NAMEN[tk] && !FORM.volledigeNaam.value) FORM.volledigeNaam.value = BEKENDE_NAMEN[tk];
 uitlegType(); updateLiveCheck();
}
FORM.onsubmit = e => {
 e.preventDefault();
 const r = Object.fromEntries(new FormData(FORM));
 const gekozenInst = String(r.instrument || '').toUpperCase();
 delete r.instrument;
 r.naam = String(r.naam || '').trim().toUpperCase();
 if(!r.naam && gekozenInst) r.naam = gekozenInst;
 if(r.beurs) r.beurs = r.beurs.trim().toUpperCase();
 // Splits eventueel een beurs-code tussen haakjes van de ticker ("NVD (XETR)" -> "NVD" + beurs).
 const st = splitsTicker(r.naam, r.beurs);
 r.naam = st.naam || r.naam;
 if(st.beurs) r.beurs = st.beurs;
 r.instrumentId = gekozenInst ? (splitsTicker(gekozenInst, '').naam || r.naam) : r.naam;
 if(r.volledigeNaam) r.volledigeNaam = r.volledigeNaam.trim();
 r.eigenBudget = FORM.rekening.value === 'Demo' && FORM.eigenBudget.checked;
 $$('[data-v]').forEach(el => { if(el.hidden) el.querySelectorAll('input,textarea,select').forEach(inp => { if(inp.name) r[inp.name] = ''; }); });
 // Checklist (alleen zinvol bij Koop) → compacte string "hypothese,exitplan,..."
 r.checks = CHECKLIST.map(x => r['chk_' + x[0]] ? x[0] : '').filter(Boolean).join(',');
 CHECKLIST.forEach(x => delete r['chk_' + x[0]]);
 const nodig = {Koop:['aantal','koers'],Verkoop:['aantal','koers'],Dividend:['bedrag'],Koers:['koers'],Gebeurtenis:[]}[r.soort];
 if(r.soort !== 'Gebeurtenis' && !r.naam) return meld('Vul de ticker / naam van het aandeel of de ETF in.');
 if(nodig.some(v => !(getal(r[v]) > 0)) || !(getal(r.kosten) >= 0)) return meld('Vul een geldig getal in bij aantal, koers, bedrag en kosten.');
 if(r.soort === 'Verkoop'){
  const bezit = regels.filter(x => sleutelVan(x) === sleutelVan(r) && x.id !== bewerk && x.datum <= r.datum)
   .reduce((s,x) => s + (x.soort === 'Koop' ? getal(x.aantal) : x.soort === 'Verkoop' ? -getal(x.aantal) : 0), 0);
  if(getal(r.aantal) > bezit + 1e-9) return meld('Je verkoopt meer dan je op dat moment in dit (sub)account volgens het logboek hebt.');
 }
 r.id = bewerk || String(Date.now());
 regels = regels.filter(x => x.id !== r.id).concat(r);
 const tk = r.naam;
 if(tk && !instrumenten[tk]){
  instrumenten[tk] = normaliseerInstrument({ticker:tk, naam:r.volledigeNaam || BEKENDE_NAMEN[tk] || '', beurs:r.beurs || '', valuta:r.valuta || 'EUR', type:r.type || ''});
  bewaarInstrumenten();
 }
 meld('Opgeslagen.');
 leeg();
 bewaarRegels();
 vulNaamDatalist();
 vulInstrumentSelect();
 renderLog();
};
FORM.instrument.onchange = () => {
 const tk = FORM.instrument.value;
 if(!tk) return;
 const i = instrumenten[tk];
 if(!i) return;
 FORM.naam.value = i.ticker;
 if(i.naam) FORM.volledigeNaam.value = i.naam;
 if(i.beurs) FORM.beurs.value = i.beurs;
 if(i.type) FORM.type.value = i.type;
 if(i.valuta) FORM.valuta.value = i.valuta;
 uitlegType(); updateLiveCheck();
};
FORM.naam.onchange = vulBekendeNaam;
FORM.naam.oninput = () => { const tk = FORM.naam.value.trim().toUpperCase(); const i = instrumenten[tk]; if(i && i.naam && !FORM.volledigeNaam.value) FORM.volledigeNaam.value = i.naam; else if(BEKENDE_NAMEN[tk] && !FORM.volledigeNaam.value) FORM.volledigeNaam.value = BEKENDE_NAMEN[tk]; };
$('#log-tabel').onclick = e => {
 const ds = e.target.dataset || {};
 if(ds.d){
  if(e.target.textContent === 'Wis'){ e.target.textContent = 'Zeker?'; return; }
  regels = regels.filter(r => r.id !== ds.d); bewaarRegels(); renderLog();
 }
 if(ds.w){
  const r = regels.find(x => x.id === ds.w);
  if(!r) return;
  leeg(); bewerk = ds.w;
  for(const k of ['soort','datum','naam','volledigeNaam','beurs','type','platform','rekening','valuta','order','aantal','koers','kosten','bedrag','limietPrijs','winstPct','verliesPct','houdperiode','leerdoel','hypothese','reden','plan','terugblik','tekst','bron','evalHypothese','evalPlan','evalGeluk','evalLes']){
   if(FORM[k]) FORM[k].value = (r[k] === undefined ? '' : r[k]);
  }
  const chkSet = new Set(String(r.checks || '').split(',').filter(Boolean));
  CHECKLIST.forEach(x => { const el = FORM.elements.namedItem('chk_' + x[0]); if(el) el.checked = chkSet.has(x[0]); });
  FORM.instrument.value = (r.instrumentId && instrumenten[r.instrumentId]) ? r.instrumentId : (instrumenten[r.naam] ? r.naam : '');
  if(!FORM.volledigeNaam.value && r.naam) FORM.volledigeNaam.value = BEKENDE_NAMEN[String(r.naam).toUpperCase()] || '';
  FORM.eigenBudget.checked = isEigen(r);
  $('#form-kop').textContent = 'Regel wijzigen';
  velden();
  FORM.scrollIntoView({behavior:'smooth'});
 }
};
FORM.soort.onchange = velden;
FORM.rekening.onchange = velden;
FORM.type.onchange = () => { uitlegType(); updateLiveCheck(); };
FORM.valuta.onchange = updateLiveCheck;
FORM.eigenBudget.onchange = updateLiveCheck;
['aantal','koers','kosten','winstPct','verliesPct','limietPrijs'].forEach(n => { FORM[n].oninput = updateLiveCheck; });
$('#stop').onclick = leeg;
$('#log-zoek').oninput = renderLog;
$('#log-filter').onchange = renderLog;
$('#port-zoek').oninput = () => renderPortfolio();
$('#port-weergave').onchange = () => renderPortfolio();
$('#port-tabel').onclick = e => { const k = e.target.dataset.k; if(!k) return; if(portSortering.key === k) portSortering.asc = !portSortering.asc; else { portSortering.key = k; portSortering.asc = true; } renderPortfolio(); };
$('#tzoek').oninput = renderTips;
$('#tbij_opslaan').onclick = () => { const tekst = $('#ttekst').value.trim(); if(!tekst) return meld('Typ eerst een tip.'); tips.push({id:'t'+Date.now(), bij:$('#tbij').value, tekst, bron:$('#tbron').value.trim()}); $('#ttekst').value = $('#tbron').value = ''; bewaarTips(); renderTips(); meld('Tip opgeslagen.'); };
$('#tips-lijst').onclick = e => { const id = e.target.dataset.t; if(!id) return; if(e.target.textContent === 'Wis'){ e.target.textContent = 'Zeker?'; return; } tips = tips.filter(t => t.id !== id); bewaarTips(); renderTips(); };
FORM.type.onchange = () => { uitlegType(); updateLiveCheck(); };


/* ---- Instrumentformulier ---- */
const INSTFORM = document.getElementById('inst-form');
// Robuuste veldtoegang (zie de shim bij het transactieformulier).
if(typeof INSTFORM.ticker === 'undefined'){
 for(let i = 0; i < INSTFORM.elements.length; i++){
  const el = INSTFORM.elements[i];
  if(el.name && !(el.name in INSTFORM)){
   const nm = el.name;
   Object.defineProperty(INSTFORM, nm, {get(){ return INSTFORM.elements.namedItem(nm); }, configurable:true});
  }
 }
}
INSTFORM.onsubmit = e => {
 e.preventDefault();
 const o = Object.fromEntries(new FormData(INSTFORM));
 const st = splitsTicker(o.ticker, o.beurs);
 o.ticker = st.naam;
 if(st.beurs) o.beurs = st.beurs;
 if(!o.ticker) return meld('Vul een ticker in.');
 const oud = instKies;
 const bestond = !!instrumenten[o.ticker];
 instrumenten[o.ticker] = normaliseerInstrument(o);
 let hernoemd = false;
 if(oud && oud !== o.ticker){ // ticker gewijzigd: oude profiel opruimen (geen duplicaat maken)
  delete instrumenten[oud];
  hernoemd = true;
  regels.forEach(r => { if(r.instrumentId === oud) r.instrumentId = o.ticker; });
  bewaarRegels();
 }
 bewaarInstrumenten();
 instKies = o.ticker;
 meld('Instrumentprofiel ' + (hernoemd ? ('hernoemd van ' + oud + ' naar ' + o.ticker) : (bestond ? 'bijgewerkt' : 'opgeslagen')) + '.');
 renderInstrumenten();
 vulInstrumentSelect();
 vulNaamDatalist();
 renderLog();
};
$('#inst-type').onchange = instTypeToggle;
$('#inst-nieuw').onclick = () => { leegInstForm(); INSTFORM.scrollIntoView({behavior:'smooth'}); };
$('#inst-wis').onclick = leegInstForm;
$('#inst-verwijder').onclick = () => {
 if(!instKies || !instrumenten[instKies]) return;
 if(!confirm('Profiel '+instKies+' verwijderen? Transacties blijven bestaan.')) return;
 delete instrumenten[instKies]; bewaarInstrumenten(); meld('Profiel verwijderd.'); leegInstForm(); renderInstrumenten();
};
$('#inst-zoek').oninput = () => renderInstrumenten();
$('#inst-lijst').onclick = e => { const tk = e.target.dataset.inst; if(!tk) return; instKies = tk; renderInstrumenten(); INSTFORM.scrollIntoView({behavior:'smooth'}); };

/* ---- Platformformulier ---- */
$('#pkies').onchange = ptoon;
$('#pbewaar').onclick = () => { platformen[$('#pkies').value] = [...$('#pvelden').querySelectorAll('textarea')].map(t => t.value); bewaarPlatformen(); meld('Platform opgeslagen.'); plijst($('#pkies').value); };
$('#pnieuw').onclick = e => {
 const b = e.target;
 if(!$('#pnaam')){ b.insertAdjacentHTML('beforebegin', '<input class="u-wauto" id="pnaam" placeholder="Naam, dan weer op Nieuw platform">'); return; }
 const n = $('#pnaam').value.trim();
 if(n && !platformen[n]){ platformen[n] = []; bewaarPlatformen(); plijst(n); }
 $('#pnaam').remove();
};

/* ---- Instellingen ---- */
$('#i_opslaan').onclick = () => {
 const e = getal($('#i_eigen').value), p = getal($('#i_platform').value);
 if(!(e > 0) || !(p >= 0)) return meld('Vul een geldig positief bedrag in bij eigen oefenbudget.');
 instellingen.eigenBudget = e;
 instellingen.platformSaldo = p;
 instellingen.standaardBroker = $('#i_broker').value;
 instellingen.standaardValuta = $('#i_valuta').value;
 bewaarInstellingen();
 meld('Instellingen opgeslagen.');
};
$('#wis-opslag').onclick = () => {
 if(!confirm('Alle lokaal opgeslagen gegevens wissen (regels, instrumenten, platformen, tips en instellingen)? Dit kan niet ongedaan worden gemaakt.')) return;
 for(const k of [SLEUTEL, K_BUDGET, K_PLATFORMEN, K_TIPS, K_INSTRUMENTEN, K_MARKTDATA]){ try { localStorage.removeItem(k); } catch(err){} }
 regels = [];
 instrumenten = {};
 platformen = JSON.parse(JSON.stringify(DEFAULT_PLATFORM));
 tips = [];
 instellingen = {eigenBudget:10, platformSaldo:5000, standaardBroker:'Trading 212', standaardValuta:'EUR'};
 plijst();
 const st = $('#wis-status');
 if(st) st.innerHTML = '<div class="uitlegkader">Alle lokaal opgeslagen gegevens zijn gewist.</div>';
 meld('LocalStorage gewist.');
 navigeer(actievePagina);
};

/* ---- Back-up / export / import ---- */
function download(naam, tekst){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([tekst], {type:'application/json'})); a.download = naam; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); }
function backupJson(){ return JSON.stringify({versie:APP_VERSIE, regels, instrumenten, platformen, tips, instellingen}, null, 1); }
function maakBackup(){ download('logboek-' + nu().slice(0,10) + '.json', backupJson()); meld('Back-up gedownload.'); }
function exportCsv(){
 const k = ['datum','soort','naam','volledigeNaam','beurs','type','platform','rekening','eigenBudget','valuta','order','aantal','koers','kosten','bedrag','limietPrijs','winstPct','verliesPct','hypothese','leerdoel','houdperiode','reden','plan','terugblik','evalHypothese','evalPlan','evalGeluk','evalLes','tekst','bron','checks'];
 const cel = v => { v = String(v ?? ''); if(/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
 download('logboek.csv', '\ufeff' + [k, ...opTijd(regels).map(r => k.map(x => r[x]))].map(rij => rij.map(cel).join(';')).join('\r\n'));
}
async function importeer(file){
 try {
  const data = JSON.parse(await file.text());
  const n = Array.isArray(data) ? data : data.regels;
  if(!Array.isArray(n) || !n.every(r => r && r.id && r.datum && r.soort)) throw new Error('ongeldig');
  const m = new Map([...regels, ...n.map(normaliseerRegel)].map(r => [r.id, r]));
  regels = [...m.values()]; mag = true;
  if(data.instellingen && typeof data.instellingen === 'object'){ instellingen = {...instellingen, ...data.instellingen}; bewaarInstellingen(); }
  if(data.platformen && typeof data.platformen === 'object'){ platformen = {...platformen, ...data.platformen}; bewaarPlatformen(); }
  if(data.tips){ tips = [...new Map([...tips, ...data.tips].map(t => [String(t.id).replace(/\W/g,''), {...t, id:String(t.id).replace(/\W/g,'')}])).values()]; bewaarTips(); }
  if(data.instrumenten && typeof data.instrumenten === 'object'){ for(const [kk,v] of Object.entries(data.instrumenten)) instrumenten[String(kk).toUpperCase()] = normaliseerInstrument(v); bewaarInstrumenten(); }
  instrumentUitRegels();
  bewaarRegels();
  plijst();
  $('#i_import-status').innerHTML = '<div class="uitlegkader">Gegevens samengevoegd. Regels: ' + regels.length + ', instrumenten: ' + Object.keys(instrumenten).length + '.</div>';
  meld('Back-up samengevoegd.');
  navigeer(actievePagina);
 } catch(x){ meld('Dit is geen geldige back-up.'); $('#i_import-status').innerHTML = '<div class="waarschuwing">Dit bestand kon niet worden gelezen als back-up.</div>'; }
}
$('#json').onclick = maakBackup;
$('#i_json').onclick = maakBackup;
$('#top-backup').onclick = maakBackup;
$('#csv').onclick = exportCsv;
$('#i_csv').onclick = exportCsv;
$('#imp').onchange = async e => { if(e.target.files[0]) await importeer(e.target.files[0]); e.target.value = ''; };
$('#i_imp').onchange = async e => { if(e.target.files[0]) await importeer(e.target.files[0]); e.target.value = ''; };

/* ---- Navigatie & overige handlers ---- */
$('#nav').onclick = e => { const b = e.target.closest('button'); if(!b || !b.dataset.p) return; navigeer(b.dataset.p); };
document.querySelector('.content').onclick = e => { const b = e.target.closest('[data-ga]'); if(b) navigeer(b.dataset.ga); };
$('#menu-toggle').onclick = () => { $('#sidebar').classList.toggle('open'); $('#scrim').classList.toggle('toon'); };
$('#scrim').onclick = () => { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('toon'); };
$('#lc-zoek').oninput = renderLeercentrum;
$('#lc-niveau').onchange = renderLeercentrum;
$('#lc-categorieen').onclick = e => { const b = e.target.closest('button'); if(!b) return; lcCat = b.dataset.cat; $$('#lc-categorieen button').forEach(x => x.classList.toggle('active', x === b)); renderLeercentrum(); };
$$('[data-s]').forEach(b => b.onclick = () => tekenRisico(+b.dataset.s));
$('#kb-tabs').onclick = e => { const b = e.target.closest('button'); if(!b || !b.dataset.kb) return; kbActief = b.dataset.kb; renderKB(); };

/* ---- Aliassen voor renderers (buiten RENDERERS aanroepbaar) ---- */
const renderDashboard = RENDERERS.dashboard;
const renderPortfolio = RENDERERS.portfolio;
const renderInstrumenten = RENDERERS.instrumenten;
const renderInstellingen = RENDERERS.instellingen;

/* ---- Init ---- */
function init(){
 try { laad(); } catch(e){ meld('Laden mislukt: '+e.message); }
 try { migreer(); } catch(e){ /* niet fataal */ }
 try { laadMarktdata(); } catch(e){ /* niet fataal */ }
 // Selects vullen
 FORM.type.innerHTML = '<option value="">Kies…</option>' + Object.keys(TYPES).map(t => `<option>${t}</option>`).join('');
 const fc = $('#f-checklist');
 if(fc && !fc.dataset.gebouwd){ fc.innerHTML = CHECKLIST.map(x => '<label class="check-rij"><input type="checkbox" name="chk_' + x[0] + '"><span>' + esc(x[1]) + '</span></label>').join(''); fc.dataset.gebouwd = '1'; }
 $('#inst-type').innerHTML = '<option value="">— kies —</option>' + Object.keys(TYPES).map(t => `<option>${t}</option>`).join('');
 plijst();
 // Standaardwaarden toepassen
 const fp = $('#f select[name="platform"]');
 if(fp && platformen[instellingen.standaardBroker]) fp.value = instellingen.standaardBroker;
 if(instellingen.standaardValuta) FORM.valuta.value = instellingen.standaardValuta;
 leeg();
 navigeer('dashboard');
}
init();
