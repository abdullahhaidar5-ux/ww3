/* ================= GOOGLE MAPS ATLAS, SETTLEMENT BELTS, 3-TIER ROADS & SATELLITE TERRAIN =================
   Pure deterministic module (zero Math.random, zero DOM/window/THREE).
   Loaded in both browser and Node/Cloudflare servers via orch/headless.mjs SIM_FILES.
   Every map receives realistic concentric/geographic rings of Big Cities, Suburbs, Towns, and Villages
   plus a 3-tier road network (Highways/Beltways, Regional Roads, Rural Village Lanes & Spurs)
   and subtle satellite agricultural field patchwork. */

const GM_TIERS={
  city:{label:'Big City',short:'CITY',r:142,capR:112,plaza:52,maxB:36,incMul:1.5,libMul:1.5,volT:45,col:'#ffd460'},
  suburb:{label:'Suburb',short:'SUBURB',r:100,capR:96,plaza:40,maxB:24,incMul:1.15,libMul:1.1,volT:55,col:'#7ec8ff'},
  town:{label:'Town',short:'TOWN',r:84,capR:90,plaza:40,maxB:18,incMul:1.0,libMul:1.0,volT:55,col:'#6ae6a4'},
  village:{label:'Village',short:'VILLAGE',r:70,capR:86,plaza:28,maxB:16,incMul:0.75,libMul:0.6,volT:65,col:'#d8b88a'}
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
    ['Sidon',580,260,'city','market',0,'South Governorate · Mediterranean Coast'],
    ['Tyre',470,1430,'city','market',0,'Historic Coastal Port · South Lebanon'],
    ['Nabatieh',1620,380,'suburb','crossroads',0,'Nabatieh Governorate Center'],
    ['Jezzine',2350,330,'suburb','industrial',1,'Jezzine District · Mountain Pines'],
    ['Arab Salim',2020,340,'village','garrison',1,'Iqlim al-Tuffah · Nabatieh District'],
    ['Sarafand',560,620,'town','industrial',1,'Sidon Coast · M51 Corridor'],
    ['Marjayoun',2520,920,'suburb','garrison',1,'Marjayoun Ridge · Litani Overlook'],
    ['Bint Jbeil',1550,1880,'town','crossroads',1,'Bint Jbeil District Hub'],
    ['Tebnine',1320,1560,'town','garrison',1,'Central Jabal Amel Highlands'],
    ['Qana',1020,1660,'village','market',2,'Tyre District · Olive Hills'],
    ['Khiam',2680,720,'village','garrison',2,'Khiam Plain · Hermon Foothills'],
    ['Naqoura',480,1780,'village','crossroads',2,'Mediterranean Border Coast']]},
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

// Micro-atlas cartography layer: authentic neighboring villages ('v'), districts ('d'), landmarks ('l'),
// geographic water/ridge labels ('w'/'r'), and real highway route shields. Pure map data; never mutates M.grid.
const GM_MICRO={
  lebanon:{
    m:[
      // Iqlim al-Tuffah & Nabatieh surrounding Arab Salim
      ['Habboush',1500,310,'v','Nabatieh District'],['Kfar Reman',1740,350,'v','Nabatieh District'],
      ['Jarjouaa',2090,260,'v','Iqlim al-Tuffah'],['Jbaa',1900,220,'v','Iqlim al-Tuffah'],
      ['Houmin al-Fawqa',1720,220,'v','Iqlim al-Tuffah'],['Houmin al-Tahta',1560,220,'v','Iqlim al-Tuffah'],
      ['Ain Bouswar',1880,290,'v','Iqlim al-Tuffah'],['Mlita',2120,410,'l','Jabal Safi Ridge'],
      ['Sajed',2210,430,'v','Iqlim al-Tuffah'],['Kfar Fila',1790,150,'v','Iqlim al-Tuffah'],
      ['Deir al-Zahrani',1410,270,'v','Nabatieh District'],['Zefta',1180,340,'v','Nabatieh District'],
      ['Toul',1460,420,'v','Nabatieh Suburb'],['Jibchit',1320,460,'v','Nabatieh District'],
      ['Ansar',1120,480,'v','Nabatieh District'],['Kfar Tibnit',1850,470,'v','Nabatieh Heights'],
      ['Arnoun',1960,510,'v','Litani Overlook'],['Beaufort Castle',2020,545,'l','Crusader Fortress'],
      ['Nabeh al-Tase',2140,320,'l','Arab Salim Spring'],['Bkassine',2480,220,'v','Jezzine Pine Forest'],
      ['Rihan',2520,440,'v','Mount al-Rihan'],['Kfar Houneh',2720,300,'v','Jezzine Highlands'],
      ['Doueir',1340,360,'v','Nabatieh District'],['Adchit',1240,560,'v','Litani Valley'],
      ['Mayfadoun',1520,490,'v','Nabatieh District'],
      // Coast & Litani
      ['Ghaziyeh',560,390,'d','South Sidon'],['Maghdouche',790,340,'v','Sidon Hills'],
      ['Zahrani',550,510,'d','Coastal Junction'],['Adloun',530,770,'v','Phoenician Coast'],
      ['Qasmieh',490,1040,'l','Litani Bridge'],['Aabbassiyeh',720,1260,'v','Tyre Suburb'],
      ['Burj al-Shamali',680,1440,'d','East Tyre'],['Al-Mansouri',520,1620,'v','Tyre Coast'],
      // South & East
      ['Shaqra',1620,1450,'v','Bint Jbeil District'],['Khirbet Selm',1480,1360,'v','Bint Jbeil District'],
      ['Aitaroun',1860,1960,'v','Border Town'],['Maroun al-Ras',1660,2040,'l','Southern Ridge'],
      ['Yaroun',1420,2040,'v','Border Village'],['Rmeish',1180,2020,'v','Bint Jbeil District'],
      ['Aita al-Shaab',1020,1960,'v','Border Village'],['Deir Mimas',2260,760,'v','Olive Groves'],
      ['Kfar Kila',2440,1080,'v','Marjayoun Border'],['Taybeh',2120,1080,'v','Marjayoun District'],
      ['Adaisseh',2320,1240,'v','Marjayoun Border'],['Houla',2160,1420,'v','Marjayoun District'],
      ['Mays al-Jabal',2080,1640,'v','Marjayoun District'],['Blida',2020,1820,'v','Border Village'],
      ['Hasbaya',2880,480,'v','Wadi al-Taym'],['Ebel el-Saqi',2660,600,'v','Marjayoun Plain']
    ],
    g:[['Mediterranean Sea',115,1080,'w'],['Litani River',1280,620,'w'],['Litani Bend',2260,610,'w'],
      ['IQLIM AL-TUFFAH',1990,260,'r'],['JABAL SAFI',2240,460,'r'],['JABAL AMEL',1360,1700,'r'],
      ['MOUNT AL-RIHAN',2640,390,'r'],['KHIAM PLAIN',2780,820,'r']],
    h:['M51','Hwy 5','Rte 90','Iqlim Rd']
  },
  beqaa:{
    m:[['Arab Salim',1960,1940,'v','Iqlim al-Tuffah'],['Machghara',1480,1520,'v','West Beqaa'],
      ['Joub Jannine',1440,1280,'v','West Beqaa'],['Qaraoun',1560,1420,'l','Lake Dam'],
      ['Sohmor',1660,1640,'v','Litani Gorge'],['Yohmor',1760,1760,'v','West Beqaa'],
      ['Bar Elias',1420,760,'d','Central Beqaa'],['Rayak',1580,580,'v','Airfield Plain'],
      ['Rachaya',1060,1480,'v','Hermon Foothills'],['Hasbaya',1260,1760,'v','Wadi al-Taym'],
      ['Deir al-Qamar',2040,1420,'v','Chouf Mountains'],['Damour',2320,1360,'v','Coast Highway'],
      ['Aley',2060,720,'d','Mount Lebanon'],['Bhamdoun',1860,680,'v','Mountain Pass'],
      ['Barja',2360,1580,'v','Chouf Coast'],['Kfar Meshki',1200,1580,'v','West Beqaa']],
    g:[['Beqaa Valley',1500,980,'r'],['Mount Lebanon',1980,1040,'r'],['Anti-Lebanon',960,720,'r'],
      ['Qaraoun Lake',1600,1360,'w'],['Litani River',1640,1180,'w']],
    h:['M51','Hwy 4','Beqaa Rd']
  },
  bm_splitridge:{
    m:[['Qara Bagh',860,880,'v','Parwan Valley'],['Bagram Gate',1340,780,'l','Valley Approach'],
      ['Mahmud Raqi',1420,500,'v','Kapisa Plain'],['Tagab',1860,540,'v','Tagab Valley'],
      ['Ghorband',720,620,'v','Hindu Kush Pass'],['Nijrab',1680,820,'v','Kapisa Hills'],
      ['Surubi',2260,1080,'v','Kabul Gorge'],['Pule Alam',2060,1380,'v','Logar Plain'],
      ['Andarab',1780,1700,'v','Salang North'],['Banu',2480,1320,'v','Andarab Valley'],
      ['Sayyad',1160,1320,'v','Parwan Foothills'],['Shinwari',920,1160,'v','West Pass']],
    g:[['Salang River',1600,1100,'w'],['HINDU KUSH',1240,1100,'r'],['SALANG PASS',1600,560,'r']],
    h:['AH76','Salang Hwy','Rte 1']
  },
  bm_ferryquarter:{
    m:[['Metternich',920,880,'d','Mosel Bank'],['Güls',720,1060,'v','Mosel Valley'],
      ['Niederwerth',1460,820,'l','Rhine Island'],['Mallendar',1460,1380,'v','East Bank'],
      ['Urbar',1760,1340,'v','Rhine Terrace'],['Rhens',1140,1760,'v','Left Bank'],
      ['Spay',1280,1920,'v','Rhine Bend'],['Stolzenfels',1140,1380,'l','Hillside Castle'],
      ['Niederlahnstein',2080,860,'d','Lahn Mouth'],['Mülheim-Kärlich',760,520,'d','Rhine Plain'],
      ['Braubach',2360,1180,'v','Marksburg Hills'],['Nievern',2460,720,'v','Lahn Valley']],
    g:[['Rhine River',1600,880,'w'],['Mosel Confluence',1420,1100,'w'],['EIFEL HILLS',860,1120,'r'],['TAUNUS RIDGE',2340,1120,'r']],
    h:['A3','A48','B9','B42']
  },
  bm_breakwater:{
    m:[['Qantara West',1380,1260,'d','Canal West'],['El-Ballah',1340,940,'v','Bypass Canal'],
      ['El-Ferdan',1380,1080,'l','Swing Bridge'],['Timsah Shore',1320,660,'d','Ismailia Lake'],
      ['Ras el-Eish',1380,460,'v','Port Approach'],['Tina Plain',2160,940,'v','North Sinai'],
      ['Bardaweel',2420,840,'l','Coastal Lagoon'],['Qatiya',2240,1180,'v','Oasis Road'],
      ['Abu Khalifa',940,1080,'v','West Canal Rd'],['Kassassin',720,1360,'v','Wadi Tumilat'],
      ['Tell el-Kebir',620,1120,'l','Desert Gate'],['Rabaa',2520,1480,'v','Sinai Corridor']],
    g:[['Suez Canal',1600,1100,'w'],['Lake Timsah',1460,820,'w'],['NORTH SINAI',2340,1100,'r'],['WADI TUMILAT',820,1180,'r']],
    h:['Hwy 15','Hwy 40','Canal Rd']
  },
  bm_fourmills:{
    m:[['Schlitzbach',1360,920,'v','Fulda Valley'],['Großenlüder',880,760,'v','Vogelsberg Edge'],
      ['Maberzell',1040,860,'d','West Fulda'],['Bronnzell',1280,1320,'v','South Fulda'],
      ['Dipperz',1880,860,'v','Rhön Foothills'],['Ebersburg',1840,1320,'v','Rhön Slope'],
      ['Tann',2320,760,'v','Ulster Valley'],['Hilders',2320,1440,'v','High Rhön'],
      ['Flieden',1020,1440,'v','Kinzig Saddle'],['Schlüchtern',820,1520,'v','Main Corridor'],
      ['Hauneck',1960,520,'v','Haune Valley'],['Rotenburg',1240,520,'v','Fulda Bend']],
    g:[['Fulda River',1600,1100,'w'],['RHÖN HILLS',2160,1100,'r'],['VOGELSBERG',980,1100,'r']],
    h:['A7','A66','B27','B454']
  },
  bm_sixroads:{
    m:[['Alsóörs',1920,740,'v','North Shore'],['Csopak',1760,640,'v','Wine Hills'],
      ['Balatonkenese',2240,780,'v','East Bay'],['Balatonvilágos',2240,1420,'v','South Shore'],
      ['Szántód',1260,1340,'l','Ferry Point'],['Balatonszárszó',1060,1440,'v','South Shore'],
      ['Zánka',1140,720,'v','North Basin'],['Ábrahámhegy',940,820,'v','Badacsony Hill'],
      ['Boglár',960,1380,'v','South Vineyards'],['Veszprém Rd',1840,460,'d','Upland Pass'],
      ['Marcali',720,1640,'v','Somogy Plain'],['Tab',1600,1680,'v','Inner Somogy']],
    g:[['Lake Balaton',1600,1100,'w'],['BAKONY HILLS',1560,460,'r'],['SOMOGY PLAIN',1600,1740,'r']],
    h:['M7','Rte 71','Rte 65']
  },
  bm_coralstep:{
    m:[['Sajid North',1120,520,'v','Fishing Cove'],['Qummah',940,940,'v','Outer Cay'],
      ['Dumsuk',1320,1480,'v','Coral Shelf'],['Zifaf Reef',2080,1560,'l','Marine Point'],
      ['Kira',1880,740,'v','Channel Hamlet'],['Matir',2280,980,'v','East Lagoon'],
      ['Saluba',680,1240,'v','West Reef'],['Gharb',2480,1660,'v','Outer Atoll']],
    g:[['Red Sea',1600,320,'w'],['Farasan Bank',1600,1720,'w'],['CORAL REEF',1160,1100,'r']],
    h:['Causeway 1','Harbor Rd']
  },
  bm_redreef:{
    m:[['Dahlak Port',1320,1120,'d','Old Anchorage'],['Gubbet Mus',1840,1080,'l','Lagoon Gate'],
      ['Nocra',1420,820,'v','Inner Isle'],['Erwa',1820,1380,'v','South Shoal'],
      ['Harat',1180,560,'v','North Channel'],['Shumma',2060,1660,'l','Light Station'],
      ['Howakil',2240,920,'v','East Strait'],['Umm es Sahrig',960,1380,'v','West Cay']],
    g:[['Dahlak Sea',1600,260,'w'],['Massawa Channel',840,1060,'w'],['CORAL ARCH',2160,1100,'r']],
    h:['Island Track','Pier Rd']
  },
  bm_emeraldchain:{
    m:[['Okinawa City',1420,920,'d','Central Isle'],['Ginowan',1320,1180,'d','West Coast'],
      ['Chatan',1180,1080,'l','Bay Overlook'],['Yomitan',1160,820,'v','Coastal Cliffs'],
      ['Onna',1340,620,'v','Emerald Bay'],['Nakagusuku',1840,1080,'l','Stone Ruins'],
      ['Yonabaru',1860,1340,'v','East Cove'],['Katsuren',2080,880,'v','Peninsula']],
    g:[['East China Sea',660,1100,'w'],['Philippine Sea',2540,1100,'w'],['RYUKYU CHAIN',1600,1860,'r']],
    h:['Rte 58','E58','Rte 329']
  },
  bm_frostfjords:{
    m:[['Nusfjord',1040,1280,'v','Harbor Cove'],['Ramberg',920,1020,'v','Arctic Beach'],
      ['Borge',1380,680,'v','Outer Ridge'],['Laukvik',1820,680,'v','North Sound'],
      ['Digermulen',2180,880,'v','Raftsund Pass'],['Borg',1840,1480,'l','Fjord Lookout'],
      ['Stamsund Quay',2240,1360,'d','Ferry Pier'],['Moskenes',880,1520,'l','Sea Landing']],
    g:[['Vestfjorden',1600,1100,'w'],['Norwegian Sea',560,640,'w'],['LOFOTEN PEAKS',2480,1100,'r']],
    h:['E10','Fv815']
  },
  bm_pacificring:{
    m:[['Tanapag',880,820,'d','Lagoon Port'],['Susupe',840,1340,'v','West Shore'],
      ['Kagman',2260,880,'v','East Plateau'],['Marpi',1560,680,'l','North Point'],
      ['San Vicente',1980,1360,'v','Bay Terrace'],['San Jose',1220,1420,'v','Channel Cove'],
      ['Dandan',1880,1120,'v','Inland Ridge'],['Afetna',1220,860,'v','Reef Flats']],
    g:[['Philippine Sea',600,1100,'w'],['Pacific Ocean',2600,1100,'w'],['MARIANA ARC',1600,260,'r']],
    h:['Rte 30','Rte 36','Beach Rd']
  },
  bm_bushehrport:{
    m:[['Alishahr',1080,860,'d','Bushehr East'],['Delvar',1440,1420,'v','Gulf Coast'],
      ['Shabankareh',1020,560,'v','Palm Plain'],['Abpakhsh',1360,480,'v','Date Groves'],
      ['Khorr Moj',1860,1260,'v','Inland Valley'],['Kharg Jetty',2280,1160,'l','Oil Pier'],
      ['Saadabad',740,560,'v','Dalaki River'],['Tangeh',2080,820,'v','Coast Highway']],
    g:[['Persian Gulf',1600,1640,'w'],['BUSHEHR BAY',1120,1080,'w'],['ZAGROS FOOTHILLS',2360,520,'r']],
    h:['Rte 94','Rte 96','Gulf Hwy']
  },
  bm_tarbasin:{
    m:[['Yayci',1120,960,'v','Kirkuk West'],['Shwan',1440,660,'v','Foothill Rd'],
      ['Qara Hanjir',1680,720,'v','East Ridge'],['Riyadh Town',1880,1420,'v','Hawija Plain'],
      ['Al-Abbasi',1520,1520,'v','Zab Valley'],['Laylan',1480,1280,'v','Basin Plain'],
      ['Rashad',2060,1420,'v','South Field'],['Mullaw',820,1180,'v','West Canal'],
      ['Al-Zab',960,1480,'v','Lower Basin'],['Chamchamal',2240,720,'v','East Foothills']],
    g:[['Lesser Zab',1600,520,'w'],['KIRKUK BASIN',1600,1100,'r'],['HAMRIN HILLS',2220,1740,'r']],
    h:['Hwy 2','Hwy 80','Kirkuk Rd']
  },
  gulf:{
    m:[['Qeshm Old Town',1420,1220,'d','Island Port'],['Laft',1180,1140,'v','Dhow Harbor'],
      ['Dargahan',1720,1240,'d','Market Strip'],['Sarkhun',1580,520,'v','Inland Pass'],
      ['Tiyab',2360,1060,'v','Minab Delta'],['Kulaghan',2220,760,'v','Palm Valley'],
      ['Bostaneh',640,860,'v','Coast Hamlet'],['Duzey',960,640,'v','West Highway']],
    g:[['Strait of Hormuz',1600,1580,'w'],['Bandar Bay',1600,980,'w'],['MAKRAN HILLS',2520,620,'r']],
    h:['Rte 91','Rte 94','Coastal Hwy']
  },
  euphrates:{
    m:[['Ayyash',1240,840,'v','West Bank'],['Muhasan',1780,1180,'v','Valley Strip'],
      ['Shuhail',1520,1380,'v','River Bend'],['Dhiban',1260,580,'v','East Bank'],
      ['Al-Quriya',1060,680,'v','Steppe Edge'],['Salo',1940,1480,'v','Farm Terrace'],
      ['Tabni',2160,1580,'v','Highway Stop'],['Khasam',1420,980,'l','River Crossing']],
    g:[['Euphrates River',1600,1100,'w'],['JEZIRA STEPPE',2140,760,'r'],['SHAMIYA DESERT',960,1420,'r']],
    h:['M4','M7','Valley Hwy']
  },
  tihama:{
    m:[['Al-Jarrahi',1280,1160,'v','Tihama Plain'],['Ad-Durayhimi',1520,1180,'v','Coast Farms'],
      ['Al-Mansuriya',1620,760,'v','Date Belt'],['Al-Mighlaf',1880,940,'v','Hill Edge'],
      ['Az-Zaydiyah',1740,660,'v','North Road'],['Al-Marawiah',1720,1020,'d','East Highway'],
      ['Al-Tuhayta',1280,1560,'v','South Coast'],['As-Salif',840,720,'l','Salt Harbor']],
    g:[['Red Sea',440,1100,'w'],['TIHAMA PLAIN',1480,1100,'r'],['SARAWAT ESCARPMENT',2540,1100,'r']],
    h:['Hwy N3','Coast Hwy','N4']
  },
  zagros:{
    m:[['Bisitun',1680,820,'l','Rock Relief'],['Harsin',1600,1260,'v','Kermanshah Hills'],
      ['Sahneh',2040,1060,'v','Mountain Pass'],['Eslamabad',1220,960,'v','West Valley'],
      ['Gilan-e Gharb',860,1180,'v','Border Ridge'],['Songhor',2120,560,'v','North Basin'],
      ['Nurabad',1960,1480,'v','Lorestan Valley'],['Kuhdasht',1240,1680,'v','Zagros Gap']],
    g:[['ZAGROS RANGE',1120,1100,'r'],['EAST ZAGROS',2120,1100,'r'],['Lake Basin',1600,1100,'w']],
    h:['Rte 48','Rte 37','Hwy 19']
  },
  hormuzgate:{
    m:[['Hormuz Fort',2260,720,'l','Old Fortress'],['Suzah',1440,1180,'v','Qeshm Coast'],
      ['Hengam',1600,1360,'v','South Isle'],['Shamil',1940,420,'v','North Highway'],
      ['Gachin',1240,420,'v','Salt Domes'],['Lima',1880,1760,'v','Musandam Cove'],
      ['Kumzar',1600,1860,'v','Strait Hamlet'],['Tawiyan',1280,1800,'v','Wadi Road']],
    g:[['Strait of Hormuz',1600,1100,'w'],['Persian Gulf',620,1100,'w'],['Gulf of Oman',2620,1100,'w']],
    h:['Rte 91','E11','Khasab Rd']
  },
  taiwan:{
    m:[['Beigang',2340,1560,'v','Coastal Plain'],['Zhunan',2480,1000,'d','Hsinchu South'],
      ['Dajia',2380,1420,'v','River Bridge'],['Toufen',2620,1180,'v','Foothills'],
      ['Jinjiang',880,1180,'d','Quanzhou South'],['Shishi',980,1360,'v','Coast Port'],
      ['Tongan',840,680,'v','Xiamen North'],['Dongshan',560,1680,'v','South Cape']],
    g:[['Taiwan Strait',1680,1100,'w'],['FUJIAN COAST',680,1100,'r'],['CENTRAL RANGE',2820,1100,'r']],
    h:['N1','Fwy 3','G15','G324']
  },
  arctic:{
    m:[['Severomorsk-3',2120,1260,'l','Air Strip'],['Tuloma',1020,1260,'v','River Bank'],
      ['Rosta',1340,940,'d','Port Ward'],['Safonovo',1840,940,'v','Bay Shore'],
      ['Zapolyarny',820,620,'v','Border Town'],['Nikel',680,480,'v','Smelter Valley'],
      ['Kildin',1760,480,'v','Sea Island'],['Lovozero',2360,1640,'v','Tundra Basin']],
    g:[['Kola Bay',1600,1100,'w'],['Barents Sea',1600,260,'w'],['KOLA TUNDRA',2420,1100,'r']],
    h:['R-21','E105','M-18']
  },
  khyber:{
    m:[['Shagai',1600,980,'l','Pass Fort'],['Shahgai Ridge',1820,1220,'v','Gorge Rim'],
      ['Bara',2260,1240,'v','Khyber Valley'],['Michni',1480,1340,'v','Overlook'],
      ['Chaknawar',1160,940,'v','Border Hamlet'],['Momand Dara',940,1040,'v','Nangarhar'],
      ['Hayatabad',2540,1180,'d','West Peshawar'],['Mullagori',1760,640,'v','North Pass']],
    g:[['KHYBER PASS',1600,1100,'r'],['SPIN GHAR',1120,1660,'r'],['Kabul River',2160,740,'w']],
    h:['N-5','AH1','Khyber Rd']
  },
  hajar:{
    m:[['Manah',1780,1280,'v','Oasis Town'],['Al-Hamra',1420,960,'v','Mudbrick Village'],
      ['Birkat al-Mouz',1820,1020,'v','Palm Terrace'],['Nakhal',2160,940,'l','Cliff Fort'],
      ['Adam',1560,1520,'v','Desert Gate'],['Dank',940,1180,'v','Wadi Town'],
      ['Yanqul',1120,1220,'v','Copper Hills'],['Samail',2040,1220,'v','Mountain Gap']],
    g:[['HAJAR MOUNTAINS',1600,1100,'r'],['JEBEL AKHDAR',1720,860,'r'],['BATINAH PLAIN',2680,1340,'r']],
    h:['Rte 15','Rte 21','E44']
  },
  marshes:{
    m:[['Al-Mdainah',1440,940,'v','Reed Village'],['Al-Sadiq',1660,1320,'v','Marsh Edge'],
      ['Al-Islah',1180,1260,'v','Causeway'],['Al-Tar',1380,1520,'v','Lagoon Isle'],
      ['Qalat Sukkar',1140,680,'v','Gharraf Bank'],['Al-Ghammas',1880,1480,'v','Rice Belt'],
      ['Al-Uzayr',2020,1080,'l','River Shrine'],['Al-Majar',2260,1260,'v','East Canal']],
    g:[['Hawizeh Marshes',1920,980,'w'],['Hammar Lake',1180,1340,'w'],['SHATT AL-ARAB',2280,1740,'w']],
    h:['Hwy 6','Hwy 7','Causeway']
  },
  blacksea:{
    m:[['Akçaabat',1420,1040,'d','West Coast'],['Araklı',1860,1160,'v','Tea Hills'],
      ['Sürmene',1960,1020,'v','Coast Port'],['Çaykara',2060,1380,'v','Uzungöl Valley'],
      ['Maçka',1600,1320,'v','Sumela Pass'],['Yomra',1740,1040,'d','East Trabzon'],
      ['Fatsa',980,1140,'v','Shore Town'],['Pazar',2360,1140,'v','Rize East']],
    g:[['Black Sea',1600,440,'w'],['PONTIC ALPS',1600,1640,'r']],
    h:['D010','E70','D885']
  },
  yemen:{
    m:[['Bani Matar',1560,960,'v','Highland Pass'],['Shibam Kawkaban',1440,640,'l','Cliff Town'],
      ['Mabar',2060,1140,'v','Plateau Town'],['Yarim',2120,1420,'v','Mountain Gap'],
      ['Thula',1640,580,'v','Stone Citadel'],['Al-Hauta',1080,1380,'v','Foothills'],
      ['Al-Mahwit',1260,820,'v','Terraced Ridge'],['Al-Qaida',1860,1660,'v','Valley Rd']],
    g:[['Red Sea',340,1100,'w'],['SARAWAT PEAKS',1680,1100,'r'],['TIHAMA PLAIN',740,1260,'r']],
    h:['N1','N2','N3']
  },
  hawizeh:{
    m:[['Al-Maymunah',1320,1280,'v','Marsh Canal'],['Ali al-Sharqi',1340,860,'v','Tigris Bank'],
      ['Bostan East',1820,620,'v','Border Post'],['Rafieh',2040,1060,'v','Marsh Rim'],
      ['Chazzabeh',2260,1240,'l','Crossings'],['Al-Halfaya',1920,1380,'v','Oil Plain'],
      ['Kumayt South',940,1280,'v','West Canal'],['Sayyid Hasan',1680,1420,'v','Island Hamlet']],
    g:[['Hawizeh Marsh',1600,1100,'w'],['Tigris River',1020,860,'w'],['KARKHEH PLAIN',2440,880,'r']],
    h:['Hwy 6','Rte 41','Border Rd']
  },
  islands:{
    m:[['Ialyssos',1420,980,'d','North Rhodes'],['Faliraki',1760,1020,'v','East Bay'],
      ['Archangelos',1760,1240,'v','Olive Valley'],['Kalithea',1680,920,'l','Coastal Springs'],
      ['Marmari',960,540,'v','Kos Shore'],['Antimachia',1160,640,'v','Airfield Plain'],
      ['Pigadia',2260,1640,'d','Karpathos Port'],['Tilos',1280,1320,'v','Mid Island']],
    g:[['Aegean Sea',1600,560,'w'],['Mediterranean Sea',1600,1740,'w'],['DODECANESE',1180,1100,'r']],
    h:['EO95','Coastal Rd']
  },
  donbas:{
    m:[['Chasiv Yar',1880,1460,'v','Canal Height'],['New York',1540,1480,'v','South Line'],
      ['Avdiivka',1720,1820,'d','Rail Hub'],['Sviatohirsk',1140,660,'v','Forest Bend'],
      ['Raihorodok',1320,840,'v','River Crossing'],['Mykolaivka',1480,740,'v','Power Town'],
      ['Yampil',1020,960,'v','Pine Forest'],['Bilohorivka',1960,820,'v','Donets Bend']],
    g:[['Siverskyi Donets',1320,760,'w'],['DONBAS STEPPE',1600,1100,'r']],
    h:['M-03','H-20','T-0504']
  },
  mesopotamia:{
    m:[['Taji',1340,700,'d','North Baghdad'],['Mahmudiyah',1280,1140,'v','South Belt'],
      ['Suwayrah',1680,1120,'v','Tigris Bend'],['Hillah',1220,1420,'v','Babylon Plain'],
      ['Amarah',2240,1360,'v','East Tigris'],['Al-Aziziyah',1840,1040,'v','Highway Stop'],
      ['Al-Qurna',2420,1620,'l','River Fork'],['Khalis',1680,680,'v','Diyala Valley']],
    g:[['Tigris River',1720,980,'w'],['Euphrates River',1020,1180,'w'],['Shatt al-Arab',2580,1820,'w']],
    h:['Hwy 1','Hwy 6','Hwy 9']
  },
  persia:{
    m:[['Natanz',1760,1260,'v','Foothills'],['Meybod',2020,1360,'v','Caravan Stop'],
      ['Ardakan',1960,1020,'v','Salt Edge'],['Mahallat',1380,1260,'v','Mountain Valley'],
      ['Garmsar',1940,620,'v','Pass Town'],['Varamin',1620,560,'d','South Tehran'],
      ['Saveh East',1360,860,'v','Road Fork'],['Nain',2180,1280,'v','Desert Hub']],
    g:[['Salt Lake',1700,1320,'w'],['ALBORZ RANGE',1600,320,'r'],['DASHT-E KAVIR',2420,960,'r']],
    h:['Fwy 7','Rte 44','Rte 71']
  },
  taiga:{
    m:[['Pokachi',1860,860,'v','Oil Town'],['Bely Yar',1420,1140,'d','Ob Bank'],
      ['Lyantor',1260,960,'v','Taiga Road'],['Fedorovsky',1680,940,'v','North Field'],
      ['Izluchinsk',2240,1180,'v','East Bank'],['Poykovsky',1380,1280,'v','South Fork'],
      ['Sortym',1020,820,'v','Forest Camp'],['Lokosovo',1880,1240,'v','River Ferry']],
    g:[['Ob River',1600,1100,'w'],['SIBERIAN TAIGA',1060,640,'r'],['OIL BASIN',2220,1480,'r']],
    h:['R-404','Surgut Hwy']
  },
  aegean:{
    m:[['Karşıyaka',2240,900,'d','North Bay'],['Bornova',2420,1040,'d','East Izmir'],
      ['Urla',1980,1020,'v','Peninsula'],['Seferihisar',2080,1260,'v','South Bay'],
      ['Foça',2060,720,'v','Harbor Town'],['Mytilene',1180,740,'d','Lesbos Port'],
      ['Pythagoreio',1960,1560,'v','Samos Cove'],['Plomari',1020,760,'v','South Lesbos']],
    g:[['Aegean Sea',1520,1100,'w'],['Gulf of Izmir',2140,1040,'w'],['ANATOLIA',2660,1100,'r']],
    h:['O-30','O-32','D550']
  },
  dmziron:{
    m:[['Dorasan',1080,820,'l','Rail Station'],['Imjingak',1120,1420,'l','Freedom Bridge'],
      ['Munsan East',1340,1360,'d','Road Hub'],['Yeoncheon North',1980,680,'v','Valley Post'],
      ['Chorwon Plain',1680,920,'v','Iron Triangle'],['Dongducheon',2040,1620,'d','South Gate'],
      ['Gaepung',880,580,'v','West Basin'],['Jangdan',1320,660,'v','Truce Line']],
    g:[['Imjin River',1320,1100,'w'],['IRON TRIANGLE',1600,1100,'r'],['TAEBAEK HILLS',2580,1100,'r']],
    h:['M1','Rte 1','Rte 3']
  },
  rubalkhali:{
    m:[['Al-Uyaynah',1420,860,'v','Wadi Hanifah'],['Diriyah',1480,1020,'d','Old Quarter'],
      ['Al-Muzahmiyya',1260,1120,'v','West Pass'],['Al-Dilam',1180,1340,'v','Oasis Farms'],
      ['Turaif',1680,1180,'v','Desert Track'],['Khurais',1960,920,'v','Oil Station'],
      ['Hawtat Bani Tamim',1340,1540,'v','South Oasis'],['Hofuf Rd',2160,1260,'v','East Route']],
    g:[['EMPTY QUARTER',1600,1740,'r'],['TUWAIQ ESCARPMENT',1120,1100,'r']],
    h:['Hwy 10','Hwy 40','Hwy 65']
  },
  oasis:{
    m:[['Shali Old',1520,1380,'l','Salt Citadel'],['Al-Maraqi',1080,1360,'v','West Palms'],
      ['Khamisa',1260,1160,'v','Spring Basin'],['Abu Shuruf',1940,1060,'v','East Groves'],
      ['Zaytun',2060,960,'v','Olive Oasis'],['Qasr Hassuna',1440,860,'v','North Ridge'],
      ['Umm al-Soghayir',2180,680,'v','Gara Track'],['Ain al-Gara',1040,680,'v','Desert Well']],
    g:[['Siwa Salt Lake',1600,1100,'w'],['GREAT SAND SEA',1600,1760,'r'],['QATTARA EDGE',2560,720,'r']],
    h:['Oasis Rd','Rte 31']
  },
  atoll:{
    m:[['Carlson',1420,1120,'v','Lagoon Isle'],['Gugeegue',1780,1080,'v','Causeway'],['Bigej',1960,1160,'v','East Reef'],
      ['Ennubirr',2180,740,'v','North Rim'],['Meck',1720,860,'l','Inner Isle'],['Illeginni',1380,1360,'v','West Rim'],
      ['Arno',1840,560,'v','East Atoll'],['Aur',2020,1480,'v','South Rim']],
    g:[['Kwajalein Lagoon',1600,1100,'w'],['Pacific Ocean',640,340,'w'],['MARSHALL CHAIN',2520,1100,'r']],
    h:['Causeway','Atoll Rd']
  },
  hindukush:{
    m:[['Charikar',1620,1020,'d','North Kabul'],['Istalif',1460,1220,'v','Shomali Hills'],
      ['Paghman',1340,1520,'v','West Valley'],['Sarobi',1940,1380,'v','Gorge Dam'],
      ['Bazarak',1840,760,'v','Panjshir'],['Pol-e Khomri',1380,640,'v','Baghlan Rd'],
      ['Gardez',1420,1780,'v','South Pass'],['Maidan Shahr',1220,1580,'v','West Gate']],
    g:[['HINDU KUSH',1600,1100,'r'],['PANJSHIR VALLEY',1920,660,'r'],['Kabul River',1860,1520,'w']],
    h:['AH1','AH76','Hwy 1']
  },
  kuwait:{
    m:[['Salmiya',1760,1220,'d','Bay Coast'],['Farwaniya',1520,1260,'d','Airport Belt'],
      ['Subhan',1680,1360,'d','Industrial Zone'],['Shuaiba',2260,1260,'l','Port Terminal'],
      ['Sulaibikhat',1380,1060,'d','Bay West'],['Rawdatain',1380,640,'v','North Oil'],
      ['Mutla Ridge',1140,860,'l','High Ground'],['Mina Abdullah',2220,1420,'v','South Port']],
    g:[['Kuwait Bay',1600,920,'w'],['Persian Gulf',2520,1200,'w'],['BURGAN FIELD',2020,1480,'r']],
    h:['Hwy 80','Hwy 30','Hwy 40']
  },
  rhine:{
    m:[['Leverkusen Mitte',2080,960,'d','East Bank'],['Neuss',1740,560,'d','West Bank'],
      ['Dormagen',1860,820,'v','Rhine Bend'],['Monheim',2040,820,'v','East Shore'],
      ['Siegburg',1540,1480,'v','Sieg Valley'],['Brühl',1740,1620,'v','South Cologne'],
      ['Worms',1160,860,'v','Rhine Plain'],['Rüsselsheim',1020,760,'d','Main Fork']],
    g:[['Rhine River',1600,1100,'w'],['RUHR APPROACH',2440,560,'r'],['HUNSRÜCK',740,1380,'r']],
    h:['A1','A3','A61','B9']
  },
  yangtze:{
    m:[['Hanyang',1760,1480,'d','West Wuhan'],['Wuchang',2080,1480,'d','East Wuhan'],
      ['Xianning North',1780,1640,'v','South Line'],['Huanggang',2220,1260,'d','North Bank'],
      ['Jianli',1780,980,'v','River Bend'],['Songzi',1420,920,'v','South Bank'],
      ['Yidu',1360,640,'v','Gorge Gate'],['Zigui',1120,680,'l','Dam Heights']],
    g:[['Yangtze River',1600,1100,'w'],['THREE GORGES',1040,740,'r'],['JIANGHAN PLAIN',1820,1040,'r']],
    h:['G42','G50','G4']
  },
  plateau:{
    m:[['Sheikh Zuweid',1820,680,'v','Coast Rd'],['Bir al-Abd',1180,680,'v','North Sinai'],
      ['Al-Qusaymah',1680,1180,'v','Border Pass'],['Kuntilla',1920,1360,'v','East Ridge'],
      ['Nakhl Oasis',1240,1140,'v','Mid Sinai'],['Mitla Pass',940,1060,'l','West Gorge'],
      ['Gidi Pass',880,880,'l','North Gorge'],['Ras Sidr',780,1420,'v','Gulf Coast']],
    g:[['Mediterranean Sea',1600,280,'w'],['SINAI PLATEAU',1600,1100,'r'],['Gulf of Aqaba',2560,1480,'w']],
    h:['Rte 40','Hwy 10','Sinai Hwy']
  },
  strait:{
    m:[['Port Fuad',1760,680,'d','East Bank'],['Qantara West',1380,1220,'d','Canal Ferry'],
      ['El-Ballah',1320,960,'v','West Canal'],['Abu Sultan',1220,1380,'v','Bitter Lake'],
      ['Kabrit',1380,1460,'v','East Shore'],['Oyoun Musa',1880,1640,'v','Sinai Springs'],
      ['Rabaa',2360,960,'v','North Sinai'],['Bir Gifgafa',2440,1320,'v','Sinai Pass']],
    g:[['Suez Canal',1600,1100,'w'],['Great Bitter Lake',1520,1280,'w'],['SINAI DESERT',2380,1100,'r']],
    h:['Hwy 15','Hwy 40','Hwy 12']
  },
  golan:{
    m:[['Ein Gev',940,1480,'v','Galilee Shore'],['Gamla',1360,1360,'l','Ancient Ridge'],
      ['Merom Golan',1860,920,'v','High Plateau'],['El-Rom',1840,760,'v','North Valley'],
      ['Nov',1420,1620,'v','South Golan'],['Kuneitra Old',2240,1140,'l','Crossing Gate'],
      ['Hader',2160,680,'v','Hermon Slope'],['Rafid',2020,1520,'v','East Plain']],
    g:[['Sea of Galilee',740,1380,'w'],['GOLAN HEIGHTS',1580,1100,'r'],['MOUNT HERMON',2120,460,'r']],
    h:['Rte 98','Rte 91','Hwy 90']
  },
  golanplateau:{
    m:[['Al-Rafid',1880,1480,'v','South Basin'],['Gamla',1240,1120,'l','Basalt Cliff'],
      ['Ein Zivan West',1460,920,'v','Orchard Row'],['Buqata North',2040,680,'v','Crater Pool'],
      ['Sahem',2180,1540,'v','Yarmouk Side'],['Kfar Haruv',1080,1480,'v','Plateau Rim']],
    g:[['BASALT PLATEAU',1600,1100,'r'],['Yarmouk Valley',2040,1740,'w'],['Jordan River',840,1100,'w']],
    h:['Rte 98','Rte 91']
  },
  rivers:{
    m:[['Qayyarah',1340,1420,'v','Oil Town'],['Hammam al-Alil',1460,1260,'v','South Mosul'],
      ['Bashiqa',1820,960,'v','Nineveh Plain'],['Bartella',1780,1080,'v','East Mosul'],
      ['Shirqat',1240,1580,'v','Tigris Bank'],['Hawija',2120,1320,'v','South Plain']],
    g:[['Tigris River',1600,1100,'w'],['NINEVEH PLAIN',1960,980,'r']],
    h:['Hwy 1','Hwy 2','Rte 80']
  },
  delta:{
    m:[['Burg el-Arab',880,1260,'d','West Alex'],['Idku',1340,1540,'v','Coastal Lake'],
      ['Damanhur',1380,1160,'d','Delta Hub'],['Banha',1860,1240,'d','South Fork'],
      ['Samanoud',1820,960,'v','River Town'],['Desouk',1260,940,'v','West Branch']],
    g:[['Mediterranean Sea',1600,320,'w'],['Nile Delta',1600,1100,'r'],['Rosetta Branch',1240,1100,'w']],
    h:['Hwy 1','Hwy 75','Delta Rd']
  },
  harbour:{
    m:[['Vlaardingen',1380,920,'d','Maas North'],['Maassluis',1180,780,'v','Waterway'],
      ['Ridderkerk',1840,1240,'d','East Ring'],['Alblasserdam',1940,1360,'v','River Bank'],
      ['Pernis',1340,1180,'l','Oil Terminal'],['Botlek',1240,1080,'l','Container Docks']],
    g:[['Nieuwe Maas',1600,1100,'w'],['North Sea',740,520,'w'],['MAASPORT',1420,1120,'r']],
    h:['A15','A16','A20']
  },
  coral:{
    m:[['Ngerulmud',1820,820,'d','Capital Hill'],['Aimeliik',1320,1040,'v','West Bay'],
      ['Ngarchelong',1620,560,'v','North Tip'],['Ngiwal',1860,980,'v','East Shore'],
      ['Ngatpang',1380,820,'v','Lagoon Cove'],['Angaur',1980,1740,'v','South Isle']],
    g:[['Philippine Sea',880,1100,'w'],['Pacific Ocean',2320,1100,'w'],['PALAU REEF',1600,1100,'r']],
    h:['Compact Rd']
  }
};

const GM_VILLAGE_BANK={
  mideast:['Al-Mansoura','Al-Aziziya','Qalat al-Haji','Kafr al-Din','Al-Qurnah','Al-Muqdadiya','Dayr al-Noor','Tal al-Asmar',
    'Al-Qasimiya','Umm al-Rabi','Al-Khalediya','Ayn al-Bayda','Al-Mushayrifa','Al-Rawda','Al-Fayhaa','Al-Tajiya',
    'Al-Hamdaniya','Al-Badiya','Jisr al-Safa','Wadi al-Hajar','Al-Numaniya','Al-Kifl','Al-Qadisiyah','Al-Hawijah'],
  lebanon:['Habboush','Kfar Reman','Jarjouaa','Jbaa','Ain Bouswar','Deir al-Zahrani','Zefta','Toul',
    'Jibchit','Ansar','Kfar Tibnit','Arnoun','Houmin','Sajed','Kfar Fila','Doueir',
    'Adchit','Mayfadoun','Maghdouche','Shaqra','Khirbet Selm','Rmeish','Deir Mimas','Taybeh'],
  yemen:['Bani Matar','Mabar','Yarim','Al-Qaida','Al-Mahwit','Hajjah','Al-Bayda','Khamir',
    'Raydah','Wadi Dhar','Jibla','Al-Udain','Al-Saddah','Bani Hashish','Sanhan','Lawdar',
    'Radfan','Dhale','At-Taizziah','Al-Makhader','Qa\'tabah','Al-Husha','Dhi Sufal','Al-Misrakh'],
  russia:['Zvenigorod','Mozhaysk','Kashira','Stupino','Voskresensk','Naro-Fominsk','Ruza','Istra',
    'Dmitrov','Klin','Dubna','Taldom','Volokolamsk','Zaraysk','Ozery','Egorievsk',
    'Shatura','Orekhovo','Pavlovsky','Noginsk','Electrostal','Balashikha','Chekhov','Podolsk'],
  europe:['Hungen','Grünberg','Nidda','Büdingen','Schotten','Gedern','Herbstein','Grebenhain',
    'Lich','Laubach','Butzbach','Friedberg','Bad Nauheim','Usingen','Melsungen','Homberg',
    'Ziegenhain','Kirchhain','Gladenbach','Frankenberg','Battenberg','Gemünden','Wetter','Haina'],
  america:['Staunton','Litchfield','Hillsboro','Carlinville','Jerseyville','Grafton','Troy','O\'Fallon',
    'Mascoutah','Freeburg','Millstadt','Columbia','Waterloo','Red Bud','Sparta','Nashville',
    'Carlyle','Breese','Highland','Greenville','Vandalia','Effingham','Salem','Centralia'],
  turkey:['Hendek','Sapanca','Geyve','Pamukova','Karapürçek','Akyazı','Karasu','Kocaali',
    'Kandıra','Şile','İznik','Orhangazi','Gemlik','Mudanya','Karacabey','Susurluk',
    'Mustafakemalpaşa','İnegöl','Yenişehir','Bilecik','Söğüt','Osmaneli','Gölpazarı','Taraklı'],
  gulfcity:['Al-Wakra','Al-Khor','Dukhan','Umm Said','Al-Ruways','Al-Zubarah','Mesaieed','Al-Shahaniya',
    'Hatta','Al-Dhaid','Kalba','Dibba','Rams','Al-Hamra','Liwa','Madinat Zayed',
    'Ghayathi','Ruwais','Mirfa','Sila','Al-Quaa','Sweihan','Al-Madam','Masafi'],
  japan:['Hadano','Isehara','Chigasaki','Samukawa','Ebina','Ayase','Zama','Yamato',
    'Sagamiko','Oiso','Ninomiya','Manazuru','Yugawara','Hakone','Gotemba','Oyama',
    'Matsuda','Kaisei','Oi','Nakai','Yuki','Misaki','Hayama','Miura'],
  korea:['Yangju','Dongducheon','Pocheon','Gapyeong','Yangpyeong','Yeoju','Icheon','Gwangju',
    'Hanam','Guri','Gunpo','Uiwang','Gwacheon','Siheung','Ansan','Hwaseong',
    'Anseong','Munsan','Paju','Yeoncheon','Cheorwon','Hwacheon','Chuncheon','Hongcheon'],
  asia:['Kunshan','Taicang','Changshu','Zhangjiagang','Yixing','Danyang','Jurong','Liyang',
    'Gaoyou','Yizheng','Jingjiang','Taixing','Haimen','Qidong','Rugao','Huaian',
    'Wujin','Jiangyin','Tongzhou','Haian','Sheyang','Funing','Lianshui','Xuyi'],
  southasia:['Chakwal','Jhelum','Kharian','Lalamusa','Wazirabad','Daska','Narowal','Shakargarh',
    'Kamoke','Muridke','Pattoki','Okara','Renala','Depalpur','Arifwala','Burewala',
    'Vehari','Mian Channu','Khanewal','Kabirwala','Jhang','Chiniot','Sargodha','Khushab'],
  latin:['Artemisa','Güines','Bejucal','Jaruco','Mariel','Bauta','Caimito','San Antonio',
    'Melena','Batabanó','Güira','Alquízar','Jovellanos','Colón','Cárdenas','Perico',
    'Pedro Betancourt','Jagüey','Cruces','Palmira','Rodas','Cumanayagua','Remedios','Caibarién']
};

const GM_SHIELD_PREF={
  lebanon:['M51','Hwy 5','Rte 90','Iqlim Rd'],
  mideast:['Hwy 1','Hwy 4','Hwy 6','Rte 40'],
  yemen:['N1','N2','N3','Coast Hwy'],
  russia:['M-4','M-10','R-21','A-107'],
  europe:['A3','A7','E40','B9'],
  america:['I-55','I-70','US-50','I-64'],
  turkey:['O-4','E80','D100','D010'],
  gulfcity:['E11','E44','Rte 91','Rte 94'],
  japan:['E1','Rte 58','E58','Rte 16'],
  korea:['M1','Rte 1','Rte 3','E1'],
  asia:['G4','G42','G50','G15'],
  southasia:['N-5','M-2','AH1','N-55'],
  latin:['A1','A4','Carr 2','Rte 1']
};

const GM_STREET_NAMES={
  lebanon:{h:['Coastal Hwy (M51)','Nabatieh–Jezzine Hwy','Tyre–Sidon Expressway','Marjayoun Hwy'],r:['Nabatieh–Arab Salim Rd','Litani Gorge Rd','Tyre Corniche','Habboush Blvd','Kfartebnit Rd','Bint Jbeil Rd'],l:['Arab Salim–Jbaa Rd','Jabal Safi Lane','Mlita Ridge Rd','Jarjouh Rd','Kfarfila St','Houmine Rd']},
  beqaa:{h:['Beirut–Damascus Hwy (M5)','Zahle–Baalbek Hwy','Chtaura Expressway'],r:['Litani Valley Rd','Qaraoun Dam Rd','West Beqaa Rd','Rayak Airfield Rd'],l:['Machghara Ln','Hasbaya Rd','Rachaya St']},
  golan:{h:['Route 90','Route 98','Quneitra–Damascus Hwy'],r:['Route 91','Katzrin Blvd','Tiberias Lakefront Rd','Hermon Ridge Rd'],l:['Baniyas Rd','Masada Ln','Golan Terrace Rd']},
  golanplateau:{h:['Route 90','Route 98','Quneitra–Damascus Hwy'],r:['Route 91','Katzrin Blvd','Tiberias Lakefront Rd','Hermon Ridge Rd'],l:['Baniyas Rd','Masada Ln','Golan Terrace Rd']},
  strait:{h:['Ismailia Desert Hwy','Treaty Road','Port Said Expressway','Suez–Cairo Hwy'],r:['Canal West Rd','Qantara Blvd','Lake Timsah Corniche','Sinai Corridor Rd'],l:['El-Ferdan Rd','Abu Khalifa Ln','Timsah Shore St']},
  suezcanal:{h:['Ismailia Desert Hwy','Treaty Road','Port Said Expressway','Suez–Cairo Hwy'],r:['Canal West Rd','Qantara Blvd','Lake Timsah Corniche','Sinai Corridor Rd'],l:['El-Ferdan Rd','Abu Khalifa Ln','Timsah Shore St']},
  bm_breakwater:{h:['Ismailia Desert Hwy','Treaty Road','Port Said Expressway','Suez–Cairo Hwy'],r:['Canal West Rd','Qantara Blvd','Lake Timsah Corniche','Sinai Corridor Rd'],l:['El-Ferdan Rd','Abu Khalifa Ln','Timsah Shore St']},
  cairo:{h:['Cairo Ring Rd','Alexandria Desert Hwy','26th of July Corridor','Autostrad Hwy'],r:['Corniche El Nil','Salah Salem Blvd','Pyramids Rd','Alexandria Corniche'],l:['Zamalek St','Heliopolis Ave','Delta Canal Rd']},
  nile:{h:['Cairo Ring Rd','Alexandria Desert Hwy','26th of July Corridor','Autostrad Hwy'],r:['Corniche El Nil','Salah Salem Blvd','Pyramids Rd','Alexandria Corniche'],l:['Zamalek St','Heliopolis Ave','Delta Canal Rd']},
  delta:{h:['Cairo Ring Rd','Alexandria Desert Hwy','26th of July Corridor','Autostrad Hwy'],r:['Corniche El Nil','Salah Salem Blvd','Pyramids Rd','Alexandria Corniche'],l:['Zamalek St','Heliopolis Ave','Delta Canal Rd']},
  alexandria:{h:['Cairo Ring Rd','Alexandria Desert Hwy','26th of July Corridor','Autostrad Hwy'],r:['Corniche El Nil','Salah Salem Blvd','Pyramids Rd','Alexandria Corniche'],l:['Zamalek St','Heliopolis Ave','Delta Canal Rd']},
  rivers:{h:['Highway 1','Baghdad–Mosul Hwy','Kirkuk–Erbil Hwy','Basra Port Expressway'],r:['Tigris Corniche','Euphrates Valley Rd','Airport Blvd','Al-Mansour St'],l:['Riverbank Ln','Refinery Rd','Old Market St']},
  mesopotamia:{h:['Highway 1','Baghdad–Mosul Hwy','Kirkuk–Erbil Hwy','Basra Port Expressway'],r:['Tigris Corniche','Euphrates Valley Rd','Airport Blvd','Al-Mansour St'],l:['Riverbank Ln','Refinery Rd','Old Market St']},
  mosulcity:{h:['Highway 1','Baghdad–Mosul Hwy','Kirkuk–Erbil Hwy','Basra Port Expressway'],r:['Tigris Corniche','Euphrates Valley Rd','Airport Blvd','Al-Mansour St'],l:['Riverbank Ln','Refinery Rd','Old Market St']},
  basraport:{h:['Highway 1','Baghdad–Mosul Hwy','Kirkuk–Erbil Hwy','Basra Port Expressway'],r:['Tigris Corniche','Euphrates Valley Rd','Airport Blvd','Al-Mansour St'],l:['Riverbank Ln','Refinery Rd','Old Market St']},
  euphrates:{h:['Highway 1','Baghdad–Mosul Hwy','Kirkuk–Erbil Hwy','Basra Port Expressway'],r:['Tigris Corniche','Euphrates Valley Rd','Airport Blvd','Al-Mansour St'],l:['Riverbank Ln','Refinery Rd','Old Market St']},
  tigristowns:{h:['Highway 1','Baghdad–Mosul Hwy','Kirkuk–Erbil Hwy','Basra Port Expressway'],r:['Tigris Corniche','Euphrates Valley Rd','Airport Blvd','Al-Mansour St'],l:['Riverbank Ln','Refinery Rd','Old Market St']},
  bm_tarbasin:{h:['Highway 1','Baghdad–Mosul Hwy','Kirkuk–Erbil Hwy','Basra Port Expressway'],r:['Tigris Corniche','Euphrates Valley Rd','Airport Blvd','Al-Mansour St'],l:['Riverbank Ln','Refinery Rd','Old Market St']},
  kuwait:{h:['King Fahd Motorway','Sheikh Zayed Rd','Sixth Ring Rd','Coastal Hwy 94'],r:['Gulf Rd','Jahra Rd','Port Access Blvd','Corniche Blvd'],l:['Al-Ahmadi Rd','Harbor Service Rd','Marina St']},
  emirates:{h:['King Fahd Motorway','Sheikh Zayed Rd','Sixth Ring Rd','Coastal Hwy 94'],r:['Gulf Rd','Jahra Rd','Port Access Blvd','Corniche Blvd'],l:['Al-Ahmadi Rd','Harbor Service Rd','Marina St']},
  gulf:{h:['King Fahd Motorway','Sheikh Zayed Rd','Sixth Ring Rd','Coastal Hwy 94'],r:['Gulf Rd','Jahra Rd','Port Access Blvd','Corniche Blvd'],l:['Al-Ahmadi Rd','Harbor Service Rd','Marina St']},
  hormuz:{h:['King Fahd Motorway','Sheikh Zayed Rd','Sixth Ring Rd','Coastal Hwy 94'],r:['Gulf Rd','Jahra Rd','Port Access Blvd','Corniche Blvd'],l:['Al-Ahmadi Rd','Harbor Service Rd','Marina St']},
  hormuzgate:{h:['King Fahd Motorway','Sheikh Zayed Rd','Sixth Ring Rd','Coastal Hwy 94'],r:['Gulf Rd','Jahra Rd','Port Access Blvd','Corniche Blvd'],l:['Al-Ahmadi Rd','Harbor Service Rd','Marina St']},
  bm_bushehrport:{h:['King Fahd Motorway','Sheikh Zayed Rd','Sixth Ring Rd','Coastal Hwy 94'],r:['Gulf Rd','Jahra Rd','Port Access Blvd','Corniche Blvd'],l:['Al-Ahmadi Rd','Harbor Service Rd','Marina St']},
  fulda:{h:['Autobahn A7','Autobahn A3','A15 Havenweg','M7 Motorway','M03 Highway'],r:['B9 Rheinstraße','Frankfurter Str.','B27 Fulda Rd','Nieuwe Maas Blvd','Route 71','Ringstraße'],l:['Mosel Uferweg','Dorfstraße','Mühlenweg','Bahnhofstraße']},
  rhine:{h:['Autobahn A7','Autobahn A3','A15 Havenweg','M7 Motorway','M03 Highway'],r:['B9 Rheinstraße','Frankfurter Str.','B27 Fulda Rd','Nieuwe Maas Blvd','Route 71','Ringstraße'],l:['Mosel Uferweg','Dorfstraße','Mühlenweg','Bahnhofstraße']},
  harbour:{h:['Autobahn A7','Autobahn A3','A15 Havenweg','M7 Motorway','M03 Highway'],r:['B9 Rheinstraße','Frankfurter Str.','B27 Fulda Rd','Nieuwe Maas Blvd','Route 71','Ringstraße'],l:['Mosel Uferweg','Dorfstraße','Mühlenweg','Bahnhofstraße']},
  bm_ferryquarter:{h:['Autobahn A7','Autobahn A3','A15 Havenweg','M7 Motorway','M03 Highway'],r:['B9 Rheinstraße','Frankfurter Str.','B27 Fulda Rd','Nieuwe Maas Blvd','Route 71','Ringstraße'],l:['Mosel Uferweg','Dorfstraße','Mühlenweg','Bahnhofstraße']},
  bm_fourmills:{h:['Autobahn A7','Autobahn A3','A15 Havenweg','M7 Motorway','M03 Highway'],r:['B9 Rheinstraße','Frankfurter Str.','B27 Fulda Rd','Nieuwe Maas Blvd','Route 71','Ringstraße'],l:['Mosel Uferweg','Dorfstraße','Mühlenweg','Bahnhofstraße']},
  bm_sixroads:{h:['Autobahn A7','Autobahn A3','A15 Havenweg','M7 Motorway','M03 Highway'],r:['B9 Rheinstraße','Frankfurter Str.','B27 Fulda Rd','Nieuwe Maas Blvd','Route 71','Ringstraße'],l:['Mosel Uferweg','Dorfstraße','Mühlenweg','Bahnhofstraße']},
  donbas:{h:['Autobahn A7','Autobahn A3','A15 Havenweg','M7 Motorway','M03 Highway'],r:['B9 Rheinstraße','Frankfurter Str.','B27 Fulda Rd','Nieuwe Maas Blvd','Route 71','Ringstraße'],l:['Mosel Uferweg','Dorfstraße','Mühlenweg','Bahnhofstraße']},
  dnipro:{h:['Autobahn A7','Autobahn A3','A15 Havenweg','M7 Motorway','M03 Highway'],r:['B9 Rheinstraße','Frankfurter Str.','B27 Fulda Rd','Nieuwe Maas Blvd','Route 71','Ringstraße'],l:['Mosel Uferweg','Dorfstraße','Mühlenweg','Bahnhofstraße']},
  gaza:{h:['Salah al-Din Rd','Al-Rashid Coastal Rd'],r:['Omar al-Mukhtar St','Al-Jalaa St','Al-Wahda Blvd','Harbor Rd'],l:['Orchard Lane','Beachfront St','Wadi Track']},
  gazaorchard:{h:['Salah al-Din Rd','Al-Rashid Coastal Rd'],r:['Omar al-Mukhtar St','Al-Jalaa St','Al-Wahda Blvd','Harbor Rd'],l:['Orchard Lane','Beachfront St','Wadi Track']},
  gazaharbour:{h:['Salah al-Din Rd','Al-Rashid Coastal Rd'],r:['Omar al-Mukhtar St','Al-Jalaa St','Al-Wahda Blvd','Harbor Rd'],l:['Orchard Lane','Beachfront St','Wadi Track']},
  gazanorth:{h:['Salah al-Din Rd','Al-Rashid Coastal Rd'],r:['Omar al-Mukhtar St','Al-Jalaa St','Al-Wahda Blvd','Harbor Rd'],l:['Orchard Lane','Beachfront St','Wadi Track']},
  gazawadi:{h:['Salah al-Din Rd','Al-Rashid Coastal Rd'],r:['Omar al-Mukhtar St','Al-Jalaa St','Al-Wahda Blvd','Harbor Rd'],l:['Orchard Lane','Beachfront St','Wadi Track']},
  rafahborder:{h:['Salah al-Din Rd','Al-Rashid Coastal Rd'],r:['Omar al-Mukhtar St','Al-Jalaa St','Al-Wahda Blvd','Harbor Rd'],l:['Orchard Lane','Beachfront St','Wadi Track']},
  amman:{h:['M5 Aleppo–Homs Hwy','Airport Hwy','King\'s Hwy (35)','O-1 Bosphorus Beltway','D-100 Highway'],r:['Zahran Blvd','Citadel Ring Rd','Barada Corniche','Istiklal Ave'],l:['Old Souq St','Hillside Rd','Wadi St']},
  petra:{h:['M5 Aleppo–Homs Hwy','Airport Hwy','King\'s Hwy (35)','O-1 Bosphorus Beltway','D-100 Highway'],r:['Zahran Blvd','Citadel Ring Rd','Barada Corniche','Istiklal Ave'],l:['Old Souq St','Hillside Rd','Wadi St']},
  aleppo:{h:['M5 Aleppo–Homs Hwy','Airport Hwy','King\'s Hwy (35)','O-1 Bosphorus Beltway','D-100 Highway'],r:['Zahran Blvd','Citadel Ring Rd','Barada Corniche','Istiklal Ave'],l:['Old Souq St','Hillside Rd','Wadi St']},
  ghouta:{h:['M5 Aleppo–Homs Hwy','Airport Hwy','King\'s Hwy (35)','O-1 Bosphorus Beltway','D-100 Highway'],r:['Zahran Blvd','Citadel Ring Rd','Barada Corniche','Istiklal Ave'],l:['Old Souq St','Hillside Rd','Wadi St']},
  bosphorus:{h:['M5 Aleppo–Homs Hwy','Airport Hwy','King\'s Hwy (35)','O-1 Bosphorus Beltway','D-100 Highway'],r:['Zahran Blvd','Citadel Ring Rd','Barada Corniche','Istiklal Ave'],l:['Old Souq St','Hillside Rd','Wadi St']},
  anatolia:{h:['M5 Aleppo–Homs Hwy','Airport Hwy','King\'s Hwy (35)','O-1 Bosphorus Beltway','D-100 Highway'],r:['Zahran Blvd','Citadel Ring Rd','Barada Corniche','Istiklal Ave'],l:['Old Souq St','Hillside Rd','Wadi St']},
  dmz:{h:['Tongil-ro (Rte 1)','Jayu-ro Expressway','Tomei Expressway','National Hwy 1','G42 Expressway','Route 58'],r:['Route 37','Harbor Ave','Coastal Route 329','Prefectural Rd 12'],l:['Valley Road','Station Street','Ridge Lane']},
  dmziron:{h:['Tongil-ro (Rte 1)','Jayu-ro Expressway','Tomei Expressway','National Hwy 1','G42 Expressway','Route 58'],r:['Route 37','Harbor Ave','Coastal Route 329','Prefectural Rd 12'],l:['Valley Road','Station Street','Ridge Lane']},
  honshu:{h:['Tongil-ro (Rte 1)','Jayu-ro Expressway','Tomei Expressway','National Hwy 1','G42 Expressway','Route 58'],r:['Route 37','Harbor Ave','Coastal Route 329','Prefectural Rd 12'],l:['Valley Road','Station Street','Ridge Lane']},
  taiwan:{h:['Tongil-ro (Rte 1)','Jayu-ro Expressway','Tomei Expressway','National Hwy 1','G42 Expressway','Route 58'],r:['Route 37','Harbor Ave','Coastal Route 329','Prefectural Rd 12'],l:['Valley Road','Station Street','Ridge Lane']},
  yangtze:{h:['Tongil-ro (Rte 1)','Jayu-ro Expressway','Tomei Expressway','National Hwy 1','G42 Expressway','Route 58'],r:['Route 37','Harbor Ave','Coastal Route 329','Prefectural Rd 12'],l:['Valley Road','Station Street','Ridge Lane']},
  bm_emeraldchain:{h:['Tongil-ro (Rte 1)','Jayu-ro Expressway','Tomei Expressway','National Hwy 1','G42 Expressway','Route 58'],r:['Route 37','Harbor Ave','Coastal Route 329','Prefectural Rd 12'],l:['Valley Road','Station Street','Ridge Lane']},
  bm_pacificring:{h:['Tongil-ro (Rte 1)','Jayu-ro Expressway','Tomei Expressway','National Hwy 1','G42 Expressway','Route 58'],r:['Route 37','Harbor Ave','Coastal Route 329','Prefectural Rd 12'],l:['Valley Road','Station Street','Ridge Lane']},
  volga:{h:['R-21 Kola Hwy','M-4 Don Hwy','E10 Lofoten Way','Northern Ring Rd'],r:['Volga Embankment','Prospekt Lenina','Fjord Coastal Rd','Fv815'],l:['Harbor Quay Rd','Birch Lane','Station Rd']},
  arctic:{h:['R-21 Kola Hwy','M-4 Don Hwy','E10 Lofoten Way','Northern Ring Rd'],r:['Volga Embankment','Prospekt Lenina','Fjord Coastal Rd','Fv815'],l:['Harbor Quay Rd','Birch Lane','Station Rd']},
  taiga:{h:['R-21 Kola Hwy','M-4 Don Hwy','E10 Lofoten Way','Northern Ring Rd'],r:['Volga Embankment','Prospekt Lenina','Fjord Coastal Rd','Fv815'],l:['Harbor Quay Rd','Birch Lane','Station Rd']},
  ural:{h:['R-21 Kola Hwy','M-4 Don Hwy','E10 Lofoten Way','Northern Ring Rd'],r:['Volga Embankment','Prospekt Lenina','Fjord Coastal Rd','Fv815'],l:['Harbor Quay Rd','Birch Lane','Station Rd']},
  bm_frostfjords:{h:['R-21 Kola Hwy','M-4 Don Hwy','E10 Lofoten Way','Northern Ring Rd'],r:['Volga Embankment','Prospekt Lenina','Fjord Coastal Rd','Fv815'],l:['Harbor Quay Rd','Birch Lane','Station Rd']},
  heartland:{h:['Interstate 70','Interstate 55','Carretera Central'],r:['Riverfront Pkwy','Grand Blvd','Coastal Hwy 1'],l:['Main Street','Oak Avenue','Mill Road']},
  caribbean:{h:['Interstate 70','Interstate 55','Carretera Central'],r:['Riverfront Pkwy','Grand Blvd','Coastal Hwy 1'],l:['Main Street','Oak Avenue','Mill Road']},
  bm_splitridge:{h:['AH76 Salang Hwy','Grand Trunk Rd','NH-44 Srinagar Hwy','Tehran–Qom Hwy'],r:['Khyber Pass Rd','Valley Corridor Rd','Gorge Highway'],l:['Pass Track','Terrace Lane','Bazaar St']},
  khyber:{h:['AH76 Salang Hwy','Grand Trunk Rd','NH-44 Srinagar Hwy','Tehran–Qom Hwy'],r:['Khyber Pass Rd','Valley Corridor Rd','Gorge Highway'],l:['Pass Track','Terrace Lane','Bazaar St']},
  hindukush:{h:['AH76 Salang Hwy','Grand Trunk Rd','NH-44 Srinagar Hwy','Tehran–Qom Hwy'],r:['Khyber Pass Rd','Valley Corridor Rd','Gorge Highway'],l:['Pass Track','Terrace Lane','Bazaar St']},
  kashmir:{h:['AH76 Salang Hwy','Grand Trunk Rd','NH-44 Srinagar Hwy','Tehran–Qom Hwy'],r:['Khyber Pass Rd','Valley Corridor Rd','Gorge Highway'],l:['Pass Track','Terrace Lane','Bazaar St']},
  zagros:{h:['AH76 Salang Hwy','Grand Trunk Rd','NH-44 Srinagar Hwy','Tehran–Qom Hwy'],r:['Khyber Pass Rd','Valley Corridor Rd','Gorge Highway'],l:['Pass Track','Terrace Lane','Bazaar St']},
  persia:{h:['AH76 Salang Hwy','Grand Trunk Rd','NH-44 Srinagar Hwy','Tehran–Qom Hwy'],r:['Khyber Pass Rd','Valley Corridor Rd','Gorge Highway'],l:['Pass Track','Terrace Lane','Bazaar St']},
  bm_coralstep:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']},
  bm_redreef:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']},
  coral:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']},
  atoll:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']},
  yemen:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']},
  sanaa:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']},
  adenport:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']},
  babelmandeb:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']},
  babmandeb:{h:['Coastal Causeway','Sanaa–Aden Hwy','Red Sea Corniche'],r:['Harbor Ring Rd','Atoll Pier Rd','Wadi Pass Rd'],l:['Cove Lane','Fishery Track','Old Quarter St']}
};

const GM_STREET_BANK={
  lebanon:{h:['Coastal Hwy (M51)','Bekaa Expressway','Mountain Ridge Hwy'],r:['Valley Blvd','Corniche Rd','District Ring Rd','Hillside Hwy'],l:['Cedar Lane','Terrace Rd','Village Square St','Orchard Track']},
  mideast:{h:['Highway 1','Ring Expressway','Desert Corridor Hwy','Border Hwy'],r:['Corniche Rd','Airport Blvd','Citadel Ave','Oasis Rd'],l:['Old Souq St','Wadi Lane','Market St','Palm Rd']},
  gulfcity:{h:['Coastal Motorway (E11)','Ring Motorway','Port Expressway'],r:['Corniche Blvd','Gulf Rd','Industrial Pkwy','Marina Blvd'],l:['Service Rd','Al-Nakheel St','Dune Track']},
  yemen:{h:['National Hwy (N1)','Highland Corridor Hwy','Red Sea Hwy'],r:['Wadi Pass Rd','Port Access Rd','Old Gate Blvd'],l:['Terrace Lane','Souq St','Cove Track']},
  europe:{h:['Autobahn A7','Motorway M3','Euro Route E40','Beltway Ring'],r:['Ringstraße','Station Blvd','Riverbank Rd','Market Ave'],l:['Dorfstraße','Mill Lane','Church St','Parkweg']},
  russia:{h:['Federal Hwy M-4','Ring Hwy A-107','Northern Corridor (R-21)'],r:['Prospekt Lenina','Embankment Rd','Central Blvd','Station Ave'],l:['Birch Lane','Quay St','Mill Rd','Railside St']},
  america:{h:['Interstate 70','Interstate 55','US Route 50','Metro Beltway'],r:['Grand Blvd','Riverfront Pkwy','Commerce Ave','County Rd 14'],l:['Main Street','Oak Avenue','Mill Road','Maple Lane']},
  asia:{h:['National Expressway G4','Coastal Hwy G15','Ring Expressway'],r:['Central Ave','Harbor Blvd','Industrial Rd','Riverfront Rd'],l:['Station St','Market Lane','Valley Rd','Park St']},
  korea:{h:['Gyeongbu Expressway','Tongil-ro (Rte 1)','Coastal Hwy 7'],r:['Jungang-ro','Harbor Ave','National Rte 37','Station Blvd'],l:['Village Rd','Ridge Lane','Riverside St']},
  japan:{h:['Tomei Expressway (E1)','Coastal Hwy 58','Metro Loop'],r:['Prefectural Rd 12','Harbor Ave','Station Blvd','Bayfront Rd'],l:['Sakura St','Temple Lane','Creek Rd']},
  turkey:{h:['O-4 Motorway','D-100 Highway','E80 Corridor'],r:['Istiklal Ave','Coastal Corniche','Ataturk Blvd','Harbor Rd'],l:['Bazaar St','Hillside Rd','Mosque Sq']},
  southasia:{h:['National Hwy (N-5)','Motorway M-2','Grand Trunk Rd'],r:['Mall Road','Canal Bank Rd','Cantonment Blvd','Port Rd'],l:['Bazaar Lane','Station Rd','Village Track']},
  latin:{h:['Autopista A1','Carretera Central','Coastal Hwy 2'],r:['Avenida Central','Malecón Blvd','Plaza Ave','Harbor Rd'],l:['Calle Real','Mill Lane','Orchard St']}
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
  if(tier==='village')return 5.2+R()*5.4;
  if(tier==='suburb')return 7.0+R()*6.2;
  if(tier==='town')return 10.5+core*11.5+R()*4.5;
  // Big City downtown skyline scaled by regional architecture
  if(style==='gulfcity')return core>.35?46+core*54*R():20+R()*14;
  if(style==='america')return core>.35?42+core*48*R():18+R()*14;
  if(style==='korea'||style==='asia')return core>.35?36+core*42*R():18+R()*12;
  if(style==='russia')return 24+core*36*R();
  return core>.38?30+core*32*R():16+core*12+R()*8;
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
  let addedTotal=0;
  const ADD_MAX=(D&&D.bm)?9999:360;
  // Tag existing M.cities/M.hamlets for reuse while preventing duplicate clutter
  const usedCity=new Set();
  const minB=M.amphib?340:420;
  const origR=[];for(let i=0;i<M.cities.length;i++)origR.push(M.cities[i]);

  for(let i=0;i<plan.length;i++){
    const [name,dx,dy,tierRaw,role,ringRaw,note]=plan[i];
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
      if(tier==='village'&&cityObj.r>realR*1.15)cityObj.r=realR;
    }else{
      cityObj={x:sx,y:sy,r:realR,style:meta.style,tier,role,ring,name,ham:tier==='village'};
      M.cities.push(cityObj);
    }

    // Keep central capture plaza open and clear of obstacles
    gmClearPlaza(M,sx,sy,T.plaza);

    // Reshape pre-existing buildings inside reshapeR so every city/suburb/town/village reads unmistakably
    let have=0;
    const reshapeR=Math.max(realR*1.22,cityObj?cityObj.r*1.15:realR*1.22);
    for(let bi=0;bi<M.cityBlds.length;bi++){
      const b=M.cityBlds[bi],d=Math.hypot(b.x-sx,b.y-sy);
      if(d>=reshapeR)continue;
      if(tier!=='city'&&b.tier==='city')continue;
      if(d<realR*1.05)have++;
      const RB=mulberry((((b.x|0)*73856093)^((b.y|0)*19349663))>>>0);
      b.core=Math.max(0,1-d/realR);
      b.tier=tier;
      b.ham=tier==='village'?1:0;
      if(tier==='city'){
        b.h=Math.max(b.h,gmTallFor(b.style||meta.style,b.core,'city',RB));
        b.w=Math.max(b.w,CELL*(.76+b.core*.18));
        b.d=Math.max(b.d,CELL*(.76+b.core*.18));
      }else if(tier==='suburb'){
        b.h=Math.min(b.h,7.2+RB()*6.3);
        b.w=Math.min(b.w,CELL*(.40+RB()*.18));
        b.d=Math.min(b.d,CELL*(.34+RB()*.16));
      }else if(tier==='town'){
        b.h=Math.max(9.5,Math.min(b.h,23));
      }else{
        b.h=Math.min(b.h,5.2+RB()*5.4);
        b.w=Math.min(b.w,CELL*(.36+RB()*.20));
        b.d=Math.min(b.d,CELL*(.30+RB()*.18));
      }
    }
    if(have<T.maxB&&addedTotal<ADD_MAX){
      // Position-seeded PRNG guarantees ground/grid determinism across seeds (battlemapfair same check!)
      const R=mulberry(((sx|0)*73856093^(sy|0)*19349663)>>>0);
      const gx0=Math.floor(sx/CELL),gy0=Math.floor(sy/CELL);
      const fillR=tier==='village'?Math.max(Math.round(realR*1.02),112):tier==='town'?Math.max(realR,96):realR;
      const minD=tier==='village'?38:(T.plaza+8);
      const i0=Math.floor((sx-fillR)/CELL),i1=Math.ceil((sx+fillR)/CELL);
      const j0=Math.floor((sy-fillR)/CELL),j1=Math.ceil((sy+fillR)/CELL);
      const cand=[];
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
        if(i<2||j<2||i>=GW-2||j>=GH-2)continue;
        // 1-cell cross-boulevard + side streets aligned with gmPaintUrbanAndRoads; villages skip urban grid
        if(tier!=='village'&&(((i-gx0)%3+3)%3===0||((j-gy0)%3+3)%3===0))continue;
        const x=i*CELL+CELL/2,y=j*CELL+CELL/2,d=Math.hypot(x-sx,y-sy);
        if(d>fillR||d<minD)continue;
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
      for(let ci=0;ci<cand.length&&have<T.maxB&&addedTotal<ADD_MAX;ci++){
        const [d,i,j,x,y]=cand[ci];
        if(!gmIsSimplePoint(grid,i,j))continue;
        if(tier==='suburb'&&((i+j)&1)&&R()<.40)continue;
        const core=Math.max(0,1-d/realR);
        const keepProb=tier==='city'?(.74+.24*core):tier==='suburb'?(.62+.28*core):tier==='town'?(.72+.24*core):.88;
        if(R()>keepProb)continue;
        grid[j*GW+i]=3;
        const st=tier==='village'&&meta.style==='gulfcity'?'yemen':meta.style;
        const h=gmTallFor(st,core,tier,R);
        if(tier==='suburb'){
          const subN=R()<.60?2:1;
          for(let q=0;q<subN&&have<T.maxB&&addedTotal<ADD_MAX;q++){
            const ox=subN===2?(q===0?-1:1)*CELL*.24:0,oy=subN===2?(R()<.5?-1:1)*CELL*.18:0;
            M.cityBlds.push({x:x+ox,y:y+oy,w:CELL*(.38+R()*.18),d:CELL*(.32+R()*.16),h:Math.min(13.2,h*(.85+R()*.28)),style:st,core,v:R(),tier,ham:0});
            have++;addedTotal++;
          }
        }else if(tier==='village'){
          const vilN=R()<.65?2:1;
          for(let q=0;q<vilN&&have<T.maxB&&addedTotal<ADD_MAX;q++){
            const ox=vilN===2?(q===0?-1:1)*CELL*(.22+R()*.06):(R()-.5)*CELL*.18;
            const oy=vilN===2?(R()<.5?-1:1)*CELL*(.16+R()*.08):(R()-.5)*CELL*.18;
            M.cityBlds.push({x:x+ox,y:y+oy,w:CELL*(.34+R()*.20),d:CELL*(.28+R()*.18),h:Math.min(10.6,h*(.84+R()*.28)),style:st,core,v:R(),tier,ham:1});
            have++;addedTotal++;
          }
        }else if(tier==='city'){
          M.cityBlds.push({x,y,w:CELL*(.80+R()*.18),d:CELL*(.80+R()*.18),h,style:st,core,v:R(),tier,ham:0});
          have++;addedTotal++;
        }else{
          M.cityBlds.push({x,y,w:CELL*(.64+R()*.16),d:CELL*(.64+R()*.16),h,style:st,core,v:R(),tier,ham:0});
          have++;addedTotal++;
        }
      }
    }

    const row={i:placed.length,name,tier,role,ring,x:sx,y:sy,r:realR,capR,style:meta.style,note:note||''};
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
      const isSym=!!(M.gmSym&&M.gmSym!=='none');
      if(!isSym&&d>340){
        const h=(((A.x|0)*73856093)^((A.y|0)*19349663)^((B.x|0)*83492791)^((B.y|0)*2654435761))>>>0;
        const nx=-(B.y-A.y)/d,ny=(B.x-A.x)/d;
        const mag=Math.min(68,d*0.105)*(0.55+((h%100)/220));
        const mx=(A.x+B.x)*0.5,my=(A.y+B.y)*0.5;
        const mp=M.mtn(mx+nx*mag,my+ny*mag),mm=M.mtn(mx-nx*mag,my-ny*mag);
        const sg=Math.abs(mp-mm)>4?(mp<mm?1:-1):((h&1)?1:-1);
        const off=sg*mag;
        const sCurve=d>700&&!!(h&2);
        const p1=[A.x+(B.x-A.x)*0.35+nx*off,A.y+(B.y-A.y)*0.35+ny*off];
        const p2=[A.x+(B.x-A.x)*0.68+nx*(sCurve?-off*0.35:off*0.65),A.y+(B.y-A.y)*0.68+ny*(sCurve?-off*0.35:off*0.65)];
        const cand=[[A.x,A.y],p1,p2,[B.x,B.y]];
        let okC=true;
        for(let ci=1;ci<cand.length&&okC;ci++){
          const pv=cand[ci-1],nv=cand[ci];
          if(!gmLineClear(M,pv[0],pv[1],nv[0],nv[1]))okC=false;
          if(ci<cand.length-1){
            if(M.edge(nv[0],nv[1])>=-24||M.mtn(nv[0],nv[1])>=-12)okC=false;
            for(let bi=0;bi<BASES.length;bi++)if(Math.hypot(nv[0]-BASES[bi][0],nv[1]-BASES[bi][1])<=250){okC=false;break;}
          }
        }
        if(okC)pts=gmSmoothPts(M,cand);
      }
      if(!pts){
        const k=Math.max(2,Math.ceil(d/260));pts=[];
        for(let i=0;i<=k;i++)pts.push([A.x+(B.x-A.x)*i/k,A.y+(B.y-A.y)*i/k]);
      }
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

// ---------- Deterministic Micro-Atlas (Neighboring Villages, Landmarks, Geo Labels & Highway Shields) ----------
// Zero M.grid mutation, zero srand/Math.random, zero 3D mesh overhead.
function gmBuildMicroAtlas(M,D){
  const MP=[],GL=[],HS=[];
  M.microPlaces=MP;M.geoLabels=GL;M.hwyShields=HS;
  const wk=typeof WK!=='undefined'?WK:1;
  const meta=M.gmMeta||gmInferMeta(M,D);
  const spec=GM_MICRO[M.key]||null;
  const SS=M.settlements||[],RN=M.roadNet||[];
  const usedNames=new Set();
  for(let i=0;i<SS.length;i++)usedNames.add(String(SS[i].name||'').toLowerCase());

  // Collect lightweight road anchor points for feeder-lane snapping
  const anchors=[];
  for(let i=0;i<RN.length;i++){
    const P=RN[i].pts;if(!P||P.length<2)continue;
    for(let j=0;j<P.length;j++)anchors.push(P[j]);
  }
  for(let i=0;i<SS.length;i++)anchors.push([SS[i].x,SS[i].y]);

  const snapFeeder=(px,py)=>{
    const maxD=260*wk;let bx=null,by=null,bd=maxD;
    for(let i=0;i<anchors.length;i++){
      const ax=anchors[i][0],ay=anchors[i][1],d=Math.hypot(ax-px,ay-py);
      if(d<36||d>=bd)continue;
      if(gmLineClear(M,px,py,ax,ay)||M.edge((px+ax)*.5,(py+ay)*.5)<-18){bd=d;bx=Math.round(ax);by=Math.round(ay);}
    }
    return bx!=null?[bx,by]:null;
  };

  const baseSlots=(typeof BASES!=='undefined'&&BASES.length?BASES:[]);
  const okMicro=(px,py,kind,bMin,sMin,mMin,oMin)=>{
    if(px<90||py<90||px>MAPW-90||py>MAPH-90)return false;
    const isLand=kind==='l';
    if(M.edge(px,py)>(isLand?12:-18))return false;
    if(!isLand&&M.mtn(px,py)>-10)return false;
    for(let i=0;i<baseSlots.length;i++)if(Math.hypot(px-baseSlots[i][0],py-baseSlots[i][1])<bMin)return false;
    for(let i=0;i<SS.length;i++)if(Math.hypot(px-SS[i].x,py-SS[i].y)<sMin)return false;
    for(let i=0;i<MP.length;i++)if(Math.hypot(px-MP[i].x,py-MP[i].y)<mMin)return false;
    if(oMin>0){
      for(let i=0;i<(M.oil||[]).length;i++)if(Math.hypot(px-M.oil[i].x,py-M.oil[i].y)<oMin)return false;
      for(let i=0;i<(M.fields||[]).length;i++)if(Math.hypot(px-M.fields[i].x,py-M.fields[i].y)<oMin)return false;
    }
    return true;
  };

  const addMicro=(name,px,py,kind,sub)=>{
    const low=String(name||'').toLowerCase();
    if(!name||usedNames.has(low))return false;
    usedNames.add(low);
    const rx=Math.round(px),ry=Math.round(py);
    const fd=snapFeeder(rx,ry);
    MP.push({name,x:rx,y:ry,kind:kind||'v',sub:sub||'',tx:fd?fd[0]:null,ty:fd?fd[1]:null});
    return true;
  };

  // 1. Hand-authored Google Maps micro-villages, districts & landmarks
  if(spec&&spec.m&&spec.m.length){
    const step=28*wk,maxR=140*wk;
    for(let i=0;i<spec.m.length;i++){
      const [nm,dx,dy,kind,sub]=spec.m[i];
      if(usedNames.has(String(nm||'').toLowerCase()))continue;
      const sx=dx*wk,sy=dy*wk;
      let hit=null;
      for(let r=0;r<=maxR&&!hit;r+=step){
        const n=r===0?1:8;
        for(let k=0;k<n;k++){
          const a=k*Math.PI*2/n,px=sx+Math.cos(a)*r,py=sy+Math.sin(a)*r;
          if(okMicro(px,py,kind,250,90,65,0)){hit=[px,py];break;}
        }
      }
      if(hit)addMicro(nm,hit[0],hit[1],kind,sub);
    }
  }

  // 2. Deterministic road-side satellite hamlets for maps without >= 12 explicit entries
  // (Skip procedural jitter on Battle maps that already have >= 8 hand-authored entries.)
  const skipProc=!!(D&&D.bm&&spec&&spec.m&&MP.length>=8);
  if(!skipProc&&MP.length<12){
    const bank=GM_VILLAGE_BANK[meta.style]||GM_VILLAGE_BANK.mideast;
    const subLbl=meta.style==='lebanon'?'Hillside Village':meta.style==='europe'?'Rural Parish':meta.style==='america'?'Township':meta.style==='gulfcity'?'Coastal Settlement':'Local Village';
    const R=mulberry((((M.seed|0)*31337)^1337)>>>0);
    let bi=0;
    const nextName=()=>{
      for(let tries=0;tries<bank.length;tries++){
        const nm=bank[(bi++)%bank.length];
        if(!usedNames.has(nm.toLowerCase()))return nm;
      }
      return null;
    };
    const want=14;
    for(let pass=0;pass<2&&MP.length<want;pass++){
      const sMin=pass===0?135:105,mMin=pass===0?130:95,bMin=pass===0?300:260,oMin=pass===0?95:75;
      for(let ri=0;ri<RN.length&&MP.length<want;ri++){
        const P=RN[ri].pts;if(!P||P.length<2)continue;
        for(let j=0;j<P.length-1&&MP.length<want;j++){
          const a=P[j],b=P[j+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
          if(L<80)continue;
          const nx=-dy/L,ny=dx/L,t=(0.25+R()*0.5),sg=R()<.5?-1:1,off=75+R()*110;
          const px=a[0]+dx*t+nx*sg*off,py=a[1]+dy*t+ny*sg*off;
          if(!okMicro(px,py,'v',bMin,sMin,mMin,oMin))continue;
          const nm=nextName();if(!nm)break;
          addMicro(nm,px,py,'v',subLbl);
        }
      }
    }
    // Gentle settlement-orbit fallback for island/short-road maps so every map has >= 10 micro-places
    for(let pass=0;pass<2&&MP.length<10;pass++){
      const sMin=pass===0?115:85,mMin=pass===0?100:70,bMin=pass===0?250:190;
      for(let si=0;si<SS.length&&MP.length<10;si++){
        const s=SS[si];
        for(let k=0;k<8&&MP.length<10;k++){
          const a=k*Math.PI/4+R()*.25,r=(pass===0?165:125)+R()*95;
          const px=s.x+Math.cos(a)*r,py=s.y+Math.sin(a)*r;
          if(!okMicro(px,py,'v',bMin,sMin,mMin,pass===0?80:0))continue;
          const nm=nextName();if(!nm)break;
          addMicro(nm,px,py,'v',subLbl);
        }
      }
    }
  }

  // 3. Geographic water & mountain/region labels
  if(spec&&spec.g&&spec.g.length){
    for(let i=0;i<spec.g.length;i++){
      const [lbl,dx,dy,kind]=spec.g[i];
      GL.push({label:lbl,x:Math.round(dx*wk),y:Math.round(dy*wk),kind:kind||'r'});
    }
  }else{
    if(M.rivers&&M.rivers.length&&M.rivers[0].pts&&M.rivers[0].pts.length){
      const P=M.rivers[0].pts,mid=P[(P.length/2)|0];
      GL.push({label:'River Valley',x:Math.round(mid[0]),y:Math.round(mid[1]),kind:'w'});
    }else if(M.lakes&&M.lakes.length){
      const lk=M.lakes[0];
      GL.push({label:'Inland Basin',x:Math.round(lk.x),y:Math.round(lk.y),kind:'w'});
    }
    if(M.ridges&&M.ridges.length&&M.ridges[0].pts&&M.ridges[0].pts.length){
      const P=M.ridges[0].pts,mid=P[(P.length/2)|0];
      GL.push({label:'HIGHLANDS',x:Math.round(mid[0]),y:Math.round(mid[1]),kind:'r'});
    }
    if(!GL.length){
      const fb=M.theme==='snow'?'NORTHERN FRONT':M.theme==='green'?'CENTRAL VALLEY':'DESERT STEPPE';
      GL.push({label:fb,x:Math.round(MAPW*.5),y:Math.round(MAPH*.5),kind:'r'});
    }
  }

  // 4. Highway route shields along well-spaced Tier 3 (then Tier 2 fallback) road midpoints
  const codes=(spec&&spec.h&&spec.h.length)?spec.h:(GM_SHIELD_PREF[meta.style]||GM_SHIELD_PREF.mideast);
  const tryShieldPass=(minTier,sepD,sMin,bMin)=>{
    for(let i=0;i<RN.length&&HS.length<5;i++){
      const r=RN[i];if(r.tier<minTier||!r.pts||r.pts.length<2)continue;
      const mid=r.pts[(r.pts.length/2)|0],px=mid[0],py=mid[1];
      if(px<120||py<120||px>MAPW-120||py>MAPH-120)continue;
      if(M.edge(px,py)>-12)continue;
      let bad=false;
      for(let j=0;j<HS.length;j++)if(Math.hypot(px-HS[j].x,py-HS[j].y)<sepD){bad=true;break;}
      if(bad)continue;
      for(let j=0;j<SS.length;j++)if(Math.hypot(px-SS[j].x,py-SS[j].y)<sMin){bad=true;break;}
      if(bad)continue;
      for(let j=0;j<baseSlots.length;j++)if(Math.hypot(px-baseSlots[j][0],py-baseSlots[j][1])<bMin){bad=true;break;}
      if(bad)continue;
      HS.push({code:codes[HS.length%codes.length],x:Math.round(px),y:Math.round(py)});
    }
  };
  tryShieldPass(3,480*wk,180,320);
  if(HS.length<3)tryShieldPass(2,420*wk,160,280);
  if(!HS.length)tryShieldPass(1,220*wk,110,180);
  if(!HS.length&&RN.length&&RN[0].pts&&RN[0].pts.length){
    const P=RN[0].pts,mid=P[(P.length/2)|0];
    HS.push({code:codes[0],x:Math.round(mid[0]),y:Math.round(mid[1])});
  }
  gmBuildStreetLabels(M,D);
}

// ---------- Curved Street & Highway Name Assignment (deterministic; zero M.grid / RNG mutation) ----------
function gmBuildStreetLabels(M,D){
  const SL=[];
  M.streetLabels=SL;
  const RN=M&&M.roadNet;if(!RN||!RN.length)return;
  const wk=typeof WK!=='undefined'?WK:1;
  const meta=M.gmMeta||gmInferMeta(M,D);
  const tbl=GM_STREET_NAMES[M.key]||GM_STREET_BANK[meta.style]||GM_STREET_BANK.mideast;
  const hNames=tbl.h||GM_STREET_BANK.mideast.h;
  const rNames=tbl.r||GM_STREET_BANK.mideast.r;
  const lNames=tbl.l||GM_STREET_BANK.mideast.l;
  const SS=M.settlements||[];
  const baseSlots=(typeof BASES!=='undefined'&&BASES.length?BASES:[]);

  // Ensure key named village/city roads match real corridors when present (e.g. Arab Salim in South Lebanon)
  const arab=SS.find(s=>s.name==='Arab Salim');
  let hi=0,ri=0,li=0;
  for(let i=0;i<RN.length;i++){
    const r=RN[i];if(!r||!r.pts||r.pts.length<2)continue;
    if(r.tier>=3)r.name=hNames[(hi++)%hNames.length];
    else if(r.tier===2)r.name=rNames[(ri++)%rNames.length];
    else r.name=lNames[(li++)%lNames.length];
  }
  if(arab&&M.key==='lebanon'){
    let b1=-1,d1=1e18,b2=-1,d2=1e18;
    for(let i=0;i<RN.length;i++){
      const r=RN[i];if(!r||!r.pts||r.pts.length<2)continue;
      const p0=r.pts[0],p1=r.pts[r.pts.length-1];
      const d=Math.min(Math.hypot(p0[0]-arab.x,p0[1]-arab.y),Math.hypot(p1[0]-arab.x,p1[1]-arab.y));
      if(d<d1){d2=d1;b2=b1;d1=d;b1=i;}else if(d<d2){d2=d;b2=i;}
    }
    if(b1>=0&&d1<140)RN[b1].name='Arab Salim–Jbaa Rd';
    if(b2>=0&&d2<180)RN[b2].name='Nabatieh–Arab Salim Rd';
  }

  // Sample well-spaced road label anchors in descending tier order (3 -> 2 -> 1)
  const sampleAt=(pts,frac)=>{
    let tot=0;const lens=[];
    for(let k=1;k<pts.length;k++){const l=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);lens.push(l);tot+=l;}
    if(tot<130)return null;
    const tgt=tot*frac;let acc=0;
    for(let k=0;k<lens.length;k++){
      const l=lens[k];
      if(acc+l>=tgt||k===lens.length-1){
        const u=l>1e-3?Math.max(0,Math.min(1,(tgt-acc)/l)):0.5;
        const a=pts[k],b=pts[k+1];
        const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
        return{x:a[0]+dx*u,y:a[1]+dy*u,dx:dx/L,dy:dy/L,tot};
      }
      acc+=l;
    }
    return null;
  };
  const sepD=240*wk;
  for(let tier=3;tier>=1&&SL.length<22;tier--){
    for(let i=0;i<RN.length&&SL.length<22;i++){
      const r=RN[i];if(!r||r.tier!==tier||!r.pts||r.pts.length<2||!r.name)continue;
      const mid=sampleAt(r.pts,0.5);if(!mid)continue;
      const fracs=mid.tot>850*wk?[0.3,0.5,0.7]:[0.5];
      for(let fi=0;fi<fracs.length&&SL.length<22;fi++){
        const sp=fracs[fi]===0.5?mid:sampleAt(r.pts,fracs[fi]);if(!sp)continue;
        const px=sp.x,py=sp.y;
        if(px<110||py<110||px>MAPW-110||py>MAPH-110)continue;
        if(M.edge(px,py)>-14)continue;
        let bad=false;
        for(let j=0;j<SS.length;j++)if(Math.hypot(px-SS[j].x,py-SS[j].y)<95){bad=true;break;}
        if(bad)continue;
        for(let j=0;j<baseSlots.length;j++)if(Math.hypot(px-baseSlots[j][0],py-baseSlots[j][1])<220){bad=true;break;}
        if(bad)continue;
        for(let j=0;j<SL.length;j++)if(Math.hypot(px-SL[j].x,py-SL[j].y)<sepD){bad=true;break;}
        if(bad)continue;
        SL.push({name:r.name,x:Math.round(px),y:Math.round(py),dx:sp.dx,dy:sp.dy,tier:r.tier,style:meta.style});
      }
    }
  }
}

function gmRoadNameAt(M,x,y){
  const RN=M&&M.roadNet;if(!RN||!RN.length)return '';
  let bestTier=-1,bestD=1e18,bestName='';
  for(let i=0;i<RN.length;i++){
    const r=RN[i];if(!r||!r.name||!r.pts||r.pts.length<2)continue;
    const lim=(r.w||16)*0.65+10;
    const P=r.pts;
    for(let k=1;k<P.length;k++){
      const ax=P[k-1][0],ay=P[k-1][1],bx=P[k][0],by=P[k][1];
      const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1e-6;
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/L2));
      const d=Math.hypot(x-(ax+dx*t),y-(ay+dy*t));
      if(d<=lim&&(r.tier>bestTier||(r.tier===bestTier&&d<bestD))){
        bestTier=r.tier;bestD=d;bestName=r.name;
      }
    }
  }
  return bestName;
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

// ---------- Satellite Agricultural Patchwork (post-grade true-color; local PRNG) ----------
function gmPaintFarm(t,M){
  const bio=M.gmTopo&&M.gmTopo.bio;
  const farm=(M.gmMeta&&M.gmMeta.farm)|0||(bio==='euro_green'?2:0);
  if(!farm||M.theme==='snow')return;
  const R=mulberry(((M.seed|0)*97+13)>>>0);
  const green=M.theme==='green'||M.theme==='temperate'||bio==='euro_green'||bio==='levant_karst'||bio==='marsh_wetland'||bio==='east_asia';
  const pals=green
    ?['rgba(116,104,76,.22)','rgba(92,102,62,.24)','rgba(128,114,82,.20)','rgba(74,88,52,.24)','rgba(106,92,68,.20)']
    :['rgba(116,108,74,.20)','rgba(128,120,82,.18)','rgba(92,102,62,.20)','rgba(136,120,84,.18)'];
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
    // Dark hedgerow / field wall divider
    t.strokeStyle='rgba(44,52,32,.30)';t.lineWidth=2.5;
    t.strokeRect(-pw/2,-ph/2,pw,ph);
    // Soft plow furrows
    t.strokeStyle='rgba(48,44,32,.10)';t.lineWidth=1.4;
    const rows=3+((R()*3)|0);
    for(let r=1;r<rows;r++){const yy=-ph/2+ph*r/rows;t.beginPath();t.moveTo(-pw/2+4,yy);t.lineTo(pw/2-4,yy);t.stroke();}
    t.restore();
  }
  // Terraced olive/orchard groves with subtle ground shadows on hillside margins
  if(green&&farm>=1){
    const anchors=(M.settlements||[]).concat(M.microPlaces||[]);
    const maxG=Math.min(48,Math.max(20,anchors.length));
    for(let i=0;i<maxG&&i<anchors.length;i++){
      const a=anchors[i],ox=a.x+(R()-.5)*210,oy=a.y+(R()-.5)*210;
      if(Math.hypot(ox-a.x,oy-a.y)<68||M.edge(ox,oy)>-28||M.mtn(ox,oy)>-18)continue;
      const gn=4+((R()*5)|0),sp=11+R()*4;
      for(let gy=0;gy<2;gy++)for(let gx=0;gx<gn;gx++){
        const px=ox+gx*sp+(R()-.5)*3,py=oy+gy*sp+(R()-.5)*3,pr=2.3+R()*1.2;
        t.fillStyle='rgba(24,28,18,.26)';t.beginPath();t.arc(px+1.2,py+1.2,pr,0,Math.PI*2);t.fill();
        t.fillStyle='rgba(54,68,38,.42)';t.beginPath();t.arc(px,py,pr,0,Math.PI*2);t.fill();
      }
    }
  }
  t.restore();
}

// ---------- Urban Aprons, Internal Street Grids & 3-Tier Asphalt Roads (pre-grade; neutral grey survives grader) ----------
function gmPaintUrbanAndRoads(t,M,rdOut){
  // 1. Urban ground aprons & tier-specific internal street grids aligned per settlement
  const cs=M.cities||[];
  for(let i=0;i<cs.length;i++){
    const c=cs[i],tier=c.tier||(c.ham?'village':'town');
    const pad=tier==='city'?1.3:tier==='suburb'?1.18:tier==='town'?1.16:1.06;
    const g=t.createRadialGradient(c.x,c.y,c.r*.22,c.x,c.y,c.r*pad);
    const col=tier==='city'?'rgba(92,94,96,.62)'
      :tier==='suburb'?'rgba(104,104,100,.34)'
      :tier==='town'?'rgba(116,114,108,.40)'
      :'rgba(124,120,112,.26)';
    g.addColorStop(0,col);g.addColorStop(.7,col.replace(/\.[\d]+\)$/,'.20)'));g.addColorStop(1,'rgba(110,108,104,0)');
    t.fillStyle=g;t.beginPath();t.arc(c.x,c.y,c.r*pad,0,Math.PI*2);t.fill();
    if(tier!=='village'){
      t.save();
      t.strokeStyle=tier==='city'?'rgba(78,80,82,.56)':tier==='suburb'?'rgba(96,96,92,.36)':'rgba(88,88,88,.44)';
      t.lineWidth=tier==='city'?10:tier==='suburb'?5.2:6.5;
      const sx=Math.floor(c.x/CELL)*CELL+CELL/2,sy=Math.floor(c.y/CELL)*CELL+CELL/2,Rn=Math.floor(c.r/CELL);
      for(let k=-Rn;k<=Rn;k+=3){
        const hy=sy+k*CELL,dx=Math.sqrt(Math.max(0,c.r*c.r-(hy-c.y)*(hy-c.y)));
        if(dx>CELL){t.beginPath();t.moveTo(c.x-dx*.92,hy);t.lineTo(c.x+dx*.92,hy);t.stroke();}
        const vx=sx+k*CELL,dy=Math.sqrt(Math.max(0,c.r*c.r-(vx-c.x)*(vx-c.x)));
        if(dy>CELL){t.beginPath();t.moveTo(vx,c.y-dy*.92);t.lineTo(vx,c.y+dy*.92);t.stroke();}
      }
      t.fillStyle=tier==='city'?'#8c8e90':tier==='suburb'?'#9a9a92':'#9c9b96';
      t.beginPath();t.arc(c.x,c.y,tier==='city'?42:tier==='suburb'?24:28,0,Math.PI*2);t.fill();
      t.restore();
    }else{
      // Subtle limestone hamlet clearing (detailed terraced stone & paths painted post-grade)
      t.fillStyle='rgba(136,132,124,.30)';
      t.beginPath();t.arc(c.x,c.y,22,0,Math.PI*2);t.fill();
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
      pathOf(r.pts);t.strokeStyle=tier===3?'rgba(104,102,96,.36)':tier===2?'rgba(110,106,98,.28)':'rgba(120,112,96,.22)';t.lineWidth=w+16;t.stroke();
      pathOf(r.pts);t.strokeStyle=tier===3?'rgba(52,52,52,.70)':tier===2?'rgba(60,60,60,.52)':'rgba(76,72,64,.36)';t.lineWidth=w+6;t.stroke();
      pathOf(r.pts);t.strokeStyle=tier===3?'#747474':tier===2?'#828282':'#96928a';t.lineWidth=w;t.stroke();
      if(rdOut&&tier>=1)rdOut.push([r.pts,w]);
    }
  }
  // Roundabout islands
  const JN=M.junctions||[];
  for(let i=0;i<JN.length;i++){
    const [jx,jy,jr,jt]=JN[i];
    t.fillStyle=jt>=3?'#545454':'#666666';t.beginPath();t.arc(jx,jy,jr+5,0,Math.PI*2);t.fill();
    t.fillStyle=jt>=3?'#7e7e7e':'#8a8a8a';t.beginPath();t.arc(jx,jy,jr+1,0,Math.PI*2);t.fill();
    t.fillStyle=M.theme==='snow'?'#c8ced6':'#6b745d';t.beginPath();t.arc(jx,jy,Math.max(8,jr*.42),0,Math.PI*2);t.fill();
  }
  t.restore();
}

// ---------- True-Color Post-Grade Satellite Layer (called AFTER putImageData; local PRNG) ----------
function gmPaintPostGrade(t,M){
  if(typeof gmPaintTopoOverlay==='function')gmPaintTopoOverlay(t,M);
  gmPaintFarm(t,M);
  const bio=M.gmTopo&&M.gmTopo.bio;
  const isGreen=M.theme!=='snow'&&(M.theme==='green'||M.theme==='temperate'||bio==='euro_green'||bio==='levant_karst'||bio==='marsh_wetland'||bio==='east_asia');
  const st=(M.gmMeta&&M.gmMeta.style)||'mideast';
  const wk=typeof WK!=='undefined'?WK:1;
  t.save();t.lineCap='round';t.lineJoin='round';

  // 1. Settlement terrain beds beneath each city/suburb/town/village
  const cs=M.cities||[];
  for(let i=0;i<cs.length;i++){
    const c=cs[i],tier=c.tier||(c.ham?'village':'town');
    const RC=mulberry((((c.x|0)*19349663)^((c.y|0)*83492791))>>>0);
    if(tier==='city'){
      const g=t.createRadialGradient(c.x,c.y,c.r*.18,c.x,c.y,c.r*1.08);
      g.addColorStop(0,'rgba(118,118,114,.42)');g.addColorStop(.72,'rgba(112,112,108,.22)');g.addColorStop(1,'rgba(112,112,108,0)');
      t.fillStyle=g;t.beginPath();t.arc(c.x,c.y,c.r*1.08,0,Math.PI*2);t.fill();
    }else if(tier==='suburb'){
      const g=t.createRadialGradient(c.x,c.y,c.r*.20,c.x,c.y,c.r*1.06);
      const col=isGreen?'rgba(92,104,74,.24)':'rgba(132,124,108,.24)';
      g.addColorStop(0,col);g.addColorStop(1,'rgba(104,106,90,0)');
      t.fillStyle=g;t.beginPath();t.arc(c.x,c.y,c.r*1.06,0,Math.PI*2);t.fill();
    }else if(tier==='town'){
      const g=t.createRadialGradient(c.x,c.y,c.r*.20,c.x,c.y,c.r*1.06);
      g.addColorStop(0,'rgba(138,132,118,.34)');g.addColorStop(1,'rgba(138,132,118,0)');
      t.fillStyle=g;t.beginPath();t.arc(c.x,c.y,c.r*1.06,0,Math.PI*2);t.fill();
    }else{
      // Village: warm terraced limestone courtyard, contour stone wall arcs, and olive/cypress shadow flecks
      const vr=Math.max(44,c.r*.95);
      const g=t.createRadialGradient(c.x,c.y,10,c.x,c.y,vr);
      g.addColorStop(0,'rgba(154,148,134,.42)');g.addColorStop(.68,'rgba(138,132,118,.22)');g.addColorStop(1,'rgba(128,122,108,0)');
      t.fillStyle=g;t.beginPath();t.arc(c.x,c.y,vr,0,Math.PI*2);t.fill();
      t.strokeStyle='rgba(110,104,90,.42)';t.lineWidth=1.8;
      for(let a=0;a<4;a++){
        const a0=RC()*Math.PI*2,ar=vr*(.46+a*.13);
        t.beginPath();t.arc(c.x,c.y,ar,a0,a0+.85+RC()*.7);t.stroke();
      }
      if(isGreen){
        for(let f=0;f<10;f++){
          const ang=RC()*Math.PI*2,rd=vr*(.38+RC()*.56);
          t.fillStyle=f&1?'rgba(44,58,32,.46)':'rgba(32,42,24,.34)';
          t.beginPath();t.arc(c.x+Math.cos(ang)*rd,c.y+Math.sin(ang)*rd,2.2+RC()*2.4,0,Math.PI*2);t.fill();
        }
      }
    }
  }

  // 2. Organic sinuous rural feeder lanes & mountain trails + true-color satellite micro-village footprints
  const MP=M.microPlaces||[];
  if(MP.length){
    const roofPal=(st==='lebanon')
      ?['#ebe6dc','#ded7c7','#f2eee5','#e3dcd0','#945842']
      :(st==='europe'||st==='turkey')
      ?['#dfd7c8','#ebe6dc','#945842','#7e4c3a','#c9c1b2']
      :(st==='russia'||st==='asia'||st==='korea'||st==='japan')
      ?['#777d84','#8a9096','#66717c','#9c9a92']
      :['#cfc2aa','#bfb096','#b3a286','#dcd1bc'];
    const maxFeeder=240*wk;
    for(let i=0;i<MP.length;i++){
      const p=MP[i];
      const RP=mulberry((((p.x|0)*2654435761)^((p.y|0)*1597334677))>>>0);
      if(p.tx!=null){
        const dx=p.tx-p.x,dy=p.ty-p.y,L=Math.hypot(dx,dy);
        if(L>18&&L<=maxFeeder){
          const nx=-dy/L,ny=dx/L,sw=(RP()-.5)*Math.min(48,L*.28),sw2=(RP()-.5)*Math.min(34,L*.20);
          const p1x=p.x+dx*.33+nx*sw,p1y=p.y+dy*.33+ny*sw;
          const p2x=p.x+dx*.67+nx*sw2,p2y=p.y+dy*.67+ny*sw2;
          const m12x=(p1x+p2x)*.5,m12y=(p1y+p2y)*.5;
          const trace=()=>{t.beginPath();t.moveTo(p.x,p.y);t.quadraticCurveTo(p1x,p1y,m12x,m12y);t.quadraticCurveTo(p2x,p2y,p.tx,p.ty);};
          if(p.kind==='l'){
            trace();t.strokeStyle='rgba(116,106,88,.40)';t.lineWidth=2.8;t.stroke();
          }else{
            trace();t.strokeStyle='rgba(72,68,58,.24)';t.lineWidth=7.5;t.stroke();
            trace();t.strokeStyle='rgba(128,124,114,.58)';t.lineWidth=4.2;t.stroke();
          }
        }
      }
      if(p.kind==='l'){
        // Stone citadel/fortress courtyard or rocky memorial pad ringed by dark cypress/maquis scrub
        t.fillStyle='rgba(126,120,108,.48)';t.beginPath();t.arc(p.x,p.y,22,0,Math.PI*2);t.fill();
        t.strokeStyle='rgba(72,68,58,.58)';t.lineWidth=2;t.strokeRect(p.x-9,p.y-9,18,18);
        t.fillStyle='#c4bcb0';t.fillRect(p.x-7,p.y-7,14,14);
        if(isGreen){
          for(let f=0;f<6;f++){const a=f*1.05+RP()*.4,rd=15+RP()*8;t.fillStyle='rgba(44,58,32,.62)';t.beginPath();t.arc(p.x+Math.cos(a)*rd,p.y+Math.sin(a)*rd,2.6+RP()*1.4,0,Math.PI*2);t.fill();}
        }
        continue;
      }
      const padR=p.kind==='d'?46:38;
      const g=t.createRadialGradient(p.x,p.y,padR*.20,p.x,p.y,padR);
      g.addColorStop(0,'rgba(146,140,126,.46)');g.addColorStop(.72,'rgba(128,122,108,.24)');g.addColorStop(1,'rgba(120,114,102,0)');
      t.fillStyle=g;t.beginPath();t.arc(p.x,p.y,padR,0,Math.PI*2);t.fill();
      // Subtle internal winding alley cross
      t.strokeStyle='rgba(104,100,92,.44)';t.lineWidth=3.2;
      t.beginPath();t.moveTo(p.x-padR*.58,p.y+(RP()-.5)*8);t.quadraticCurveTo(p.x,p.y+(RP()-.5)*6,p.x+padR*.58,p.y+(RP()-.5)*8);t.stroke();
      t.beginPath();t.moveTo(p.x+(RP()-.5)*8,p.y-padR*.54);t.quadraticCurveTo(p.x+(RP()-.5)*6,p.y,p.x+(RP()-.5)*8,p.y+padR*.54);t.stroke();
      // Varied miniature rooftops with directional sun shadows
      const rn=p.kind==='d'?15:(9+((RP()*5)|0));
      for(let q=0;q<rn;q++){
        const a=RP()*Math.PI*2,rd=5+RP()*(padR*.66);
        const bx=p.x+Math.cos(a)*rd,by=p.y+Math.sin(a)*rd;
        const bw=5.5+RP()*7.5,bh=4.5+RP()*5.8,rot=RP()*.7-.35;
        const rCol=(st==='lebanon')?(RP()<.75?roofPal[(RP()*4)|0]:roofPal[4]):roofPal[(RP()*roofPal.length)|0];
        t.save();t.translate(bx,by);t.rotate(rot);
        t.fillStyle='rgba(26,24,18,.38)';t.fillRect(-bw/2+1.8,-bh/2+1.8,bw,bh);
        t.fillStyle=rCol;t.fillRect(-bw/2,-bh/2,bw,bh);
        t.restore();
      }
      // Dark olive / cypress foliage dots around the hamlet
      if(isGreen){
        const nf=8+((RP()*7)|0);
        for(let f=0;f<nf;f++){
          const a=RP()*Math.PI*2,rd=padR*(.45+RP()*.55);
          t.fillStyle='rgba(46,60,34,.62)';t.beginPath();t.arc(p.x+Math.cos(a)*rd,p.y+Math.sin(a)*rd,2.2+RP()*1.8,0,Math.PI*2);t.fill();
        }
      }
    }
  }
  t.restore();
}

// ---------- Crisp Google Street Maps Urban Blocks, Multi-Tier Roads, Medians, Crosswalks & Roundabouts (post-grade) ----------
function gmPaintMarkings(t,M){
  if(!M||!t)return;
  const st=(M.gmMeta&&M.gmMeta.style)||'mideast';
  const snow=M.theme==='snow';
  const bio=M.gmTopo&&M.gmTopo.bio;
  const isGreen=!snow&&(M.theme==='green'||M.theme==='temperate'||bio==='euro_green'||bio==='levant_karst'||bio==='marsh_wetland'||bio==='east_asia');
  const isEuMark=(st==='europe'||st==='russia');
  const hasW=!!M.hasWater;
  const isLand=(x,y)=>!hasW||M.edge(x,y)<-12;

  const sampleCurve=pts=>{
    if(!pts||pts.length<2)return[];
    const out=[];
    if(pts.length===2){
      out.push([pts[0][0],pts[0][1],0,0],[pts[1][0],pts[1][1],0,0]);
    }else{
      let cx=pts[0][0],cy=pts[0][1];
      out.push([cx,cy,0,0]);
      for(let k=1;k<pts.length-1;k++){
        const qx=pts[k][0],qy=pts[k][1];
        const mx=(qx+pts[k+1][0])*0.5,my=(qy+pts[k+1][1])*0.5;
        for(let s=1;s<=5;s++){
          const u=s/5,iu=1-u,px=iu*iu*cx+2*iu*u*qx+u*u*mx,py=iu*iu*cy+2*iu*u*qy+u*u*my;
          const prev=out[out.length-1];
          if(Math.hypot(px-prev[0],py-prev[1])>=2)out.push([px,py,0,0]);
        }
        cx=mx;cy=my;
      }
      const lx=pts[pts.length-1][0],ly=pts[pts.length-1][1];
      const prev=out[out.length-1];
      if(Math.hypot(lx-prev[0],ly-prev[1])>=1)out.push([lx,ly,0,0]);
    }
    const n=out.length;
    for(let i=0;i<n;i++){
      const p=out[i>0?i-1:0],q=out[i<n-1?i+1:n-1];
      const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1;
      out[i][2]=-dy/L;out[i][3]=dx/L;
    }
    return out;
  };
  const traceOff=(sp,off)=>{
    if(sp.length<2)return;
    t.beginPath();
    t.moveTo(sp[0][0]+sp[0][2]*off,sp[0][1]+sp[0][3]*off);
    for(let i=1;i<sp.length;i++)t.lineTo(sp[i][0]+sp[i][2]*off,sp[i][1]+sp[i][3]*off);
  };
  const rr=(x,y,w,h,r)=>{
    const a=Math.min(r,w*0.5,h*0.5);
    t.beginPath();t.moveTo(x+a,y);t.lineTo(x+w-a,y);t.quadraticCurveTo(x+w,y,x+w,y+a);
    t.lineTo(x+w,y+h-a);t.quadraticCurveTo(x+w,y+h,x+w-a,y+h);
    t.lineTo(x+a,y+h);t.quadraticCurveTo(x,y+h,x,y+h-a);
    t.lineTo(x,y+a);t.quadraticCurveTo(x,y,x+a,y);t.closePath();
  };
  const clipLine=(x0,y0,x1,y1)=>{
    const L=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.ceil(L/28));
    let on=false;
    for(let i=0;i<=n;i++){
      const u=i/n,px=x0+(x1-x0)*u,py=y0+(y1-y0)*u;
      if(isLand(px,py)){
        if(!on){t.beginPath();t.moveTo(px,py);on=true;}else t.lineTo(px,py);
      }else if(on){t.stroke();on=false;}
    }
    if(on)t.stroke();
  };
  const drawXwalk=(cx,cy,hor,half)=>{
    t.fillStyle='rgba(236,236,230,.64)';
    for(let q=-half;q<=half;q+=4.8){
      if(hor)t.fillRect(cx+q-1.2,cy-3.5,2.4,7);
      else t.fillRect(cx-3.5,cy+q-1.2,7,2.4);
    }
  };
  const hasBldNear=(blds,x,y,rad)=>{
    const r2=rad*rad;
    for(let i=0;i<blds.length;i++){
      const b=blds[i],dx=b.x-x,dy=b.y-y;
      if(dx*dx+dy*dy<r2)return true;
    }
    return false;
  };

  t.save();t.lineCap='round';t.lineJoin='round';

  // ---- Pass 1: Tier-Specific Urban Street Morphology, Sidewalks, Parks, Parking, Cul-de-Sacs & Village Lanes ----
  const cs=M.cities||[],blds=M.cityBlds||[];
  for(let ci=0;ci<cs.length;ci++){
    const c=cs[ci],tier=c.tier||(c.ham?'village':'town');
    const RC=mulberry((((c.x|0)*73856093)^((c.y|0)*19349663)^91)>>>0);
    const sx=Math.floor(c.x/CELL)*CELL+CELL*0.5;
    const sy=Math.floor(c.y/CELL)*CELL+CELL*0.5;
    const Rn=Math.max(2,Math.floor(c.r/CELL));

    if(tier==='city'){
      // Filter buildings inside this city for fast open-block park/lot detection
      const nearB=[];
      const crPad=(c.r+CELL)*1.05;
      for(let bi=0;bi<blds.length;bi++){
        const b=blds[bi];if(Math.abs(b.x-c.x)<=crPad&&Math.abs(b.y-c.y)<=crPad)nearB.push(b);
      }
      // Curbed sidewalk block slabs aligned to 3*CELL street grid
      const blockW=CELL*2.32,swR=6;
      const openBlocks=[];
      for(let gy=-Rn;gy<=Rn;gy+=3)for(let gx=-Rn;gx<=Rn;gx+=3){
        const bx=sx+(gx+1.5)*CELL,by=sy+(gy+1.5)*CELL;
        const d=Math.hypot(bx-c.x,by-c.y);
        if(d>c.r*0.94||d<44||!isLand(bx,by))continue;
        rr(bx-blockW*0.5,by-blockW*0.5,blockW,blockW,swR);
        t.fillStyle=snow?'rgba(191,199,208,.56)':'rgba(166,163,155,.56)';t.fill();
        t.strokeStyle='rgba(64,66,70,.50)';t.lineWidth=1.2;t.stroke();
        if(!hasBldNear(nearB,bx,by,CELL*0.95))openBlocks.push([bx,by,d]);
      }
      // Up to 2 green rectangular city parks with footpaths + 1 striped parking lot / freight yard
      openBlocks.sort((a,b)=>b[2]-a[2]);
      let parks=0,lots=0;
      for(let oi=0;oi<openBlocks.length;oi++){
        const [bx,by]=openBlocks[oi],hw=blockW*0.44;
        if(parks<2){
          rr(bx-hw,by-hw,hw*2,hw*2,4);
          t.fillStyle=snow?'rgba(182,196,206,.60)':isGreen?'rgba(84,118,64,.62)':'rgba(98,116,74,.52)';t.fill();
          t.strokeStyle='rgba(218,214,202,.65)';t.lineWidth=1.8;
          t.beginPath();t.moveTo(bx-hw+3,by-hw+3);t.lineTo(bx+hw-3,by+hw-3);t.moveTo(bx+hw-3,by-hw+3);t.lineTo(bx-hw+3,by+hw-3);t.stroke();
          t.fillStyle=snow?'rgba(214,224,232,.6)':'rgba(40,60,34,.62)';
          for(let tr=0;tr<6;tr++){
            const ta=RC()*Math.PI*2,td=6+RC()*(hw-10);
            t.beginPath();t.arc(bx+Math.cos(ta)*td,by+Math.sin(ta)*td,2.2+RC()*1.8,0,Math.PI*2);t.fill();
          }
          parks++;
        }else if(lots<1){
          t.fillStyle='rgba(68,72,78,.72)';t.fillRect(bx-hw,by-hw,hw*2,hw*2);
          t.strokeStyle=c.role==='industrial'?'rgba(226,184,78,.56)':'rgba(232,232,226,.52)';t.lineWidth=1;
          for(let py=-hw+7;py<=hw-7;py+=7){
            t.beginPath();t.moveTo(bx-hw+5,by+py);t.lineTo(bx-5,by+py);t.moveTo(bx+5,by+py);t.lineTo(bx+hw-5,by+py);t.stroke();
          }
          lots++;
        }else break;
      }
      // Secondary grid streets (k !== 0)
      for(let k=-Rn;k<=Rn;k+=3){
        if(k===0)continue;
        const hy=sy+k*CELL,dx=Math.sqrt(Math.max(0,(c.r*0.96)**2-(hy-c.y)**2));
        if(dx>CELL*0.8){
          t.setLineDash([]);t.strokeStyle='#9c9a92';t.lineWidth=11.5;clipLine(c.x-dx,hy,c.x+dx,hy);
          t.strokeStyle='#565a60';t.lineWidth=8.8;clipLine(c.x-dx,hy,c.x+dx,hy);
          t.setLineDash([7,9]);t.strokeStyle='rgba(226,226,222,.36)';t.lineWidth=0.9;clipLine(c.x-dx,hy,c.x+dx,hy);
        }
        const vx=sx+k*CELL,dy=Math.sqrt(Math.max(0,(c.r*0.96)**2-(vx-c.x)**2));
        if(dy>CELL*0.8){
          t.setLineDash([]);t.strokeStyle='#9c9a92';t.lineWidth=11.5;clipLine(vx,c.y-dy,vx,c.y+dy);
          t.strokeStyle='#565a60';t.lineWidth=8.8;clipLine(vx,c.y-dy,vx,c.y+dy);
          t.setLineDash([7,9]);t.strokeStyle='rgba(226,226,222,.36)';t.lineWidth=0.9;clipLine(vx,c.y-dy,vx,c.y+dy);
        }
      }
      // Primary central E-W and N-S divided boulevards (k === 0)
      t.setLineDash([]);
      const rB=c.r*0.98;
      t.strokeStyle='#a6a49c';t.lineWidth=18;clipLine(c.x-rB,sy,c.x+rB,sy);clipLine(sx,c.y-rB,sx,c.y+rB);
      t.strokeStyle='#4a4e54';t.lineWidth=14.5;clipLine(c.x-rB,sy,c.x+rB,sy);clipLine(sx,c.y-rB,sx,c.y+rB);
      t.strokeStyle=isGreen?'rgba(84,108,68,.84)':'rgba(176,174,166,.80)';t.lineWidth=2.4;
      clipLine(c.x-rB,sy,c.x-48,sy);clipLine(c.x+48,sy,c.x+rB,sy);
      clipLine(sx,c.y-rB,sx,c.y-48);clipLine(sx,c.y+48,sx,c.y+rB);
      // Zebra crosswalks & stop bars at inner boulevard × cross-street intersections
      for(const offK of [-3,3]){
        const iy=sy+offK*CELL,ix=sx+offK*CELL;
        if(Math.abs(iy-c.y)<c.r*0.86&&isLand(sx,iy)){
          drawXwalk(sx,iy-9,1,6);drawXwalk(sx,iy+9,1,6);
          t.fillStyle='rgba(240,240,234,.72)';t.fillRect(sx-7,iy-13.5,6.5,1.6);t.fillRect(sx+0.5,iy+12,6.5,1.6);
        }
        if(Math.abs(ix-c.x)<c.r*0.86&&isLand(ix,sy)){
          drawXwalk(ix-9,sy,0,6);drawXwalk(ix+9,sy,0,6);
          t.fillStyle='rgba(240,240,234,.72)';t.fillRect(ix-13.5,sy+0.5,1.6,6.5);t.fillRect(ix+12,sy-7,1.6,6.5);
        }
      }
    }else if(tier==='suburb'){
      // Subtle residential lawn tint
      const lg=t.createRadialGradient(c.x,c.y,c.r*0.18,c.x,c.y,c.r*0.98);
      lg.addColorStop(0,snow?'rgba(196,206,216,.24)':isGreen?'rgba(84,110,66,.22)':'rgba(138,128,104,.20)');
      lg.addColorStop(1,'rgba(90,104,72,0)');
      t.fillStyle=lg;t.beginPath();t.arc(c.x,c.y,c.r*0.98,0,Math.PI*2);t.fill();
      // Residential collector loop road
      const rLoop=c.r*0.64,steps=32;
      for(let pass=0;pass<2;pass++){
        t.strokeStyle=pass===0?'#aaa79e':'#5e6268';t.lineWidth=pass===0?10.5:7.2;
        let on=false;
        for(let q=0;q<=steps;q++){
          const a=(q/steps)*Math.PI*2,px=c.x+Math.cos(a)*rLoop,py=c.y+Math.sin(a)*rLoop;
          if(isLand(px,py)){if(!on){t.beginPath();t.moveTo(px,py);on=true;}else t.lineTo(px,py);}
          else if(on){t.stroke();on=false;}
        }
        if(on)t.stroke();
      }
      // 4-6 residential branch streets ending in circular cul-de-sacs
      const nBr=4+((RC()*3)|0),aBase=RC()*Math.PI*2;
      for(let bi=0;bi<nBr;bi++){
        const a=aBase+bi*(Math.PI*2/nBr)+(RC()-0.5)*0.22;
        const x0=c.x+Math.cos(a)*(rLoop-2),y0=c.y+Math.sin(a)*(rLoop-2);
        const rEnd=Math.min(c.r*0.95,rLoop+22+RC()*18);
        const x1=c.x+Math.cos(a)*rEnd,y1=c.y+Math.sin(a)*rEnd;
        if(!isLand(x0,y0)||!isLand(x1,y1))continue;
        t.strokeStyle='#aaa79e';t.lineWidth=8.4;t.beginPath();t.moveTo(x0,y0);t.lineTo(x1,y1);t.stroke();
        t.strokeStyle='#5e6268';t.lineWidth=5.6;t.beginPath();t.moveTo(x0,y0);t.lineTo(x1,y1);t.stroke();
        t.fillStyle='#aaa79e';t.beginPath();t.arc(x1,y1,10.8,0,Math.PI*2);t.fill();
        t.fillStyle='#5e6268';t.beginPath();t.arc(x1,y1,9.5,0,Math.PI*2);t.fill();
        t.fillStyle=snow?'#c2ccd6':isGreen?'#5f7a4a':'#a49a82';t.beginPath();t.arc(x1,y1,4.2,0,Math.PI*2);t.fill();
      }
      // Concrete residential driveways (up to 16 houses pointing toward center/loop)
      t.strokeStyle='rgba(178,174,164,.70)';t.lineWidth=3.2;
      let drv=0;
      for(let bi=0;bi<blds.length&&drv<16;bi++){
        const b=blds[bi],dx=c.x-b.x,dy=c.y-b.y,d=Math.hypot(dx,dy);
        if(d<22||d>c.r*0.96)continue;
        const px=b.x+dx/d*16,py=b.y+dy/d*16;
        if(!isLand(px,py))continue;
        t.beginPath();t.moveTo(b.x,b.y);t.lineTo(px,py);t.stroke();drv++;
      }
      // Neighborhood pocket park / sports court on an open corner
      const nearB=[];
      for(let bi=0;bi<blds.length;bi++){const b=blds[bi];if(Math.hypot(b.x-c.x,b.y-c.y)<c.r*1.1)nearB.push(b);}
      for(let pk=0;pk<8;pk++){
        const a=aBase+pk*0.78+0.35,px=c.x+Math.cos(a)*c.r*0.44,py=c.y+Math.sin(a)*c.r*0.44;
        if(!isLand(px,py)||hasBldNear(nearB,px,py,22))continue;
        t.save();t.translate(px,py);t.rotate(a);
        t.fillStyle=snow?'rgba(182,196,206,.55)':'rgba(88,122,68,.55)';t.fillRect(-13,-9,26,18);
        t.strokeStyle='rgba(232,232,226,.55)';t.lineWidth=1;t.strokeRect(-10,-6,20,12);
        t.beginPath();t.moveTo(0,-6);t.lineTo(0,6);t.stroke();
        t.restore();break;
      }
    }else if(tier==='town'){
      // Market square cobblestone apron + concentric paver rings
      t.fillStyle=snow?'#bec6ce':'#aea898';t.beginPath();t.arc(c.x,c.y,34,0,Math.PI*2);t.fill();
      t.strokeStyle='rgba(82,78,68,.32)';t.lineWidth=1;
      t.beginPath();t.arc(c.x,c.y,26,0,Math.PI*2);t.stroke();
      t.beginPath();t.arc(c.x,c.y,17,0,Math.PI*2);t.stroke();
      // Widened Main Street / High Street + offset cross-streets
      const ang=(RC()<0.5?0:Math.PI*0.5)+(RC()-0.5)*0.18;
      const ca=Math.cos(ang),sa=Math.sin(ang),nx=-sa,ny=ca,rT=c.r*0.92;
      t.setLineDash([]);
      t.strokeStyle='#a8a49a';t.lineWidth=14;clipLine(c.x-ca*rT,c.y-sa*rT,c.x+ca*rT,c.y+sa*rT);
      t.strokeStyle='#54585e';t.lineWidth=10.5;clipLine(c.x-ca*rT,c.y-sa*rT,c.x+ca*rT,c.y+sa*rT);
      t.setLineDash([8,10]);t.strokeStyle='rgba(232,228,214,.55)';t.lineWidth=1.1;clipLine(c.x-ca*rT,c.y-sa*rT,c.x+ca*rT,c.y+sa*rT);
      t.setLineDash([]);
      const nX=c.r>=120?3:2;
      for(let xi=0;xi<nX;xi++){
        const off=(xi-(nX-1)*0.5)*CELL*2.4,ox=c.x+ca*off,oy=c.y+sa*off;
        const dx=Math.sqrt(Math.max(0,(c.r*0.86)**2-off*off));if(dx<24)continue;
        t.strokeStyle='#a8a49a';t.lineWidth=9.6;clipLine(ox-nx*dx,oy-ny*dx,ox+nx*dx,oy+ny*dx);
        t.strokeStyle='#5e6266';t.lineWidth=7;clipLine(ox-nx*dx,oy-ny*dx,ox+nx*dx,oy+ny*dx);
      }
    }else{
      // Village / Hamlet: organic limestone square + winding hillside spine lane + branching stone alleys (no rigid grid!)
      const vr=Math.max(44,c.r);
      t.fillStyle=snow?'#c4ccd4':'#beb7a6';t.beginPath();t.arc(c.x,c.y,22,0,Math.PI*2);t.fill();
      t.strokeStyle='rgba(92,86,74,.48)';t.lineWidth=1.4;t.stroke();
      const ang=RC()*Math.PI,ca=Math.cos(ang),sa=Math.sin(ang),nx=-sa,ny=ca;
      const w1=(RC()-0.5)*26,w2=(RC()-0.5)*26,rV=vr*0.85;
      const spine=[[c.x-ca*rV,c.y-sa*rV],[c.x-ca*rV*0.35+nx*w1,c.y-sa*rV*0.35+ny*w1],[c.x+ca*rV*0.35+nx*w2,c.y+sa*rV*0.35+ny*w2],[c.x+ca*rV,c.y+sa*rV]];
      const sPts=sampleCurve(spine);
      if(sPts.length>=2){
        t.setLineDash([]);
        traceOff(sPts,0);t.strokeStyle='rgba(156,150,136,.72)';t.lineWidth=8.5;t.stroke();
        traceOff(sPts,0);t.strokeStyle=snow?'#747c86':'#7c7a72';t.lineWidth=6.2;t.stroke();
      }
      // 3-5 narrow branching stone-walled alleyways
      const nAl=3+((RC()*3)|0);
      t.strokeStyle='rgba(148,142,128,.72)';t.lineWidth=3.8;
      for(let ai=0;ai<nAl;ai++){
        const aa=ang+(ai+0.5)*(Math.PI*2/nAl)+(RC()-0.5)*0.4;
        const midR=vr*(0.32+RC()*0.18),endR=vr*(0.62+RC()*0.26);
        const mx=c.x+Math.cos(aa+(RC()-0.5)*0.3)*midR,my=c.y+Math.sin(aa+(RC()-0.5)*0.3)*midR;
        const ex=c.x+Math.cos(aa)*endR,ey=c.y+Math.sin(aa)*endR;
        if(!isLand(ex,ey))continue;
        t.beginPath();t.moveTo(c.x+Math.cos(aa)*14,c.y+Math.sin(aa)*14);t.quadraticCurveTo(mx,my,ex,ey);t.stroke();
      }
      // 4-5 stepped hillside terrace retaining wall arcs
      t.strokeStyle='rgba(104,98,86,.48)';t.lineWidth=2.0;
      const nW=4+(RC()<0.5?1:0);
      for(let wi=0;wi<nW;wi++){
        const a0=RC()*Math.PI*2,ar=vr*(0.52+wi*0.11);
        t.beginPath();t.arc(c.x,c.y,ar,a0,a0+0.68+RC()*0.55);t.stroke();
      }
    }
  }

  // ---- Pass 2: 3-Tier Google Street Maps Road Network (Ascending Tier 1 -> Tier 2 -> Tier 3) ----
  const RN=M.roadNet||[];
  for(let tier=1;tier<=3;tier++){
    for(let i=0;i<RN.length;i++){
      const r=RN[i];if(!r||r.tier!==tier||!r.pts||r.pts.length<2)continue;
      const sp=sampleCurve(r.pts);if(sp.length<2)continue;
      const w=r.w||(tier===3?34:tier===2?24:15);
      t.setLineDash([]);
      if(tier===1){
        // Tier 1: gravel verge, subtle curb, macadam asphalt, faint dashed centerline when wide
        traceOff(sp,0);t.strokeStyle='rgba(118,110,94,.32)';t.lineWidth=w+7;t.stroke();
        traceOff(sp,0);t.strokeStyle='rgba(74,72,66,.55)';t.lineWidth=w+2;t.stroke();
        traceOff(sp,0);t.strokeStyle=snow?'#747c86':isGreen?'#66696e':'#757169';t.lineWidth=w;t.stroke();
        if(w>=15){
          t.setLineDash([8,12]);traceOff(sp,0);t.strokeStyle='rgba(220,218,210,.30)';t.lineWidth=0.9;t.stroke();t.setLineDash([]);
        }
      }else if(tier===2){
        // Tier 2: regional arterial with concrete curb casing, charcoal asphalt, white edge lines & regional centerline
        traceOff(sp,0);t.strokeStyle='rgba(92,88,80,.30)';t.lineWidth=w+9;t.stroke();
        traceOff(sp,0);t.strokeStyle='#8e8d87';t.lineWidth=w+3.6;t.stroke();
        traceOff(sp,0);t.strokeStyle=snow?'#68707a':isGreen?'#52565c':'#605e5a';t.lineWidth=w;t.stroke();
        t.lineCap='butt';
        traceOff(sp,w*0.41);t.strokeStyle='rgba(234,234,230,.56)';t.lineWidth=1.1;t.stroke();
        traceOff(sp,-w*0.41);t.stroke();
        if(isEuMark){
          t.setLineDash([14,14]);traceOff(sp,0);t.strokeStyle='rgba(238,238,234,.72)';t.lineWidth=1.35;t.stroke();t.setLineDash([]);
        }else{
          traceOff(sp,-1.2);t.strokeStyle='rgba(232,194,88,.76)';t.lineWidth=1.0;t.stroke();
          traceOff(sp,1.2);t.stroke();
        }
        t.lineCap='round';
      }else{
        // Tier 3: 4-lane divided expressway / motorway with outer edge lines, twin dashed lane dividers & raised center median
        traceOff(sp,0);t.strokeStyle='rgba(82,80,74,.32)';t.lineWidth=w+13;t.stroke();
        traceOff(sp,0);t.strokeStyle='#989690';t.lineWidth=w+4.8;t.stroke();
        traceOff(sp,0);t.strokeStyle=snow?'#5e6670':isGreen?'#454950':'#53524f';t.lineWidth=w+1;t.stroke();
        t.lineCap='butt';
        traceOff(sp,w*0.43);t.strokeStyle='rgba(240,240,236,.72)';t.lineWidth=1.2;t.stroke();
        traceOff(sp,-w*0.43);t.stroke();
        t.setLineDash([14,14]);
        traceOff(sp,w*0.23);t.strokeStyle='rgba(236,236,232,.56)';t.lineWidth=1.1;t.stroke();
        traceOff(sp,-w*0.23);t.stroke();
        t.setLineDash([]);
        // Raised concrete / landscaped center median
        traceOff(sp,0);t.strokeStyle='#aba9a1';t.lineWidth=4.6;t.stroke();
        traceOff(sp,0);t.strokeStyle=isGreen?'#506242':'#7e7d78';t.lineWidth=2.6;t.stroke();
        t.lineCap='round';
      }
    }
  }

  // ---- Pass 3: Roundabouts, Interchanges & 4-Way Zebra Crosswalks ----
  const JN=M.junctions||[];
  for(let i=0;i<JN.length;i++){
    const [jx,jy,jr]=JN[i];
    t.fillStyle='#3f4348';t.beginPath();t.arc(jx,jy,jr+6.5,0,Math.PI*2);t.fill();
    t.fillStyle='#a2a098';t.beginPath();t.arc(jx,jy,jr+4,0,Math.PI*2);t.fill();
    t.fillStyle='#4c5056';t.beginPath();t.arc(jx,jy,jr+1.5,0,Math.PI*2);t.fill();
    t.setLineDash([7,7]);t.strokeStyle='rgba(236,234,228,.64)';t.lineWidth=1.2;
    t.beginPath();t.arc(jx,jy,jr*0.72,0,Math.PI*2);t.stroke();t.setLineDash([]);
    // 4 entry yield bars at N/S/E/W
    t.fillStyle='rgba(240,240,234,.70)';
    for(const [dx,dy,hor] of [[0,-(jr+3),1],[0,jr+3,1],[-(jr+3),0,0],[jr+3,0,0]]){
      if(hor)t.fillRect(jx+dx-6,jy+dy-1.2,12,2.4);
      else t.fillRect(jx+dx-1.2,jy+dy-6,2.4,12);
    }
    t.fillStyle='#c4c0b4';t.beginPath();t.arc(jx,jy,Math.max(8.5,jr*0.45),0,Math.PI*2);t.fill();
    t.fillStyle=snow?'#c4ccd4':isGreen?'#586d46':'#968d76';t.beginPath();t.arc(jx,jy,Math.max(7,jr*0.39),0,Math.PI*2);t.fill();
    t.strokeStyle='rgba(220,214,200,.42)';t.lineWidth=1;t.beginPath();t.arc(jx,jy,Math.max(4,jr*0.21),0,Math.PI*2);t.stroke();
  }
  const S=M.settlements||[];
  for(let i=0;i<S.length;i++){
    const s=S[i];if(s.tier!=='city'&&s.tier!=='town')continue;
    const off=s.tier==='city'?46:34,hf=s.tier==='city'?12:8;
    for(const [dx,dy,hor] of [[0,-off,1],[0,off,1],[-off,0,0],[off,0,0]]){
      drawXwalk(s.x+dx,s.y+dy,hor,hf);
    }
    // Right-lane white stop bars outside crosswalks
    t.fillStyle='rgba(240,240,234,.74)';
    const sb=off+6;
    t.fillRect(s.x-hf,s.y-sb-1.5,hf-1,2);
    t.fillRect(s.x+1,s.y+sb-0.5,hf-1,2);
    t.fillRect(s.x-sb-1.5,s.y+1,2,hf-1);
    t.fillRect(s.x+sb-0.5,s.y-hf,2,hf-1);
  }
  t.restore();
}

/* ================= HYPER-REALISTIC GOOGLE MAPS TOPOGRAPHY, DISTANCES & BIOMES (ALL 128 MAPS) =================
   Pure deterministic module (zero Math.random, zero srand/srnd, zero DOM at top level).
   Gives every map authentic real-world km span, GPS coordinates, elevation range (meters),
   geomorphology (9 landforms), satellite biome (11 regional geology palettes), and water optics. */

const GM_TOPO={
  /* ---- Core & Classic World Theaters (src/02-map.js) ---- */
  strait:{km:30,lat:30.60,lon:32.35,el:[0,95],topo:'alluvial_delta',bio:'riparian_desert',water:'med',dir:[0,0]},
  rivers:{km:58,lat:35.55,lon:43.25,el:[140,340],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  delta:{km:88,lat:31.05,lon:30.85,el:[0,28],topo:'alluvial_delta',bio:'riparian_desert',water:'med',dir:[0,0]},
  oasis:{km:42,lat:29.20,lon:25.52,el:[-18,125],topo:'crater_caldera',bio:'erg_sand',water:'salt',dir:[0,0]},
  gulf:{km:52,lat:27.18,lon:56.28,el:[0,310],topo:'coastal_climb',bio:'erg_sand',water:'gulf',dir:[0,0]},
  plateau:{km:56,lat:30.05,lon:33.75,el:[240,780],topo:'basalt_plateau',bio:'red_canyon',water:'salt',dir:[0,0]},
  hormuz:{km:68,lat:26.58,lon:56.25,el:[0,640],topo:'coastal_climb',bio:'erg_sand',water:'gulf',dir:[0,-1]},
  arctic:{km:44,lat:68.97,lon:33.08,el:[0,480],topo:'alpine_range',bio:'boreal_snow',water:'arctic',dir:[0,0]},
  islands:{km:64,lat:36.42,lon:28.18,el:[0,620],topo:'coral_atoll',bio:'levant_karst',water:'med',dir:[0,0]},
  zagros:{km:76,lat:34.31,lon:47.06,el:[1100,3250],topo:'alpine_range',bio:'alpine_granite',water:'river_silt',dir:[0,0]},
  lebanon:{km:38,lat:33.34,lon:35.42,el:[0,1180],topo:'coastal_climb',bio:'levant_karst',water:'med',dir:[1,-0.12]},
  persia:{km:110,lat:34.10,lon:51.40,el:[820,2480],topo:'basalt_plateau',bio:'erg_sand',water:'salt',dir:[0,-1]},
  mesopotamia:{km:95,lat:32.85,lon:44.80,el:[2,85],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[-0.3,-0.6]},
  yemen:{km:85,lat:15.10,lon:43.65,el:[0,2650],topo:'coastal_climb',bio:'red_canyon',water:'gulf',dir:[1,0]},
  volga:{km:56,lat:48.70,lon:44.52,el:[-8,185],topo:'rolling_hills',bio:'boreal_snow',water:'arctic',dir:[0.4,0]},
  heartland:{km:68,lat:38.62,lon:-90.20,el:[115,245],topo:'alluvial_delta',bio:'euro_green',water:'river_silt',dir:[0,0]},
  bosphorus:{km:26,lat:41.05,lon:29.04,el:[0,240],topo:'rift_gorge',bio:'levant_karst',water:'med',dir:[0,0]},
  golan:{km:32,lat:32.98,lon:35.72,el:[-210,2240],topo:'basalt_plateau',bio:'golan_basalt',water:'med',dir:[0.85,-0.55]},
  fulda:{km:38,lat:50.55,lon:9.68,el:[210,590],topo:'rolling_hills',bio:'euro_green',water:'river_silt',dir:[0,0]},
  dnipro:{km:48,lat:48.46,lon:35.04,el:[48,175],topo:'alluvial_delta',bio:'euro_green',water:'river_silt',dir:[-0.4,0]},
  rubalkhali:{km:95,lat:22.40,lon:48.20,el:[260,590],topo:'dune_erg',bio:'erg_sand',water:'salt',dir:[0,0]},
  emirates:{km:58,lat:24.85,lon:55.15,el:[0,190],topo:'dune_erg',bio:'erg_sand',water:'gulf',dir:[0,0]},
  indus:{km:82,lat:30.20,lon:71.47,el:[65,240],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0.2,-0.8]},
  kashmir:{km:64,lat:34.08,lon:74.79,el:[1580,4450],topo:'alpine_range',bio:'alpine_granite',water:'arctic',dir:[0,0]},
  taiwan:{km:135,lat:24.25,lon:119.55,el:[0,2450],topo:'coastal_climb',bio:'east_asia',water:'med',dir:[0.9,0.1]},
  honshu:{km:52,lat:35.42,lon:139.68,el:[0,980],topo:'coastal_climb',bio:'east_asia',water:'med',dir:[0,0]},
  dmz:{km:34,lat:37.95,lon:126.78,el:[20,620],topo:'rolling_hills',bio:'east_asia',water:'river_silt',dir:[0,0]},
  nile:{km:75,lat:30.08,lon:31.78,el:[0,290],topo:'alluvial_delta',bio:'riparian_desert',water:'med',dir:[0,0]},
  caribbean:{km:66,lat:21.52,lon:-77.78,el:[0,560],topo:'coral_atoll',bio:'east_asia',water:'coral',dir:[0,0]},
  khyber:{km:36,lat:34.09,lon:71.15,el:[520,1680],topo:'rift_gorge',bio:'alpine_granite',water:'river_silt',dir:[0,0]},
  euphrates:{km:48,lat:35.33,lon:40.14,el:[185,340],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  caspian:{km:56,lat:39.85,lon:49.55,el:[-28,280],topo:'coastal_climb',bio:'erg_sand',water:'salt',dir:[0,0]},
  aleppo:{km:26,lat:36.20,lon:37.16,el:[360,540],topo:'basalt_plateau',bio:'erg_sand',water:'river_silt',dir:[0,0]},
  gaza:{km:14,lat:31.42,lon:34.38,el:[0,105],topo:'coastal_climb',bio:'levant_karst',water:'med',dir:[0,0]},
  anatolia:{km:84,lat:39.35,lon:32.85,el:[780,1750],topo:'basalt_plateau',bio:'erg_sand',water:'salt',dir:[0,0]},
  babelmandeb:{km:48,lat:12.58,lon:43.42,el:[0,520],topo:'coastal_climb',bio:'red_canyon',water:'gulf',dir:[0,0]},
  taiga:{km:90,lat:61.25,lon:73.40,el:[28,165],topo:'rolling_hills',bio:'boreal_snow',water:'arctic',dir:[0,0]},
  hawizeh:{km:48,lat:31.65,lon:47.62,el:[2,24],topo:'alluvial_delta',bio:'marsh_wetland',water:'river_silt',dir:[0,0]},
  sahara:{km:110,lat:18.90,lon:9.40,el:[380,820],topo:'dune_erg',bio:'erg_sand',water:'salt',dir:[0,0]},
  caucasus:{km:62,lat:43.18,lon:45.65,el:[240,3680],topo:'alpine_range',bio:'alpine_granite',water:'arctic',dir:[0,0]},
  crimea:{km:58,lat:46.12,lon:33.75,el:[0,115],topo:'alluvial_delta',bio:'euro_green',water:'med',dir:[0,0]},
  punjab:{km:76,lat:31.15,lon:73.90,el:[155,260],topo:'alluvial_delta',bio:'euro_green',water:'river_silt',dir:[0,0]},
  tihama:{km:56,lat:14.80,lon:43.25,el:[0,1850],topo:'coastal_climb',bio:'red_canyon',water:'gulf',dir:[0,0]},
  najd:{km:78,lat:24.71,lon:46.68,el:[540,1080],topo:'basalt_plateau',bio:'erg_sand',water:'salt',dir:[0,0]},
  ural:{km:72,lat:56.85,lon:59.65,el:[280,1420],topo:'alpine_range',bio:'boreal_snow',water:'arctic',dir:[0,0]},
  aegean:{km:78,lat:38.35,lon:26.45,el:[0,640],topo:'coral_atoll',bio:'levant_karst',water:'med',dir:[0,0]},
  yangtze:{km:64,lat:30.72,lon:111.28,el:[45,1120],topo:'rift_gorge',bio:'east_asia',water:'river_silt',dir:[0,0]},
  kuwait:{km:48,lat:29.18,lon:47.92,el:[0,145],topo:'dune_erg',bio:'erg_sand',water:'gulf',dir:[0,0]},
  rhine:{km:52,lat:50.94,lon:6.96,el:[36,240],topo:'rolling_hills',bio:'euro_green',water:'river_silt',dir:[0,0]},
  hindukush:{km:72,lat:35.30,lon:69.10,el:[1650,4680],topo:'alpine_range',bio:'alpine_granite',water:'arctic',dir:[0,0]},
  gulfoil:{km:52,lat:26.80,lon:51.90,el:[0,65],topo:'coral_atoll',bio:'erg_sand',water:'gulf',dir:[0,0]},
  coral:{km:32,lat:7.34,lon:134.48,el:[0,210],topo:'coral_atoll',bio:'coral_reef',water:'coral',dir:[0,0]},
  harbour:{km:24,lat:51.91,lon:4.36,el:[-3,18],topo:'alluvial_delta',bio:'euro_green',water:'river_silt',dir:[0,0]},
  atoll:{km:54,lat:9.18,lon:167.42,el:[0,12],topo:'coral_atoll',bio:'coral_reef',water:'coral',dir:[0,0]},

  /* ---- 02b-realmaps.js (quad-symmetric real places) ---- */
  donbas:{km:46,lat:48.74,lon:37.56,el:[65,245],topo:'rolling_hills',bio:'euro_green',water:'river_silt',dir:[0,0]},
  golanplateau:{km:30,lat:33.00,lon:35.78,el:[-200,1180],topo:'basalt_plateau',bio:'golan_basalt',water:'med',dir:[0,0]},
  dmziron:{km:30,lat:38.20,lon:127.22,el:[150,760],topo:'rolling_hills',bio:'east_asia',water:'river_silt',dir:[0,0]},
  beqaa:{km:44,lat:33.85,lon:35.90,el:[860,2150],topo:'rift_gorge',bio:'levant_karst',water:'med',dir:[0,0]},
  hormuzgate:{km:58,lat:26.62,lon:56.30,el:[0,540],topo:'coastal_climb',bio:'erg_sand',water:'gulf',dir:[0,0]},

  /* ---- 02c-memaps.js (Middle East & Levant quad-symmetric theaters) ---- */
  negev:{km:38,lat:30.61,lon:34.81,el:[360,920],topo:'crater_caldera',bio:'red_canyon',water:'salt',dir:[0,0]},
  galileehills:{km:30,lat:32.88,lon:35.50,el:[-210,890],topo:'rolling_hills',bio:'levant_karst',water:'med',dir:[0,0]},
  jordanvalley:{km:32,lat:32.12,lon:35.55,el:[-410,520],topo:'rift_gorge',bio:'riparian_desert',water:'salt',dir:[0,0]},
  carmelcoast:{km:24,lat:32.78,lon:34.99,el:[0,545],topo:'coastal_climb',bio:'levant_karst',water:'med',dir:[0,0]},
  coastalplain:{km:28,lat:32.08,lon:34.80,el:[0,85],topo:'alluvial_delta',bio:'levant_karst',water:'med',dir:[0,0]},
  eilatgulf:{km:26,lat:29.55,lon:34.95,el:[0,860],topo:'coastal_climb',bio:'red_canyon',water:'coral',dir:[0,0]},
  mosulcity:{km:24,lat:36.34,lon:43.13,el:[210,320],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  tigristowns:{km:46,lat:34.60,lon:43.68,el:[95,245],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  anbardesert:{km:62,lat:33.42,lon:42.85,el:[55,340],topo:'dune_erg',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  basraport:{km:32,lat:30.51,lon:47.82,el:[0,24],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  marshes:{km:46,lat:31.02,lon:47.18,el:[1,16],topo:'alluvial_delta',bio:'marsh_wetland',water:'river_silt',dir:[0,0]},
  euphratesvalley:{km:54,lat:35.85,lon:38.58,el:[220,460],topo:'rift_gorge',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  homsgap:{km:36,lat:34.72,lon:36.38,el:[180,820],topo:'rift_gorge',bio:'levant_karst',water:'med',dir:[0,0]},
  latakiamtns:{km:38,lat:35.53,lon:36.02,el:[0,1480],topo:'coastal_climb',bio:'levant_karst',water:'med',dir:[0,0]},
  ghouta:{km:24,lat:33.51,lon:36.38,el:[640,980],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  palmyra:{km:54,lat:34.56,lon:38.28,el:[380,860],topo:'dune_erg',bio:'erg_sand',water:'salt',dir:[0,0]},
  amman:{km:26,lat:31.95,lon:35.93,el:[680,1090],topo:'basalt_plateau',bio:'levant_karst',water:'river_silt',dir:[0,0]},
  petra:{km:28,lat:30.33,lon:35.44,el:[780,1520],topo:'rift_gorge',bio:'red_canyon',water:'salt',dir:[0,0]},
  aqabagulf:{km:26,lat:29.53,lon:35.01,el:[0,940],topo:'coastal_climb',bio:'red_canyon',water:'coral',dir:[0,0]},
  yarmouk:{km:30,lat:32.72,lon:35.86,el:[-120,640],topo:'basalt_plateau',bio:'golan_basalt',water:'river_silt',dir:[0,0]},
  erbil:{km:36,lat:36.19,lon:44.01,el:[360,820],topo:'rolling_hills',bio:'erg_sand',water:'river_silt',dir:[0,0]},
  sulaymaniyah:{km:42,lat:35.56,lon:45.43,el:[680,1980],topo:'alpine_range',bio:'alpine_granite',water:'river_silt',dir:[0,0]},
  duhok:{km:40,lat:36.87,lon:43.00,el:[490,2140],topo:'alpine_range',bio:'alpine_granite',water:'arctic',dir:[0,0]},
  zabriver:{km:34,lat:36.68,lon:44.18,el:[380,1560],topo:'rift_gorge',bio:'levant_karst',water:'river_silt',dir:[0,0]},
  kirkukfields:{km:40,lat:35.47,lon:44.39,el:[260,510],topo:'rolling_hills',bio:'erg_sand',water:'river_silt',dir:[0,0]},
  dhofar:{km:44,lat:17.08,lon:54.10,el:[0,1480],topo:'coastal_climb',bio:'levant_karst',water:'gulf',dir:[0,0]},
  hajar:{km:48,lat:23.08,lon:57.54,el:[380,2680],topo:'rift_gorge',bio:'red_canyon',water:'gulf',dir:[0,0]},
  muscatbay:{km:30,lat:23.59,lon:58.41,el:[0,960],topo:'coastal_climb',bio:'red_canyon',water:'gulf',dir:[0,0]},
  sanaa:{km:32,lat:15.37,lon:44.19,el:[2150,3100],topo:'basalt_plateau',bio:'red_canyon',water:'salt',dir:[0,0]},
  hodeidah:{km:28,lat:14.80,lon:42.95,el:[0,115],topo:'alluvial_delta',bio:'erg_sand',water:'gulf',dir:[0,0]},
  marib:{km:44,lat:15.46,lon:45.32,el:[1020,1620],topo:'dune_erg',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  saada:{km:42,lat:16.94,lon:43.76,el:[1580,2850],topo:'rift_gorge',bio:'red_canyon',water:'salt',dir:[0,0]},
  adenport:{km:22,lat:12.78,lon:45.03,el:[0,560],topo:'crater_caldera',bio:'golan_basalt',water:'gulf',dir:[0,0]},
  babmandeb:{km:42,lat:12.60,lon:43.38,el:[0,440],topo:'coastal_climb',bio:'red_canyon',water:'gulf',dir:[0,0]},
  suezcanal:{km:22,lat:30.58,lon:32.33,el:[0,65],topo:'alluvial_delta',bio:'riparian_desert',water:'med',dir:[0,0]},
  cairo:{km:28,lat:30.04,lon:31.24,el:[18,165],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  sinaipeninsula:{km:64,lat:29.55,lon:33.55,el:[0,1850],topo:'rift_gorge',bio:'red_canyon',water:'gulf',dir:[0,0]},
  alexandria:{km:26,lat:31.20,lon:29.92,el:[0,45],topo:'alluvial_delta',bio:'levant_karst',water:'med',dir:[0,0]},
  redseahills:{km:54,lat:25.85,lon:34.25,el:[0,1420],topo:'coastal_climb',bio:'red_canyon',water:'coral',dir:[0,0]},
  taurus:{km:48,lat:37.28,lon:34.78,el:[240,2640],topo:'alpine_range',bio:'alpine_granite',water:'med',dir:[0,0]},
  euphratesfront:{km:56,lat:38.90,lon:39.40,el:[960,2950],topo:'alpine_range',bio:'boreal_snow',water:'arctic',dir:[0,0]},
  aegeancoast:{km:36,lat:38.42,lon:27.14,el:[0,820],topo:'coastal_climb',bio:'levant_karst',water:'med',dir:[0,0]},
  konyaplain:{km:68,lat:38.25,lon:33.15,el:[905,1280],topo:'basalt_plateau',bio:'erg_sand',water:'salt',dir:[0,0]},
  blacksea:{km:46,lat:41.00,lon:39.72,el:[0,2180],topo:'coastal_climb',bio:'euro_green',water:'med',dir:[0,0]},
  amarah:{km:36,lat:31.84,lon:47.14,el:[4,22],topo:'alluvial_delta',bio:'marsh_wetland',water:'river_silt',dir:[0,0]},
  samawa:{km:42,lat:31.32,lon:45.29,el:[8,48],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  rumaila:{km:46,lat:30.22,lon:47.34,el:[6,64],topo:'dune_erg',bio:'erg_sand',water:'gulf',dir:[0,0]},
  rafahborder:{km:10,lat:31.29,lon:34.25,el:[0,78],topo:'dune_erg',bio:'erg_sand',water:'med',dir:[0,0]},
  gazaorchard:{km:12,lat:31.50,lon:34.46,el:[0,88],topo:'rolling_hills',bio:'levant_karst',water:'med',dir:[0,0]},
  gazaharbour:{km:11,lat:31.52,lon:34.43,el:[0,65],topo:'alluvial_delta',bio:'levant_karst',water:'med',dir:[0,0]},
  deirez:{km:44,lat:35.34,lon:40.14,el:[185,375],topo:'alluvial_delta',bio:'riparian_desert',water:'river_silt',dir:[0,0]},
  jazira:{km:64,lat:36.22,lon:41.35,el:[260,690],topo:'basalt_plateau',bio:'golan_basalt',water:'salt',dir:[0,0]},
  sinjardesert:{km:58,lat:36.32,lon:41.86,el:[340,1460],topo:'basalt_plateau',bio:'erg_sand',water:'salt',dir:[0,0]},
  gazanorth:{km:13,lat:31.55,lon:34.50,el:[0,96],topo:'rolling_hills',bio:'levant_karst',water:'med',dir:[0,0]},
  gazawadi:{km:14,lat:31.44,lon:34.41,el:[0,82],topo:'dune_erg',bio:'erg_sand',water:'med',dir:[0,0]},
  najafplain:{km:38,lat:32.00,lon:44.32,el:[22,95],topo:'alluvial_delta',bio:'erg_sand',water:'river_silt',dir:[0,0]},
  hamadesert:{km:56,lat:35.02,lon:38.20,el:[360,790],topo:'basalt_plateau',bio:'golan_basalt',water:'salt',dir:[0,0]},

  /* ---- 12 Battle Maps (src/02d-battlemaps.js) ---- */
  bm_tarbasin:{km:36,lat:35.46,lon:44.38,el:[240,560],topo:'rolling_hills',bio:'erg_sand',water:'river_silt',dir:[0,0]},
  bm_splitridge:{km:26,lat:35.32,lon:69.04,el:[1780,3880],topo:'alpine_range',bio:'alpine_granite',water:'arctic',dir:[0,0]},
  bm_ferryquarter:{km:16,lat:50.36,lon:7.60,el:[62,215],topo:'rift_gorge',bio:'euro_green',water:'river_silt',dir:[0,0]},
  bm_breakwater:{km:20,lat:30.60,lon:32.28,el:[0,75],topo:'alluvial_delta',bio:'riparian_desert',water:'med',dir:[0,0]},
  bm_fourmills:{km:34,lat:50.56,lon:9.68,el:[225,620],topo:'rolling_hills',bio:'euro_green',water:'river_silt',dir:[0,0]},
  bm_sixroads:{km:42,lat:46.88,lon:17.95,el:[104,340],topo:'rolling_hills',bio:'euro_green',water:'med',dir:[0,0]},
  bm_coralstep:{km:24,lat:16.70,lon:42.12,el:[0,72],topo:'coral_atoll',bio:'coral_reef',water:'coral',dir:[0,0]},
  bm_redreef:{km:30,lat:15.72,lon:40.08,el:[0,85],topo:'coral_atoll',bio:'coral_reef',water:'coral',dir:[0,0]},
  bm_emeraldchain:{km:48,lat:26.42,lon:127.85,el:[0,455],topo:'coral_atoll',bio:'east_asia',water:'coral',dir:[0,0]},
  bm_frostfjords:{km:46,lat:68.22,lon:14.55,el:[0,860],topo:'alpine_range',bio:'boreal_snow',water:'arctic',dir:[0,0]},
  bm_pacificring:{km:54,lat:15.18,lon:145.75,el:[0,460],topo:'coral_atoll',bio:'east_asia',water:'coral',dir:[0,0]},
  bm_bushehrport:{km:28,lat:28.92,lon:50.84,el:[0,95],topo:'coastal_climb',bio:'erg_sand',water:'gulf',dir:[0,0]}
};

const GM_WATER_PAL={
  coral:{s0:[230,224,196],s1:[222,214,180],s2:[178,166,132],s3:[138,128,100],w0:[34,142,148],w1:[18,106,126],w2:[10,68,96],w3:[6,44,72],uDeep:[0.016,0.125,0.22],uShal:[0.13,0.62,0.60]},
  med:{s0:[214,196,154],s1:[201,180,136],s2:[156,138,104],s3:[118,104,78],w0:[30,104,126],w1:[18,76,102],w2:[11,52,78],w3:[8,38,62],uDeep:[0.02,0.10,0.20],uShal:[0.14,0.44,0.48]},
  river_silt:{s0:[196,178,136],s1:[172,150,112],s2:[128,112,84],s3:[96,84,64],w0:[52,96,90],w1:[34,74,76],w2:[22,56,64],w3:[16,44,52],uDeep:[0.035,0.115,0.125],uShal:[0.22,0.38,0.30]},
  arctic:{s0:[208,216,222],s1:[188,198,208],s2:[148,158,170],s3:[116,126,138],w0:[42,88,108],w1:[28,64,86],w2:[18,46,66],w3:[12,34,54],uDeep:[0.02,0.085,0.15],uShal:[0.18,0.36,0.44]},
  salt:{s0:[232,226,210],s1:[224,216,196],s2:[196,184,160],s3:[164,150,126],w0:[66,138,142],w1:[42,102,114],w2:[28,74,88],w3:[20,54,70],uDeep:[0.035,0.145,0.18],uShal:[0.30,0.56,0.54]},
  gulf:{s0:[218,198,148],s1:[204,180,128],s2:[160,138,98],s3:[126,108,76],w0:[34,118,120],w1:[20,82,94],w2:[14,56,72],w3:[10,42,58],uDeep:[0.022,0.11,0.17],uShal:[0.16,0.48,0.44]}
};

const GM_BIO_LABEL={
  levant_karst:'Limestone Hills',
  golan_basalt:'Basalt Plateau',
  red_canyon:'Sandstone Canyon',
  riparian_desert:'Irrigated Valley',
  erg_sand:'Sand Dunes',
  euro_green:'Rolling Farmland',
  marsh_wetland:'Marsh Wetlands',
  east_asia:'Forested Highlands',
  alpine_granite:'Alpine Ridge',
  boreal_snow:'Frozen Taiga',
  coral_reef:'Coral Archipelago'
};

function gmSymOf(M,D){
  if(D&&D.sym==='quad')return 'q';
  if(D&&D.sym==='point')return 'r';
  if(D&&D.sym==='mirrorX')return 'x';
  if(D&&D.sym==='mirrorY')return 'y';
  if(D&&D.bm&&typeof BM!=='undefined'&&BM[M.key]&&BM[M.key].S){
    const s=BM[M.key].S.sym;
    if(s==='q'||s==='r'||s==='x'||s==='y')return s;
  }
  return 'none';
}

function gmTopoFor(M,D){
  const t=GM_TOPO[M.key];
  if(t)return t;
  const th=(D&&D.theme)||M.theme||'desert';
  if(th==='snow')return {km:50,lat:60.0,lon:45.0,el:[120,1850],topo:'alpine_range',bio:'boreal_snow',water:'arctic',dir:[0,0]};
  if(th==='green'||th==='temperate')return {km:42,lat:46.0,lon:14.0,el:[60,720],topo:'rolling_hills',bio:'euro_green',water:'river_silt',dir:[0,0]};
  return {km:46,lat:28.0,lon:44.0,el:[20,680],topo:'dune_erg',bio:'erg_sand',water:'gulf',dir:[0,0]};
}

function gmMtnScale(tp){
  if(!tp)return 1;
  switch(tp.topo){
    case 'alpine_range':return 1.24;
    case 'rift_gorge':return 1.16;
    case 'coastal_climb':return 1.10;
    case 'basalt_plateau':return 1.05;
    case 'crater_caldera':return 1.04;
    case 'alluvial_delta':return 0.85;
    case 'coral_atoll':return 0.78;
    default:return 1.0;
  }
}

// Smoothstep helper local to topography math
function _gmSm(a,b,v){const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}

function _gmWave(isR,dx,dy,fx,fy,a,b,c){
  if(isR)return Math.cos(dx*a+dy*b)*Math.cos(c)+Math.cos(dx*a-dy*b)*Math.sin(c);
  return Math.sin(fx*a+c)*Math.cos(fy*b+c*0.5);
}
function _gmRidgeW(isR,dx,dy,fx,fy,a,b,c){
  if(isR){const c1=Math.cos(dx*a+dy*b),c2=Math.cos(dx*a-dy*b);return c1*c1*0.65+c2*c2*0.35;}
  const s=Math.cos(fx*a+fy*b+c);
  return s*s;
}

// Smooth regional elevation without local relief ripples (used to keep highland base pads at natural elevation)
function _gmMacroBaseH(M,tp,sym,isR,hw,hh,wk,uInv,x,y,ed){
  const dx=x-hw,dy=y-hh;
  let fx,fy;
  if(sym==='q'){fx=Math.abs(dx);fy=Math.abs(dy);}
  else if(sym==='x'){fx=Math.abs(dx);fy=dy;}
  else if(sym==='y'){fx=dx;fy=Math.abs(dy);}
  else{fx=dx;fy=dy;}
  const gx=(sym==='none'&&tp.dir)?tp.dir[0]:0;
  const gy=(sym==='none'&&tp.dir)?tp.dir[1]:0;
  const hasDir=(gx!==0||gy!==0);
  if(tp.topo==='coastal_climb'){
    const climb=hasDir?_gmSm(-0.85,0.95,(dx*gx+dy*gy)/Math.max(1,Math.hypot(hw*gx,hh*gy))):_gmSm(80,980*wk,ed);
    const valleyDip=M.hasWater?_gmSm(60,340,ed):1;
    return 3+climb*28*(0.35+0.65*valleyDip);
  }
  if(tp.topo==='rift_gorge')return 2+_gmSm(120,860*wk,ed)*24;
  if(tp.topo==='basalt_plateau'){
    let pFrac;
    if(hasDir)pFrac=_gmSm(-0.55,0.12,(dx*gx+dy*gy)/Math.max(1,Math.hypot(hw*gx,hh*gy)));
    else if(M.hasWater)pFrac=_gmSm(140,680*wk,ed);
    else pFrac=1-_gmSm(0.45,0.88,Math.hypot(fx/hw,fy/hh))*0.55;
    return 2+pFrac*20;
  }
  if(tp.topo==='crater_caldera'){
    const rn=Math.hypot(dx/hw,dy/hh);
    return 2+_gmSm(0.32,0.72,rn)*(1-_gmSm(0.84,1.18,rn)*0.35)*22;
  }
  if(tp.topo==='alluvial_delta')return 2.0+(M.hasWater?_gmSm(75,180,ed)*(1-_gmSm(180,360,ed))*2.4:0);
  if(tp.topo==='dune_erg')return 3.5;
  if(tp.topo==='alpine_range'){
    const edgeLift=Math.pow(Math.min(1,Math.hypot(dx/hw,dy/hh)*0.92),1.5)*14;
    const valley=M.hasWater?_gmSm(90,520*wk,ed):1;
    const w1m=_gmWave(isR,dx,dy,fx,fy,0.0021*uInv,0.0026*uInv,1.1);
    return 3+(edgeLift*0.75+w1m*3.5)*valley;
  }
  if(tp.topo==='coral_atoll')return 1.8+(M.hasWater?_gmSm(120,420*wk,ed)*8.5:4);
  return 4.5;
}

// Pure symmetry-invariant geomorphology height for open ground (keeps bases, oil, supply, plazas, and roads smooth & buildable)
function gmTopoHeight(M,x,y,ed,far,bf,onR,basePt){
  const tp=M.gmTopo;
  if(!tp||far<=0)return 0;
  const sym=M.gmSym||'none';
  const hw=MAPW*0.5,hh=MAPH*0.5;
  const dx=x-hw,dy=y-hh;
  // Symmetry-preserving continuous coordinates (no seam/crease along symmetry axes!)
  let fx,fy;
  if(sym==='q'){fx=Math.abs(dx);fy=Math.abs(dy);}
  else if(sym==='x'){fx=Math.abs(dx);fy=dy;}
  else if(sym==='y'){fx=dx;fy=Math.abs(dy);}
  else{fx=dx;fy=dy;}

  const isR=(sym==='r');

  // Gentle flattening around settlement plazas & roads (never destroys overall elevation climb!)
  let sFlat=1;
  const SS=M.settlements;
  if(SS&&SS.length){
    for(let i=0;i<SS.length;i++){
      const s=SS[i],sx=x-s.x,sy=y-s.y,lim=(s.r||80)*1.65;
      if(sx>-lim&&sx<lim&&sy>-lim&&sy<lim){
        const d2=sx*sx+sy*sy;
        if(d2<lim*lim){
          const r0=(s.r||80)*0.55;
          const v=0.35+0.65*_gmSm(r0,lim,Math.sqrt(d2));
          if(v<sFlat)sFlat=v;
        }
      }
    }
  }
  const rdFlat=1-Math.min(1,onR||0)*0.22;
  const detK=rdFlat*sFlat;

  // Preserve oil derrick & supply field pad flatness
  let mask=1;
  const oils=M.oil;
  if(oils)for(let oi=0;oi<oils.length;oi++){
    const q=oils[oi],ox=x-q.x,oy=y-q.y;
    if(ox>-210&&ox<210&&oy>-210&&oy<210){
      const d2=ox*ox+oy*oy;
      if(d2<44100){const v=_gmSm(70,210,Math.sqrt(d2));if(v<=0){mask=0;break;}mask*=v;}
    }
  }
  if(mask>0){
    const flds=M.fields;
    if(flds)for(let fi=0;fi<flds.length;fi++){
      const q=flds[fi],lim=q.r+200,ox=x-q.x,oy=y-q.y;
      if(ox>-lim&&ox<lim&&oy>-lim&&oy<lim){
        const d2=ox*ox+oy*oy;
        if(d2<lim*lim){const v=_gmSm(q.r+50,lim,Math.sqrt(d2));if(v<=0){mask=0;break;}mask*=v;}
      }
    }
  }

  const rg=Math.min(1.45,Math.max(0.75,M.rough||1));
  const wk=typeof WK!=='undefined'&&WK>0?WK:1;
  const uInv=1/Math.max(1,wk);
  const w1=_gmWave(isR,dx,dy,fx,fy,0.0021*uInv,0.0026*uInv,1.1);
  const w2=_gmWave(isR,dx,dy,fx,fy,0.0044*uInv,-0.0033*uInv,0.7);
  const w3=_gmWave(isR,dx,dy,fx,fy,0.0082*uInv,0.0061*uInv,2.0);
  const baseH=_gmMacroBaseH(M,tp,sym,isR,hw,hh,wk,uInv,x,y,ed);
  let relief=0;
  const gx=(sym==='none'&&tp.dir)?tp.dir[0]:0;
  const gy=(sym==='none'&&tp.dir)?tp.dir[1]:0;
  const hasDir=(gx!==0||gy!==0);

  if(tp.topo==='coastal_climb'){
    const climb=hasDir?_gmSm(-0.85,0.95,(dx*gx+dy*gy)/Math.max(1,Math.hypot(hw*gx,hh*gy))):_gmSm(80,980*wk,ed);
    relief=Math.sin(climb*16.0)*0.85*detK+(w1*5.8+w2*3.0+w3*1.2)*rg*detK*(0.45+0.55*climb);
  }else if(tp.topo==='rift_gorge'){
    const wall=_gmSm(120,860*wk,ed);
    relief=Math.sin(wall*9.4)*0.8*detK+(w1*4.5+w2*2.4)*rg*detK*(0.35+0.65*wall);
  }else if(tp.topo==='basalt_plateau'){
    const dome=Math.max(0,_gmWave(isR,dx,dy,fx,fy,0.0032*uInv,0.0029*uInv,0.4));
    relief=(w1*3.2+dome*dome*4.5*rg)*detK;
  }else if(tp.topo==='crater_caldera'){
    relief=(w1*3.8+w2*2.1)*rg*detK;
  }else if(tp.topo==='alluvial_delta'){
    relief=(w1*2.4+w2*1.1)*detK;
  }else if(tp.topo==='dune_erg'){
    const d1=isR?0.5+0.5*Math.cos(dx*0.0046*uInv+dy*0.0022*uInv):0.5+0.5*Math.sin(fx*0.0046*uInv+fy*0.0018*uInv+0.6);
    const d2=isR?0.5+0.5*Math.cos(dx*0.0024*uInv-dy*0.0052*uInv):0.5+0.5*Math.cos(fx*0.0028*uInv-fy*0.0042*uInv);
    const dune=Math.pow(d1,1.35)*6.2+Math.pow(d2,1.25)*3.4;
    relief=(dune+w2*1.6)*detK;
  }else if(tp.topo==='alpine_range'){
    relief=(w1*5.2+w2*3.0+_gmRidgeW(isR,dx,dy,fx,fy,0.0048*uInv,0.0036*uInv,1.3)*5.5)*rg*detK*0.72;
  }else if(tp.topo==='coral_atoll'){
    relief=(w1*2.2+w2*1.2)*detK;
  }else{
    // rolling_hills
    relief=(w1*7.2+w2*3.8+w3*1.4)*rg*detK;
  }

  let effBaseH=baseH;
  if(bf<1&&basePt){
    const bEd=-M.edge(basePt[0],basePt[1]);
    const bMacro=_gmMacroBaseH(M,tp,sym,isR,hw,hh,wk,uInv,basePt[0],basePt[1],bEd);
    effBaseH=bMacro+(baseH-bMacro)*bf;
  }else if(bf<1){
    effBaseH=baseH*bf;
  }
  let h=far*(effBaseH+bf*relief);
  // Broad, gentle, symmetry-invariant upland swells on open ground (uInv-scaled; avoids hollow crescent rings)
  const fv=far*bf*mask*detK;
  if(fv>0.15&&tp.topo!=='alluvial_delta'&&tp.topo!=='coral_atoll'){
    const n1=_gmWave(isR,dx,dy,fx,fy,0.0031*uInv,0.0037*uInv,0.85);
    const n2=_gmWave(isR,dx,dy,fx,fy,0.0059*uInv,-0.0047*uInv,1.75);
    const swell=_gmSm(-0.15,0.85,n1*0.68+n2*0.32);
    if(swell>0){
      const gate=_gmSm(0.15,0.90,fv);
      const amp=(tp.topo==='dune_erg'?3.5:tp.topo==='basalt_plateau'?7.5:tp.topo==='alpine_range'?11.0:7.0)*rg;
      h+=gate*swell*swell*amp;
    }
  }
  return h;
}

// Real-world conversion helpers (safe in both browser & headless Node)
function gmMetersAt(M,x,y){
  const tp=M&&M.gmTopo;
  const lo=tp?tp.el[0]:0,hi=tp?tp.el[1]:600;
  if(M&&M.hasWater&&M.edge(x,y)>0)return Math.round(lo);
  const gh=Math.max(0,typeof groundH==='function'?groundH(x,y):0);
  const frac=gh<=32?Math.pow(gh/32,1.15)*0.68:(0.68+Math.min(1,(gh-32)/130)*0.32);
  return Math.round(lo+frac*(hi-lo));
}

function gmCoordsAt(M,x,y){
  const tp=M&&M.gmTopo;if(!tp)return '';
  const kmW=tp.km||40,kmH=kmW*(MAPH/MAPW);
  const dLat=((MAPH*0.5-y)/MAPH)*(kmH/111.32);
  const cosLat=Math.max(0.2,Math.cos(tp.lat*Math.PI/180));
  const dLon=((x-MAPW*0.5)/MAPW)*(kmW/(111.32*cosLat));
  const la=tp.lat+dLat,lo=tp.lon+dLon;
  return Math.abs(la).toFixed(2)+'°'+(la>=0?'N':'S')+' '+Math.abs(lo).toFixed(2)+'°'+(lo>=0?'E':'W');
}

function gmKmDist(M,dWorld){
  const tp=M&&M.gmTopo;
  const km=(dWorld/Math.max(1,MAPW))*(tp?tp.km:40);
  if(km<1)return Math.max(50,Math.round(km*100)*10)+' m';
  return km.toFixed(km<10?1:0)+' km';
}

function gmTerrainTag(M,x,y){
  if(!M)return '';
  if(M.hasWater&&M.edge(x,y)>0)return 'Water';
  const rm=typeof G!=='undefined'&&G&&G.roadMask;
  if(rm&&rm.d){
    const ix=(x/rm.C)|0,iy=(y/rm.C)|0;
    if(ix>=0&&iy>=0&&ix<rm.w&&iy<rm.h){
      const rt=rm.d[iy*rm.w+ix];
      if(rt>=1){
        const rn=typeof gmRoadNameAt==='function'?gmRoadNameAt(M,x,y):'';
        if(rt>=3)return rn?'Highway · '+rn+' (+20% Spd)':'Highway · Fast (+20% Spd)';
        if(rt===2)return rn?'Regional · '+rn+' (+12% Spd)':'Regional Road (+12% Spd)';
        return rn?'Street · '+rn+' (+5% Spd)':'Local Road (+5% Spd)';
      }
    }
  }
  const tp=M.gmTopo;
  if(typeof groundH==='function'&&groundH(x,y)>26)return 'High Ground (+15% Dmg)';
  return (tp&&GM_BIO_LABEL[tp.bio])||'Open Ground';
}

// ---------- Fast True-Color Google Maps Hillshade, Elevation Contour & Biome Satellite Layer ----------
// Runs once per battle inside gmPaintPostGrade (draw-only, ~10-15 ms on desktop, zero RNG, zero M.grid writes).
function gmPaintTopoOverlay(t,M){
  if(typeof document==='undefined'||!M||!M.gmTopo||!t)return;
  const tp=M.gmTopo,bio=tp.bio,wMode=tp.water;
  const HG=(typeof G!=='undefined'&&G&&G.hgrid)||null;
  const W2=Math.min(640,Math.max(160,Math.ceil(MAPW/16)));
  const H2=Math.max(110,Math.round(W2*MAPH/MAPW));
  const oc=document.createElement('canvas');oc.width=W2;oc.height=H2;
  const ox=oc.getContext('2d'),img=ox.createImageData(W2,H2),data=img.data;
  const sx=MAPW/W2,sy=MAPH/H2,spX=sx*2,spY=sy*2;
  const snow=M.theme==='snow';
  const hasW=!!M.hasWater;
  const edgeFn=M.edge;
  const HAt=(x,y)=>{
    if(HG){
      const fx=Math.max(0,Math.min(HG.w-1.001,x/HG.R)),fy=Math.max(0,Math.min(HG.h-1.001,y/HG.R));
      const i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,k=j*HG.w+i,a=HG.a;
      return (a[k]*(1-tx)+a[k+1]*tx)*(1-ty)+(a[k+HG.w]*(1-tx)+a[k+HG.w+1]*tx)*ty;
    }
    return typeof groundH0==='function'?groundH0(x,y):0;
  };
  const baseRows=typeof BASES!=='undefined'&&BASES?BASES:[];
  const minR=M.amphib?240:280;
  const isRip=bio==='riparian_desert',isMarsh=bio==='marsh_wetland',isSalt=wMode==='salt'&&!snow;
  const isRed=bio==='red_canyon',isBas=bio==='golan_basalt',isKarst=bio==='levant_karst'&&!snow;
  const isAlp=bio==='alpine_granite',isErg=bio==='erg_sand',isCoral=bio==='coral_reef';
  const isLush=(bio==='euro_green'||bio==='east_asia')&&!snow;
  // Sun direction normalized from NW (~315 deg azimuth, ~36 deg elevation)
  const lx=-0.58,ly=-0.58,lz=0.57;

  // Row height cache for crisp zero-redundant central differences
  const hGrid=new Float32Array(W2*H2);
  for(let j=0;j<H2;j++){const wy=(j+0.5)*sy,row=j*W2;for(let i=0;i<W2;i++)hGrid[row+i]=HAt((i+0.5)*sx,wy);}

  for(let j=0;j<H2;j++){
    const wy=(j+0.5)*sy,row=j*W2,jm=j>0?j-1:0,jp=j+1<H2?j+1:H2-1;
    for(let i=0;i<W2;i++){
      const wx=(i+0.5)*sx,im=i>0?i-1:0,ip=i+1<W2?i+1:W2-1;
      const e=hasW?edgeFn(wx,wy):-999;
      if(e>0)continue;
      const ed=-e;
      const h=hGrid[row+i];
      const dhx=(hGrid[row+ip]-hGrid[row+im])/spX;
      const dhy=(hGrid[jp*W2+i]-hGrid[jm*W2+i])/spY;
      const invL=1/Math.hypot(dhx,dhy,0.42);
      const nx=-dhx*invL,ny=-dhy*invL,nz=0.42*invL;
      const slope=1-nz;
      const shade=nx*lx+ny*ly+nz*lz;
      const hs=(shade-0.57)*1.45; // neutral at flat ground (0,0,1) -> 0

      // Soften contour/hillshade inside concrete base pads
      let bFade=1;
      for(let bi=0;bi<baseRows.length;bi++){
        const dx=wx-baseRows[bi][0],dy=wy-baseRows[bi][1];
        if(dx>-minR&&dx<minR&&dy>-minR&&dy<minR){
          const d=Math.hypot(dx,dy);if(d<minR){const v=Math.max(0,(d-200)/80);if(v<bFade)bFade=v;}
        }
      }

      let r=128,g=128,b=128,a=0;
      const blend=(cr,cg,cb,ca)=>{
        if(ca<=0)return;
        if(a<=0){r=cr;g=cg;b=cb;a=ca;return;}
        const ia=1-ca,na=ca+a*ia;
        r=(cr*ca+r*a*ia)/na;g=(cg*ca+g*a*ia)/na;b=(cb*ca+b*a*ia)/na;a=na;
      };

      // 1. Biome-specific satellite geology & vegetation coloration
      if(isRip&&hasW&&ed>4&&ed<210&&h<24){
        const k=_gmSm(210,36,ed)*_gmSm(24,8,h);
        blend(66,94,48,k*0.42);
      }else if(isMarsh&&hasW&&ed>4&&ed<250){
        const k=_gmSm(250,24,ed);
        blend(54,84,48,k*0.44);
      }else if(isSalt&&hasW&&ed>2&&ed<92){
        const k=_gmSm(92,10,ed);
        blend(226,222,208,k*0.48);
      }else if(isCoral&&hasW&&ed>2&&ed<46){
        const k=_gmSm(46,6,ed);
        blend(224,218,186,k*0.32);
      }else if(isRed){
        const band=0.5+0.5*Math.sin(h*0.36);
        const k=_gmSm(0.06,0.28,slope)*0.34+_gmSm(16,64,h)*0.16;
        blend(166+band*20,96+band*16,68+band*10,k);
      }else if(isBas){
        const k=Math.max(_gmSm(0.08,0.28,slope)*0.36,_gmSm(18,75,h)*0.18);
        blend(62,58,54,k);
      }else if(isKarst){
        if(h>28||slope>0.12)blend(192,186,170,Math.min(0.28,_gmSm(0.10,0.26,slope)*0.22+_gmSm(32,78,h)*0.18));
        else if(h>8&&slope>0.03)blend(78,94,58,0.14);
      }else if(isAlp&&!snow){
        if(h>68)blend(228,234,242,_gmSm(68,108,h)*0.48);
        else if(h>22)blend(114,118,124,_gmSm(22,68,h)*0.24);
        else blend(54,74,52,0.14);
      }else if(isErg&&slope>0.02){
        blend(hs>0?214:132,hs>0?180:104,hs>0?130:74,Math.min(0.24,Math.abs(hs)*0.36));
      }else if(isLush&&h>10){
        blend(52,74,44,_gmSm(10,48,h)*0.16);
      }

      // 2. NW directional topographic hillshade (warm highlights / cool slate shadows)
      if(Math.abs(hs)>0.025&&bFade>0){
        const strength=Math.min(0.32,Math.abs(hs)*0.44)*bFade;
        if(hs>0)blend(snow?244:238,snow?248:228,snow?255:204,strength*0.62);
        else blend(22,28,36,strength);
      }

      // 3. Google Maps–style topographic contour lines (minor every 7.5u, index every 22.5u)
      if(h>3&&slope>0.018&&bFade>0.15){
        const m7=Math.abs(((h+3.75)%7.5)-3.75);
        const m22=Math.abs(((h+11.25)%22.5)-11.25);
        const gMag=Math.hypot(dhx,dhy)*sx;
        if(gMag>0.04){
          const cW=Math.max(0.45,Math.min(1.6,gMag*0.85));
          if(m22<cW*0.58)blend(snow?68:54,snow?76:48,snow?88:38,0.23*bFade);
          else if(m7<cW*0.42)blend(snow?78:66,snow?86:58,snow?98:46,0.12*bFade);
        }
      }

      if(a>0.008){
        const q=(row+i)<<2;
        data[q]=r;data[q+1]=g;data[q+2]=b;data[q+3]=Math.min(255,a*255);
      }
    }
  }
  ox.putImageData(img,0,0);
  t.save();
  t.imageSmoothingEnabled=true;
  t.imageSmoothingQuality='high';
  t.drawImage(oc,0,0,MAPW,MAPH);
  t.restore();
}

