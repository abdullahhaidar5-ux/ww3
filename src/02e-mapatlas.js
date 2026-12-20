/* ================= GOOGLE MAPS ATLAS, SETTLEMENT BELTS, 3-TIER ROADS & SATELLITE TERRAIN =================
   Pure deterministic module (zero Math.random, zero DOM/window/THREE).
   Loaded in both browser and Node/Cloudflare servers via orch/headless.mjs SIM_FILES.
   Every map receives realistic concentric/geographic rings of Big Cities, Suburbs, Towns, and Villages
   plus a 3-tier road network (Highways/Beltways, Regional Roads, Rural Village Lanes & Spurs)
   and subtle satellite agricultural field patchwork. */

const GM_TIERS={
  city:{label:'Big City',short:'CITY',r:122,capR:110,plaza:56,maxB:28,incMul:1.5,libMul:1.5,volT:45,col:'#ffd460'},
  suburb:{label:'Suburb',short:'SUBURB',r:88,capR:96,plaza:48,maxB:16,incMul:1.15,libMul:1.1,volT:55,col:'#7ec8ff'},
  town:{label:'Town',short:'TOWN',r:74,capR:90,plaza:46,maxB:12,incMul:1.0,libMul:1.0,volT:55,col:'#6ae6a4'},
  village:{label:'Village',short:'VILLAGE',r:50,capR:82,plaza:38,maxB:5,incMul:0.75,libMul:0.6,volT:65,col:'#d8b88a'}
};

// Explicit Google Maps rings for all 40 BATTLE_MAPS + all major MAPS entries.
// Format: { style, farm (0=arid/snow, 1=irrigated river/oasis valley, 2=full farmland), ring: [[name, dx, dy, tier, role, ringIdx], ...] }
// All bm_* entries strictly respect their BMAPS symmetry ('r' = 180 deg point mirror, 'q' = 4-way quadrant mirror).
const GM_ATLAS={
  /* ---- 12 BMAPS (strict symmetry matching src/02d-battlemaps.js) ---- */
  bm_splitridge:{style:'russia',farm:0,ring:[
    ['Charikar',1100,660,'city','market',0],['Pul-e-Khumri',2100,1540,'city','market',0],
    ['Doshi',920,1560,'suburb','industrial',1],['Bagrami',2280,640,'suburb','industrial',1],
    ['Salang',1360,340,'town','crossroads',1],['Jabal Saraj',1840,1860,'town','crossroads',1],
    ['Khinjan',780,420,'village','garrison',2],['Parwan',2420,1780,'village','garrison',2]]},
  bm_ferryquarter:{style:'europe',farm:2,ring:[
    ['Koblenz',1210,1100,'city','crossroads',0],['Ehrenbreitstein',1990,1100,'city','crossroads',0],
    ['Lützel',940,680,'suburb','market',1],['Pfaffendorf',2260,1520,'suburb','market',1],
    ['Vallendar',960,1500,'town','industrial',1],['Lahnstein',2240,700,'town','industrial',1],
    ['Boppard',1340,360,'village','garrison',2],['Bendorf',1860,1840,'village','garrison',2]]},
  bm_breakwater:{style:'gulfcity',farm:1,ring:[
    ['Ismailia',1600,830,'city','crossroads',0],['Qantara East',1600,1370,'city','crossroads',0],
    ['Fayed',1020,660,'suburb','market',1],['Port Fuad',2180,660,'suburb','market',1],
    ['Serapeum',1020,1540,'suburb','industrial',1],['Bir al-Abd',2180,1540,'suburb','industrial',1],
    ['Abu Suwayr',1600,400,'village','garrison',2],['Baluza',1600,1800,'village','garrison',2],
    ['Nefisha',680,910,'village','market',2],['Romani',2520,1290,'village','market',2]]},
  bm_fourmills:{style:'europe',farm:2,ring:[
    ['Fulda',1130,640,'city','crossroads',0],['Bad Hersfeld',2070,640,'city','market',0],
    ['Alsfeld',1130,1560,'town','industrial',1],['Hünfeld',2070,1560,'town','garrison',1],
    ['Petersberg',1600,660,'suburb','market',1],['Künzell',1600,1540,'suburb','industrial',1],
    ['Eichenzell',860,940,'village','garrison',2],['Lauterbach',2340,940,'village','garrison',2],
    ['Neuhof',860,1260,'village','crossroads',2],['Schlitz',2340,1260,'village','crossroads',2]]},
  bm_sixroads:{style:'europe',farm:2,ring:[
    ['Siófok',1600,800,'city','market',0],['Balatonfüred',1600,1400,'city','market',0],
    ['Tihany',1120,620,'suburb','crossroads',1],['Balatonalmádi',2080,620,'suburb','crossroads',1],
    ['Zamárdi',1120,1580,'suburb','industrial',1],['Keszthely',2080,1580,'suburb','industrial',1],
    ['Fonyód',760,920,'village','garrison',2],['Badacsony',2440,920,'village','garrison',2],
    ['Balatonlelle',760,1280,'village','market',2],['Révfülöp',2440,1280,'village','market',2]]},
  bm_coralstep:{style:'gulfcity',farm:0,ring:[
    ['Farasan City',1600,1100,'city','market',0],
    ['Sajid',1360,440,'town','garrison',1],['Zifaf',1840,1760,'town','garrison',1],
    ['Al-Qassar',740,860,'village','industrial',2],['Khutub',2460,1340,'village','industrial',2]]},
  bm_redreef:{style:'mideast',farm:0,ring:[
    ['Dahlak Kebir',1600,1100,'city','market',0],
    ['Nora',1540,410,'town','garrison',1],['Harmil',1660,1790,'town','garrison',1],
    ['Dehil',920,1480,'suburb','crossroads',1],['Entedebir',2280,720,'suburb','crossroads',1],
    ['Durgam',760,720,'village','industrial',2],['Dissei',2440,1480,'village','industrial',2]]},
  bm_emeraldchain:{style:'japan',farm:1,ring:[
    ['Naha',1600,1100,'city','market',0],
    ['Nago',1600,380,'town','garrison',1],['Ishigaki',1600,1820,'town','garrison',1],
    ['Urasoe',720,660,'village','crossroads',2],['Motobu',2480,660,'village','crossroads',2],
    ['Itoman',720,1540,'village','industrial',2],['Miyako',2480,1540,'village','industrial',2]]},
  bm_frostfjords:{style:'europe',farm:0,ring:[
    ['Svolvær',1600,420,'city','market',0],['Leknes',1600,1780,'city','market',0],
    ['Reine',1180,1100,'town','industrial',1],['Narvik',2020,1100,'town','industrial',1],
    ['Henningsvær',740,660,'village','garrison',2],['Kabelvåg',2460,660,'village','garrison',2],
    ['Ballstad',740,1540,'village','crossroads',2],['Stamsund',2460,1540,'village','crossroads',2]]},
  bm_pacificring:{style:'asia',farm:1,ring:[
    ['Saipan',1600,1100,'city','market',0],
    ['Garapan',480,1100,'suburb','crossroads',1],['Chalan Kanoa',2720,1100,'suburb','crossroads',1],
    ['Tinian',1040,410,'town','garrison',1],['Aguijan',2160,410,'town','garrison',1],
    ['Rota',1040,1790,'village','industrial',2],['Songsong',2160,1790,'village','industrial',2]]},
  bm_bushehrport:{style:'gulfcity',farm:0,ring:[
    ['Bushehr',1220,720,'city','market',0],['Bandar Rig',1980,1480,'city','market',0],
    ['Borazjan',880,760,'suburb','industrial',1],['Kharg Terminal',2320,1440,'suburb','industrial',1],
    ['Genaveh',1460,620,'town','crossroads',1],['Deylam',1740,1580,'town','crossroads',1],
    ['Choghadak',1050,360,'village','garrison',2],['Ahram',2150,1840,'village','garrison',2]]},
  bm_tarbasin:{style:'mideast',farm:0,ring:[
    ['Kirkuk',1240,1100,'city','market',0],['Hawija',1960,1100,'city','market',0],
    ['Dibis',960,620,'town','industrial',1],['Altun Kupri',2240,1580,'town','industrial',1],
    ['Daquq',1060,1620,'village','garrison',2],['Taza Khurmatu',2140,580,'village','garrison',2]]},

  /* ---- Remaining 29 BATTLE_MAPS ---- */
  lebanon:{style:'lebanon',farm:2,ring:[
    ['Sidon',1380,620,'city','crossroads',0],['Tyre',1550,1880,'city','market',0],
    ['Nabatieh',2200,1500,'town','garrison',1],['Marjayoun',2440,860,'suburb','garrison',1],
    ['Bint Jbeil',1880,1380,'town','crossroads',1],['Qana',1140,1660,'village','market',2],
    ['Khiam',2580,520,'village','garrison',2],['Jezzine',1920,380,'village','industrial',2]]},
  gulf:{style:'gulfcity',farm:0,ring:[
    ['Bandar Abbas',1600,720,'city','market',0],['Minab',2400,900,'suburb','industrial',1],
    ['Bandar Lengeh',800,900,'suburb','crossroads',1],['Qeshm Ferry',1600,1220,'town','crossroads',1],
    ['Khamir',1180,680,'town','industrial',1],['Sirik',2020,680,'town','garrison',1],
    ['Kong',620,680,'village','market',2],['Kuhestak',2580,680,'village','market',2]]},
  euphrates:{style:'mideast',farm:1,ring:[
    ['Deir ez-Zor',1600,1100,'city','crossroads',0],['Mayadin',1180,430,'town','market',1],
    ['Raqqa',2020,1770,'city','industrial',1],['Al-Bukamal',860,1700,'suburb','garrison',1],
    ['Asharah',2340,500,'suburb','garrison',1],['Al-Tabqa',1220,1040,'town','crossroads',1],
    ['Sabha',1980,1160,'village','market',2],['Busayrah',1600,480,'village','garrison',2]]},
  tihama:{style:'yemen',farm:1,ring:[
    ['Hodeidah',1600,1100,'city','market',0],['Zabid',1180,880,'town','crossroads',1],
    ['Bajil',2020,1320,'town','industrial',1],['Bayt al-Faqih',1200,1400,'suburb','market',1],
    ['Al-Luhayyah',2000,800,'suburb','garrison',1],['Al-Mansuriyah',1600,560,'village','garrison',2],
    ['Hays',1600,1640,'village','crossroads',2],['Kamaran',780,1520,'village','market',2]]},
  zagros:{style:'mideast',farm:0,ring:[
    ['Kermanshah',1420,680,'city','garrison',0],['Khorramabad',1780,1520,'city','market',0],
    ['Ilam',980,1460,'suburb','crossroads',1],['Sanandaj',2220,740,'suburb','industrial',1],
    ['Islamabad-e Gharb',1780,680,'town','crossroads',1],['Paveh',1420,1520,'town','garrison',1],
    ['Sarpol-e Zahab',760,820,'village','garrison',2],['Kangavar',2440,1380,'village','market',2]]},
  hormuzgate:{style:'gulfcity',farm:0,ring:[
    ['Bandar Abbas',1600,540,'city','industrial',0],['Khasab',1600,1660,'city','garrison',0],
    ['Qeshm',1600,1100,'town','market',0],['Bandar Khamir',940,560,'suburb','crossroads',1],
    ['Dibba',2260,1640,'suburb','crossroads',1],['Bukha',940,1640,'village','market',2],
    ['Hormuz',2260,560,'village','garrison',2],['Larak',2300,1100,'village','garrison',2]]},
  taiwan:{style:'asia',farm:2,ring:[
    ['Xiamen',900,800,'city','market',0],['Taichung',2500,1650,'city','crossroads',0],
    ['Hsinchu',2650,1120,'suburb','industrial',1],['Quanzhou',780,1380,'suburb','industrial',1],
    ['Zhangzhou',640,560,'town','crossroads',1],['Miaoli',2460,640,'town','garrison',1],
    ['Kinmen',1780,1000,'village','garrison',2],['Changhua',2220,1880,'village','market',2]]},
  arctic:{style:'russia',farm:0,ring:[
    ['Murmansk',1220,1100,'city','industrial',0],['Severomorsk',1980,1100,'city','garrison',0],
    ['Kola',1120,660,'suburb','crossroads',1],['Polyarny',2080,1540,'suburb','garrison',1],
    ['Monchegorsk',1080,1560,'town','industrial',1],['Zaozersk',2120,640,'town','market',1],
    ['Teriberka',1380,360,'village','market',2],['Olenegorsk',1820,1840,'village','crossroads',2]]},
  khyber:{style:'southasia',farm:0,ring:[
    ['Landi Kotal',1360,1100,'city','garrison',0],['Jamrud',2180,920,'suburb','crossroads',1],
    ['Torkham',1020,1280,'suburb','crossroads',1],['Ali Masjid',1680,1480,'town','garrison',1],
    ['Jalalabad',1520,720,'town','market',1],['Peshawar West',2420,1460,'village','industrial',2],
    ['Dakka',780,740,'village','market',2]]},
  hajar:{style:'mideast',farm:0,ring:[
    ['Nizwa',1600,1100,'city','garrison',0],['Al Ain',760,480,'suburb','market',1],
    ['Sohar',2440,1720,'suburb','industrial',1],['Ibri',1060,1520,'town','crossroads',1],
    ['Rustaq',2140,680,'town','crossroads',1],['Bahla',1320,720,'village','garrison',2],
    ['Izki',1880,1480,'village','market',2],['Hatta',2320,420,'village','garrison',2]]},
  marshes:{style:'mideast',farm:1,ring:[
    ['Qurna',1600,1100,'city','market',0],['Chibayish',1050,820,'suburb','crossroads',1],
    ['Amarah',2150,1380,'suburb','industrial',1],['Suq al-Shuyukh',1040,1440,'town','market',1],
    ['Medina',2160,760,'town','garrison',1],['Fuhud',1600,480,'village','garrison',2],
    ['Majnoon',1600,1720,'village','industrial',2],['Huweir',740,1100,'village','crossroads',2]]},
  blacksea:{style:'turkey',farm:2,ring:[
    ['Trabzon',1600,1100,'city','market',0],['Rize',2100,1340,'suburb','garrison',1],
    ['Samsun',1100,860,'suburb','industrial',1],['Ordu',1100,1380,'town','crossroads',1],
    ['Artvin',2100,820,'town','garrison',1],['Giresun',1600,660,'village','market',2],
    ['Hopa',1600,1540,'village','crossroads',2],['Of',2380,1100,'village','market',2]]},
  yemen:{style:'yemen',farm:1,ring:[
    ['Sanaa',1850,800,'city','garrison',0],['Hodeidah',520,1120,'city','market',0],
    ['Taiz',1650,1880,'suburb','crossroads',1],['Dhamar',2240,1260,'town','market',1],
    ['Ibb',1940,1520,'town','industrial',1],['Amran',1620,420,'suburb','garrison',1],
    ['Bajil',880,1100,'village','crossroads',2],['Manakhah',1440,940,'village','garrison',2]]},
  hawizeh:{style:'mideast',farm:1,ring:[
    ['Al-Amarah',1600,1100,'city','crossroads',0],['Susangerd',2160,720,'suburb','garrison',1],
    ['Qalat Salih',1040,1480,'suburb','market',1],['Musharrah',1040,720,'town','industrial',1],
    ['Hoveyzeh',2160,1480,'town','garrison',1],['Bostan',1600,560,'village','market',2],
    ['Al-Kahla',1600,1640,'village','crossroads',2],['Kumayt',760,1100,'village','industrial',2]]},
  islands:{style:'europe',farm:0,ring:[
    ['Rhodes',1600,1100,'city','market',0],['Kos',780,470,'town','garrison',1],
    ['Karpathos',2420,1730,'town','garrison',1],['Kalymnos',2420,470,'suburb','crossroads',1],
    ['Symi',780,1730,'suburb','crossroads',1],['Lindos',340,470,'village','market',2],
    ['Kardamena',2860,1730,'village','industrial',2]]},
  donbas:{style:'russia',farm:2,ring:[
    ['Kramatorsk',1600,1100,'city','industrial',0],['Sloviansk',1050,420,'suburb','crossroads',1],
    ['Bakhmut',2150,1780,'suburb','garrison',1],['Druzhkivka',1050,1780,'town','industrial',1],
    ['Kostiantynivka',2150,420,'town','market',1],['Siversk',1600,540,'village','garrison',2],
    ['Toretsk',1600,1660,'village','industrial',2],['Lyman',760,1100,'village','crossroads',2],
    ['Soledar',2440,1100,'village','market',2]]},
  mesopotamia:{style:'mideast',farm:1,ring:[
    ['Baghdad',1400,900,'city','crossroads',0],['Basra',2520,1780,'city','market',0],
    ['Ramadi',680,840,'suburb','industrial',1],['Fallujah',1040,1260,'town','garrison',1],
    ['Kut',1980,1220,'town','market',1],['Karbala',1220,1520,'suburb','crossroads',1],
    ['Samarra',1460,420,'village','garrison',2],['Nasiriyah',2160,1700,'village','market',2],
    ['Baqubah',1880,680,'village','industrial',2]]},
  persia:{style:'mideast',farm:0,ring:[
    ['Qom',1500,700,'city','crossroads',0],['Isfahan',2320,1580,'city','industrial',0],
    ['Kashan',960,1520,'suburb','market',1],['Arak',940,940,'town','industrial',1],
    ['Semnan',2220,760,'town','garrison',1],['Saveh',1240,1060,'suburb','crossroads',1],
    ['Yazd',2120,1160,'village','market',2],['Delijan',1580,1740,'village','garrison',2]]},
  taiga:{style:'russia',farm:0,ring:[
    ['Surgut',1600,1100,'city','industrial',0],['Nizhnevartovsk',2150,1100,'suburb','market',1],
    ['Khanty-Mansiysk',1050,1100,'suburb','crossroads',1],['Nefteyugansk',1600,680,'town','industrial',1],
    ['Kogalym',1600,1520,'town','garrison',1],['Langepas',2040,700,'village','market',2],
    ['Megion',1160,1500,'village','industrial',2],['Pyt-Yakh',1160,700,'village','garrison',2],
    ['Raduzhny',2040,1500,'village','crossroads',2]]},
  aegean:{style:'turkey',farm:1,ring:[
    ['Izmir',2280,1040,'city','industrial',0],['Chios',1600,1100,'town','market',0],
    ['Lesbos',1120,660,'suburb','garrison',1],['Samos',2080,1580,'suburb','garrison',1],
    ['Çeşme',2180,640,'town','crossroads',1],['Kuşadası',2240,1460,'town','market',1],
    ['Karystos',920,1460,'village','garrison',2],['Skyros',980,1060,'village','crossroads',2]]},
  dmziron:{style:'korea',farm:2,ring:[
    ['Cheorwon',1600,1100,'city','garrison',0],['Kaesong',1000,430,'suburb','crossroads',1],
    ['Paju',2200,1770,'suburb','industrial',1],['Chorwon North',1000,1770,'town','garrison',1],
    ['Yeoncheon',2200,430,'town','market',1],['Pyonggang',1600,560,'village','garrison',2],
    ['Pocheon',1600,1640,'village','industrial',2],['Munsan',780,1100,'village','crossroads',2],
    ['Kumhwa',2420,1100,'village','market',2]]},
  rubalkhali:{style:'mideast',farm:0,ring:[
    ['Riyadh',1600,1100,'city','market',0],['Al Kharj',1100,1100,'suburb','industrial',1],
    ['Haradh',2100,1100,'suburb','crossroads',1],['Layla',1600,680,'town','garrison',1],
    ['Sulayyil',1600,1520,'town','market',1],['Shaybah',2140,700,'village','industrial',2],
    ['Yabrin',1060,1500,'village','garrison',2],['Hawtat',1060,700,'village','market',2],
    ['Ubaylah',2140,1500,'village','crossroads',2]]},
  oasis:{style:'mideast',farm:1,ring:[
    ['Siwa',1600,680,'city','market',0],['Shali',1600,1520,'city','garrison',0],
    ['Bahariya',960,1100,'suburb','crossroads',1],['Farafra',2240,1100,'suburb','industrial',1],
    ['Aghurmi',1160,640,'town','market',1],['Maraqi',2040,1560,'town','garrison',1],
    ['Qara',2040,640,'village','crossroads',2],['Sitra',1160,1560,'village','industrial',2]]},
  atoll:{style:'asia',farm:0,ring:[
    ['Kwajalein',1600,1100,'city','garrison',0],['Majuro',1600,560,'town','market',1],
    ['Eniwetok',1600,1640,'town','industrial',1],['Ebeye',780,1100,'suburb','crossroads',1],
    ['Roi-Namur',2420,1100,'suburb','garrison',1],['Jaluit',780,550,'village','market',2],
    ['Mili',2420,1650,'village','industrial',2],['Wotje',2420,550,'village','garrison',2],
    ['Ailinglaplap',780,1650,'village','crossroads',2]]},
  hindukush:{style:'russia',farm:0,ring:[
    ['Kabul',1600,1520,'city','market',0],['Bagram',1600,680,'city','garrison',0],
    ['Chitral',2180,1100,'suburb','crossroads',1],['Bamyan',1020,1100,'suburb','industrial',1],
    ['Faizabad',2080,660,'town','garrison',1],['Kunduz',1120,660,'town','market',1],
    ['Jalalabad',2080,1540,'village','crossroads',2],['Ghazni',1120,1540,'village','garrison',2]]},
  kuwait:{style:'gulfcity',farm:0,ring:[
    ['Kuwait City',1600,1100,'city','market',0],['Jahra',1040,1100,'suburb','crossroads',1],
    ['Ahmadi',2160,1100,'suburb','industrial',1],['Fahaheel',1600,660,'town','industrial',1],
    ['Hawalli',1600,1540,'town','market',1],['Abdali',1140,660,'village','garrison',2],
    ['Wafra',2060,1540,'village','industrial',2],['Sabiyah',2060,660,'village','crossroads',2],
    ['Salmi',1140,1540,'village','garrison',2]]},
  rhine:{style:'europe',farm:2,ring:[
    ['Cologne',1960,1560,'city','industrial',0],['Düsseldorf',1960,620,'city','industrial',0],
    ['Mainz',1240,620,'suburb','crossroads',1],['Bonn',1240,1560,'suburb','market',1],
    ['Wiesbaden',960,1100,'town','market',1],['Leverkusen',2240,1100,'town','industrial',1],
    ['Bingen',720,680,'village','garrison',2],['Rüdesheim',2480,1520,'village','garrison',2]]},
  yangtze:{style:'asia',farm:2,ring:[
    ['Wuhan',1960,1480,'city','crossroads',0],['Yichang',1240,720,'city','industrial',0],
    ['Jingzhou',1960,720,'suburb','market',1],['Enshi',1240,1480,'suburb','garrison',1],
    ['Ezhou',2320,1100,'town','industrial',1],['Chibi',880,1100,'town','crossroads',1],
    ['Xianning',1600,1640,'village','market',2],['Zhijiang',1600,560,'village','garrison',2]]},
  plateau:{style:'mideast',farm:0,ring:[
    ['El Arish',1600,660,'city','crossroads',0],['Taba',2180,1480,'suburb','market',1],
    ['Nekhel',1020,720,'suburb','garrison',1],['Nuweiba',2200,720,'town','market',1],
    ['Bir Gifgafa',1000,1480,'town','industrial',1],['Rafah',1600,1540,'village','crossroads',2],
    ['Hasana',1100,1100,'village','garrison',2],['Sharm Road',2100,1100,'village','market',2]]},

  /* ---- Remaining 02-map.js & 02b-realmaps.js maps ---- */
  strait:{style:'mideast',farm:0,ring:[
    ['Port Said',1600,700,'city','market',0],['Suez',1600,1500,'city','industrial',0],
    ['Ismailia',960,760,'suburb','crossroads',1],['Qantara',2240,1440,'suburb','crossroads',1],
    ['Fayed',1000,1440,'town','market',1],['Baluza',2200,760,'town','garrison',1],
    ['Romani',720,1100,'village','garrison',2],['Mitla',2480,1100,'village','industrial',2]]},
  rivers:{style:'mideast',farm:1,ring:[
    ['Mosul',1600,1100,'city','crossroads',0],['Tikrit',960,1100,'suburb','garrison',1],
    ['Kirkuk',2240,1100,'suburb','industrial',1],['Tal Afar',940,560,'town','garrison',1],
    ['Baiji',2260,1640,'town','industrial',1],['Samarra',1600,480,'village','market',2],
    ['Hatra',1600,1720,'village','crossroads',2]]},
  delta:{style:'mideast',farm:2,ring:[
    ['Alexandria',1160,1420,'city','market',0],['Mansoura',2040,1420,'city','crossroads',0],
    ['Tanta',1600,1100,'suburb','market',1],['Damietta',1600,560,'town','industrial',1],
    ['Kafr el-Sheikh',1000,820,'town','garrison',1],['Zagazig',2200,820,'town','garrison',1],
    ['Rosetta',840,1720,'village','market',2],['Mahalla',2360,1720,'village','industrial',2]]},
  hormuz:{style:'gulfcity',farm:0,ring:[
    ['Bandar Abbas',1650,520,'city','industrial',0],['Khasab',1960,1520,'suburb','garrison',1],
    ['Qeshm',1220,880,'town','market',1],['Minab',2220,560,'town','market',1],
    ['Bukha',1220,1560,'village','crossroads',2],['Kong',920,560,'village','garrison',2]]},
  volga:{style:'russia',farm:1,ring:[
    ['Volgograd',2000,1080,'city','industrial',0],['Volzhsky',2320,660,'suburb','market',1],
    ['Kamyshin',760,560,'town','crossroads',1],['Kalach',880,1600,'town','garrison',1],
    ['Astrakhan',2560,1700,'suburb','market',1],['Dubovka',1220,760,'village','industrial',2],
    ['Svetly Yar',2020,1620,'village','garrison',2]]},
  heartland:{style:'america',farm:2,ring:[
    ['St. Louis',1820,820,'city','crossroads',0],['East St. Louis',2260,1180,'suburb','industrial',1],
    ['Memphis',1020,1520,'city','market',1],['Peoria',650,560,'town','industrial',1],
    ['Springfield',2650,1650,'suburb','market',1],['Cape Girardeau',1140,1100,'town','garrison',1],
    ['Hannibal',1240,560,'village','market',2],['Paducah',2040,1680,'village','crossroads',2]]},
  bosphorus:{style:'turkey',farm:1,ring:[
    ['Istanbul',1300,1000,'city','market',0],['Üsküdar',1950,1180,'city','crossroads',0],
    ['Kadıköy',2280,1520,'suburb','market',1],['Beşiktaş',1160,640,'suburb','industrial',1],
    ['Bakırköy',900,1620,'town','industrial',1],['Beykoz',2160,660,'town','garrison',1],
    ['Kartal',2440,1180,'village','garrison',2],['Sarıyer',1060,1260,'village','crossroads',2]]},
  golan:{style:'lebanon',farm:1,ring:[
    ['Katzrin',1240,1240,'city','crossroads',0],['Quneitra',2150,1250,'town','garrison',1],
    ['Majdal Shams',1920,660,'town','garrison',1],['Tiberias',820,1250,'suburb','market',1],
    ['Masada',2120,880,'village','market',2],['Baniyas',1500,1820,'village','crossroads',2]]},
  fulda:{style:'europe',farm:2,ring:[
    ['Fulda',1600,1100,'city','crossroads',0],['Bad Hersfeld',2050,1500,'suburb','industrial',1],
    ['Alsfeld',1150,700,'suburb','market',1],['Hünfeld',2500,700,'town','garrison',1],
    ['Lauterbach',700,1500,'town','market',1],['Petersberg',1140,1480,'village','crossroads',2],
    ['Künzell',2060,720,'village','garrison',2]]},
  dnipro:{style:'russia',farm:2,ring:[
    ['Dnipro',1300,950,'city','industrial',0],['Novomoskovsk',1980,1050,'city','crossroads',0],
    ['Kamianske',900,660,'suburb','industrial',1],['Zaporizhzhia',2380,1480,'suburb','market',1],
    ['Kryvyi Rih',740,1600,'town','market',1],['Pavlohrad',2560,620,'town','garrison',1],
    ['Nikopol',1240,1540,'village','garrison',2],['Samar',2040,560,'village','crossroads',2]]},
  emirates:{style:'gulfcity',farm:0,ring:[
    ['Dubai',1600,1050,'city','market',0],['Abu Dhabi',800,1550,'suburb','industrial',1],
    ['Fujairah',2400,1550,'suburb','crossroads',1],['Sharjah',1320,1460,'town','industrial',1],
    ['Ajman',1880,1460,'town','market',1],['Al Ain',1600,1760,'village','garrison',2]]},
  indus:{style:'southasia',farm:2,ring:[
    ['Multan',1700,1250,'city','market',0],['Lahore',2320,1280,'suburb','industrial',1],
    ['Sukkur',800,1650,'suburb','crossroads',1],['Faisalabad',1420,860,'town','industrial',1],
    ['Bahawalpur',1980,1640,'town','market',1],['Rawalpindi',2100,660,'village','garrison',2],
    ['Sahiwal',1160,1240,'village','crossroads',2]]},
  kashmir:{style:'southasia',farm:1,ring:[
    ['Srinagar',1600,1450,'city','garrison',0],['Jammu',960,1080,'suburb','crossroads',1],
    ['Leh',2240,1120,'suburb','garrison',1],['Anantnag',1280,1660,'town','market',1],
    ['Baramulla',1920,540,'town','garrison',1],['Sopore',1600,560,'village','crossroads',2],
    ['Pahalgam',2120,1560,'village','market',2]]},
  honshu:{style:'japan',farm:2,ring:[
    ['Yokohama',1600,1150,'city','market',0],['Yokosuka',800,1500,'suburb','industrial',1],
    ['Chiba',2400,1500,'suburb','crossroads',1],['Kawasaki',1600,1850,'town','industrial',1],
    ['Kamakura',1200,1680,'town','market',1],['Kisarazu',2000,1680,'village','garrison',2]]},
  dmz:{style:'korea',farm:1,ring:[
    ['Kaesong',1150,360,'city','crossroads',0],['Paju',1150,1840,'city','industrial',0],
    ['Panmunjom',1150,1100,'town','garrison',1],['Chorwon',2250,340,'suburb','garrison',1],
    ['Pocheon',2250,1860,'suburb','market',1],['Munsan',780,760,'village','crossroads',2],
    ['Kaesong West',780,1440,'village','market',2]]},
  nile:{style:'mideast',farm:1,ring:[
    ['Cairo',1050,1000,'city','market',0],['Giza',1100,1850,'suburb','crossroads',1],
    ['Suez',2420,1100,'suburb','industrial',1],['Ismailia',2120,660,'town','crossroads',1],
    ['Faiyum',1460,1520,'town','market',1],['Benha',1320,440,'village','garrison',2],
    ['Ain Sokhna',2180,1620,'village','industrial',2]]},
  caribbean:{style:'latin',farm:2,ring:[
    ['Havana',1300,780,'city','market',0],['Santiago',1900,1420,'city','market',0],
    ['Matanzas',1060,1120,'suburb','industrial',1],['Guantánamo',2140,1080,'suburb','industrial',1],
    ['Cienfuegos',1580,1080,'town','crossroads',1],['Varadero',1640,860,'village','garrison',2],
    ['Trinidad',1560,1340,'village','garrison',2]]},
  caspian:{style:'mideast',farm:0,ring:[
    ['Baku',1600,1080,'city','market',0],['Rasht',980,520,'suburb','industrial',1],
    ['Astara',2220,520,'suburb','crossroads',1],['Sumgayit',1600,660,'town','industrial',1],
    ['Lankaran',1140,940,'village','market',2],['Anzali',2060,940,'village','garrison',2]]},
  aleppo:{style:'mideast',farm:1,ring:[
    ['Old Aleppo',1600,1100,'city','garrison',0],['Azaz',860,680,'suburb','crossroads',1],
    ['Al-Bab',2340,1520,'suburb','market',1],['Manbij',2260,720,'town','industrial',1],
    ['Idlib',940,1480,'town','garrison',1],['Saraqib',1250,1880,'village','crossroads',2],
    ['Tal Rifaat',1950,320,'village','market',2]]},
  gaza:{style:'mideast',farm:1,ring:[
    ['Gaza City',1600,1100,'city','market',0],['Khan Yunis',1180,1760,'suburb','garrison',1],
    ['Beit Hanoun',2020,440,'suburb','crossroads',1],['Jabalia',900,640,'town','market',1],
    ['Deir al-Balah',2300,1560,'town','industrial',1],['Rafah',640,1180,'village','garrison',2],
    ['Beit Lahia',2560,1020,'village','crossroads',2]]},
  anatolia:{style:'turkey',farm:2,ring:[
    ['Ankara',1600,1100,'city','crossroads',0],['Eskişehir',1020,760,'suburb','industrial',1],
    ['Konya',2180,1440,'suburb','market',1],['Kayseri',2180,760,'town','garrison',1],
    ['Afyon',1020,1440,'town','crossroads',1],['Polatlı',1200,1100,'village','market',2],
    ['Kırıkkale',2000,1100,'village','industrial',2]]},
  babelmandeb:{style:'yemen',farm:0,ring:[
    ['Perim',1600,1100,'city','garrison',0],['Mocha',1150,450,'suburb','market',1],
    ['Obock',2050,1750,'suburb','crossroads',1],['Djibouti',1150,1750,'town','industrial',1],
    ['Khokha',2050,450,'town','market',1],['Assab',680,1640,'village','garrison',2],
    ['Dhubab',2520,560,'village','garrison',2]]},
  sahara:{style:'mideast',farm:0,ring:[
    ['Agadez',1600,1100,'city','crossroads',0],['Tamanrasset',1050,740,'suburb','market',1],
    ['Bilma',2150,1460,'suburb','garrison',1],['Arlit',2150,740,'town','industrial',1],
    ['Dirkou',1050,1460,'town','market',1],['In Guezzam',1600,560,'village','crossroads',2],
    ['Tahoua',1600,1640,'village','garrison',2]]},
  caucasus:{style:'russia',farm:0,ring:[
    ['Grozny',1600,1100,'city','garrison',0],['Vladikavkaz',1000,1100,'suburb','crossroads',1],
    ['Derbent',2200,1100,'suburb','market',1],['Nalchik',1060,540,'town','garrison',1],
    ['Makhachkala',2140,1660,'town','industrial',1],['Mozdok',1600,380,'village','crossroads',2],
    ['Khasavyurt',1600,1820,'village','market',2]]},
  crimea:{style:'europe',farm:2,ring:[
    ['Dzhankoy',1600,1100,'city','crossroads',0],['Armyansk',1100,1000,'suburb','garrison',1],
    ['Kerch',2100,1200,'suburb','market',1],['Yevpatoria',960,1540,'town','market',1],
    ['Feodosia',2240,660,'town','industrial',1],['Perekop',1160,640,'village','garrison',2],
    ['Saky',2040,1560,'village','crossroads',2]]},
  punjab:{style:'southasia',farm:2,ring:[
    ['Lahore',1600,1100,'city','market',0],['Amritsar',1900,1700,'suburb','crossroads',1],
    ['Gujranwala',1300,500,'suburb','industrial',1],['Sialkot',1900,500,'town','garrison',1],
    ['Kasur',1300,1700,'town','market',1],['Sheikhupura',1180,1100,'village','industrial',2],
    ['Batala',2020,1100,'village','crossroads',2]]},
  najd:{style:'mideast',farm:0,ring:[
    ['Al Kharj',1600,1100,'city','crossroads',0],['Dawadmi',980,1100,'suburb','market',1],
    ['Al Majmaah',2220,1100,'suburb','industrial',1],['Shaqra',1160,660,'town','garrison',1],
    ['Aflaj',2040,1540,'town','market',1],['Afif',1160,1540,'village','crossroads',2],
    ['Zulfi',2040,660,'village','garrison',2]]},
  ural:{style:'russia',farm:0,ring:[
    ['Yekaterinburg',1600,1100,'city','industrial',0],['Perm',1000,1100,'suburb','crossroads',1],
    ['Chelyabinsk',2200,1100,'suburb','industrial',1],['Nizhny Tagil',1240,560,'town','industrial',1],
    ['Magnitogorsk',1960,1640,'town','market',1],['Zlatoust',1240,1640,'village','garrison',2],
    ['Kamensk',1960,560,'village','crossroads',2]]},
  gulfoil:{style:'gulfcity',farm:0,ring:[
    ['Kharg Island',1600,1100,'city','crossroads',0],['Dammam',1000,1100,'suburb','industrial',1],
    ['Bushehr',2200,1100,'suburb','market',1],['Jubail',1000,560,'town','industrial',1],
    ['Bandar Rig',2200,1640,'town','market',1],['Qatif',2200,560,'village','garrison',2],
    ['Khobar',1000,1640,'village','garrison',2]]},
  coral:{style:'asia',farm:0,ring:[
    ['Koror',1600,1100,'city','garrison',0],['Airai',1060,520,'town','market',1],
    ['Peleliu',2140,1680,'town','crossroads',1],['Melekeok',1060,1780,'village','garrison',2],
    ['Ngardmau',2140,420,'village','industrial',2]]},
  harbour:{style:'europe',farm:2,ring:[
    ['Rotterdam',1600,1100,'city','market',0],['Europoort',1120,660,'suburb','industrial',1],
    ['Dordrecht',2080,1540,'suburb','crossroads',1],['Schiedam',2080,660,'town','industrial',1],
    ['Spijkenisse',1120,1540,'town','market',1],['Hoek',1600,520,'village','garrison',2],
    ['Barendrecht',1600,1680,'village','crossroads',2]]},
  golanplateau:{style:'lebanon',farm:1,ring:[
    ['Quneitra',1600,1100,'city','crossroads',0],['Katzrin',1000,880,'suburb','garrison',1],
    ['Baniyas',2200,1320,'suburb','market',1],['Majdal Shams',1000,1320,'town','garrison',1],
    ['Buqata',2200,880,'town','industrial',1],['Masada',1600,560,'village','market',2],
    ['Ein Zivan',1600,1640,'village','crossroads',2]]},
  beqaa:{style:'lebanon',farm:2,ring:[
    ['Zahle',1600,1100,'city','crossroads',0],['Baalbek',1000,480,'suburb','garrison',1],
    ['Sidon',2200,1720,'suburb','market',1],['Chtaura',1260,430,'town','crossroads',1],
    ['Jezzine',1940,1770,'town','industrial',1],['Anjar',900,1010,'village','market',2],
    ['Beit ed-Dine',2300,1190,'village','garrison',2]]}
};

// Authentic Google Maps settlement names for all 55 Middle East template maps (02c-memaps.js).
// Mapped onto each map's existing quad-symmetric city ring (1 Big City core + 4 Suburbs + 4 Towns/Villages).
const GM_ME_NAMES={
  negev:['Beersheba','Dimona','Mitzpe Ramon','Arad','Yeruham','Sde Boker','Kfar Aza','Nitzana','Shivta'],
  galileehills:['Tiberias','Safed','Nazareth','Kiryat Shmona','Karmiel','Rosh Pinna','Metula','Sakhnin','Capernaum'],
  jordanvalley:['Jericho','Beit Shean','Salt','Ajloun','Karameh','Deir Alla','Pella','Shuneh','Kfar Ruppin'],
  carmelcoast:['Haifa','Acre','Nahariya','Tirat Carmel','Atlit','Zikhron','Yokneam','Nesher','Daliyat'],
  coastalplain:['Tel Aviv','Rishon','Petah Tikva','Holon','Netanya','Herzliya','Rehovot','Bat Yam','Ashdod'],
  eilatgulf:['Eilat','Aqaba','Taba','Nuweiba','Yotvata','Haql','Beersheba','Timna','Dahab'],
  mosulcity:['Mosul','Bartella','Qaraqosh','Tal Afar','Sinjar','Qayyarah','Bashiqa','Hammam','Sheikhan'],
  tigristowns:['Tikrit','Samarra','Baiji','Balad','Dujail','Taji','Dhuluiya','Ishaqi','Shirqat'],
  anbardesert:['Ramadi','Fallujah','Hit','Haditha','Rutba','Qaim','Ana','Rawa','Habbaniyah'],
  basraport:['Basra','Faw','Zubayr','Umm Qasr','Shatt','Abu al-Khasib','Qurna','Khorramshahr','Abadan'],
  euphratesvalley:['Raqqa','Tabqa','Deir ez-Zor','Mayadin','Manbij','Jarabulus','Thawra','Maadan','Busayrah'],
  homsgap:['Homs','Qusayr','Talkalakh','Tartus','Banias','Krak','Masyaf','Rastan','Qadmus'],
  latakiamtns:['Latakia','Jableh','Tartus','Qardaha','Slunfeh','Kasab','Baniyas','Safita','Salma'],
  ghouta:['Damascus','Douma','Harasta','Darayya','Zabadani','Qatana','Kiswah','Duma East','Jaramana'],
  palmyra:['Palmyra','Sukhnah','Tiyas','Qaryatayn','Tadmur','Deir Atiyah','Sadad','Furqlus','Hawarin'],
  amman:['Amman','Zarqa','Madaba','Salt','Jerash','Ruseifa','Naour','Sahab','Fuheis'],
  petra:['Wadi Musa','Maan','Tafila','Shobak','Quweira','Aqaba','Wadi Rum','Ras al-Naqab','Huseiniya'],
  aqabagulf:['Aqaba','Haql','Quweira','Taba','Eilat','Maan','Disi','Wadi Rum','Rahma'],
  yarmouk:['Irbid','Ramtha','Deraa','Ajloun','Um Qais','Jerash','Mafraq','Nawa','Bosra'],
  erbil:['Erbil','Shaqlawa','Koysinjaq','Makhmur','Ankawa','Bahrka','Harir','Sorani','Ranya'],
  sulaymaniyah:['Sulaymaniyah','Halabja','Dukan','Ranya','Chamchamal','Penjwin','Kalar','Darband','Piramagrun'],
  duhok:['Duhok','Zakho','Amadiya','Akre','Simele','Batifa','Sheikhan','Bamarne','Sarsing'],
  zabriver:['Soran','Choman','Rowanduz','Akre','Khalifan','Barzan','Mergasur','Harir','Rezan'],
  kirkukfields:['Kirkuk','Dibis','Hawija','Daquq','Altun Kupri','Taza','Tuz Khurmatu','Laylan','Riyadh'],
  dhofar:['Salalah','Taqah','Mirbat','Thumrait','Raysut','Sadah','Rakhyut','Mughsayl','Shalim'],
  muscatbay:['Muscat','Muttrah','Seeb','Bawshar','Sohar','Quriyat','Sur','Barkha','Nizwa'],
  sanaa:['Sanaa','Amran','Dhamar','Marib','Jibla','Raydah','Manakhah','Khamir','Shibam'],
  hodeidah:['Hodeidah','Zabid','Bajil','Bayt al-Faqih','Salif','Mokha','Luhayyah','Hays','Kamaran'],
  marib:['Marib','Sirwah','Safir','Bayhan','Harib','Shabwah','Jubah','Raghwan','Madghal'],
  saada:['Saada','Dahyan','Baqim','Razih','Haydan','Kitaf','Sahar','Majz','Munabbih'],
  adenport:['Aden','Lahij','Zinjibar','Jaar','Shaykh Othman','Crater','Tawahi','Abyan','Mukalla'],
  babmandeb:['Mocha','Perim','Dhubab','Obock','Tadjoura','Khokha','Assab','Zayla','Khor'],
  suezcanal:['Ismailia','Suez','Port Said','Qantara','Fayed','Port Fuad','Abu Suwayr','Serapeum','Baluza'],
  cairo:['Cairo','Giza','Helwan','Shubra','Badr','Maadi','Nasr City','Obour','Imbaba'],
  sinaipeninsula:['El Arish','Nekhel','Bir Gifgafa','Nuweiba','Saint Catherine','Taba','Dahab','Rafah','Tor'],
  alexandria:['Alexandria','Burg el-Arab','Damanhur','Rosetta','Kafr el-Dawar','Idku','Abu Qir','Amriya','Marsa'],
  redseahills:['Hurghada','Safaga','Quseir','Marsa Alam','Shalatin','Qena','Suez','Ras Gharib','Berenice'],
  taurus:['Adana','Tarsus','Mersin','Pozantı','Karaman','Ereğli','Silifke','Niğde','Ceyhan'],
  euphratesfront:['Erzurum','Van','Kars','Erzincan','Ağrı','Bitlis','Muş','Tatvan','Doğubayazıt'],
  aegeancoast:['Izmir','Manisa','Aydın','Çeşme','Foça','Kuşadası','Bodrum','Bergama','Urla'],
  konyaplain:['Konya','Karaman','Aksaray','Ereğli','Akşehir','Beyşehir','Seydişehir','Ilgın','Cihanbeyli'],
  amarah:['Amarah','Majar','Qalat Salih','Ali al-Gharbi','Kumayt','Musharrah','Kahla','Chibayish','Qurna'],
  samawa:['Samawa','Rumaitha','Khidr','Diwaniyah','Najaf','Shamiya','Hamzah','Salman','Shinafiya'],
  rumaila:['Rumaila','Zubayr','Safwan','Basra','Umm Qasr','Shuaiba','Qurna','Abadan','Khafji'],
  rafahborder:['Rafah','Khan Yunis','Sheikh Zuweid','El Arish','Deir al-Balah','Karam','Abasan','Bani Suheila','Nuseirat'],
  gazaorchard:['Gaza City','Jabalia','Beit Lahia','Beit Hanoun','Nuseirat','Bureij','Maghazi','Zaytoun','Shujaia'],
  gazaharbour:['Gaza Port','Rimal','Shati','Beit Lahia','Deir al-Balah','Nuseirat','Khan Yunis','Jaffa Rd','Zawayda'],
  deirez:['Deir ez-Zor','Mayadin','Bukamal','Busayrah','Asharah','Muhasan','Shuhail','Hajib','Salo'],
  jazira:['Hasakah','Qamishli','Deir ez-Zor','Sinjar','Shaddadi','Tal Abyad','Ras al-Ain','Malikiyah','Tal Hamis'],
  sinjardesert:['Sinjar','Tal Afar','Rabia','Hasakah','Shaddadi','Qayrawan','Baaj','Khatuniyah','Al-Hawl'],
  gazanorth:['Beit Hanoun','Beit Lahia','Jabalia','Erez','Sderot','Netivot','Gaza North','Atatra','Siafa'],
  gazawadi:['Deir al-Balah','Nuseirat','Bureij','Maghazi','Khan Yunis','Juhor','Zawayda','Qarara','Khuzaa'],
  najafplain:['Najaf','Kufa','Karbala','Hilla','Kifl','Diwaniyah','Mishkhab','Manathira','Hindiyah'],
  hamadesert:['Hama','Salamiyah','Palmyra','Tiyas','Uqayribat','Ithriya','Masyaf','Suqaylabiyah','Shaer']
};

const GM_REG_BANK={
  mideast:['Al-Mansoor','Al-Noor','Al-Salam','Al-Quds Rd','Al-Rashed','Al-Hurriya','Al-Furat','Al-Amal'],
  lebanon:['Beit Mery','Aley','Bhamdoun','Broummana','Jounieh','Byblos','Batroun','Rashaya'],
  yemen:['Shibam','Thula','Kawkaban','Ibb','Yarim','Dhamar','Radaa','Habbah'],
  russia:['Podolsk','Kolomna','Tula','Kaluga','Ryazan','Tver','Vladimir','Serpukhov'],
  europe:['Marburg','Giessen','Biedenkopf','Wetzlar','Fritzlar','Korbach','Homberg','Rotenburg'],
  america:['Alton','Belleville','Collinsville','Edwardsville','Chester','Marion','Carbondale','Centralia'],
  turkey:['Bursa','Eskişehir','Gebze','Yalova','Izmit','Sakarya','Tekirdağ','Bandırma'],
  gulfcity:['Al-Wakra','Al-Khor','Dukhan','Jebel Ali','Khor Fakkan','Ras al-Khaimah','Sohar','Diba'],
  japan:['Odawara','Fujisawa','Zushi','Sagamihara','Machida','Atsugi','Hiratsuka','Kofu'],
  korea:['Suwon','Incheon','Uijeongbu','Goyang','Namyangju','Anyang','Osan','Pyeongtaek'],
  asia:['Suzhou','Wuxi','Nanjing','Hefei','Wuhu','Jiujiang','Anqing','Huangshi'],
  southasia:['Rawalpindi','Gujrat','Jhelum','Chakwal','Attock','Mardan','Swabi','Nowshera'],
  latin:['Pinar','Matanzas','Santa Clara','Cienfuegos','Camagüey','Holguín','Trinidad','Bayamo']
};

// Infer regional architectural style & satellite farmland tier from map definition
function gmInferMeta(M,D){
  const a=GM_ATLAS[M.key];if(a)return{style:a.style,farm:a.farm};
  let st=(D&&D.hstyle)||'';
  if(!st&&D&&D.cities&&D.cities[0])st=D.cities[0][3]||'';
  if(!st)st=M.theme==='snow'?'russia':M.theme==='green'?'europe':'mideast';
  const farm=M.theme==='snow'?0:(M.theme==='green'||M.theme==='temperate')?2:(M.rivers&&M.rivers.length)?1:0;
  return{style:st,farm};
}

// 8-neighbor simple-point check: prevents placing a building cell that disconnects passable land around it
function gmIsSimplePoint(grid,cx,cy){
  if(cx<1||cy<1||cx>=GW-1||cy>=GH-1)return false;
  const o=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
  let trans=0,cnt=0;
  for(let k=0;k<8;k++){
    const a=o[k],b=o[(k+1)&7];
    const va=grid[(cy+a[1])*GW+(cx+a[0])],vb=grid[(cy+b[1])*GW+(cx+b[0])];
    const pa=(va===0||va===2),pb=(vb===0||vb===2);
    if(pa)cnt++;
    if(!pa&&pb)trans++;
  }
  return cnt>=2&&trans<=1;
}

// Build planned ring of settlements for any map (returns array of [name, dx, dy, tier, role, ringIdx])
function gmPlanFor(M,D){
  const a=GM_ATLAS[M.key];if(a&&a.ring&&a.ring.length)return a.ring;
  const me=GM_ME_NAMES[M.key];
  const roles=['market','crossroads','industrial','garrison'];
  const out=[];
  if(D&&D.cities&&D.cities.length){
    const wk=typeof WK!=='undefined'?WK:1;
    // Sort existing cities largest-first so the core becomes a Big City, inner ones Suburbs/Towns, outer Villages
    const src=D.cities.slice();
    // Deduplicate near-overlapping entries and cap at 9 for clean balanced capture rings
    const picked=[];
    // Prefer center city first
    src.sort((p,q)=>Math.hypot(p[0]-1600,p[1]-1100)-Math.hypot(q[0]-1600,q[1]-1100));
    if(src.length)picked.push(src.shift());
    // Spread remaining evenly
    for(let i=0;i<src.length&&picked.length<9;i++){
      const c=src[i];
      if(picked.some(p=>Math.hypot(p[0]-c[0],p[1]-c[1])<280))continue;
      picked.push(c);
    }
    const meta=gmInferMeta(M,D),bank=GM_REG_BANK[meta.style]||GM_REG_BANK.mideast;
    for(let i=0;i<picked.length;i++){
      const c=picked[i],nm=(me&&me[i])||bank[i%bank.length];
      const tier=i===0?'city':i<=4?(c[2]>=95?'suburb':'town'):(c[2]>=85?'town':'village');
      const ringIdx=i===0?0:i<=4?1:2;
      out.push([nm,c[0],c[1],tier,roles[i%4],ringIdx]);
    }
    void wk;
    return out;
  }
  // Last-resort ring (never hits built-in 128 maps; only user custom maps)
  const meta=gmInferMeta(M,D),bank=GM_REG_BANK[meta.style]||GM_REG_BANK.mideast;
  const pts=[[1600,1100,'city',0],[1120,760,'suburb',1],[2080,1440,'suburb',1],[2080,760,'town',1],[1120,1440,'town',1],[1600,560,'village',2],[1600,1640,'village',2]];
  for(let i=0;i<pts.length;i++)out.push([bank[i%bank.length],pts[i][0],pts[i][1],pts[i][2],roles[i%4],pts[i][3]]);
  return out;
}

function gmSnapSpot(M,dx,dy,placed,baseSlots){
  const wk=typeof WK!=='undefined'?WK:1;
  const sx=Math.max(150,Math.min(MAPW-150,dx*wk)),sy=Math.max(150,Math.min(MAPH-150,dy*wk));
  const minB=M.amphib?330:410,minO=105,minBr=130;
  const ok=(px,py,bM,tM,eM)=>{
    if(px<130||py<130||px>MAPW-130||py>MAPH-130)return false;
    const cx=Math.floor(px/CELL),cy=Math.floor(py/CELL);
    if(cx<2||cy<2||cx>=GW-2||cy>=GH-2||M.grid[cy*GW+cx]!==0)return false;
    if(M.edge(px,py)>-eM||M.mtn(px,py)>-42)return false;
    for(let i=0;i<baseSlots.length;i++)if(Math.hypot(px-baseSlots[i][0],py-baseSlots[i][1])<bM)return false;
    for(let i=0;i<M.fields.length;i++)if(Math.hypot(px-M.fields[i].x,py-M.fields[i].y)<minO)return false;
    for(let i=0;i<M.oil.length;i++)if(Math.hypot(px-M.oil[i].x,py-M.oil[i].y)<minO)return false;
    for(let i=0;i<(M.tech||[]).length;i++)if(Math.hypot(px-M.tech[i].x,py-M.tech[i].y)<minO)return false;
    for(let i=0;i<M.bridges.length;i++)if(Math.hypot(px-M.bridges[i].x,py-M.bridges[i].y)<minBr)return false;
    for(let i=0;i<placed.length;i++)if(Math.hypot(px-placed[i].x,py-placed[i].y)<tM)return false;
    return true;
  };
  for(const [bM,tM,eM] of [[minB,240,56],[minB,185,44],[minB-40,145,38]]){
    for(let r=0;r<=320;r+=32){
      const n=r===0?1:12;
      for(let k=0;k<n;k++){
        const a=k*Math.PI*2/n,px=sx+Math.cos(a)*r,py=sy+Math.sin(a)*r;
        if(ok(px,py,bM,tM,eM))return[px,py];
      }
    }
  }
  return null;
}

// Re-open any existing city buildings inside the open central plaza of a settlement so capture rings are unobstructed
function gmClearPlaza(M,sx,sy,plaza){
  const p2=plaza*plaza,keep=[];
  for(let i=0;i<M.cityBlds.length;i++){
    const b=M.cityBlds[i],dx=b.x-sx,dy=b.y-sy;
    if(dx*dx+dy*dy<p2){
      const cx=Math.floor(b.x/CELL),cy=Math.floor(b.y/CELL);
      if(cx>=0&&cy>=0&&cx<GW&&cy<GH&&M.grid[cy*GW+cx]===3)M.grid[cy*GW+cx]=0;
      continue;
    }
    keep.push(b);
  }
  M.cityBlds=keep;
}

function gmTallFor(style,core,tier,R){
  if(tier==='village')return 5.5+R()*4.5;
  if(tier==='suburb')return 8+R()*8;
  if(tier==='town')return 9+core*10+R()*5;
  // Big City downtown skyline scaled by regional architecture
  if(style==='gulfcity')return core>.42?34+core*40*R():12+R()*8;
  if(style==='america')return core>.45?28+core*38*R():10+R()*7;
  if(style==='korea')return core>.4?22+core*30*R():12+R()*6;
  if(style==='russia')return 16+core*24*R();
  if(style==='asia')return 14+core*24*R();
  if(style==='yemen')return 14+R()*16;
  if(style==='japan')return 11+core*14*R();
  if(style==='europe'||style==='turkey')return 10+core*14*R();
  return 10+core*16*R();
}

function gmBuildSettlements(M,D){
  const meta=gmInferMeta(M,D);
  M.gmMeta=meta;
  M.settlements=[];
  const plan=gmPlanFor(M,D);
  if(!plan||!plan.length)return;
  const wk=typeof WK!=='undefined'?WK:1;
  const baseSlots=(typeof BASE_SLOTS!=='undefined'&&BASE_SLOTS.length?BASE_SLOTS:BASES).concat(BASES);
  const grid=M.grid;
  const placed=[];
  const GLOBAL_MAX=300;
  // Tag existing M.cities/M.hamlets for reuse while preventing duplicate clutter
  const usedCity=new Set();
  const minB=M.amphib?340:420;
  const origR=[];for(let i=0;i<M.cities.length;i++)origR.push(M.cities[i]);

  for(let i=0;i<plan.length;i++){
    const [name,dx,dy,tierRaw,role,ringRaw]=plan[i];
    const tier=GM_TIERS[tierRaw]?tierRaw:'town',T=GM_TIERS[tier];
    const ring=ringRaw|0;
    const p=gmSnapSpot(M,dx,dy,placed,baseSlots);
    if(!p)continue;
    const sx=Math.round(p[0]),sy=Math.round(p[1]);
    const realR=Math.round(T.r*Math.pow(Math.min(wk,3.0),0.55));
    const capR=Math.round(T.capR*Math.pow(Math.min(wk,2.2),0.15));

    // Adopt an existing city entry if one already covers this ground
    let cityObj=null;
    for(let ci=0;ci<origR.length;ci++){
      if(usedCity.has(ci))continue;
      const c=origR[ci];
      if(Math.hypot(c.x-sx,c.y-sy)<Math.max(c.r*.85,realR*.75)){cityObj=c;usedCity.add(ci);break;}
    }
    if(cityObj){
      cityObj.name=name;cityObj.tier=tier;cityObj.role=role;cityObj.ring=ring;cityObj.ham=tier==='village';
      if(cityObj.r<realR*.75)cityObj.r=realR;
    }else{
      cityObj={x:sx,y:sy,r:realR,style:meta.style,tier,role,ring,name,ham:tier==='village'};
      M.cities.push(cityObj);
    }

    // Keep central capture plaza open and clear of obstacles
    gmClearPlaza(M,sx,sy,T.plaza);

    // Count existing buildings inside realR and add tier-matched blocks up to T.maxB (and GLOBAL_MAX)
    let have=0;
    for(let bi=0;bi<M.cityBlds.length;bi++){
      const b=M.cityBlds[bi];
      if(Math.hypot(b.x-sx,b.y-sy)<realR*1.05)have++;
    }
    if(have<T.maxB&&M.cityBlds.length<GLOBAL_MAX){
      // Position-seeded PRNG guarantees ground/grid determinism across seeds (battlemapfair same check!)
      const R=mulberry(((sx|0)*73856093^(sy|0)*19349663)>>>0);
      const gx0=Math.floor(sx/CELL),gy0=Math.floor(sy/CELL);
      const i0=Math.floor((sx-realR)/CELL),i1=Math.ceil((sx+realR)/CELL);
      const j0=Math.floor((sy-realR)/CELL),j1=Math.ceil((sy+realR)/CELL);
      const cand=[];
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
        if(i<2||j<2||i>=GW-2||j>=GH-2)continue;
        // Wide 3-cell cross-boulevards + 1-cell side streets every 3 cells
        if(Math.abs(i-gx0)<=1||Math.abs(j-gy0)<=1)continue;
        if(((i-gx0)%3+3)%3===0||((j-gy0)%3+3)%3===0)continue;
        const x=i*CELL+CELL/2,y=j*CELL+CELL/2,d=Math.hypot(x-sx,y-sy);
        if(d>realR||d<T.plaza+8)continue;
        if(grid[j*GW+i]!==0)continue;
        if(M.edge(x,y)>-75||M.mtn(x,y)>-65)continue;
        let bad=false;
        for(let q=0;q<baseSlots.length;q++)if(Math.hypot(x-baseSlots[q][0],y-baseSlots[q][1])<minB){bad=true;break;}
        if(bad)continue;
        for(let q=0;q<M.fields.length;q++)if(Math.hypot(x-M.fields[q].x,y-M.fields[q].y)<115){bad=true;break;}
        if(bad)continue;
        for(let q=0;q<M.oil.length;q++)if(Math.hypot(x-M.oil[q].x,y-M.oil[q].y)<115){bad=true;break;}
        if(bad)continue;
        for(let q=0;q<(M.tech||[]).length;q++)if(Math.hypot(x-M.tech[q].x,y-M.tech[q].y)<115){bad=true;break;}
        if(bad)continue;
        for(let q=0;q<M.bridges.length;q++)if(Math.hypot(x-M.bridges[q].x,y-M.bridges[q].y)<140){bad=true;break;}
        if(bad)continue;
        cand.push([d,i,j,x,y]);
      }
      // Fill inner lots first so Big Cities have a dense core and Villages cluster around the plaza
      cand.sort((a,b)=>a[0]-b[0]);
      for(let ci=0;ci<cand.length&&have<T.maxB&&M.cityBlds.length<GLOBAL_MAX;ci++){
        const [d,i,j,x,y]=cand[ci];
        if(!gmIsSimplePoint(grid,i,j))continue;
        const core=Math.max(0,1-d/realR);
        const keepProb=tier==='city'?(.55+.4*core):tier==='suburb'?(.45+.35*core):tier==='town'?(.5+.3*core):.65;
        if(R()>keepProb)continue;
        grid[j*GW+i]=3;
        const st=tier==='village'&&meta.style==='gulfcity'?'yemen':meta.style;
        const h=gmTallFor(st,core,tier,R);
        if((tier==='suburb'&&R()<.45)||(tier==='village'&&R()<.35)){
          const subN=tier==='suburb'?2:1;
          for(let q=0;q<subN&&have<T.maxB&&M.cityBlds.length<GLOBAL_MAX;q++){
            const ox=(q===0?-1:1)*CELL*.22,oy=(R()<.5?-1:1)*CELL*.2;
            M.cityBlds.push({x:x+ox,y:y+oy,w:CELL*(.38+R()*.1),d:CELL*(.38+R()*.1),h:h*(.75+R()*.45),style:st,core,v:R(),ham:tier==='village'?1:0});
            have++;
          }
        }else{
          M.cityBlds.push({x,y,w:CELL*(.72+R()*.18),d:CELL*(.72+R()*.18),h,style:st,core,v:R(),ham:tier==='village'?1:0});
          have++;
        }
      }
    }

    const row={i:placed.length,name,tier,role,ring,x:sx,y:sy,r:realR,capR,style:meta.style};
    placed.push(row);
    M.settlements.push(row);
  }
}

// ---------- Deterministic 3-tier Google Maps Road Network ----------
function gmRegMap(grid){
  const a=new Int32Array(GW*GH),st=[];let id=0;
  for(let i=0;i<a.length;i++){
    if(a[i]||(grid[i]!==0&&grid[i]!==2))continue;
    id++;a[i]=id;st.push(i);
    while(st.length){
      const c=st.pop(),cx=c%GW,cy=(c/GW)|0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;
        if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
        const n=ny*GW+nx;if(a[n]||(grid[n]!==0&&grid[n]!==2))continue;
        if(dx&&dy&&((grid[cy*GW+nx]!==0&&grid[cy*GW+nx]!==2)||(grid[ny*GW+cx]!==0&&grid[ny*GW+cx]!==2)))continue;
        a[n]=id;st.push(n);
      }
    }
  }
  return a;
}

function gmRegAt(reg,grid,x,y){
  const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);
  if(cx>=0&&cy>=0&&cx<GW&&cy<GH&&reg[cy*GW+cx])return reg[cy*GW+cx];
  for(let r=1;r<=6;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
    const nx=cx+dx,ny=cy+dy;
    if(nx>=0&&ny>=0&&nx<GW&&ny<GH&&(grid[ny*GW+nx]===0||grid[ny*GW+nx]===2))return reg[ny*GW+nx];
  }
  return 0;
}

function gmLineClear(M,ax,ay,bx,by){
  const L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(L/(CELL*.75))),grid=M.grid;
  for(let i=1;i<n;i++){
    const t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t;
    const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);
    if(cx<0||cy<0||cx>=GW||cy>=GH)return false;
    const v=grid[cy*GW+cx];
    if(v!==0&&v!==2)return false;
    if(v===0&&M.edge(x,y)>-18)return false;
  }
  return true;
}

function gmSmoothPts(M,pts){
  if(!pts||pts.length<3)return pts;
  let cur=pts;
  for(let pass=0;pass<1;pass++){
    const out=[cur[0]];
    for(let i=0;i<cur.length-1;i++){
      const a=cur[i],b=cur[i+1];
      const q1=[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25];
      const q2=[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75];
      const c1x=Math.floor(q1[0]/CELL),c1y=Math.floor(q1[1]/CELL),c2x=Math.floor(q2[0]/CELL),c2y=Math.floor(q2[1]/CELL);
      const ok1=c1x>=0&&c1y>=0&&c1x<GW&&c1y<GH&&(M.grid[c1y*GW+c1x]===0||M.grid[c1y*GW+c1x]===2);
      const ok2=c2x>=0&&c2y>=0&&c2x<GW&&c2y<GH&&(M.grid[c2y*GW+c2x]===0||M.grid[c2y*GW+c2x]===2);
      if(i>0&&ok1)out.push(q1);
      if(i<cur.length-2&&ok2)out.push(q2);
    }
    out.push(cur[cur.length-1]);
    cur=out;
  }
  return cur;
}

function gmBuildRoads(M,D){
  M.roadNet=[];M.junctions=[];
  const wk=typeof WK!=='undefined'?WK:1;
  const reg=gmRegMap(M.grid);
  const seen=new Set();
  const budget={astar:24};
  const S=M.settlements||[];

  // Nodes: bases first, then settlements, then bridge ends
  const nodes=[];
  for(let i=0;i<BASES.length;i++)nodes.push({x:BASES[i][0],y:BASES[i][1],kind:'base',reg:gmRegAt(reg,M.grid,BASES[i][0],BASES[i][1]),id:'b'+i});
  for(let i=0;i<S.length;i++)nodes.push({x:S[i].x,y:S[i].y,kind:'set',tier:S[i].tier,ring:S[i].ring,role:S[i].role,reg:gmRegAt(reg,M.grid,S[i].x,S[i].y),id:'s'+i});
  const par=nodes.map((_,i)=>i);
  const fd=i=>par[i]===i?i:(par[i]=fd(par[i]));
  const linkKey=(a,b)=>a<b?a*1024+b:b*1024+a;

  const addRoad=(pts,w,tier)=>{if(pts&&pts.length>=2)M.roadNet.push({pts,w,tier});};
  const linkPair=(a,b,w,tier,loose)=>{
    if(a===b||a<0||b<0||a>=nodes.length||b>=nodes.length)return false;
    const A=nodes[a],B=nodes[b],kk=linkKey(a,b);
    if(seen.has(kk))return true;
    if(A.reg&&B.reg&&A.reg!==B.reg)return false;
    const d=Math.hypot(A.x-B.x,A.y-B.y);
    let pts=null;
    if(gmLineClear(M,A.x,A.y,B.x,B.y)){
      const k=Math.max(2,Math.ceil(d/260));pts=[];
      for(let i=0;i<=k;i++)pts.push([A.x+(B.x-A.x)*i/k,A.y+(B.y-A.y)*i/k]);
    }else if(budget.astar>0&&typeof roadRoute==='function'){
      budget.astar--;
      pts=roadRoute(M.grid,A.x,A.y,B.x,B.y,loose?48000:24000);
      if(pts){
        let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
        if(!loose&&L>2.1*d)pts=null;
        else pts=gmSmoothPts(M,pts);
      }
    }
    if(!pts)return false;
    seen.add(kk);
    par[fd(a)]=fd(b);
    addRoad(pts,w,tier);
    return true;
  };

  // 1. Authored roads from Battle maps (scaled by WK)
  if(M.roads&&M.roads.length){
    for(let i=0;i<M.roads.length;i++){
      const r=M.roads[i];if(!r||r.length<2)continue;
      addRoad(r.map(([x,y])=>[x*wk,y*wk]),24,2);
    }
  }

  // 2. Bridge decks are always Tier 3 highway crossings
  for(let i=0;i<M.bridges.length;i++){
    const b=M.bridges[i];
    addRoad([b.a,[b.x,b.y],b.b],34,3);
  }

  // 3. Outer/Inner Beltway Ring Highway (sort ring>=1 settlements by angle around map center)
  const ringNodes=[];
  for(let i=0;i<nodes.length;i++){
    if(nodes[i].kind==='set'&&nodes[i].tier!=='village')ringNodes.push(i);
  }
  if(ringNodes.length>=3){
    ringNodes.sort((a,b)=>Math.atan2(nodes[a].y-MAPH/2,nodes[a].x-MAPW/2)-Math.atan2(nodes[b].y-MAPH/2,nodes[b].x-MAPW/2));
    for(let i=0;i<ringNodes.length;i++){
      const a=ringNodes[i],b=ringNodes[(i+1)%ringNodes.length];
      if(Math.hypot(nodes[a].x-nodes[b].x,nodes[a].y-nodes[b].y)<=1600*wk)linkPair(a,b,34,3,false);
    }
  }

  // 4. Main Highways (Tier 3): each Base HQ -> 2 nearest reachable settlements; Big Cities -> nearest inner nodes + bridges
  const baseCount=BASES.length;
  for(let i=0;i<baseCount;i++){
    const cands=[];
    for(let j=baseCount;j<nodes.length;j++){
      if(nodes[i].reg&&nodes[j].reg&&nodes[i].reg!==nodes[j].reg)continue;
      cands.push([Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y),j]);
    }
    cands.sort((p,q)=>p[0]-q[0]);
    let got=0;for(const [,j] of cands){if(got>=2)break;if(linkPair(i,j,34,3,false))got++;}
  }
  for(let i=baseCount;i<nodes.length;i++){
    if(nodes[i].tier!=='city')continue;
    const cands=[];
    for(let j=baseCount;j<nodes.length;j++){
      if(i===j||(nodes[i].reg&&nodes[j].reg&&nodes[i].reg!==nodes[j].reg))continue;
      cands.push([Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y),j]);
    }
    cands.sort((p,q)=>p[0]-q[0]);
    let got=0;for(const [,j] of cands){if(got>=3)break;if(linkPair(i,j,32,3,false))got++;}
    // Bridge approach spokes from Big Cities
    for(let bi=0;bi<M.bridges.length&&bi<4;bi++){
      const br=M.bridges[bi];
      const ep=Math.hypot(br.a[0]-nodes[i].x,br.a[1]-nodes[i].y)<Math.hypot(br.b[0]-nodes[i].x,br.b[1]-nodes[i].y)?br.a:br.b;
      const d=Math.hypot(ep[0]-nodes[i].x,ep[1]-nodes[i].y);
      if(d<850*wk&&gmLineClear(M,nodes[i].x,nodes[i].y,ep[0],ep[1]))addRoad([[nodes[i].x,nodes[i].y],[ep[0],ep[1]]],32,3);
    }
  }

  // 5. Regional Roads (Tier 2): every suburb/town to 2 nearest reachable nodes + Union-Find landmass connector
  for(let i=baseCount;i<nodes.length;i++){
    if(nodes[i].tier==='village')continue;
    const cands=[];
    for(let j=0;j<nodes.length;j++){
      if(i===j||(nodes[i].reg&&nodes[j].reg&&nodes[i].reg!==nodes[j].reg))continue;
      cands.push([Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y),j]);
    }
    cands.sort((p,q)=>p[0]-q[0]);
    let got=0;for(const [,j] of cands){if(got>=2)break;if(linkPair(i,j,24,2,false))got++;}
  }
  for(let g=0;g<nodes.length;g++){
    let bp=null,bd=1e18;
    for(let a=0;a<nodes.length;a++)for(let b=a+1;b<nodes.length;b++){
      if(fd(a)===fd(b)||(nodes[a].reg&&nodes[b].reg&&nodes[a].reg!==nodes[b].reg))continue;
      const d=Math.hypot(nodes[a].x-nodes[b].x,nodes[a].y-nodes[b].y);
      if(d<bd){bd=d;bp=[a,b];}
    }
    if(!bp)break;
    if(!linkPair(bp[0],bp[1],24,2,true))par[fd(bp[0])]=fd(bp[1]);
  }

  // 6. Rural Village Lanes (Tier 1) & Resource Access Spurs (Oil / Tech Buildings)
  for(let i=baseCount;i<nodes.length;i++){
    if(nodes[i].tier!=='village')continue;
    const cands=[];
    for(let j=0;j<nodes.length;j++){
      if(i===j||(nodes[i].reg&&nodes[j].reg&&nodes[i].reg!==nodes[j].reg))continue;
      cands.push([Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y),j]);
    }
    cands.sort((p,q)=>p[0]-q[0]);
    let got=0;for(const [,j] of cands){if(got>=2)break;if(linkPair(i,j,15,1,false))got++;}
  }
  const spurs=(M.oil||[]).concat(M.tech||[]);
  for(let i=0;i<spurs.length;i++){
    const o=spurs[i];if(o.sea)continue;
    const oReg=gmRegAt(reg,M.grid,o.x,o.y);
    let best=null,bd=1e18;
    for(let j=0;j<nodes.length;j++){
      if(oReg&&nodes[j].reg&&oReg!==nodes[j].reg)continue;
      const d=Math.hypot(o.x-nodes[j].x,o.y-nodes[j].y);
      if(d<380*wk&&d<bd){bd=d;best=nodes[j];}
    }
    if(best&&gmLineClear(M,o.x,o.y,best.x,best.y))addRoad([[o.x,o.y],[best.x,best.y]],14,1);
  }

  // 7. Roundabouts & major junctions at non-village settlements
  for(let i=0;i<S.length;i++){
    const s=S[i];
    if(s.tier==='village')continue;
    M.junctions.push([s.x,s.y,s.tier==='city'?32:22,(s.tier==='city'||s.role==='crossroads')?3:2]);
  }
  void D;
}

// ---------- Determinism-safe RP sampling (runs identically in sim=true and draw=true passes) ----------
function gmFillRoadPts(M,RP){
  const RN=M&&M.roadNet;if(!RN||!RN.length||!RP)return;
  const wk=typeof WK!=='undefined'?WK:1,step=90*Math.max(1,wk/3);
  for(let ri=0;ri<RN.length;ri++){
    const P=RN[ri].pts;if(!P||P.length<2)continue;
    for(let i=0;i<P.length-1;i++){
      const ax=P[i][0],ay=P[i][1],bx=P[i+1][0],by=P[i+1][1],L=Math.hypot(bx-ax,by-ay);
      const n=Math.max(1,Math.ceil(L/step));
      for(let j=0;j<=n;j++)RP.push([ax+(bx-ax)*j/n,ay+(by-ay)*j/n]);
    }
  }
}

// Stamp G.roadMask (C=16 simulation grid) from M.roadNet & M.bridges
function gmStampRoadMask(M){
  const rm=typeof G!=='undefined'&&G&&G.roadMask;if(!rm||!M)return;
  const {C,w,h,d,f}=rm;
  const stamp=(pts,hw,tier)=>{
    if(!pts||pts.length<2)return;
    const r0=hw*.75,r1=hw*1.3,R=r1/C+1;
    for(let i=1;i<pts.length;i++){
      const ax=pts[i-1][0]/C,ay=pts[i-1][1]/C,bx=pts[i][0]/C,by=pts[i][1]/C,dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1e-6;
      const x0=Math.max(0,Math.floor(Math.min(ax,bx)-R)),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx)+R));
      const y0=Math.max(0,Math.floor(Math.min(ay,by)-R)),y1=Math.min(h-1,Math.ceil(Math.max(ay,by)+R));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const px=x+.5-ax,py=y+.5-ay,tt=Math.max(0,Math.min(1,(px*dx+py*dy)/L2)),q=Math.hypot(px-dx*tt,py-dy*tt)*C;
        if(q>=r1)continue;
        const u=Math.max(0,Math.min(1,(q-r0)/(r1-r0))),v=1-u*u*(3-2*u),k=y*w+x;
        if(v>f[k])f[k]=v;
        if(v>.2&&tier>d[k])d[k]=tier;
      }
    }
  };
  const RN=M.roadNet||[];
  for(let i=0;i<RN.length;i++)stamp(RN[i].pts,RN[i].w*.5,RN[i].tier);
  const BR=M.bridges||[];
  for(let i=0;i<BR.length;i++)stamp([BR[i].a,BR[i].b],20,3);
}

// ---------- Satellite Agricultural Patchwork (draw=true only; local PRNG, never touches global srand) ----------
function gmPaintFarm(t,M){
  const farm=(M.gmMeta&&M.gmMeta.farm)|0;
  if(!farm||M.theme==='snow')return;
  const R=mulberry(((M.seed|0)*97+13)>>>0);
  const green=M.theme==='green'||M.theme==='temperate';
  const pals=green
    ?['rgba(96,118,62,.24)','rgba(116,130,68,.22)','rgba(138,128,76,.20)','rgba(84,104,58,.24)','rgba(122,102,70,.18)']
    :['rgba(104,122,68,.22)','rgba(124,132,74,.20)','rgba(92,110,64,.22)','rgba(136,120,84,.18)'];
  const count=farm===2?95:55;
  const wk=typeof WK!=='undefined'?WK:1;
  t.save();
  for(let k=0;k<count;k++){
    const cx=120+R()*(MAPW-240),cy=120+R()*(MAPH-240);
    const ed=M.edge(cx,cy);
    if(ed>-38)continue;
    if(farm===1&&ed<-380*wk)continue;
    if(M.mtn(cx,cy)>-35)continue;
    if(M.cityNear(cx,cy,30))continue;
    let nearB=false;for(let bi=0;bi<BASES.length;bi++)if(Math.hypot(cx-BASES[bi][0],cy-BASES[bi][1])<340){nearB=true;break;}
    if(nearB)continue;
    const ang=Math.floor(R()*4)*.39+(R()-.5)*.12;
    const pw=(85+R()*110)*Math.min(1.5,wk/2.5),ph=(52+R()*82)*Math.min(1.5,wk/2.5);
    t.save();
    t.translate(cx,cy);t.rotate(ang);
    t.fillStyle=pals[(R()*pals.length)|0];
    t.fillRect(-pw/2,-ph/2,pw,ph);
    // Thin field divider / hedge row
    t.strokeStyle='rgba(54,60,42,.22)';t.lineWidth=2.5;
    t.strokeRect(-pw/2,-ph/2,pw,ph);
    // Subtle plow furrows
    t.strokeStyle='rgba(48,44,32,.08)';t.lineWidth=1.5;
    const rows=3+((R()*3)|0);
    for(let r=1;r<rows;r++){const yy=-ph/2+ph*r/rows;t.beginPath();t.moveTo(-pw/2+4,yy);t.lineTo(pw/2-4,yy);t.stroke();}
    t.restore();
  }
  t.restore();
}

// ---------- Urban Aprons, Internal Street Grids & 3-Tier Asphalt Roads (draw=true; local PRNG) ----------
function gmPaintUrbanAndRoads(t,M,rdOut){
  // 1. Urban ground aprons & subtle internal street grids aligned per settlement
  const cs=M.cities||[];
  for(let i=0;i<cs.length;i++){
    const c=cs[i],tier=c.tier||(c.ham?'village':'town');
    const pad=tier==='city'?1.28:tier==='suburb'?1.22:tier==='town'?1.18:1.12;
    const g=t.createRadialGradient(c.x,c.y,c.r*.25,c.x,c.y,c.r*pad);
    const col=tier==='city'?'rgba(104,104,102,.62)':tier==='suburb'?'rgba(116,118,112,.48)':tier==='town'?'rgba(122,120,114,.42)':'rgba(124,116,102,.32)';
    g.addColorStop(0,col);g.addColorStop(.7,col.replace(/\.[\d]+\)$/,'.28)'));g.addColorStop(1,'rgba(110,108,104,0)');
    t.fillStyle=g;t.beginPath();t.arc(c.x,c.y,c.r*pad,0,Math.PI*2);t.fill();
    // Neutral-grey block grid inside cities/suburbs/towns (survives green color grader as asphalt!)
    if(tier!=='village'){
      t.save();t.strokeStyle='rgba(88,88,88,.48)';t.lineWidth=tier==='city'?9:7;
      const sx=Math.floor(c.x/CELL)*CELL+CELL/2,sy=Math.floor(c.y/CELL)*CELL+CELL/2,Rn=Math.floor(c.r/CELL);
      for(let k=-Rn;k<=Rn;k+=3){
        const hy=sy+k*CELL,dx=Math.sqrt(Math.max(0,c.r*c.r-(hy-c.y)*(hy-c.y)));
        if(dx>CELL){t.beginPath();t.moveTo(c.x-dx*.92,hy);t.lineTo(c.x+dx*.92,hy);t.stroke();}
        const vx=sx+k*CELL,dy=Math.sqrt(Math.max(0,c.r*c.r-(vx-c.x)*(vx-c.x)));
        if(dy>CELL){t.beginPath();t.moveTo(vx,c.y-dy*.92);t.lineTo(vx,c.y+dy*.92);t.stroke();}
      }
      // Open plaza pad in the center
      t.fillStyle=tier==='city'?'#969694':'#9d9c98';
      t.beginPath();t.arc(c.x,c.y,tier==='city'?42:30,0,Math.PI*2);t.fill();
      t.restore();
    }
  }

  // 2. Paint 3-tier road network in ascending order so Highways cleanly top Regional Roads & Village Lanes
  const RN=M.roadNet||[];
  const pathOf=pts=>{t.beginPath();t.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<pts.length-1;k++){const mx=(pts[k][0]+pts[k+1][0])*.5,my=(pts[k][1]+pts[k+1][1])*.5;t.quadraticCurveTo(pts[k][0],pts[k][1],mx,my);}t.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);};
  t.save();t.lineCap='round';t.lineJoin='round';
  for(let tier=1;tier<=3;tier++){
    for(let i=0;i<RN.length;i++){
      const r=RN[i];if(r.tier!==tier||!r.pts||r.pts.length<2)continue;
      const w=r.w;
      // Verge / embankment blend
      pathOf(r.pts);t.strokeStyle=tier===3?'rgba(112,110,104,.35)':tier===2?'rgba(118,114,106,.28)':'rgba(128,118,100,.24)';t.lineWidth=w+18;t.stroke();
      // Dark shoulder casing
      pathOf(r.pts);t.strokeStyle=tier===3?'rgba(56,56,56,.68)':tier===2?'rgba(64,64,64,.52)':'rgba(78,74,66,.35)';t.lineWidth=w+6;t.stroke();
      // Neutral-grey asphalt carriageway (neutral RGB keeps asphalt grey after green-map shader pass!)
      pathOf(r.pts);t.strokeStyle=tier===3?'#7a7a7a':tier===2?'#868686':'#9e9a92';t.lineWidth=w;t.stroke();
      if(rdOut&&tier>=1)rdOut.push([r.pts,w]);
    }
  }
  // Roundabout islands
  const JN=M.junctions||[];
  for(let i=0;i<JN.length;i++){
    const [jx,jy,jr,jt]=JN[i];
    t.fillStyle=jt>=3?'#545454':'#666666';t.beginPath();t.arc(jx,jy,jr+5,0,Math.PI*2);t.fill();
    t.fillStyle=jt>=3?'#7e7e7e':'#8a8a8a';t.beginPath();t.arc(jx,jy,jr+1,0,Math.PI*2);t.fill();
    t.fillStyle=M.theme==='snow'?'#c8ced6':'#7b8472';t.beginPath();t.arc(jx,jy,Math.max(8,jr*.42),0,Math.PI*2);t.fill();
  }
  t.restore();
}

// ---------- Crisp Road Markings (drawn AFTER putImageData color grading so stripes stay crisp!) ----------
function gmPaintMarkings(t,M){
  const RN=M.roadNet||[];if(!RN.length)return;
  const pathOf=pts=>{t.beginPath();t.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<pts.length-1;k++){const mx=(pts[k][0]+pts[k+1][0])*.5,my=(pts[k][1]+pts[k+1][1])*.5;t.quadraticCurveTo(pts[k][0],pts[k][1],mx,my);}t.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);};
  t.save();t.lineCap='butt';t.lineJoin='round';
  for(let i=0;i<RN.length;i++){
    const r=RN[i];if(!r.pts||r.pts.length<2||r.tier<2)continue;
    if(r.tier===3){
      // Highway dashed amber-white centerline + thin outer edge lines
      t.setLineDash([18,16]);pathOf(r.pts);t.strokeStyle='rgba(232,208,136,.72)';t.lineWidth=2.6;t.stroke();
      t.setLineDash([]);
    }else{
      // Regional road subtle pale dashed centerline
      t.setLineDash([12,16]);pathOf(r.pts);t.strokeStyle='rgba(222,222,216,.48)';t.lineWidth=1.6;t.stroke();
      t.setLineDash([]);
    }
  }
  // Roundabout lane rings & Big City plaza crosswalk hints
  const JN=M.junctions||[];
  t.strokeStyle='rgba(228,224,208,.55)';t.lineWidth=1.5;t.setLineDash([8,8]);
  for(let i=0;i<JN.length;i++){
    const [jx,jy,jr]=JN[i];
    t.beginPath();t.arc(jx,jy,jr*.72,0,Math.PI*2);t.stroke();
  }
  t.setLineDash([]);
  // Subtle crosswalk stripes around Big City plazas
  const S=M.settlements||[];
  t.fillStyle='rgba(230,228,220,.46)';
  for(let i=0;i<S.length;i++){
    const s=S[i];if(s.tier!=='city')continue;
    const off=46;
    for(const [dx,dy,hor] of [[0,-off,1],[0,off,1],[-off,0,0],[off,0,0]]){
      for(let q=-12;q<=12;q+=6){
        if(hor)t.fillRect(s.x+q-1.5,s.y+dy-4,3,8);
        else t.fillRect(s.x+dx-4,s.y+q-1.5,8,3);
      }
    }
  }
  t.restore();
}
