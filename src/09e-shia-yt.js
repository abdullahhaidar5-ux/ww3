/* ================= YOUTUBE MUSIC PLAYLISTS & ACTION MATCHING =================
   Streams curated YouTube playlists via the official YouTube IFrame Player API:
   - Every playable faction (all 22 factions in PLAYABLE) has its own unique battle soundtrack
     (orchestral + cultural/martial lanes, Mix/Orchestral/Cultural 3-way toggle, Last Stand pool,
     per-faction custom Calm/Combat/Last Stand links).
   - Menus stream YT_PLAYLISTS.gen (RDGUDgc5_MJj0 Mix, or custom Main links).
   - Action-matching mode (default, SET.ytDyn !== 0): calm base-building plays the built-in calm score (or an optional
     custom Calm YouTube link) and crossfades smoothly into Combat YouTube when fighting erupts, riding volume with battle
     heat (AU.heat) and cooling back down after heavy combat ends. "Always YouTube" keeps YouTube playing all battle.
   Local "My music" uploads still take priority when chosen with imported tracks, victory/defeat stings still play
   at battle end, and if YouTube is offline, blocked, or disabled in Settings > Audio, playback falls back silently
   to the built-in shared soundtrack (mus/st/) without raising AU.err. */
function ytDedup(...lists){const out=[],seen=new Set();for(const l of lists)if(Array.isArray(l))for(const id of l)if(id&&!seen.has(id)){seen.add(id);out.push(id);}return out;}
function ytInterleave(openers,a,b){
  const out=[],seen=new Set(),add=id=>{if(id&&!seen.has(id)){seen.add(id);out.push(id);}};
  if(Array.isArray(openers))for(const id of openers)add(id);
  const max=Math.max(Array.isArray(a)?a.length:0,Array.isArray(b)?b.length:0);
  for(let i=0;i<max;i++){
    if(a&&i<a.length)add(a[i]);
    if(b&&i<b.length)add(b[i]);
  }
  return out;}
// Curated, embed-verified, zero-duplicate catalog across all 22 playable factions (309 tracks).
const IR_PERSIAN_SHOOR_VIDS=[
  'yt8gGhjz5DQ','D5XZ8PrK3FY','fb6ZgnoRLJE','k1lD6wSA5xg','7AZ2lJTlSlc','eSEoaA9kmgs','NJPj-ZjYjZ4','vKwUSgYTb8c',
  '5kj315Z--MY','Z9o8rdzEt-s','3biPnslA3wQ','SfR00uxj1hw','feHk8i8AC_g','ilmdWLQ2YA0','RB7LceMtbOY','bI95fJEVxaM'
];
const IR_PERSIAN_SOUL_VIDS=[
  'WiGaf_RbxT0','Rkd9oKXQdlk','cYjer9zOzIM','ZlSkFqZUFB8','tAWoaiQg9n4','h6ucLvUQZCk','-vYlfZp2afE',
  'KQoaxyz4l1E','ixdTcdErp-Y','5bSTpsArkY4','dM57nRW40pI','VX-WGRKPnOk','Sr1Uwu9gIpk','6Hni52ZTrTQ'
];
const FACTION_YT_RAW={
  IR:{
    cultName:'Latmiya',
    orchLabel:'Iranian War Orchestral',
    cultLabel:'Persian Hamasi Latmiyas',
    label:'Iran · Epic Latmiya & Iranian Orchestral',
    standLabel:'Iran · Iranian War Orchestral & Heroic Stand',
    orch:['YQBxw8Hs6Bg','w1GyakG2zxQ','ivtSZjipgAk','xZ7U5x4r5K4'],
    cult:ytInterleave(['yt8gGhjz5DQ','D5XZ8PrK3FY','fb6ZgnoRLJE'],IR_PERSIAN_SHOOR_VIDS,IR_PERSIAN_SOUL_VIDS),
    standCult:['yt8gGhjz5DQ','ixdTcdErp-Y','-vYlfZp2afE','cYjer9zOzIM','Rkd9oKXQdlk','WiGaf_RbxT0','h6ucLvUQZCk','Sr1Uwu9gIpk','ZlSkFqZUFB8','KQoaxyz4l1E','tAWoaiQg9n4','5bSTpsArkY4','dM57nRW40pI','VX-WGRKPnOk','6Hni52ZTrTQ'],
    openers:['YQBxw8Hs6Bg','w1GyakG2zxQ','yt8gGhjz5DQ','D5XZ8PrK3FY','fb6ZgnoRLJE','ivtSZjipgAk'],
    standOpeners:['yt8gGhjz5DQ','ixdTcdErp-Y','-vYlfZp2afE','cYjer9zOzIM','YQBxw8Hs6Bg','w1GyakG2zxQ'],
    url:'https://www.youtube.com/watch?v=YQBxw8Hs6Bg',
    standUrl:'https://www.youtube.com/playlist?list=RDyt8gGhjz5DQ&playnext=1'
  },
  RV:{
    cultName:'Latmiya',
    orchLabel:'Mesopotamian War Orchestral',
    cultLabel:'Iraqi Hamasi Latmiyas',
    label:'Iraq · Hamasi Latmiya & Mesopotamian Orchestral',
    standLabel:'Iraq · Shrine Defense & Heroic Stand',
    orch:['tCrfdJVsyn8','2cZq68sjvnM','mtYL5bnpVdg','Wxsh_8ZWgMg'],
    cult:['C1ZujKAa2Bo','9ukKVOCH4I4','uEskvUIOoLQ','8uk7nvx3HOM','hDxLyTNEaag','L0b9Sh6kLRM','GhJUYlEH1Tg','bFhH0uWm7qA','3aClssmVRzE','by1P3jpGrrI','JUES8MDqEZY','FGmCPjhh-QM','d47kfPTcCoI'],
    standCult:['9ukKVOCH4I4','C1ZujKAa2Bo','8uk7nvx3HOM','hDxLyTNEaag','L0b9Sh6kLRM','bFhH0uWm7qA','3aClssmVRzE','FGmCPjhh-QM'],
    openers:['C1ZujKAa2Bo','9ukKVOCH4I4','tCrfdJVsyn8','hDxLyTNEaag','mtYL5bnpVdg','8uk7nvx3HOM'],
    standOpeners:['9ukKVOCH4I4','C1ZujKAa2Bo','tCrfdJVsyn8','8uk7nvx3HOM','2cZq68sjvnM']
  },
  RS:{
    cultName:'Anashid',
    orchLabel:'Levant War Orchestral',
    cultLabel:'Lebanese Resistance Anashid',
    label:'Hezbollah · Resistance Anashid & Levant Orchestral',
    standLabel:'Hezbollah · Mountain Defense & Heroic Stand',
    orch:['2X-xxaqegjE','HR7KbTdjZjU','t0JHjy7u3TQ','aWhQmT3ZiEQ'],
    cult:['Q8I0C_3Uiy4','o1JiISH9Q-8','cdPRZk0_zMg','0yaG9mBqBds','l72NMEiTFNw','HqptYLLXe50','fFNN6RD9CmE','FMJJ9OBJvLE','v8dTvunyrzY','qvC9xJjr0mQ'],
    standCult:['0yaG9mBqBds','Q8I0C_3Uiy4','o1JiISH9Q-8','HqptYLLXe50','FMJJ9OBJvLE','v8dTvunyrzY','fFNN6RD9CmE'],
    openers:['Q8I0C_3Uiy4','2X-xxaqegjE','o1JiISH9Q-8','t0JHjy7u3TQ','l72NMEiTFNw','0yaG9mBqBds'],
    standOpeners:['0yaG9mBqBds','HR7KbTdjZjU','Q8I0C_3Uiy4','HqptYLLXe50','2X-xxaqegjE']
  },
  DW:{
    cultName:'Zawamil',
    orchLabel:'Highland War Drums & Orchestral',
    cultLabel:'Yemeni Martial Zawamil',
    label:'Ansarallah · Yemeni Zawamil & Highland Orchestral',
    standLabel:'Ansarallah · Highland Last Stand & Zawamil',
    orch:['d0rrjVx6aSI','SoNLtvhWI8Q','u7St7FfUc7Q','Shd8e4HWdk8'],
    cult:['s4DnWssewvg','JBD6-VDKSRA','LRYYFnCUUxc','xed_w-bwub4','V_sudbDuM1w','GDCSEk0KZDw','2zagjilovsI','rds7wuKCjhU','T8byc_DZqzw','U0k-LM3BDSA'],
    standCult:['V_sudbDuM1w','s4DnWssewvg','JBD6-VDKSRA','xed_w-bwub4','rds7wuKCjhU','LRYYFnCUUxc','2zagjilovsI'],
    openers:['s4DnWssewvg','d0rrjVx6aSI','JBD6-VDKSRA','u7St7FfUc7Q','GDCSEk0KZDw','LRYYFnCUUxc'],
    standOpeners:['V_sudbDuM1w','SoNLtvhWI8Q','s4DnWssewvg','Shd8e4HWdk8','xed_w-bwub4']
  },
  OB:{
    cultName:'Anashid',
    orchLabel:'Levant Siege Orchestral',
    cultLabel:'Palestinian Anashid & War Dabke',
    label:'Hamas · Palestinian Anashid & Siege Orchestral',
    standLabel:'Hamas · Urban Siege & Last Stand',
    orch:['HLuDC-1EhQg','UihDaLK1LTg','-CDVI7qNT4k','CKhpPs4YQrA'],
    cult:['MN0mY2oIsEQ','9XhYU50G18s','QjpUoEzFOEU','uBb_ScM7u8k','BWV1A0ZimsI','OYhLN-IyhwI','AkQko46qYJQ','XGM13IsOBj4'],
    standCult:['9XhYU50G18s','uBb_ScM7u8k','OYhLN-IyhwI','MN0mY2oIsEQ','QjpUoEzFOEU','BWV1A0ZimsI'],
    openers:['9XhYU50G18s','HLuDC-1EhQg','MN0mY2oIsEQ','-CDVI7qNT4k','QjpUoEzFOEU','AkQko46qYJQ'],
    standOpeners:['-CDVI7qNT4k','uBb_ScM7u8k','CKhpPs4YQrA','9XhYU50G18s','OYhLN-IyhwI']
  },
  US:{
    cultName:'War Rock',
    orchLabel:'US Tactical War Orchestral',
    cultLabel:'US War Rock & Service Marches',
    label:'USA · Tactical War Rock & Military Orchestral',
    standLabel:'USA · Final Defense & Tactical Orchestral',
    orch:['FXLY_5xaYFo','hKRUPYrAQoE','jIxas0a-KgM','95obkJqXj2c','wgI8A4orFSg'],
    cult:['fikdYNqdgxI','qcNmjotd0JU','Yxdp2tvHOyE','1JflduNUMlM','fKkFSiikY60','bKwZOyeWa8s','xqzysZlX7EU','P1Qqi-6TOok','qKtV82DdZ6Q'],
    standCult:['qcNmjotd0JU','xqzysZlX7EU','bKwZOyeWa8s','fikdYNqdgxI','P1Qqi-6TOok','1JflduNUMlM'],
    openers:['fikdYNqdgxI','FXLY_5xaYFo','qcNmjotd0JU','hKRUPYrAQoE','bKwZOyeWa8s','jIxas0a-KgM'],
    standOpeners:['hKRUPYrAQoE','wgI8A4orFSg','95obkJqXj2c','xqzysZlX7EU','P1Qqi-6TOok']
  },
  GB:{
    cultName:'Pipes',
    orchLabel:'British Naval & War Orchestral',
    cultLabel:'Highland War Pipes & Military Marches',
    label:'UK · War Pipes, Marches & Royal Orchestral',
    standLabel:'UK · Finest Hour & Highland Last Stand',
    orch:['cXOanvv4plU','E53mX2SwsG4','ORZqoq1zQAY','T_UXkOixrXo'],
    cult:['xqeYKf8tdsU','u0fLZxh7jaY','kenexJF5sSc','X0x8AAtkIYM','PGrxHO-B2TY','OKYJ3owDEBA','RWoIalw1M2M','s4ouQcPngg8','b-BeCyrpx40'],
    standCult:['X0x8AAtkIYM','u0fLZxh7jaY','RWoIalw1M2M','xqeYKf8tdsU','kenexJF5sSc','OKYJ3owDEBA'],
    openers:['cXOanvv4plU','xqeYKf8tdsU','u0fLZxh7jaY','ORZqoq1zQAY','kenexJF5sSc','PGrxHO-B2TY'],
    standOpeners:['cXOanvv4plU','X0x8AAtkIYM','T_UXkOixrXo','RWoIalw1M2M','E53mX2SwsG4']
  },
  FR:{
    cultName:'Marches',
    orchLabel:'French Symphonic War Orchestral',
    cultLabel:'Foreign Legion & French Military Marches',
    label:'France · Legion Marches & War Orchestral',
    standLabel:'France · Old Guard & Last Stand',
    orch:['_hFR5MFBLH0','7okulqWTP2Q','RUgM24Ps2hM','ynBkhPH4YTA'],
    cult:['TwM3oYi5ltQ','utF_Fn4lokM','NvDZfHgDQdk','njw-g09XPmM','CD-WE9OUhts','p3BHyOhVXmE','4meGLb8wV9g','YKc92JSP2rk'],
    standCult:['TwM3oYi5ltQ','4meGLb8wV9g','utF_Fn4lokM','CD-WE9OUhts','njw-g09XPmM','YKc92JSP2rk'],
    openers:['TwM3oYi5ltQ','7okulqWTP2Q','njw-g09XPmM','_hFR5MFBLH0','utF_Fn4lokM','CD-WE9OUhts'],
    standOpeners:['4meGLb8wV9g','ynBkhPH4YTA','TwM3oYi5ltQ','7okulqWTP2Q','CD-WE9OUhts']
  },
  DE:{
    cultName:'Industrial',
    orchLabel:'German Symphonic War Orchestral',
    cultLabel:'Industrial War Metal & Bundeswehr Marches',
    label:'Germany · Industrial Metal, Marches & Orchestral',
    standLabel:'Germany · Iron Bastion & Last Stand',
    orch:['xeRwBiu4wfQ','GXFSK0ogeg4','OVnxU0dXztw','oPEoLFmsOco'],
    cult:['jt_d0pSfFZQ','097dJIMFHsE','Wq0Oxuj9fIo','EKp_UOmNxA4','I7zRtRR28sQ','2QAXjBQkbvQ','sURsD_zgOD0','FpI68CWQc7w'],
    standCult:['sURsD_zgOD0','I7zRtRR28sQ','FpI68CWQc7w','2QAXjBQkbvQ','097dJIMFHsE','EKp_UOmNxA4'],
    openers:['xeRwBiu4wfQ','I7zRtRR28sQ','GXFSK0ogeg4','jt_d0pSfFZQ','2QAXjBQkbvQ','OVnxU0dXztw'],
    standOpeners:['GXFSK0ogeg4','sURsD_zgOD0','OVnxU0dXztw','FpI68CWQc7w','xeRwBiu4wfQ']
  },
  IL:{
    cultName:'Combat',
    orchLabel:'Tactical Desert War Orchestral',
    cultLabel:'IDF Marches & Combat Metal',
    label:'Israel · Tactical Combat & Desert Orchestral',
    standLabel:'Israel · Iron Wall & Last Stand',
    orch:['ek7OE8KJDbw','SmAyJvdOBWU','mXReqChbOdM','SvFSMmF67Vk'],
    cult:['vg_f0Wji_5o','fWJmVYqKcUA','OjikFMPW4Lw','Nd5slBmkXj8','778J8VIbw9g','htZHJOsLawI','b_xejiJjbig','VjB5cb4z4gI'],
    standCult:['b_xejiJjbig','htZHJOsLawI','OjikFMPW4Lw','VjB5cb4z4gI','vg_f0Wji_5o','778J8VIbw9g'],
    openers:['SmAyJvdOBWU','vg_f0Wji_5o','htZHJOsLawI','ek7OE8KJDbw','VjB5cb4z4gI','SvFSMmF67Vk'],
    standOpeners:['mXReqChbOdM','b_xejiJjbig','SmAyJvdOBWU','OjikFMPW4Lw','htZHJOsLawI']
  },
  UA:{
    cultName:'War Folk',
    orchLabel:'Cossack Symphonic Orchestral',
    cultLabel:'Ukrainian War Folk-Rock & Marches',
    label:'Ukraine · Cossack War Folk & Battle Orchestral',
    standLabel:'Ukraine · Unbroken Steppe & Last Stand',
    orch:['e44I1ZyGFOI','iVMxds1Y66E','DywebK-j3nI','9RNd6WYd0nA'],
    cult:['mBPZCwI54io','X21QEgL_XJk','8222ZS058u4','lyFSNv0M40w','yIHAGHkm7Co','bwiGBQRpEjU','0jp9_m2-WEs','d6rZD6njd-s'],
    standCult:['mBPZCwI54io','X21QEgL_XJk','lyFSNv0M40w','8222ZS058u4','yIHAGHkm7Co','0jp9_m2-WEs'],
    openers:['e44I1ZyGFOI','mBPZCwI54io','X21QEgL_XJk','iVMxds1Y66E','lyFSNv0M40w','8222ZS058u4'],
    standOpeners:['iVMxds1Y66E','mBPZCwI54io','DywebK-j3nI','X21QEgL_XJk','yIHAGHkm7Co']
  },
  RU:{
    cultName:'Choir',
    orchLabel:'Russian Symphonic War Orchestral',
    cultLabel:'Red Army Choir & Russian Marches',
    label:'Russia · Red Army Choir & War Orchestral',
    standLabel:'Russia · Defenders Last Stand & Choir',
    orch:['46PQWSoQUaM','u2W1Wi2U9sQ','gGnv23IRDvM','IALdmHX8z3A','Q1ctfWUethQ'],
    cult:['PmFyBKSAaE0','qWiqDtWywmI','dWIRoPrjTY0','J0FZ2ObAckw','x2YlbiyiuMc','STDRdkBpCvY','Kri7ByE-9Mc','0bvasFr1dV4','9Q-OzsOmi00'],
    standCult:['PmFyBKSAaE0','qWiqDtWywmI','dWIRoPrjTY0','x2YlbiyiuMc','J0FZ2ObAckw','STDRdkBpCvY'],
    openers:['PmFyBKSAaE0','46PQWSoQUaM','qWiqDtWywmI','u2W1Wi2U9sQ','J0FZ2ObAckw','STDRdkBpCvY'],
    standOpeners:['PmFyBKSAaE0','qWiqDtWywmI','gGnv23IRDvM','dWIRoPrjTY0','46PQWSoQUaM']
  },
  CN:{
    cultName:'Guochao',
    orchLabel:'Chinese War Drums & Orchestral',
    cultLabel:'PLA Marches & Guochao Battle',
    label:'China · Steel Torrent, Guochao & War Orchestral',
    standLabel:'China · Iron Great Wall & Last Stand',
    orch:['NYgx9tFDbRc','I07PCF4fbP0','YdTPwO54mvU','vyuUcTewmBI','cZmy5KNMR5w'],
    cult:['D4kfhy5Kzkk','r56a5ToDEYI','1aU4g4pPIuU','PFj08tKm3-c','8J74hu06c0g','3Jdz91ZHAqE','vczHkBVlvBY','CSTRfIoJNoQ','uREgZUEVtOY'],
    standCult:['PFj08tKm3-c','D4kfhy5Kzkk','r56a5ToDEYI','1aU4g4pPIuU','CSTRfIoJNoQ','uREgZUEVtOY'],
    openers:['D4kfhy5Kzkk','NYgx9tFDbRc','r56a5ToDEYI','I07PCF4fbP0','vczHkBVlvBY','PFj08tKm3-c'],
    standOpeners:['PFj08tKm3-c','I07PCF4fbP0','YdTPwO54mvU','D4kfhy5Kzkk','cZmy5KNMR5w']
  },
  KP:{
    cultName:'March',
    orchLabel:'KPA Brass & Symphonic Marches',
    cultLabel:'DPRK Military Choir & Marches',
    label:'North Korea · KPA Choir & Brass Marches',
    standLabel:'North Korea · Fortress Alert & Last Stand',
    orch:['lJAv3iRCV-Q','lo9LKC0fin8','y4n_yEk4OdY','-W8aN2T3AH4'],
    cult:['iwbvWDoF1d4','7nY6XC4pE2w','3kLgobhqJ10','rA1LFD6xfi4','Cr30YAnwCnI','bmuitaNhxKU','GCOwpnQq4rg','NrJ4smYHpac'],
    standCult:['bmuitaNhxKU','3kLgobhqJ10','iwbvWDoF1d4','rA1LFD6xfi4','GCOwpnQq4rg','7nY6XC4pE2w'],
    openers:['iwbvWDoF1d4','lJAv3iRCV-Q','7nY6XC4pE2w','y4n_yEk4OdY','rA1LFD6xfi4','3kLgobhqJ10'],
    standOpeners:['bmuitaNhxKU','3kLgobhqJ10','-W8aN2T3AH4','GCOwpnQq4rg','iwbvWDoF1d4']
  },
  IN:{
    cultName:'War Drums',
    orchLabel:'Indian Epic War Orchestral',
    cultLabel:'Indian Army Marches & War Drums',
    label:'India · War Drums, Regimental Marches & Orchestral',
    standLabel:'India · Last Stand & Battle Drums',
    orch:['h_tq6w0OHPw','QWxdo60tkP8','CgnlEP4XeaA','WzvCB5YwZ3A'],
    cult:['ecMGhaq-7Hs','reAw3lkuznc','OmoUL7xtunY','gQrFbXX-o0E','SV3C3cJYHAI','ebxuMyBKPus','ACyOOC8QqBs','hxST9J6A33I','SVb5cN8OMg8'],
    standCult:['reAw3lkuznc','OmoUL7xtunY','SV3C3cJYHAI','ecMGhaq-7Hs','SVb5cN8OMg8','hxST9J6A33I'],
    openers:['reAw3lkuznc','h_tq6w0OHPw','OmoUL7xtunY','QWxdo60tkP8','ecMGhaq-7Hs','SV3C3cJYHAI'],
    standOpeners:['OmoUL7xtunY','CgnlEP4XeaA','reAw3lkuznc','WzvCB5YwZ3A','SVb5cN8OMg8']
  },
  JP:{
    cultName:'Taiko',
    orchLabel:'Japanese Samurai War Orchestral',
    cultLabel:'Taiko War Drums, Shamisen & JSDF Marches',
    label:'Japan · Taiko War Drums & Samurai Orchestral',
    standLabel:'Japan · Honor Last Stand & Taiko',
    orch:['BlFqXN-vaiA','80Arkb3G9fs','-K1MG7R-Swo','qbIUYYOAq0o','rUoKNpZc8dY'],
    cult:['C7HL5wYqAbU','iX-11teX4Wo','eCrDA3yTwKg','zcL6gM--hRQ','MgN_xIHqLUA','B3xgjrFY2K8','-Pd59xESnPw','kjxQ8ksdXKg','CzfI3rkWeww'],
    standCult:['zcL6gM--hRQ','iX-11teX4Wo','C7HL5wYqAbU','B3xgjrFY2K8','eCrDA3yTwKg','CzfI3rkWeww'],
    openers:['iX-11teX4Wo','BlFqXN-vaiA','C7HL5wYqAbU','80Arkb3G9fs','MgN_xIHqLUA','-Pd59xESnPw'],
    standOpeners:['zcL6gM--hRQ','-K1MG7R-Swo','rUoKNpZc8dY','C7HL5wYqAbU','qbIUYYOAq0o']
  },
  KR:{
    cultName:'Gugak',
    orchLabel:'Korean Joseon War Orchestral',
    cultLabel:'ROK Marches & Gugak War Drums',
    label:'South Korea · Gugak War Drums & ROK Orchestral',
    standLabel:'South Korea · Red Waves & Last Stand',
    orch:['lwSvd1-21_0','rJDQV4lx13U','RjMTx4ufbkc','cev3ygw3dOQ'],
    cult:['acIc8QY0QNI','fLUHGMRxeuM','xfqt4ebdmMs','TvewqIxuxPE','aOEUbfxhpgs','c34xz8t9aug','DsgLILEsqxo','0C11dnFJyqA','2U27pwd-9CI'],
    standCult:['c34xz8t9aug','DsgLILEsqxo','2U27pwd-9CI','acIc8QY0QNI','aOEUbfxhpgs','TvewqIxuxPE'],
    openers:['lwSvd1-21_0','c34xz8t9aug','acIc8QY0QNI','rJDQV4lx13U','DsgLILEsqxo','TvewqIxuxPE'],
    standOpeners:['cev3ygw3dOQ','RjMTx4ufbkc','2U27pwd-9CI','c34xz8t9aug','DsgLILEsqxo']
  },
  TR:{
    cultName:'Mehter',
    orchLabel:'Anatolian & Turkic War Orchestral',
    cultLabel:'Ottoman Mehter & Turkic War Songs',
    label:'Turkey · Mehter War Marches & Anatolian Orchestral',
    standLabel:'Turkey · Plevne Defense & Heroic Stand',
    orch:['EJLV6zJEdrM','QZKwxwyUVbk','LFCVu2wqZXY','8TXjhcsojS4','8z5NGX3eTNE'],
    cult:['KntS9OKrJXs','xE9OrXgpK30','QUvrr8DdumU','HflBZydkMr8','_SavJIK4Yvw','agZbf4_SUes','61eBFvUgIQY','z6a-roxRoDc','Ce0NAKQbQ24'],
    standCult:['xE9OrXgpK30','QUvrr8DdumU','61eBFvUgIQY','_SavJIK4Yvw','HflBZydkMr8','z6a-roxRoDc'],
    openers:['KntS9OKrJXs','EJLV6zJEdrM','QUvrr8DdumU','QZKwxwyUVbk','xE9OrXgpK30','z6a-roxRoDc'],
    standOpeners:['xE9OrXgpK30','LFCVu2wqZXY','8TXjhcsojS4','61eBFvUgIQY','_SavJIK4Yvw']
  },
  SA:{
    cultName:'Ardah',
    orchLabel:'Arabian Kingdom War Orchestral',
    cultLabel:'Saudi Ardah Drums & Military Shilat',
    label:'Saudi Arabia · Ardah War Drums & Desert Orchestral',
    standLabel:'Saudi Arabia · Sovereign Stand & Ardah',
    orch:['tv2oL7kLWLk','uugCITNjF-4','sLGTuCi_lhw','k0aShOhrypU'],
    cult:['hr9Y_XYeb2w','i4g8n-ah2lQ','97kYz9X2inI','79yDEWxI__c','jDvk6pQJXTU','TWOs3OXWvVE','euufEaKfjW0','T0r2GIO17PU'],
    standCult:['euufEaKfjW0','jDvk6pQJXTU','hr9Y_XYeb2w','i4g8n-ah2lQ','T0r2GIO17PU','97kYz9X2inI'],
    openers:['hr9Y_XYeb2w','uugCITNjF-4','euufEaKfjW0','tv2oL7kLWLk','i4g8n-ah2lQ','k0aShOhrypU'],
    standOpeners:['k0aShOhrypU','euufEaKfjW0','uugCITNjF-4','jDvk6pQJXTU','hr9Y_XYeb2w']
  },
  PK:{
    cultName:'Naghmay',
    orchLabel:'Pakistani Martial War Orchestral',
    cultLabel:'ISPR War Songs & Attan Battle Drums',
    label:'Pakistan · Milli Naghmay & War Orchestral',
    standLabel:'Pakistan · Defenders Stand & Martial Songs',
    orch:['fIwthYJ9-Sw','RciIjnpGUnU','oggmC-Blhog','89icB5sj358'],
    cult:['eHcO0N1USr8','r5NakehI994','z7U8C0_MYUY','FCJr2zA50B0','vpl1FyToXck','EZVPRe5jRs4','CbdSwMzCtq0','HmAS4SU3Mek','jxDfcoGo9io'],
    standCult:['EZVPRe5jRs4','FCJr2zA50B0','vpl1FyToXck','eHcO0N1USr8','z7U8C0_MYUY','r5NakehI994'],
    openers:['eHcO0N1USr8','r5NakehI994','fIwthYJ9-Sw','z7U8C0_MYUY','HmAS4SU3Mek','89icB5sj358'],
    standOpeners:['EZVPRe5jRs4','FCJr2zA50B0','89icB5sj358','vpl1FyToXck','eHcO0N1USr8']
  },
  AE:{
    cultName:'Ayyala',
    orchLabel:'Gulf High-Tech War Orchestral',
    cultLabel:'Emirati Al-Ayyala Drums & Martial Chants',
    label:'UAE · Al-Ayyala Drums & High-Tech Orchestral',
    standLabel:'UAE · Fortress Gulf & Last Stand',
    orch:['XAEDIbJfSDQ','3tmFJyaDcIA','ma7owIVc2Ms','0NhCmPHyoOo'],
    cult:['KO8fl8HaFlE','jUo31AfzW9E','A-c05UfDsKI','ivQG2zaiHZ8','MyVr8e4000M','sqR9U-pgAsE','sXVyqrlEpkM','e3NkENGwkjY'],
    standCult:['KO8fl8HaFlE','e3NkENGwkjY','jUo31AfzW9E','A-c05UfDsKI','sqR9U-pgAsE','sXVyqrlEpkM'],
    openers:['XAEDIbJfSDQ','KO8fl8HaFlE','3tmFJyaDcIA','jUo31AfzW9E','ma7owIVc2Ms','sXVyqrlEpkM'],
    standOpeners:['3tmFJyaDcIA','KO8fl8HaFlE','0NhCmPHyoOo','e3NkENGwkjY','XAEDIbJfSDQ']
  },
  EG:{
    cultName:'Martial',
    orchLabel:'Egyptian Pharaonic & War Orchestral',
    cultLabel:'Egyptian War Songs, Marches & Saidi Drums',
    label:'Egypt · Crossing War Songs & Egyptian Orchestral',
    standLabel:'Egypt · Canal Line & Heroic Stand',
    orch:['xQH1dSdTdAU','4CkAl_WqGpE','cX1QnmupqFY','sr2wCCUNBEY'],
    cult:['WC1A7YbjSRw','czUzZTGNM34','3FI3sVRZAt8','fih2vjM7Uh0','6Le0oE7fSUo','cTa7Gp-sXZI','aZwr7-j4QX4','f2V8LnemUk0'],
    standCult:['WC1A7YbjSRw','3FI3sVRZAt8','aZwr7-j4QX4','czUzZTGNM34','cTa7Gp-sXZI','6Le0oE7fSUo'],
    openers:['xQH1dSdTdAU','WC1A7YbjSRw','4CkAl_WqGpE','3FI3sVRZAt8','czUzZTGNM34','sr2wCCUNBEY'],
    standOpeners:['xQH1dSdTdAU','WC1A7YbjSRw','cX1QnmupqFY','3FI3sVRZAt8','aZwr7-j4QX4']
  }
};
const FACTION_YT={};
const ALL_CURATED_SET=new Set();
for(const code in FACTION_YT_RAW){
  const r=FACTION_YT_RAW[code];
  const orch=ytDedup(r.orch);
  const cult=ytDedup(r.cult);
  const standOrch=orch.slice();
  const standCult=ytDedup(r.standCult);
  const epic=ytInterleave(r.openers,cult,orch);
  const stand=ytInterleave(r.standOpeners,standCult,standOrch);
  const orchSet=new Set(orch);
  const curatedSet=new Set([...epic,...stand]);
  for(const id of curatedSet)ALL_CURATED_SET.add(id);
  FACTION_YT[code]={
    code,
    cultName:r.cultName||'Cultural',
    orchLabel:r.orchLabel||'War Orchestral',
    cultLabel:r.cultLabel||'Martial & Cultural',
    label:r.label||code,
    standLabel:r.standLabel||r.label||code,
    orch,cult,standOrch,standCult,epic,stand,
    openers:ytDedup(r.openers,epic.slice(0,6)),
    standOpeners:ytDedup(r.standOpeners,stand.slice(0,6)),
    orchSet,curatedSet,
    url:r.url||('https://www.youtube.com/watch?v='+epic[0]),
    standUrl:r.standUrl||('https://www.youtube.com/watch?v='+stand[0])
  };
}
const SHIA_ORCH_VIDS=FACTION_YT.IR.orch;
const SHIA_STAND_ORCH_VIDS=FACTION_YT.IR.standOrch;
const SHIA_HAMASI_VIDS=FACTION_YT.RV.cult;
const SHIA_PERSIAN_SHOOR_VIDS=IR_PERSIAN_SHOOR_VIDS;
const SHIA_PERSIAN_SOUL_VIDS=IR_PERSIAN_SOUL_VIDS;
const SHIA_LATMIYA_VIDS=FACTION_YT.IR.cult;
const SHIA_EPIC_VIDS=FACTION_YT.IR.epic;
const SHIA_STAND_LATMIYA_VIDS=FACTION_YT.IR.standCult;
const SHIA_STAND_VIDS=FACTION_YT.IR.stand;
const SHIA_ORCH_SET=FACTION_YT.IR.orchSet;
const SHIA_CURATED_SET=ALL_CURATED_SET;
const YT_MODES=['mix','orch','cult'];
const SHIA_MODES=['mix','orch','latmiya'];
const SHIA_MODE_LBL={mix:'Mix',orch:'Orchestral',latmiya:'Latmiya',cult:'Cultural'};
function ytMode(){
  try{
    const v=localStorage.getItem('ww3_yt_mode');
    if(v==='orch'||v==='cult'||v==='mix')return v;
    if(v==='latmiya')return'cult';
    const sv=localStorage.getItem('ww3_shia_mode');
    if(sv==='orch'||sv==='mix')return sv;
    if(sv==='latmiya')return'cult';
  }catch(e){}
  return'mix';}
function setYtMode(m){
  const v=(m==='orch')?'orch':(m==='cult'||m==='latmiya')?'cult':'mix';
  const sv=(v==='cult')?'latmiya':v;
  try{localStorage.setItem('ww3_yt_mode',v);localStorage.setItem('ww3_shia_mode',sv);}catch(e){}
  if(typeof YT_MUS!=='undefined'&&YT_MUS){YT_MUS.mode=v;YT_MUS.shiaMode=sv;}
  return v;}
function shiaMode(){
  const m=(typeof YT_MUS!=='undefined'&&YT_MUS&&YT_MUS.mode)||ytMode();
  return m==='cult'?'latmiya':m;}
function setShiaMode(m){
  const v=setYtMode(m);
  return v==='cult'?'latmiya':v;}
const YT_SAD_RX=/حزين|حزينة|حزنه|مبكي|مبكية|بكاء|بكية|نعي|دموع|فقدك|مصيبة|لطمية حزين|مؤثر|مؤثرة|\bsad\b|\bcry(?:ing)?\b|\bweep(?:ing)?\b|\bmourn(?:ing)?\b|\blament\b|\belegy\b|\bsorrow\b|\bheartbreak\b/i;
function ytIsSadTitle(t){return !!(t&&YT_SAD_RX.test(String(t)));}
function ytShuffleFresh(arr,recent){
  const rv=Array.isArray(recent)?recent:[],fresh=[],old=[];
  for(let i=0;i<arr.length;i++){const id=arr[i];if(rv.indexOf(id)>=0)old.push(id);else fresh.push(id);}
  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;};
  return sh(fresh).concat(sh(old));}
function ytOrderVids(vids,mood,facCfg){
  if(!vids||vids.length<=1)return vids?vids.slice():[];
  const recent=Array.isArray(YT_MUS.recentVids)?YT_MUS.recentVids:[],recent3=recent.slice(0,3),avail=new Set(vids);
  const pickOpener=cands=>{
    for(const id of cands)if(avail.has(id)&&recent3.indexOf(id)<0)return id;
    for(const id of cands)if(avail.has(id))return id;
    return '';};
  let opener='';
  if(mood==='climax'||mood==='siege'||mood==='push'){
    opener=pickOpener((facCfg&&facCfg.openers)||vids.slice(0,Math.min(6,vids.length)));
  }else if(mood==='losing'){
    opener=pickOpener((facCfg&&facCfg.standOpeners)||vids.slice(0,Math.min(6,vids.length)));
  }else{
    opener=(Math.random()<0.65)?pickOpener(vids.slice(0,Math.min(6,vids.length))):'';
  }
  const rest=opener?vids.filter(id=>id!==opener):vids.slice();
  const orchSet=(facCfg&&facCfg.orchSet)||SHIA_ORCH_SET;
  const hasOrch=rest.some(id=>orchSet.has(id)),hasCult=rest.some(id=>!orchSet.has(id));
  let ordered;
  if(vids.length>6&&hasOrch&&hasCult){
    const orch=ytShuffleFresh(rest.filter(id=>orchSet.has(id)),recent);
    const cult=ytShuffleFresh(rest.filter(id=>!orchSet.has(id)),recent);
    ordered=[];
    let oi=0,li=0,step=0;
    const gap=Math.max(2,Math.min(5,Math.floor(cult.length/Math.max(1,orch.length+1))));
    while(li<cult.length||oi<orch.length){
      if(oi<orch.length&&((step>0&&step%gap===0)||li>=cult.length))ordered.push(orch[oi++]);
      else if(li<cult.length)ordered.push(cult[li++]);
      step++;
    }
  }else{
    ordered=ytShuffleFresh(rest,recent);
  }
  return opener?[opener].concat(ordered):ordered;}
const YT_PLAYLISTS={
  gen:{list:'RDGUDgc5_MJj0',vid:'GUDgc5_MJj0',url:'https://www.youtube.com/playlist?list=RDGUDgc5_MJj0&playnext=1',label:'Main soundtrack'}
};
for(const code in FACTION_YT){
  const f=FACTION_YT[code],lc=code.toLowerCase();
  YT_PLAYLISTS[lc]={list:'',vid:f.epic[0],vids:f.epic,url:f.url,label:f.label,facCode:code};
  YT_PLAYLISTS[lc+'_sad']={list:'',vid:f.stand[0],vids:f.stand,url:f.standUrl,label:f.standLabel,facCode:code};
}
YT_PLAYLISTS.shia=YT_PLAYLISTS.ir;
YT_PLAYLISTS.shia_sad=YT_PLAYLISTS.ir_sad;
const SHIA_YT_LIST=YT_PLAYLISTS.shia.list;
const SHIA_YT_URL=YT_PLAYLISTS.shia.url;
const SHIA_YT_FAC={IR:1,RS:1,DW:1,RV:1};
const YT_HOT=0.28,YT_URGENT=0.48,YT_COOL=0.08,YT_DWELL={calm:5000,combat:24000,losing:22000};
if(typeof SET!=='undefined'&&SET){
  if(SET.ytMus==null)SET.ytMus=(SET.shiaYt===0?0:1);
  if(SET.ytDyn==null)SET.ytDyn=1;
  if(SET.ytShiaCalm==null)SET.ytShiaCalm='';
  if(SET.ytShiaCombat==null)SET.ytShiaCombat='';
  if(SET.ytShiaSad==null)SET.ytShiaSad='';
  if(SET.ytGenCalm==null)SET.ytGenCalm='';
  if(SET.ytGenCombat==null)SET.ytGenCombat='';
  if(!SET.ytCustom||typeof SET.ytCustom!=='object')SET.ytCustom={};}
const _initYtMode=ytMode();
const YT_MUS={api:'idle',player:null,ready:false,want:false,on:false,playing:false,userPaused:false,held:false,needTap:false,
  expanded:false,kind:'gen',loadedKind:null,loadedSig:'',calm:false,seedFallback:false,failKind:{},fac:null,tok:0,t0:0,lticks:0,readyAt:0,
  pt0:0,pticks:0,cueAt:0,errIdx:0,logVid:'',mode:_initYtMode,shiaMode:_initYtMode==='cult'?'latmiya':_initYtMode,
  phase:'menu',mood:'menu',scrHeat:0,scene:{mood:'menu',scrHeat:0,scrFire:0,scrHit:0,scrMyU:0,scrFoeU:0,scrHeavy:0,scrAir:0,scrMyBHit:0,scrFoeBHit:0,scrProj:0,scrStrike:0,offMyBHit:0},
  imp:{strike:0,siege:0,push:0,loss:0},sceneSwellAt:0,recentVids:[],
  phaseAt:0,loseSince:0,loseHist:null,standby:false,xfade:false,fadingOut:false,manualCombat:false,fade:1,fadeT:null,energy:1,lastVol:-1,hticks:0,
  failAt:0,nudgeAt:0,skips:0,duck:1,duckT:null,swell:1,swellT:null,endT:null,lastG:null,vid:'',title:'',st:'idle',el:null,wrap:null,_hooked:false};

function isShiaMusicFac(fac){return !!(fac&&SHIA_YT_FAC[fac]);}
function ytFacCode(fac){
  const k=String(fac||'').toUpperCase();
  if(!k)return'';
  if(FACTION_YT[k])return k;
  if(typeof natFix==='function'){
    try{const nf=String(natFix(k)||'').toUpperCase();if(FACTION_YT[nf])return nf;}catch(e){}
  }
  return'';}
function ytHasStand(fac){return !!ytFacCode(fac);}
function ytEnabled(){return typeof SET==='undefined'||!SET||(SET.ytMus!==0&&SET.shiaYt!==0);}
function ytDynOn(){return typeof SET==='undefined'||!SET||SET.ytDyn!==0;}
function ytSupported(){
  if(typeof window==='undefined'||typeof document==='undefined')return false;
  if(typeof location==='undefined'||!/^https?:$/.test(location.protocol||''))return false;
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return false;
  return true;}
function ytCombatKindFor(fac){const c=ytFacCode(fac);return c?c.toLowerCase():'gen';}

function ytCustomUrl(code,phase){
  const s=(typeof SET!=='undefined'&&SET)||null;
  if(!s)return'';
  const k=String(code||'');
  if(k==='gen'||k==='GEN')return phase==='calm'?(s.ytGenCalm||''):phase==='combat'?(s.ytGenCombat||''):'';
  const up=k.toUpperCase();
  const c=s.ytCustom&&s.ytCustom[up];
  if(c&&c[phase])return c[phase];
  if(isShiaMusicFac(up)){
    if(phase==='calm'&&s.ytShiaCalm)return s.ytShiaCalm;
    if(phase==='combat'&&s.ytShiaCombat)return s.ytShiaCombat;
    if(phase==='sad'&&s.ytShiaSad)return s.ytShiaSad;
  }
  return'';}

function ytParseUrl(raw){
  const s=String(raw||'').trim();
  if(!s)return null;
  let list='',vid='';
  if(/^[A-Za-z0-9_-]{11}$/.test(s)){
    vid=s;
  }else if(/^(PL|RD|UU|LL|FL|OLAK)[A-Za-z0-9_-]{8,}$/.test(s)){
    list=s;
  }else{
    try{
      const u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);
      const h=(u.hostname||'').toLowerCase();
      if(!/(^|\.)youtube\.com$|(^|\.)youtube-nocookie\.com$|^youtu\.be$/.test(h))return null;
      list=u.searchParams.get('list')||'';
      vid=u.searchParams.get('v')||'';
      if(!vid&&/^youtu\.be$/i.test(h))vid=u.pathname.replace(/^\//,'').split('/')[0]||'';
      if(!vid){const em=/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/.exec(u.pathname||'');if(em)vid=em[1];}
    }catch(e){
      const lm=/[?&]list=([A-Za-z0-9_-]+)/.exec(s);if(lm)list=lm[1];
      const vm=/[?&]v=([A-Za-z0-9_-]{11})/.exec(s)||/youtu\.be\/([A-Za-z0-9_-]{11})/.exec(s);if(vm)vid=vm[1];
    }
  }
  if(list&&!/^[A-Za-z0-9_-]{6,}$/.test(list))list='';
  if(vid&&!/^[A-Za-z0-9_-]{11}$/.test(vid))vid='';
  if(!list&&!vid)return null;
  const url=list?'https://www.youtube.com/playlist?list='+list:'https://www.youtube.com/watch?v='+vid;
  return{list,vid,url};}

function ytSlotConfig(slotKey){
  let key=String(slotKey||'gen').toLowerCase();
  if(key==='shia')key='ir';
  else if(key==='shia_sad')key='ir_sad';
  else if(key==='shia_calm')key='ir_calm';
  if(key==='gen_calm'){
    const p=ytParseUrl(ytCustomUrl('gen','calm'));
    return p?{list:p.list,vid:p.vid,url:p.url,label:'Main calm playlist',sig:'gen_calm|'+p.list+'|'+p.vid}:null;}
  if(key==='gen'){
    const p=ytParseUrl(ytCustomUrl('gen','combat')),d=YT_PLAYLISTS.gen;
    return p?{list:p.list,vid:p.vid,url:p.url,label:d.label,sig:p.list+'|'+p.vid}:{list:d.list,vid:d.vid,url:d.url,label:d.label,sig:d.list+'|'+d.vid};}
  const m=/^([a-z]{2})(?:_(sad|calm))?$/.exec(key);
  if(m){
    const code=m[1].toUpperCase(),sfx=m[2]||'',cfg=FACTION_YT[code];
    if(cfg){
      if(sfx==='calm'){
        const p=ytParseUrl(ytCustomUrl(code,'calm'));
        return p?{list:p.list,vid:p.vid,url:p.url,label:code+' calm playlist',facCode:code,sig:key+'|'+p.list+'|'+p.vid}:null;}
      if(sfx==='sad'){
        const p=ytParseUrl(ytCustomUrl(code,'sad'));
        if(p)return{list:p.list,vid:p.vid,url:p.url,label:cfg.standLabel,facCode:code,sig:key+'|'+p.list+'|'+p.vid};
        const mode=YT_MUS.mode||ytMode();
        const vids=mode==='orch'?cfg.standOrch:mode==='cult'?cfg.standCult:cfg.stand;
        const lbl=mode==='orch'?(cfg.orchLabel+' · Last Stand'):mode==='cult'?(cfg.cultLabel+' · Last Stand'):cfg.standLabel;
        return{list:'',vid:vids[0],vids,url:mode==='mix'?cfg.standUrl:('https://www.youtube.com/watch?v='+vids[0]),label:lbl,facCode:code,sig:key+'|'+mode+'|'+vids.join(',')};}
      const p=ytParseUrl(ytCustomUrl(code,'combat'));
      if(p)return{list:p.list,vid:p.vid,url:p.url,label:cfg.label,facCode:code,sig:key+'|'+p.list+'|'+p.vid};
      const mode=YT_MUS.mode||ytMode();
      const vids=mode==='orch'?cfg.orch:mode==='cult'?cfg.cult:cfg.epic;
      const lbl=mode==='orch'?cfg.orchLabel:mode==='cult'?cfg.cultLabel:cfg.label;
      return{list:'',vid:vids[0],vids,url:'https://www.youtube.com/watch?v='+vids[0],label:lbl,facCode:code,sig:key+'|'+mode+'|'+vids.join(',')};}}
  const p=ytParseUrl(ytCustomUrl('gen','combat')),d=YT_PLAYLISTS.gen;
  return p?{list:p.list,vid:p.vid,url:p.url,label:d.label,sig:p.list+'|'+p.vid}:{list:d.list,vid:d.vid,url:d.url,label:d.label,sig:d.list+'|'+d.vid};}

function ytKindFor(fac,calm){
  if(calm)return'gen';
  const ck=ytCombatKindFor(fac);
  if(ytDynOn()&&!(typeof AU!=='undefined'&&AU&&AU.heat>=YT_HOT)&&!YT_MUS.manualCombat){
    const customCalm=ck+'_calm';
    if(ytSlotConfig(customCalm))return customCalm;}
  return ck;}

function ytUse(kind){
  const now=performance.now();
  if(YT_MUS.api==='fail'&&now-YT_MUS.failAt>120000)YT_MUS.api='idle';
  if(kind&&YT_MUS.failKind[kind]&&now-YT_MUS.failKind[kind]>120000)delete YT_MUS.failKind[kind];
  return YT_MUS.api!=='fail'&&!(kind&&YT_MUS.failKind[kind]);}
function ytWantFor(fac,calm){const k=ytKindFor(fac,calm);return ytEnabled()&&ytSupported()&&ytUse(k);}
function ytHandlesCombat(){
  if(!ytEnabled()||!ytSupported()||!ytDynOn()||YT_MUS.api==='fail')return false;
  if(YT_MUS.calm||typeof G==='undefined'||!G||G.over||(typeof onMenu==='function'&&onMenu()))return false;
  const fac=(G.teams&&G.teams[ME]&&G.teams[ME].fac)||YT_MUS.fac||'US';
  return ytUse(ytCombatKindFor(fac));}

function ytDesiredEnergy(){
  if(YT_MUS.calm||!ytDynOn())return 1;
  const eff=Math.max(YT_MUS.scrHeat||0,(typeof AU!=='undefined'&&AU?(AU.heat||0):0)*0.85);
  const m=YT_MUS.mood;
  if(m==='climax'||m==='siege')return 1;
  if(m==='push')return Math.min(1,0.94+0.06*eff);
  if(m==='battle')return Math.min(1,0.86+0.14*eff);
  if(m==='losing')return Math.min(1,0.88+0.12*eff);
  if(m==='skirmish')return Math.min(1,0.78+0.12*eff);
  if(m==='tension')return Math.min(1,0.82+0.10*eff);
  return Math.min(1,0.74+0.08*eff);}

function ytTargetVol(){
  if(typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0))return 0;
  return Math.max(0,Math.min(100,Math.round(SET.mus*1.0*YT_MUS.duck*YT_MUS.swell*YT_MUS.energy*YT_MUS.fade)));}

function ytRampFade(from,to,ms,onDone){
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  if(from!=null)YT_MUS.fade=from;
  const t0=performance.now(),dur=Math.max(120,ms||1600),v0=YT_MUS.fade;
  if(YT_MUS.ready&&YT_MUS.player){try{YT_MUS.player.setVolume(ytTargetVol());}catch(e){}}
  YT_MUS.fadeT=setInterval(()=>{
    const p=Math.min(1,(performance.now()-t0)/dur);
    YT_MUS.fade=v0+(to-v0)*p;
    const v=ytTargetVol();
    if(YT_MUS.ready&&YT_MUS.player){try{YT_MUS.player.setVolume(v);}catch(e){}}
    YT_MUS.lastVol=v;
    if(p>=1){
      clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
      YT_MUS.fade=to;
      if(onDone)try{onDone();}catch(e){}}
  },120);}

function ytSyncAudio(){
  if(!YT_MUS.want||YT_MUS.standby){
    if(YT_MUS.ready&&YT_MUS.player){try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}
    if(YT_MUS.standby)ytUI();
    return;}
  if(YT_MUS.api==='idle'&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&ytSupported()){ytLoadApi();return;}
  if(!YT_MUS.ready||!YT_MUS.player){ytUI();return;}
  const vol=ytTargetVol(),paused=typeof audioHeld==='function'&&audioHeld();
  if(typeof AU==='undefined'||!AU.musicOn||vol<=0||paused){
    try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}
    if(paused)YT_MUS.held=true;
  }else{
    try{YT_MUS.player.unMute();YT_MUS.player.setVolume(vol);YT_MUS.lastVol=vol;}catch(e){}
    if(!YT_MUS.userPaused&&!YT_MUS.playing&&!YT_MUS.fadingOut){YT_MUS.held=false;try{YT_MUS.player.playVideo();}catch(e){}}
  }
  ytUI();}

function ytDuck(holdSec){
  if(!YT_MUS.want||!YT_MUS.ready||YT_MUS.standby)return;
  YT_MUS.duck=0.84;ytSyncAudio();
  clearTimeout(YT_MUS.duckT);
  const ms=Math.max(500,(holdSec||1.5)*1000);
  YT_MUS.duckT=setTimeout(()=>{
    try{
      if(typeof voBusy==='function'&&(voBusy()||(typeof VOQ!=='undefined'&&VOQ.q.length))){ytDuck(0.45);return;}
      YT_MUS.duck=1;ytSyncAudio();
    }catch(e){}
  },ms);}

function ytSwell(){
  if(!YT_MUS.want||!YT_MUS.ready||YT_MUS.standby||typeof AU==='undefined'||!AU.musicOn)return;
  YT_MUS.swell=1.25;ytSyncAudio();
  clearTimeout(YT_MUS.swellT);
  YT_MUS.swellT=setTimeout(()=>{YT_MUS.swell=1;ytSyncAudio();},6000);}

function ytSceneSwell(mult,ms){
  if(!YT_MUS.want||!YT_MUS.ready||YT_MUS.standby||!YT_MUS.playing||typeof AU==='undefined'||!AU.musicOn)return;
  const now=performance.now();
  if(now-(YT_MUS.sceneSwellAt||0)<18000)return;
  if((YT_MUS.swell||1)>=1.2)return;
  YT_MUS.sceneSwellAt=now;
  YT_MUS.swell=Math.max(YT_MUS.swell||1,mult||1.14);
  ytSyncAudio();
  clearTimeout(YT_MUS.swellT);
  YT_MUS.swellT=setTimeout(()=>{YT_MUS.swell=1;ytSyncAudio();},ms||4500);}

function ytResetMood(mood){
  YT_MUS.mood=mood;YT_MUS.scrHeat=0;
  YT_MUS.imp={strike:0,siege:0,push:0,loss:0};
  YT_MUS.scene={mood,scrHeat:0,scrFire:0,scrHit:0,scrMyU:0,scrFoeU:0,scrHeavy:0,scrAir:0,scrMyBHit:0,scrFoeBHit:0,scrProj:0,scrStrike:0,offMyBHit:0};}

function ytLoadApi(){
  if(YT_MUS.standby)return;
  if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();return;}
  if(YT_MUS.api==='loading')return;
  YT_MUS.api='loading';YT_MUS.t0=performance.now();YT_MUS.lticks=0;
  if(!YT_MUS._hooked){
    YT_MUS._hooked=true;
    const prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){
      try{if(typeof prev==='function')prev.apply(this,arguments);}catch(e){}
      if(YT_MUS.api==='loading'||YT_MUS.api==='idle')YT_MUS.api='ready';
      if(YT_MUS.want&&!YT_MUS.standby)ytEnsurePlayer();};}
  try{
    const old=document.getElementById('ytApiJs');if(old)old.remove();
    const s=document.createElement('script');s.id='ytApiJs';s.async=true;s.src='https://www.youtube.com/iframe_api';
    s.onerror=()=>{YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('YouTube unreachable');};
    (document.head||document.documentElement).appendChild(s);
  }catch(e){YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('YouTube blocked');}}

function ytDestroyPlayer(){
  clearTimeout(YT_MUS.endT);
  const p=YT_MUS.player;
  YT_MUS.player=null;YT_MUS.ready=false;YT_MUS.playing=false;YT_MUS.loadedKind=null;YT_MUS.loadedSig='';
  YT_MUS.seedFallback=false;YT_MUS.readyAt=0;YT_MUS.pt0=0;YT_MUS.pticks=0;YT_MUS.skips=0;YT_MUS.errIdx=0;YT_MUS.lastVol=-1;
  YT_MUS.vid='';YT_MUS.title='';YT_MUS.logVid='';
  if(p){try{p.mute();p.pauseVideo();}catch(e){}try{if(typeof p.destroy==='function')p.destroy();}catch(e){}}
  if(YT_MUS.wrap)YT_MUS.wrap.innerHTML='';}

function ytEnsurePlayer(){
  if(YT_MUS.standby)return;
  ytEnsureUI();
  if(YT_MUS.wrap&&YT_MUS.want)YT_MUS.wrap.classList.remove('off');
  const k=YT_MUS.kind||'gen',P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  if(YT_MUS.player&&YT_MUS.ready){ytApplyTarget();return;}
  if(YT_MUS.player){
    if(YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig)ytDestroyPlayer();
    else return;}
  if(!window.YT||!window.YT.Player||!YT_MUS.wrap)return;
  YT_MUS.wrap.innerHTML='';
  const frame=document.createElement('div');frame.id='ytFrame';YT_MUS.wrap.appendChild(frame);
  const canPlay=typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused;
  const pv={autoplay:canPlay?1:0,controls:1,loop:1,rel:0,modestbranding:1,playsinline:1,enablejsapi:1,origin:location.origin};
  const playVids=(!P.list&&P.vids&&P.vids.length>1)?ytOrderVids(P.vids,YT_MUS.mood||YT_MUS.phase,P.facCode&&FACTION_YT[P.facCode]):null;
  if(P.list){pv.listType='playlist';pv.list=P.list;}
  else if(playVids){pv.playlist=playVids.join(',');}
  else if(P.vid){pv.playlist=P.vid;}
  const opts={
    width:'240',height:'200',
    playerVars:pv,
    events:{
      onReady(ev){
        if(YT_MUS.player&&ev.target!==YT_MUS.player){try{ev.target.mute();ev.target.pauseVideo();}catch(e){}return;}
        YT_MUS.ready=true;YT_MUS.player=ev.target;YT_MUS.readyAt=performance.now();YT_MUS.pt0=0;YT_MUS.pticks=0;
        try{
          const ifr=ev.target.getIframe&&ev.target.getIframe();
          if(ifr){
            ifr.setAttribute('allow','autoplay; encrypted-media; picture-in-picture');
            ifr.setAttribute('referrerpolicy','strict-origin-when-cross-origin');}
        }catch(e){}
        if(!YT_MUS.want||YT_MUS.standby){try{ev.target.mute();ev.target.pauseVideo();}catch(e){}ytUI();return;}
        const curP=ytSlotConfig(YT_MUS.kind||'gen')||YT_PLAYLISTS.gen,curSig=curP.sig||(curP.list+'|'+curP.vid);
        if((YT_MUS.kind||'gen')!==k||curSig!==sig){ytApplyTarget();return;}
        try{ev.target.setLoop(true);}catch(e){}
        YT_MUS.lastG=(!YT_MUS.calm&&typeof G!=='undefined'&&G)||null;
        YT_MUS.st='ready';
        ytSyncAudio();
        if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused&&!YT_MUS.standby){
          try{ev.target.unMute();ev.target.setVolume(ytTargetVol());ev.target.playVideo();}catch(e){}}
        ytUI();},
      onStateChange(ev){
        if(YT_MUS.player&&ev.target!==YT_MUS.player)return;
        const S=(window.YT&&window.YT.PlayerState)||{UNSTARTED:-1,ENDED:0,PLAYING:1,PAUSED:2,BUFFERING:3,CUED:5};
        if(ev.data===S.PLAYING){
          if(!YT_MUS.want||YT_MUS.standby||(!YT_MUS.calm&&typeof onMenu==='function'&&onMenu())||(typeof audioHeld==='function'&&audioHeld())||typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0)){
            try{ev.target.pauseVideo();}catch(e){}YT_MUS.playing=false;ytUI();return;}
          // Filter out sad/crying tracks automatically even if a custom faction playlist is supplied
          try{
            const vd0=ev.target.getVideoData&&ev.target.getVideoData();
            if(vd0&&vd0.title&&YT_MUS.kind!=='gen'&&!/_calm$/.test(YT_MUS.kind||'')&&!(vd0.video_id&&ALL_CURATED_SET.has(vd0.video_id))&&ytIsSadTitle(vd0.title)&&(YT_MUS._sadSkips||0)<8){
              YT_MUS._sadSkips=(YT_MUS._sadSkips||0)+1;
              if(typeof ev.target.nextVideo==='function'){ev.target.nextVideo();return;}}
            else YT_MUS._sadSkips=0;
          }catch(e){}
          YT_MUS.playing=true;YT_MUS.userPaused=false;YT_MUS.held=false;YT_MUS.needTap=false;YT_MUS.skips=0;YT_MUS.st='playing';
          if(YT_MUS.xfade){
            YT_MUS.xfade=false;
            const fromF=Math.min(YT_MUS.fade,0.2);
            try{ev.target.unMute();ev.target.setVolume(ytTargetVol());}catch(e){}
            if(typeof stFadeOut==='function')stFadeOut(2.2);
            ytRampFade(fromF,1,2200);
          }else{
            if(typeof ST!=='undefined'&&ST.mode&&!YT_MUS.fadingOut&&typeof stHalt==='function')stHalt();
            try{ev.target.unMute();const v=ytTargetVol();ev.target.setVolume(v);YT_MUS.lastVol=v;}catch(e){}}
          try{
            const vd=ev.target.getVideoData&&ev.target.getVideoData();
            if(vd&&(vd.video_id||vd.title)&&(vd.video_id!==YT_MUS.vid||(vd.title&&vd.title!==YT_MUS.title))){
              YT_MUS.vid=vd.video_id||'';YT_MUS.title=vd.title||'';
              if(YT_MUS.vid){
                const rv=YT_MUS.recentVids||(YT_MUS.recentVids=[]);
                const ix=rv.indexOf(YT_MUS.vid);if(ix>=0)rv.splice(ix,1);
                rv.unshift(YT_MUS.vid);if(rv.length>8)rv.length=8;}
              if(YT_MUS.title&&!YT_MUS.calm&&YT_MUS.logVid!==YT_MUS.vid&&typeof pushLog==='function'&&typeof G!=='undefined'&&G&&!G.over){
                YT_MUS.logVid=YT_MUS.vid;pushLog('♪ '+YT_MUS.title);}}}catch(e){}
          ytUI();
        }else if(ev.data===S.CUED){
          if(YT_MUS.want&&!YT_MUS.standby&&!YT_MUS.fadingOut&&!YT_MUS.userPaused&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())){
            if(performance.now()-YT_MUS.cueAt>1200){
              YT_MUS.cueAt=performance.now();
              try{ev.target.unMute();ev.target.setVolume(ytTargetVol());ev.target.playVideo();}catch(e){}}}
          ytUI();
        }else if(ev.data===S.PAUSED){
          YT_MUS.playing=false;
          if(YT_MUS.standby)YT_MUS.st='standby (calm)';
          else if(YT_MUS.st==='playing')YT_MUS.st=YT_MUS.held?'paused (battle paused)':'paused';
          ytUI();
        }else if(ev.data===S.ENDED){
          YT_MUS.playing=false;clearTimeout(YT_MUS.endT);
          if(YT_MUS.want&&!YT_MUS.standby&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())){
            const kEnd=YT_MUS.kind||'gen',PEnd=ytSlotConfig(kEnd)||YT_PLAYLISTS.gen;
            YT_MUS.endT=setTimeout(()=>{
              if(!YT_MUS.want||YT_MUS.standby||!YT_MUS.ready||YT_MUS.player!==ev.target)return;
              try{
                if((YT_MUS.seedFallback||(!PEnd.list&&!(PEnd.vids&&PEnd.vids.length>1)))&&PEnd.vid){ev.target.seekTo(0,true);ev.target.playVideo();}
                else{const st=ev.target.getPlayerState&&ev.target.getPlayerState();if(st===S.ENDED){if(PEnd.vids&&PEnd.vids.length>1&&typeof ev.target.nextVideo==='function')ev.target.nextVideo();else ev.target.playVideoAt(0);}}
              }catch(e){}
            },1200);}
          ytUI();
        }else if(ev.data===S.BUFFERING){
          if(!YT_MUS.standby)YT_MUS.st='loading';ytUI();}},
      onError(ev){
        if(!YT_MUS.want||YT_MUS.standby||(YT_MUS.player&&ev.target!==YT_MUS.player))return;
        const ek=YT_MUS.kind||'gen',EP=ytSlotConfig(ek)||YT_PLAYLISTS.gen;
        if(ev.data===153){YT_MUS.failKind[ek]=performance.now();ytFallback('player config error 153');return;}
        YT_MUS.skips++;
        let len=0,cur=-1;
        try{const pl=ev.target.getPlaylist&&ev.target.getPlaylist();if(Array.isArray(pl))len=pl.length;}catch(e){}
        try{if(typeof ev.target.getPlaylistIndex==='function'){const ix=ev.target.getPlaylistIndex();if(typeof ix==='number')cur=ix;}}catch(e){}
        const skipErr=ev.data===5||ev.data===100||ev.data===101||ev.data===150;
        const hasVids=!EP.list&&EP.vids&&EP.vids.length>1;
        const maxSkips=(!EP.list&&!hasVids)?0:(len>1?Math.min(len,15):(hasVids?Math.min(EP.vids.length,5):(!EP.vid?5:0)));
        if(skipErr&&maxSkips>0&&YT_MUS.skips<=maxSkips){
          const step=YT_MUS.skips<=4?1:(len>30?Math.max(7,Math.floor(len/12)):2);
          const nextIdx=len>1?(((cur>=0?cur:YT_MUS.errIdx)+step)%len):YT_MUS.skips;
          YT_MUS.errIdx=nextIdx;
          YT_MUS.st='skipping unavailable track';ytUI();
          const tok2=YT_MUS.tok;
          setTimeout(()=>{
            if(YT_MUS.want&&!YT_MUS.standby&&YT_MUS.tok===tok2&&YT_MUS.player===ev.target){
              try{
                ev.target.unMute();ev.target.setVolume(ytTargetVol());
                if((len>1||(!EP.vid&&!hasVids))&&typeof ev.target.playVideoAt==='function')ev.target.playVideoAt(nextIdx);
                else if(hasVids&&typeof ev.target.loadVideoById==='function')ev.target.loadVideoById({videoId:EP.vids[YT_MUS.skips%EP.vids.length]});
                else ev.target.nextVideo();
                if(typeof ev.target.playVideo==='function')ev.target.playVideo();
              }catch(e){}}
          },350);
        }else if(EP.vid&&!YT_MUS.seedFallback&&EP.list&&ev.target&&typeof ev.target.loadVideoById==='function'){
          YT_MUS.seedFallback=true;YT_MUS.playing=false;YT_MUS.vid='';YT_MUS.title='';YT_MUS.skips=0;YT_MUS.st='loading';ytUI();
          try{ev.target.loadVideoById({videoId:EP.vid});}catch(e){YT_MUS.failKind[ek]=performance.now();ytFallback('seed error');}
        }else{
          YT_MUS.failKind[ek]=performance.now();ytFallback('playlist error '+ev.data);}}}};
  if(playVids)opts.videoId=playVids[0];
  else if(P.vid||(P.vids&&P.vids.length))opts.videoId=P.vid||P.vids[0];
  YT_MUS.loadedKind=k;YT_MUS.loadedSig=sig;YT_MUS.seedFallback=false;YT_MUS.pt0=performance.now();YT_MUS.pticks=0;YT_MUS.readyAt=0;YT_MUS.errIdx=0;
  try{
    YT_MUS.player=new window.YT.Player(frame,opts);
    try{
      const ifr=(YT_MUS.player.getIframe&&YT_MUS.player.getIframe())||(YT_MUS.wrap&&YT_MUS.wrap.querySelector('iframe'));
      if(ifr){
        ifr.setAttribute('allow','autoplay; encrypted-media; picture-in-picture');
        ifr.setAttribute('referrerpolicy','strict-origin-when-cross-origin');}
    }catch(e){}
  }catch(e){
    YT_MUS.player=null;YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('player init failed');}}

function ytFactionLosing(){
  if(typeof G==='undefined'||!G||G.over||G.sandbox||!Array.isArray(G.ents)||!G.ents.length||!G.teams||typeof ME==='undefined'||!G.teams[ME])return false;
  const fac=G.teams[ME].fac||YT_MUS.fac;
  if(!ytHasStand(fac))return false;
  if((G.t||0)<12)return false;
  let H=YT_MUS.loseHist;
  if(!H||H.g!==G){H={g:G,peakTotal:0,hadHq:false,lastT:0,prevHp:0,dropFlash:0,evalAt:0,res:false};YT_MUS.loseHist=H;}
  const now=performance.now();
  if(H.evalAt&&now-H.evalAt<1250)return H.res;
  H.evalAt=now;
  let myHp=0,foeHp=0,myB=0,myHq=0,hqLow=false;
  const al=typeof ally==='function'?ally:(a,b)=>a===b;
  const E=G.ents;
  for(let i=0,n=E.length;i<n;i++){
    const e=E[i];
    if(!e||e.dead||e.team<0)continue;
    if(e.isB&&e.built<1)continue;
    const hp=e.hp>0?e.hp:0;
    if(al(e.team,ME)){
      myHp+=hp;
      if(e.isB&&!e.civ){myB++;if(e.kind==='hq'){myHq++;if(e.max&&hp<e.max*0.45)hqLow=true;}}
    }else if(e.isB||e.s){
      foeHp+=hp;}}
  if(myHq>0)H.hadHq=true;
  if(myHp>H.peakTotal)H.peakTotal=myHp;
  if(!H.lastT){H.lastT=now;H.prevHp=myHp;}
  else if(now-H.lastT>=5000){
    if(H.prevHp>0&&myHp<H.prevHp*0.68&&foeHp>myHp*1.1)H.dropFlash=now+YT_DWELL.losing;
    H.prevHp=myHp;H.lastT=now;}
  const underHeat=(typeof AU!=='undefined'&&AU&&(AU.heat||0)>=0.22);
  H.res=(H.hadHq&&myHq===0&&foeHp>0)||H.dropFlash>now||(H.peakTotal>400&&myHp<H.peakTotal*0.45&&foeHp>myHp*1.25)||(foeHp>Math.max(800,myHp*2.1))||((hqLow||myB<=1)&&myHp<foeHp*0.9&&underHeat);
  return H.res;}
function ytShiaLosing(){return ytFactionLosing();}

function ytEnterLosing(){
  const fac=(YT_MUS.fac||(typeof G!=='undefined'&&G&&G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US');
  const ck=ytCombatKindFor(fac),sk=ck+'_sad';
  if(!ytHasStand(fac)||!ytUse(sk))return false;
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  const stWasOn=typeof ST!=='undefined'&&ST.mode==='battle';
  const wasPlayingActive=!YT_MUS.standby&&YT_MUS.ready&&YT_MUS.player&&(YT_MUS.phase==='combat'||YT_MUS.phase==='calm');
  YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.calm=false;YT_MUS.fac=fac;
  YT_MUS.phase='losing';YT_MUS.mood='losing';YT_MUS.phaseAt=performance.now();
  YT_MUS.standby=false;YT_MUS.fadingOut=false;YT_MUS.manualCombat=false;YT_MUS.userPaused=false;
  YT_MUS.kind=sk;YT_MUS.energy=ytDesiredEnergy();YT_MUS.needTap=false;YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;
  if(wasPlayingActive){
    YT_MUS.st='loading';ytEnsureUI();ytUI();
    YT_MUS.xfade=true;
    ytRampFade(null,0.05,800,()=>{
      if(!YT_MUS.want||YT_MUS.phase!=='losing')return;
      YT_MUS.fade=0.05;
      ytApplyTarget();});
    return true;}
  YT_MUS.xfade=stWasOn;YT_MUS.fade=stWasOn?0.05:1;
  YT_MUS.st='loading';ytEnsureUI();ytUI();
  if(!stWasOn&&typeof stHalt==='function')stHalt();
  const P=ytSlotConfig(sk)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!==sk||YT_MUS.loadedSig!==sig))ytApplyTarget();
  else if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();}
  else ytLoadApi();
  return true;}

function ytEnterCombat(manual){
  const fac=(YT_MUS.fac||(typeof G!=='undefined'&&G&&G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US');
  const ck=ytCombatKindFor(fac);
  if(!ytUse(ck))return false;
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  const stWasOn=typeof ST!=='undefined'&&ST.mode==='battle';
  const wasOtherTrack=!YT_MUS.standby&&YT_MUS.ready&&YT_MUS.player&&((YT_MUS.phase==='calm'&&YT_MUS.loadedKind&&/_calm$/.test(YT_MUS.loadedKind))||YT_MUS.phase==='losing');
  YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.calm=false;YT_MUS.fac=fac;
  YT_MUS.phase='combat';YT_MUS.mood='battle';YT_MUS.phaseAt=performance.now();
  YT_MUS.standby=false;YT_MUS.fadingOut=false;YT_MUS.manualCombat=!!manual;YT_MUS.userPaused=false;
  YT_MUS.kind=ck;YT_MUS.energy=ytDesiredEnergy();YT_MUS.needTap=false;YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;
  if(wasOtherTrack){
    YT_MUS.st='loading';ytEnsureUI();ytUI();
    YT_MUS.xfade=true;
    ytRampFade(null,0.05,600,()=>{
      if(!YT_MUS.want||YT_MUS.phase!=='combat')return;
      YT_MUS.fade=0.05;
      ytApplyTarget();});
    return true;}
  YT_MUS.xfade=stWasOn;
  YT_MUS.fade=stWasOn?0.05:1;
  YT_MUS.st='loading';
  ytEnsureUI();ytUI();
  if(!stWasOn&&typeof stHalt==='function')stHalt();
  const P=ytSlotConfig(ck)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!==ck||YT_MUS.loadedSig!==sig))ytApplyTarget();
  else if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();}
  else ytLoadApi();
  return true;}

function ytEnterCalm(){
  const fac=(YT_MUS.fac||(typeof G!=='undefined'&&G&&G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US');
  const ck=ytCombatKindFor(fac),calmKey=ck+'_calm',customCalm=ytSlotConfig(calmKey);
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  YT_MUS.phase='calm';YT_MUS.mood='calm';YT_MUS.phaseAt=performance.now();YT_MUS.manualCombat=false;YT_MUS.xfade=false;
  if(customCalm&&ytUse(calmKey)){
    YT_MUS.fadingOut=true;
    ytRampFade(null,0.05,800,()=>{
      if(!YT_MUS.want||YT_MUS.phase!=='calm')return;
      YT_MUS.fadingOut=false;YT_MUS.kind=calmKey;YT_MUS.energy=ytDesiredEnergy();YT_MUS.fade=0.05;YT_MUS.xfade=true;
      ytApplyTarget();});
    return;}
  YT_MUS.fadingOut=true;
  if(typeof stUse==='function'&&stUse()&&typeof stGo==='function')stGo(fac,false,true);
  ytRampFade(null,0,2200,()=>{
    YT_MUS.fadingOut=false;
    if(!YT_MUS.want||YT_MUS.phase!=='calm')return;
    YT_MUS.standby=true;YT_MUS.playing=false;YT_MUS.fade=1;YT_MUS.st='standby (calm)';
    if(YT_MUS.player){try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}
    ytUI();});}

function ytStart(fac,calm){
  const curG=(!calm&&typeof G!=='undefined'&&G)||null;
  if(calm){
    const sameMenu=YT_MUS.want&&YT_MUS.kind==='gen'&&YT_MUS.calm&&!YT_MUS.standby&&!YT_MUS.fadingOut&&(YT_MUS.playing||YT_MUS.api==='loading');
    if(sameMenu){
      const P=ytSlotConfig('gen')||YT_PLAYLISTS.gen;
      if(YT_MUS.loadedSig===(P.sig||(P.list+'|'+P.vid)))return true;}
    clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
    if(typeof stHalt==='function')stHalt();
    if(typeof myStop==='function')myStop();
    YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.kind='gen';YT_MUS.fac=fac||null;YT_MUS.calm=true;
    YT_MUS.phase='menu';YT_MUS.phaseAt=performance.now();YT_MUS.loseHist=null;ytResetMood('menu');
    YT_MUS.standby=false;YT_MUS.xfade=false;YT_MUS.fadingOut=false;YT_MUS.manualCombat=false;
    YT_MUS.fade=1;YT_MUS.energy=1;YT_MUS.lastVol=-1;
    YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;YT_MUS.errIdx=0;
    YT_MUS.userPaused=false;YT_MUS.held=false;YT_MUS.needTap=false;
    const P=ytSlotConfig('gen')||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
    YT_MUS.st=(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)
      ?(YT_MUS.ready&&YT_MUS.loadedKind==='gen'&&YT_MUS.loadedSig===sig&&YT_MUS.playing?'playing':'loading'):'muted';
    ytEnsureUI();ytUI();
    if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!=='gen'||YT_MUS.loadedSig!==sig))ytApplyTarget();
    else if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();
    ytUI();return true;}

  const dyn=ytDynOn(),ck=ytCombatKindFor(fac),sameG=!!(curG&&YT_MUS.lastG===curG);
  if(!sameG){
    clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
    YT_MUS.manualCombat=false;YT_MUS.fadingOut=false;YT_MUS.xfade=false;YT_MUS.fade=1;YT_MUS.loseHist=null;YT_MUS.sceneSwellAt=0;ytResetMood('calm');}
  const calmKey=ck+'_calm',customCalm=dyn?ytSlotConfig(calmKey):null;
  const sk=ck+'_sad';
  const losingNow=ytHasStand(fac)&&ytUse(sk)&&ytFactionLosing();
  const hotNow=!dyn||(typeof AU!=='undefined'&&AU&&AU.heat>=YT_HOT)||YT_MUS.manualCombat||(sameG&&YT_MUS.phase==='combat'&&!(typeof AU!=='undefined'&&AU&&AU.heat<YT_COOL));
  const k=losingNow?sk:((dyn&&!hotNow&&customCalm)?calmKey:ck);
  const P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  const wantStandby=!!(!losingNow&&dyn&&!hotNow&&!customCalm);

  if(YT_MUS.want&&YT_MUS.kind===k&&!YT_MUS.calm&&YT_MUS.standby===wantStandby&&YT_MUS.lastG===curG&&
     (wantStandby||(YT_MUS.loadedKind===k&&YT_MUS.loadedSig===sig&&(YT_MUS.playing||YT_MUS.api==='loading'))))return true;

  if(typeof myStop==='function')myStop();
  YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.kind=k;YT_MUS.fac=fac||null;YT_MUS.calm=false;
  YT_MUS.lastG=curG;YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;YT_MUS.errIdx=0;
  YT_MUS.userPaused=false;YT_MUS.held=false;YT_MUS.needTap=false;
  YT_MUS.phase=losingNow?'losing':(hotNow?'combat':'calm');
  YT_MUS.mood=losingNow?'losing':(hotNow?'battle':'calm');
  YT_MUS.phaseAt=performance.now();

  if(wantStandby){
    clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
    YT_MUS.standby=true;YT_MUS.xfade=false;YT_MUS.fadingOut=false;YT_MUS.playing=false;
    YT_MUS.fade=1;YT_MUS.energy=ytDesiredEnergy();YT_MUS.st='standby (calm)';
    if(YT_MUS.player){
      if(YT_MUS.loadedKind!==ck||YT_MUS.loadedSig!==sig)ytDestroyPlayer();
      else{try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}}
    if(typeof stUse==='function'&&stUse()&&typeof stGo==='function')stGo(fac||'US',false,true);
    ytEnsureUI();ytUI();return true;}

  YT_MUS.standby=false;YT_MUS.fadingOut=false;YT_MUS.xfade=false;
  if(typeof stHalt==='function')stHalt();
  YT_MUS.fade=1;YT_MUS.energy=ytDesiredEnergy();YT_MUS.lastVol=-1;
  YT_MUS.st=(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)
    ?(YT_MUS.ready&&YT_MUS.loadedKind===k&&YT_MUS.loadedSig===sig&&YT_MUS.playing?'playing':'loading'):'muted';
  ytEnsureUI();ytUI();
  if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig))ytApplyTarget();
  else if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();
  ytUI();return true;}

function ytApplyTarget(){
  if(YT_MUS.standby){ytSyncAudio();return;}
  const curG=(!YT_MUS.calm&&typeof G!=='undefined'&&G)||null;
  const newBattle=!!(curG&&YT_MUS.lastG&&YT_MUS.lastG!==curG);
  YT_MUS.lastG=curG;
  const k=YT_MUS.kind||'gen',P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  const canPlay=typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused;
  if(YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig){
    ytDestroyPlayer();
    YT_MUS.lastG=curG;
    YT_MUS.st=canPlay?'loading':'paused';
    ytUI();
    if(window.YT&&window.YT.Player)ytEnsurePlayer();
    else if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();
    return;}
  try{YT_MUS.player.setLoop(true);}catch(e){}
  if(canPlay){
    YT_MUS.held=false;YT_MUS.needTap=false;YT_MUS.readyAt=performance.now();
    try{YT_MUS.player.unMute();const v=ytTargetVol();YT_MUS.player.setVolume(v);YT_MUS.lastVol=v;}catch(e){}
    let len=0;try{const pl=YT_MUS.player.getPlaylist&&YT_MUS.player.getPlaylist();if(Array.isArray(pl))len=pl.length;}catch(e){}
    if(k!=='gen'&&!/_calm$/.test(k)&&newBattle&&len>1){try{YT_MUS.player.nextVideo();}catch(e){}}
    else if(!YT_MUS.playing){try{YT_MUS.player.playVideo();}catch(e){}}
  }else{
    ytSyncAudio();}
  ytUI();}

function ytStop(){
  const had=YT_MUS.want||YT_MUS.on||YT_MUS.standby||!!YT_MUS.el;
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  YT_MUS.tok++;YT_MUS.want=false;YT_MUS.on=false;YT_MUS.playing=false;YT_MUS.held=false;YT_MUS.needTap=false;
  YT_MUS.expanded=false;YT_MUS.calm=false;YT_MUS.lastG=null;YT_MUS.st='idle';
  YT_MUS.standby=false;YT_MUS.xfade=false;YT_MUS.fadingOut=false;YT_MUS.manualCombat=false;YT_MUS.phase='menu';YT_MUS.fade=1;YT_MUS.energy=1;YT_MUS.lastVol=-1;ytResetMood('menu');
  clearTimeout(YT_MUS.endT);clearTimeout(YT_MUS.duckT);clearTimeout(YT_MUS.swellT);YT_MUS.duck=1;YT_MUS.swell=1;
  if(YT_MUS.player){try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}
  if(had)ytUI();}

function ytOnQuit(){
  const P=ytSlotConfig('gen')||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  if(YT_MUS.want&&YT_MUS.kind==='gen'&&YT_MUS.loadedKind==='gen'&&YT_MUS.loadedSig===sig&&!YT_MUS.standby&&!YT_MUS.fadingOut){
    clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
    YT_MUS.calm=true;YT_MUS.phase='menu';YT_MUS.manualCombat=false;YT_MUS.xfade=false;YT_MUS.fade=1;YT_MUS.energy=1;ytResetMood('menu');
    YT_MUS.lastG=null;YT_MUS.held=false;ytSyncAudio();ytUI();return;}
  if(typeof stHalt==='function')stHalt();
  ytStop();
  if(typeof menuMusic==='function')setTimeout(()=>{try{menuMusic();}catch(e){}},0);}

function ytFallback(reason){
  const fac=YT_MUS.fac,calm=YT_MUS.calm,want=YT_MUS.want;
  const inMenu=typeof onMenu==='function'&&onMenu();
  const liveBattle=!calm&&typeof G!=='undefined'&&G&&!G.over&&!inMenu;
  ytDestroyPlayer();
  ytStop();
  YT_MUS.st='fallback ('+(reason||'offline')+')';
  ytSetUI();
  if(want&&typeof stUse==='function'&&stUse()&&typeof stGo==='function'){
    if(calm&&inMenu)stGo(fac||'US',true);
    else if(liveBattle)stGo(fac||(G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US',false);}}

function ytNext(){
  if(!YT_MUS.want)return;
  if(YT_MUS.standby){ytEnterCombat(true);return;}
  if(!YT_MUS.ready||!YT_MUS.player)return;
  YT_MUS.userPaused=false;YT_MUS.needTap=false;
  try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.nextVideo();}catch(e){}
  ytUI();}

function ytPrev(){
  if(!YT_MUS.want||YT_MUS.standby||!YT_MUS.ready||!YT_MUS.player)return;
  YT_MUS.userPaused=false;YT_MUS.needTap=false;
  try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.previousVideo();}catch(e){}
  ytUI();}

function ytTogglePlay(){
  if(!YT_MUS.want)return;
  if(YT_MUS.standby){
    if(typeof AU!=='undefined'&&!AU.musicOn){
      AU.musicOn=true;
      if(typeof saveAudio==='function')saveAudio();
      if(typeof applyAudio==='function')applyAudio();}
    if(YT_MUS.api==='fail')YT_MUS.api='idle';
    delete YT_MUS.failKind[YT_MUS.kind||'gen'];
    ytEnterCombat(true);
    return;}
  if(YT_MUS.playing){
    YT_MUS.userPaused=true;YT_MUS.playing=false;
    try{if(YT_MUS.player)YT_MUS.player.pauseVideo();}catch(e){}
    YT_MUS.st='paused';ytUI();
  }else{
    YT_MUS.userPaused=false;YT_MUS.needTap=false;
    if(typeof AU!=='undefined'&&!AU.musicOn){
      AU.musicOn=true;
      if(typeof saveAudio==='function')saveAudio();
      if(typeof applyAudio==='function')applyAudio();}
    if(YT_MUS.api==='fail')YT_MUS.api='idle';
    delete YT_MUS.failKind[YT_MUS.kind||'gen'];
    const k=YT_MUS.kind||'gen',P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
    if(YT_MUS.player&&(YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig))ytApplyTarget();
    else if(!YT_MUS.ready){if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();}
    else{try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.playVideo();}catch(e){}}
    ytUI();}}

function ytToggleVideo(){
  if(!YT_MUS.want)return;
  YT_MUS.expanded=!YT_MUS.expanded;ytUI();}

function ytCycleMode(mode){
  const cur=YT_MUS.mode||ytMode();
  const norm=mode==='latmiya'?'cult':mode;
  const next=YT_MODES.includes(norm)?norm:YT_MODES[(YT_MODES.indexOf(cur)+1)%YT_MODES.length];
  setYtMode(next);
  YT_MUS.needTap=false;
  YT_MUS.skips=0;YT_MUS.errIdx=0;YT_MUS._sadSkips=0;
  const facCode=ytFacCode(YT_MUS.fac)||(YT_MUS.kind&&/^[a-z]{2}(?:_sad)?$/.test(YT_MUS.kind)?YT_MUS.kind.slice(0,2).toUpperCase():'');
  if(facCode){const ck=facCode.toLowerCase();delete YT_MUS.failKind[ck];delete YT_MUS.failKind[ck+'_sad'];}
  delete YT_MUS.failKind.shia;delete YT_MUS.failKind.shia_sad;
  if(YT_MUS.want&&!YT_MUS.calm&&YT_MUS.kind!=='gen'&&!/_calm$/.test(YT_MUS.kind||'')){
    const P=ytSlotConfig(YT_MUS.kind)||YT_PLAYLISTS.gen;
    if(YT_MUS.standby){
      if(YT_MUS.player&&YT_MUS.loadedSig!==P.sig)ytDestroyPlayer();
      ytUI();
    }else{
      YT_MUS.vid='';YT_MUS.title='';YT_MUS.logVid='';
      ytApplyTarget();
    }
  }else{
    ytUI();
  }
  return next==='cult'?'latmiya':next;}
function ytCycleShiaMode(mode){return ytCycleMode(mode);}
if(typeof window!=='undefined'){window.ytCycleMode=ytCycleMode;window.ytCycleShiaMode=ytCycleShiaMode;}

function ytOnScreen(x,y){
  if(typeof CAM!=='undefined'&&CAM&&typeof onScr==='function')return onScr(x,0,y,0.12);
  if(typeof cam!=='undefined'&&cam&&Number.isFinite(cam.x)&&Number.isFinite(cam.y))return Math.hypot(x-cam.x,y-cam.y)<=Math.max(420,(cam.dist||600)*1.15);
  return false;}

function ytAddHeat(v){if(typeof AU!=='undefined'&&AU)AU.heat=Math.min(1,(AU.heat||0)+v);}
function ytOnLogHeat(m,k){
  if(!m||m[0]==='♪'||typeof G==='undefined'||!G||G.over)return;
  const imp=YT_MUS.imp||(YT_MUS.imp={strike:0,siege:0,push:0,loss:0});
  if(k==='r:base'||/base is under attack/i.test(m)){ytAddHeat(0.65);imp.siege=Math.min(1,imp.siege+0.85);ytSceneSwell(1.14,4500);}
  else if(k==='v5'||/troops are under fire/i.test(m))ytAddHeat(0.24);
  else if(k==='r:lost'||/^Unit lost\.| was destroyed\b/i.test(m)){ytAddHeat(0.14);imp.loss=Math.min(1,imp.loss+0.35);}
  else if(/^Enemy .*destroyed/i.test(m)){ytAddHeat(0.18);imp.push=Math.min(1,imp.push+0.75);ytSceneSwell(1.12,4000);}
  else if(/superweapon|bunker buster|cruise missile|ballistic|salvo|barrage|strike/i.test(m)){ytAddHeat(0.25);imp.strike=Math.min(1,imp.strike+0.9);ytSceneSwell(1.16,5500);}}
/* ytOnLogHeat is called directly from pushLog in src/08-ui.js */

function ytAnalyzeScreen(){
  const imp=YT_MUS.imp||(YT_MUS.imp={strike:0,siege:0,push:0,loss:0});
  for(const k of ['strike','siege','push','loss']){imp[k]*=0.88;if(imp[k]<0.02)imp[k]=0;}
  if(typeof G==='undefined'||!G||G.over||G.paused||(typeof onMenu==='function'&&onMenu())||!Array.isArray(G.ents))return null;
  const t=G.t;if(!(t>0))return null;
  const al=typeof ally==='function'?ally:(a,b)=>a===b;
  let scrFire=0,scrHit=0,scrMyU=0,scrFoeU=0,scrHeavy=0,scrAir=0,scrMyBHit=0,scrFoeBHit=0,scrProj=0,scrStrike=0,offMyHit=0,offMyBHit=0;
  const E=G.ents;
  for(let i=0,n=E.length;i<n;i++){
    const e=E[i];
    if(!e||e.dead||e.team<0)continue;
    if(G.teams&&G.teams[e.team]&&G.teams[e.team].neutral)continue;
    const isMe=typeof ME!=='undefined'&&al(e.team,ME);
    if(!isMe&&!e.vis)continue;
    const on=ytOnScreen(e.x,e.y);
    const firing=e.lastFire>0&&t-e.lastFire<2.2;
    const hit=e.lastHit>0&&t-e.lastHit<2.4;
    const s=e.s||null;
    const isAir=!!(s&&s.dom==='air');
    const isHeavy=!!((s&&(s.cls==='tank'||s.cls==='arty'||s.cls==='super'||s.cls==='aa'||s.armor==='heavy'))||(e.isB&&e.def));
    if(on){
      if(!e.isB&&!(s&&s.noAttack)){if(isMe)scrMyU++;else scrFoeU++;}
      if(firing)scrFire+=(isHeavy||isAir)?1.8:1;
      if(hit)scrHit++;
      if((firing||hit)&&isHeavy)scrHeavy++;
      if((firing||hit)&&isAir)scrAir++;
      if(hit&&e.isB&&!e.civ){if(isMe)scrMyBHit++;else scrFoeBHit++;}
    }else if(isMe&&hit){
      offMyHit++;
      if(e.isB&&!e.civ)offMyBHit++;
    }
  }
  const prevStrikes=(YT_MUS.scene&&YT_MUS.scene.scrStrike)||0;
  if(Array.isArray(G.strikes)){
    for(let i=0;i<G.strikes.length;i++){
      const st=G.strikes[i];
      if(!st||st.vis===false)continue;
      const stMe=typeof ME!=='undefined'&&al(st.team,ME);
      if(!stMe&&G.teams&&G.teams[st.team]&&G.teams[st.team].neutral)continue;
      if(ytOnScreen(st.x,st.y))scrStrike++;
    }
    if(scrStrike>0&&!prevStrikes)ytSceneSwell(1.16,5500);
  }
  if(Array.isArray(G.proj)){
    for(let i=0;i<G.proj.length;i++){
      const p=G.proj[i];
      if(!p)continue;
      if(p.wpn==='shell'||p.wpn==='rocket'||p.wpn==='missile'||p.wpn==='bomb'||p.wpn==='icbm'||p.big){
        if(ytOnScreen(p.x,p.y))scrProj++;
      }
    }
  }
  const rawScrHeat=Math.min(1,scrFire*0.08+scrHit*0.09+scrHeavy*0.06+scrAir*0.05+scrProj*0.06+scrStrike*0.45+scrMyBHit*0.35+scrFoeBHit*0.25+imp.strike*0.45+imp.siege*0.35+imp.push*0.20);
  const prev=YT_MUS.scrHeat||0;
  let scrHeat=Math.max(0,Math.min(1,rawScrHeat>prev?prev+(rawScrHeat-prev)*0.35:prev+(rawScrHeat-prev)*0.14));
  if(rawScrHeat===0&&scrHeat<0.015)scrHeat=0;
  YT_MUS.scrHeat=scrHeat;
  return{scrFire,scrHit,scrMyU,scrFoeU,scrHeavy,scrAir,scrMyBHit,scrFoeBHit,scrProj,scrStrike,offMyHit,offMyBHit};}

function ytHeatTick(){
  const sc=ytAnalyzeScreen();
  if(!sc)return;
  let inc=0;
  if(sc.scrMyBHit>0||sc.offMyBHit>0)inc=0.16;
  else if(sc.scrStrike>0)inc=0.18;
  else if(sc.scrFire>0||sc.scrHit>0||sc.scrProj>0)inc=Math.min(0.14,0.03+sc.scrFire*0.016+sc.scrHit*0.018+sc.scrProj*0.012);
  else if(sc.scrFoeBHit>0)inc=0.10;
  else if(sc.offMyHit>0)inc=Math.min(0.045,0.012+sc.offMyHit*0.008);
  if(typeof AU!=='undefined'&&AU&&(AU.farH||0)>2.0)inc+=Math.min(0.025,(AU.farH-2.0)*0.008);
  if(inc>0)ytAddHeat(inc);
  const heat=typeof AU!=='undefined'&&AU?(AU.heat||0):0;
  const imp=YT_MUS.imp;
  let mood='calm';
  if(YT_MUS.phase==='losing')mood='losing';
  else if(sc.scrMyBHit>0||sc.offMyBHit>0||imp.siege>=0.35)mood='siege';
  else if(sc.scrStrike>0||imp.strike>=0.4||YT_MUS.scrHeat>=0.70||(sc.scrHeavy>=4&&sc.scrHit>=4))mood='climax';
  else if(sc.scrFoeBHit>0||imp.push>=0.45)mood='push';
  else if(YT_MUS.phase==='combat'&&(YT_MUS.scrHeat>=0.25||heat>=YT_HOT))mood='battle';
  else if(YT_MUS.phase==='combat'&&(YT_MUS.scrHeat>=0.05||heat>=YT_COOL))mood='skirmish';
  else if(YT_MUS.phase==='calm'&&((sc.scrMyU>=2&&sc.scrFoeU>=2)||sc.scrStrike>0||YT_MUS.scrHeat>=0.12||heat>=0.15))mood='tension';
  const prevMood=YT_MUS.mood;
  YT_MUS.mood=mood;
  YT_MUS.scene={mood,scrHeat:YT_MUS.scrHeat,scrFire:sc.scrFire,scrHit:sc.scrHit,scrMyU:sc.scrMyU,scrFoeU:sc.scrFoeU,scrHeavy:sc.scrHeavy,scrAir:sc.scrAir,scrMyBHit:sc.scrMyBHit,scrFoeBHit:sc.scrFoeBHit,scrProj:sc.scrProj,scrStrike:sc.scrStrike,offMyBHit:sc.offMyBHit};
  if(YT_MUS.want&&prevMood!==mood)ytUI();}

function ytTick(){
  try{
    if(!YT_MUS.want&&!ytEnabled())return;
    if(++YT_MUS.hticks%2===0)ytHeatTick();
    if(!YT_MUS.want)return;
    if(!YT_MUS.calm&&(typeof G==='undefined'||!G||G.over||(typeof onMenu==='function'&&onMenu()))){
      if(YT_MUS.standby||YT_MUS.kind!=='gen'||(typeof G!=='undefined'&&G&&G.over)){ytStop();return;}
      YT_MUS.calm=true;YT_MUS.phase='menu';YT_MUS.lastG=null;YT_MUS.energy=1;YT_MUS.fade=1;ytUI();}
    const now=performance.now();
    {const curFac=YT_MUS.fac||(typeof G!=='undefined'&&G&&G.teams&&G.teams[ME]&&G.teams[ME].fac);
    if(!YT_MUS.calm&&(ytDynOn()||ytHasStand(curFac))&&!(typeof audioHeld==='function'&&audioHeld())){
      const heat=typeof AU!=='undefined'&&AU?(AU.heat||0):0;
      const losing=ytFactionLosing();
      if(losing){
        if(YT_MUS.phase!=='losing'&&!YT_MUS.fadingOut&&!(YT_MUS.manualCombat&&now-YT_MUS.phaseAt<8000)){
          if(ytEnterLosing())return;}
      }else if(YT_MUS.phase==='losing'&&!YT_MUS.fadingOut&&now-YT_MUS.phaseAt>=YT_DWELL.losing){
        if(!ytDynOn()||heat>=YT_HOT){if(ytEnterCombat(false))return;}
        else{ytEnterCalm();return;}
      }else if(ytDynOn()){
        if(YT_MUS.phase==='calm'&&!YT_MUS.fadingOut&&heat>=YT_HOT&&(heat>=YT_URGENT||now-YT_MUS.phaseAt>=YT_DWELL.calm)){
          if(ytEnterCombat(false))return;
        }else if(YT_MUS.phase==='combat'&&!YT_MUS.manualCombat&&!YT_MUS.fadingOut&&heat<YT_COOL&&now-YT_MUS.phaseAt>=YT_DWELL.combat){
          ytEnterCalm();return;}}}}
    if(YT_MUS.standby){
      const pausedStb=typeof audioHeld==='function'&&audioHeld();
      if(pausedStb&&!YT_MUS.held){YT_MUS.held=true;ytUI();}
      else if(!pausedStb&&YT_MUS.held){YT_MUS.held=false;ytUI();}
      return;}
    if(!YT_MUS.ready){
      if(YT_MUS.player){
        YT_MUS.pticks++;
        if(YT_MUS.pticks>=12&&YT_MUS.pt0&&now-YT_MUS.pt0>15000){
          YT_MUS.failKind[YT_MUS.kind||'gen']=now;ytFallback('player timeout');}
        return;}
      if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();return;}
      if(YT_MUS.api==='loading'){YT_MUS.lticks++;if(YT_MUS.lticks>=8&&now-YT_MUS.t0>15000){
        YT_MUS.api='fail';YT_MUS.failAt=now;ytFallback('load timeout');}}
      return;}
    const paused=typeof audioHeld==='function'&&audioHeld();
    if(paused){if(!YT_MUS.held){YT_MUS.held=true;ytSyncAudio();}return;}
    if(YT_MUS.held){
      if(YT_MUS.calm&&typeof onMenu==='function'&&!onMenu())return;
      YT_MUS.held=false;ytSyncAudio();}
    if(YT_MUS.playing&&!YT_MUS.fadingOut&&!YT_MUS.xfade){
      const tgtE=ytDesiredEnergy();
      if(Math.abs(tgtE-YT_MUS.energy)>0.01){
        YT_MUS.energy+=tgtE>YT_MUS.energy?Math.min(0.08,tgtE-YT_MUS.energy):Math.max(-0.02,tgtE-YT_MUS.energy);
        const v=ytTargetVol();
        if(v!==YT_MUS.lastVol&&(Math.abs(v-YT_MUS.lastVol)>=2||v===0)){
          YT_MUS.lastVol=v;try{YT_MUS.player.setVolume(v);}catch(e){}}}}
    if(!YT_MUS.playing&&!YT_MUS.fadingOut&&!YT_MUS.userPaused&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&YT_MUS.readyAt&&now-YT_MUS.readyAt>2500){
      let ps=-1;try{ps=YT_MUS.player&&YT_MUS.player.getPlayerState?YT_MUS.player.getPlayerState():-1;}catch(e){}
      if((ps===-1||ps===5||ps===2)&&!YT_MUS.needTap){YT_MUS.needTap=true;ytUI();}}
  }catch(e){}}
setInterval(ytTick,250);

for(const ev of ['pointerup','touchend','click','keydown']){
  window.addEventListener(ev,e=>{
    try{
      if(ev==='keydown'&&e&&e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
      if(!YT_MUS.want||YT_MUS.standby||YT_MUS.fadingOut||!YT_MUS.ready||!YT_MUS.player||YT_MUS.playing||YT_MUS.userPaused)return;
      if(typeof audioHeld==='function'&&audioHeld())return;
      if(typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0))return;
      const k=YT_MUS.kind||'gen',P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
      if(YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig){ytApplyTarget();return;}
      try{if(YT_MUS.player.getPlayerState&&YT_MUS.player.getPlayerState()===3)return;}catch(x){}
      const now=performance.now();if(now-YT_MUS.nudgeAt<1500)return;YT_MUS.nudgeAt=now;
      YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.playVideo();
    }catch(x){}
  },{capture:true,passive:true});}

function ytEnsureUI(){
  if(YT_MUS.el&&YT_MUS.wrap)return;
  if(typeof document==='undefined'||!document.body)return;
  if(!document.getElementById('ytMusCss')){
    const st=document.createElement('style');st.id='ytMusCss';
    st.textContent='#ytMus{position:fixed;top:6px;right:10px;z-index:55;display:flex;align-items:center;gap:4px;padding:3px 7px;background:linear-gradient(180deg,rgba(19,25,29,.95),rgba(11,15,18,.96));border:1px solid rgba(195,212,224,.22);border-radius:8px;font:600 12.5px/1.2 system-ui,sans-serif;color:#e6eef2;text-shadow:0 1px 2px #000;max-width:min(360px,calc(100vw - 32px));box-shadow:0 4px 16px rgba(0,0,0,.45)}#ytMus.hot{border-color:rgba(240,122,58,.85);box-shadow:0 4px 16px rgba(235,96,42,.38)}#ytMus.tension{border-color:rgba(240,192,76,.8);box-shadow:0 4px 16px rgba(215,156,36,.32)}#ytMus.climax{border-color:rgba(255,92,66,.95);box-shadow:0 0 18px rgba(245,176,56,.45),0 4px 16px rgba(220,48,38,.45)}#ytMus.sad{border-color:rgba(176,120,232,.78);box-shadow:0 4px 16px rgba(130,70,210,.36)}#ytMus.calm{border-color:rgba(120,178,198,.48)}#ytMus[hidden]{display:none}#ytMus button{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border-radius:5px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#f4e9c2;cursor:pointer;flex:none}#ytMus button:hover{background:rgba(242,203,92,.22);border-color:rgba(242,203,92,.55)}#ytMus button.on{background:rgba(242,203,92,.28);border-color:#f2cb5c;color:#fff}#ytMus button#ytMode{width:auto;padding:0 7px;font:700 10.5px/1 system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap;color:#f5d97e;border-color:rgba(242,203,92,.38);background:rgba(242,203,92,.12)}#ytMus button#ytMode:hover{background:rgba(242,203,92,.26);border-color:rgba(242,203,92,.7)}#ytMus button#ytMode[hidden]{display:none}#ytMus #ytTit{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:148px;padding:0 3px;color:#e7dfc0}#ytMus.sad #ytTit{color:#dfc8ff}#ytWrap{position:fixed;top:40px;right:10px;width:200px;height:200px;opacity:.01;pointer-events:none;z-index:1;overflow:hidden;border-radius:6px}#ytWrap iframe{width:100%;height:100%;border:0;display:block}#ytWrap.off{opacity:0;z-index:-1;left:-9999px;right:auto}#ytWrap.open{top:42px;right:10px;opacity:1;pointer-events:auto;z-index:57;width:256px;height:144px;background:#000;border:1px solid rgba(242,203,92,.45);box-shadow:0 8px 24px rgba(0,0,0,.7)}body.inMenu #ytMus{top:14px;left:16px;right:auto;bottom:auto;z-index:25}body.inMenu #ytWrap{top:48px;left:16px;right:auto;bottom:auto;z-index:21}body.inMenu #ytWrap.open{top:48px;left:16px;right:auto;bottom:auto;z-index:26}body.phOn #ytMus,body.phOn #ytWrap{visibility:hidden!important;pointer-events:none!important}#ytCustomBox{margin-top:6px;font-size:12px}#ytCustomBox summary{cursor:pointer;color:#e3d49b;opacity:.9}#ytCustGrid{display:grid;gap:5px;margin:6px 0}#ytCustGrid label{display:flex;flex-direction:column;gap:2px;font-size:11.5px;opacity:.88}#ytCustGrid input,#ytCustGrid select{background:rgba(0,0,0,.35);color:#f4e9c2;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:4px 6px;font:12px monospace;min-width:0;width:100%}#ytCustGrid select{font-family:system-ui,sans-serif;background:#151c20}body:not(.inMenu) #sbx,body:not(.inMenu) #allyBox{transition:top .16s ease}body:not(.inMenu).ytBarOn #sbx,body:not(.inMenu).ytBarOn #allyBox{top:46px!important;z-index:54}body:not(.inMenu).ytWrapOpen #sbx,body:not(.inMenu).ytWrapOpen #allyBox{top:194px!important}';
    document.head.appendChild(st);}
  const el=document.createElement('div');el.id='ytMus';el.hidden=true;
  el.innerHTML='<button id="ytPrev" type="button" title="Previous track" aria-label="Previous track"><svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M3 3h2v10H3zm3.5 5L14 3v10z"/></svg></button>'+
    '<button id="ytPlay" type="button" title="Play or pause" aria-label="Play or pause"></button>'+
    '<button id="ytNext" type="button" title="Next track" aria-label="Next track"><svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M11 3h2v10h-2zM2 3l7.5 5L2 13z"/></svg></button>'+
    '<span id="ytTit"></span>'+
    '<button id="ytMode" type="button" hidden title="Switch soundtrack mode (Mix / Orchestral / Cultural)" aria-label="Soundtrack mode">Mix</button>'+
    '<button id="ytVid" type="button" title="Show or hide YouTube player" aria-label="Show or hide YouTube player"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.5" y="3" width="13" height="10" rx="1.8"/><polygon points="6.5,5.5 11,8 6.5,10.5" fill="currentColor" stroke="none"/></svg></button>';
  for(const b of el.querySelectorAll('button')){
    b.addEventListener('pointerdown',e=>e.stopPropagation());
    b.addEventListener('mousedown',e=>e.stopPropagation());}
  el.querySelector('#ytPrev').onclick=e=>{e.stopPropagation();ytPrev();};
  el.querySelector('#ytPlay').onclick=e=>{e.stopPropagation();ytTogglePlay();};
  el.querySelector('#ytNext').onclick=e=>{e.stopPropagation();ytNext();};
  el.querySelector('#ytMode').onclick=e=>{e.stopPropagation();ytCycleMode();};
  el.querySelector('#ytVid').onclick=e=>{e.stopPropagation();ytToggleVideo();};
  document.body.appendChild(el);YT_MUS.el=el;
  const wrap=document.createElement('div');wrap.id='ytWrap';wrap.className='off';
  document.body.appendChild(wrap);YT_MUS.wrap=wrap;}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ytEnsureUI);else ytEnsureUI();}

function ytUI(){
  const show=!!YT_MUS.want;
  if(!YT_MUS.el){if(!show){ytSetUI();return;}ytEnsureUI();}
  const hot=!!(show&&YT_MUS.phase==='combat'&&!YT_MUS.calm&&YT_MUS.playing&&!YT_MUS.fadingOut);
  const sad=!!(show&&YT_MUS.phase==='losing'&&!YT_MUS.calm&&YT_MUS.playing&&!YT_MUS.fadingOut);
  const calm=!!(show&&YT_MUS.standby);
  const mood=YT_MUS.mood||'menu';
  const tension=!!(show&&YT_MUS.standby&&mood==='tension');
  const climax=!!(show&&!YT_MUS.standby&&YT_MUS.playing&&!YT_MUS.fadingOut&&(mood==='climax'||mood==='siege'||mood==='push'));
  const hideWrap=!show||YT_MUS.standby;
  const openWrap=!!(!hideWrap&&YT_MUS.expanded);
  const pbOn=!!(YT_MUS.playing&&!YT_MUS.standby);
  const vbOn=!!(YT_MUS.expanded&&!YT_MUS.standby);
  const kStr=String(YT_MUS.kind||'gen').toLowerCase();
  const km=/^([a-z]{2})(?:_(?:sad|calm))?$/.exec(kStr);
  const curCode=ytFacCode(YT_MUS.fac)||(kStr==='shia'||kStr==='shia_sad'||kStr==='shia_calm'?'IR':(km&&FACTION_YT[km[1].toUpperCase()]?km[1].toUpperCase():''));
  const fCfg=curCode?FACTION_YT[curCode]:null;
  const hasCustComb=!!(curCode&&ytParseUrl(ytCustomUrl(curCode,'combat')));
  const showMode=!!(show&&!YT_MUS.calm&&!hasCustComb&&fCfg);
  const mode=YT_MUS.mode||ytMode();
  const cultName=(fCfg&&fCfg.cultName)||'Cultural';
  const modeLbl=mode==='orch'?'Orchestral':mode==='cult'?cultName:'Mix';
  const P=show?(ytSlotConfig(YT_MUS.kind||'gen')||YT_PLAYLISTS.gen):null;
  const txt=show?(YT_MUS.standby?(mood==='tension'?('Calm (tension) · '+P.label+' ready'):('Calm · '+P.label+' ready'))
    :YT_MUS.needTap?'Tap ▶ for music'
    :YT_MUS.title||(YT_MUS.api==='loading'||!YT_MUS.ready?'Loading '+P.label+'…':P.label)):'';
  const sig=(show?1:0)+'|'+(hot?1:0)+(sad?1:0)+(calm?1:0)+(tension?1:0)+(climax?1:0)+(hideWrap?1:0)+(openWrap?1:0)+(pbOn?1:0)+(vbOn?1:0)+(showMode?1:0)+'|'+mode+'|'+cultName+'|'+mood+'|'+txt;
  if(YT_MUS._uiSig!==sig){
    YT_MUS._uiSig=sig;
    if(YT_MUS.el.hidden!==!show)YT_MUS.el.hidden=!show;
    if(YT_MUS.el.classList.contains('hot')!==hot)YT_MUS.el.classList.toggle('hot',hot);
    if(YT_MUS.el.classList.contains('sad')!==sad)YT_MUS.el.classList.toggle('sad',sad);
    if(YT_MUS.el.classList.contains('calm')!==calm)YT_MUS.el.classList.toggle('calm',calm);
    if(YT_MUS.el.classList.contains('tension')!==tension)YT_MUS.el.classList.toggle('tension',tension);
    if(YT_MUS.el.classList.contains('climax')!==climax)YT_MUS.el.classList.toggle('climax',climax);
    if(YT_MUS.wrap){
      if(YT_MUS.wrap.classList.contains('off')!==hideWrap)YT_MUS.wrap.classList.toggle('off',hideWrap);
      if(YT_MUS.wrap.classList.contains('open')!==openWrap)YT_MUS.wrap.classList.toggle('open',openWrap);}
    if(typeof document!=='undefined'&&document.body){
      if(document.body.classList.contains('ytBarOn')!==show)document.body.classList.toggle('ytBarOn',show);
      if(document.body.classList.contains('ytWrapOpen')!==openWrap)document.body.classList.toggle('ytWrapOpen',openWrap);}
    if(show){
      const pb=YT_MUS._pb||(YT_MUS._pb=YT_MUS.el.querySelector('#ytPlay'));
      if(pb&&YT_MUS._pbOn!==pbOn){YT_MUS._pbOn=pbOn;pb.innerHTML=pbOn
        ?'<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 3h3v10H4zm5 0h3v10H9z"/></svg>'
        :'<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 2.5L13 8l-9 5.5z"/></svg>';}
      const mb=YT_MUS._mb||(YT_MUS._mb=YT_MUS.el.querySelector('#ytMode'));
      if(mb){
        if(mb.hidden!==!showMode)mb.hidden=!showMode;
        if(mb.textContent!==modeLbl)mb.textContent=modeLbl;
        const mTitle='Soundtrack mode: '+modeLbl+' (click to switch Mix / Orchestral / '+cultName+')';
        if(mb.title!==mTitle)mb.title=mTitle;}
      const vb=YT_MUS._vb||(YT_MUS._vb=YT_MUS.el.querySelector('#ytVid'));
      if(vb&&vb.classList.contains('on')!==vbOn)vb.classList.toggle('on',vbOn);
      const tit=YT_MUS._tit||(YT_MUS._tit=YT_MUS.el.querySelector('#ytTit'));
      if(tit&&tit.textContent!==txt){tit.textContent=txt;tit.title=txt;}}}
  ytSetUI();}

function ytSetUI(){
  let E=YT_MUS._sEls;
  if(!E||!(E.seg&&E.seg.isConnected)){
    const g=id=>typeof $==='function'&&$(id);
    const seg=g('sYtMus'),dyn=g('sYtDyn'),smEl=g('sYtShiaMode'),nx=g('ytSetNext'),og=g('ytOpenGen'),os=g('ytOpenShia'),st=g('ytMusSt'),cf=g('ytCustFac');
    if(!seg&&!dyn&&!smEl&&!nx&&!og&&!os&&!st)return;
    E=YT_MUS._sEls={seg,dyn,smEl,nx,og,os,st,cf,segB:seg?[...seg.querySelectorAll('button')]:null,dynB:dyn?[...dyn.querySelectorAll('button')]:null,smB:smEl?[...smEl.querySelectorAll('button')]:null};}
  const en=ytEnabled()?1:0,dn=ytDynOn()?1:0,mode=YT_MUS.mode||ytMode(),nxDis=!(YT_MUS.want&&(YT_MUS.ready||YT_MUS.standby));
  const ddVal=E.cf?E.cf.value:'';
  const ddFac=(ddVal&&ddVal!=='gen'&&FACTION_YT[ddVal])?ddVal:'';
  const activeFac=(!YT_MUS.calm&&YT_MUS.want)?ytFacCode(YT_MUS.fac):'';
  const modeCode=activeFac||ddFac;
  const modeCfg=modeCode?FACTION_YT[modeCode]:null;
  const cultBtnLbl=modeCfg?modeCfg.cultName:'Cultural / Martial';
  const openCode=ddFac||ytFacCode(YT_MUS.fac)||'IR';
  const openCfg=FACTION_YT[openCode]||FACTION_YT.IR;
  const openFacName=(typeof FACTIONS!=='undefined'&&FACTIONS[openCode]&&FACTIONS[openCode].name)||openCode;
  const P=ytSlotConfig(YT_MUS.kind||'gen')||YT_PLAYLISTS.gen;
  const ogUrl=(ytSlotConfig('gen')||YT_PLAYLISTS.gen).url;
  const osUrl=(ytSlotConfig(openCode.toLowerCase())||openCfg).url;
  const osTxt=openFacName+' playlist';
  const mood=YT_MUS.mood||'menu';
  const moodMap={losing:'Last Stand',siege:'Base Siege',climax:'Climax',push:'Assault',battle:'Combat',skirmish:'Skirmish',tension:'Tension',calm:'Calm'};
  const moodTag=moodMap[mood]||(YT_MUS.phase==='losing'?'Last Stand':(YT_MUS.phase==='combat'&&!YT_MUS.calm?'Combat':'Playing'));
  const stTxt=!en?'Off — built-in score plays everywhere'
    :YT_MUS.standby?(moodTag+' (built-in score) · '+P.label+' ready for combat')
    :YT_MUS.want?(YT_MUS.playing&&YT_MUS.title?moodTag+' ('+P.label+'): '+YT_MUS.title:P.label+' ('+YT_MUS.st+')')
    :/^fallback/.test(YT_MUS.st||'')?(P.label+': '+YT_MUS.st+' · Built-in score playing')
    :'Menus: Main soundtrack · All '+Object.keys(FACTION_YT).length+' factions: unique adaptive battle soundtracks';
  const sig=en+'|'+dn+'|'+mode+'|'+openCode+'|'+cultBtnLbl+'|'+mood+'|'+(nxDis?1:0)+'|'+ogUrl+'|'+osUrl+'|'+osTxt+'|'+stTxt;
  if(YT_MUS._setSig===sig)return;YT_MUS._setSig=sig;
  if(E.segB)for(let i=0;i<E.segB.length;i++){const b=E.segB[i],on=+b.dataset.v===en;if(b.classList.contains('on')!==on)b.classList.toggle('on',on);}
  if(E.dynB)for(let i=0;i<E.dynB.length;i++){const b=E.dynB[i],on=+b.dataset.v===dn;if(b.classList.contains('on')!==on)b.classList.toggle('on',on);}
  if(E.smB)for(let i=0;i<E.smB.length;i++){
    const b=E.smB[i],bv=b.dataset.v,on=bv===mode||(bv==='cult'&&mode==='latmiya');
    if(b.classList.contains('on')!==on)b.classList.toggle('on',on);
    if(bv==='cult'&&b.textContent!==cultBtnLbl)b.textContent=cultBtnLbl;}
  if(E.nx&&E.nx.disabled!==nxDis)E.nx.disabled=nxDis;
  if(E.og&&E.og.getAttribute('href')!==ogUrl)E.og.href=ogUrl;
  if(E.os){
    if(E.os.getAttribute('href')!==osUrl)E.os.href=osUrl;
    if(E.os.textContent!==osTxt)E.os.textContent=osTxt;}
  if(E.st&&E.st.textContent!==stTxt)E.st.textContent=stTxt;}

(function ytSettingsUI(){
  try{
    const myN=typeof $==='function'&&$('myN');if(!myN||document.getElementById('ytMusRow'))return;
    const facOpts=['<option value="gen">Menu / Main soundtrack</option>'];
    const facCodes=(typeof PLAYABLE!=='undefined'&&Array.isArray(PLAYABLE))?PLAYABLE.filter(c=>FACTION_YT[c]):Object.keys(FACTION_YT);
    for(const c of facCodes){
      const nm=(typeof FACTIONS!=='undefined'&&FACTIONS[c]&&FACTIONS[c].name)||c;
      facOpts.push('<option value="'+c+'">'+nm+' ('+c+')</option>');
    }
    const w=document.createElement('div');w.id='ytMusRow';
    w.innerHTML='<div class="label">YouTube music playlists</div>'+
      '<div class="seg" id="sYtMus"><button type="button" data-v="1">On</button><button type="button" data-v="0">Off</button></div>'+
      '<div class="seg" id="sYtDyn" style="margin-top:6px"><button type="button" data-v="1">Match action</button><button type="button" data-v="0">Always YouTube</button></div>'+
      '<div class="seg" id="sYtShiaMode" style="margin-top:6px"><button type="button" data-v="mix">Mix</button><button type="button" data-v="orch">Orchestral</button><button type="button" data-v="cult">Cultural / Martial</button></div>'+
      '<div class="myrow" style="margin-top:6px"><button type="button" id="ytSetNext" class="btn2">Next track</button>'+
      '<a id="ytOpenGen" class="btn2" href="'+YT_PLAYLISTS.gen.url+'" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Menu playlist</a>'+
      '<a id="ytOpenShia" class="btn2" href="'+YT_PLAYLISTS.ir.url+'" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Iran playlist</a></div>'+
      '<details id="ytCustomBox"><summary>Custom Calm / Combat / Last Stand YouTube links</summary>'+
      '<div id="ytCustGrid">'+
      '<label>Faction / Slot<select id="ytCustFac">'+facOpts.join('')+'</select></label>'+
      '<label>Calm (optional — blank uses built-in calm)<input id="ytInCalm" type="text" placeholder="Built-in calm score (default)"></label>'+
      '<label id="ytCombLbl">Combat<input id="ytInComb" type="text" placeholder=""></label>'+
      '<label id="ytSadLbl">Last Stand<input id="ytInSad" type="text" placeholder=""></label>'+
      '</div><div class="myrow"><button type="button" id="ytCustApply" class="btn2">Apply links</button>'+
      '<button type="button" id="ytCustReset" class="btn2">Reset defaults</button></div>'+
      '<div class="sv" id="ytCustMsg" style="margin-top:4px;opacity:.85"></div></details>'+
      '<div class="sv" id="ytMusSt" style="margin:4px 0 6px;opacity:.8"></div>';
    myN.insertAdjacentElement('afterend',w);
    const cf=document.getElementById('ytCustFac');
    const inCalm=document.getElementById('ytInCalm');
    const inComb=document.getElementById('ytInComb');
    const inSad=document.getElementById('ytInSad');
    const combLbl=document.getElementById('ytCombLbl');
    const sadLbl=document.getElementById('ytSadLbl');
    const msg=document.getElementById('ytCustMsg');
    if(cf){
      const initFac=ytFacCode(YT_MUS.fac)||(typeof setup!=='undefined'&&setup&&ytFacCode(setup.p))||'IR';
      cf.value=FACTION_YT[initFac]?initFac:'gen';
    }
    const syncInputs=()=>{
      const sel=(cf&&cf.value)||'gen';
      if(sel==='gen'){
        if(combLbl&&combLbl.firstChild)combLbl.firstChild.textContent='Menu / Main Combat';
        if(sadLbl)sadLbl.hidden=true;
        if(inCalm){inCalm.placeholder='Built-in calm score (default)';inCalm.value=ytCustomUrl('gen','calm');}
        if(inComb){inComb.placeholder='Default: RDGUDgc5_MJj0';inComb.value=ytCustomUrl('gen','combat');}
        if(inSad)inSad.value='';
      }else{
        const cfg=FACTION_YT[sel];
        const nm=(typeof FACTIONS!=='undefined'&&FACTIONS[sel]&&FACTIONS[sel].name)||sel;
        if(combLbl&&combLbl.firstChild)combLbl.firstChild.textContent=nm+' Combat';
        if(sadLbl){sadLbl.hidden=false;if(sadLbl.firstChild)sadLbl.firstChild.textContent=nm+' Last Stand';}
        if(inCalm){inCalm.placeholder='Built-in calm score (default)';inCalm.value=ytCustomUrl(sel,'calm');}
        if(inComb){
          inComb.placeholder=cfg?('Default: '+cfg.epic.length+' tracks ('+cfg.orch.length+' orchestral + '+cfg.cult.length+' '+cfg.cultName+')'):'';
          inComb.value=ytCustomUrl(sel,'combat');}
        if(inSad){
          inSad.placeholder=cfg?('Default: '+cfg.stand.length+' Last Stand tracks'):'';
          inSad.value=ytCustomUrl(sel,'sad');}
      }
      ytSetUI();};
    if(cf)cf.onchange=()=>{if(msg)msg.textContent='';syncInputs();};
    syncInputs();
    const restartCurrent=()=>{
      YT_MUS.failKind={};YT_MUS.lastG=null;
      if(typeof G!=='undefined'&&G&&!G.over&&G.teams&&G.teams[ME]){
        if(typeof initAudio==='function')initAudio();
        if(typeof startMusic==='function')startMusic(G.teams[ME].fac);
      }else if(typeof onMenu==='function'&&onMenu()){
        if(typeof initAudio==='function')initAudio();
        if(ytEnabled()){if(typeof menuMusic==='function')menuMusic();}
        else{if(typeof stHalt==='function')stHalt();ytStop();if(typeof stGo==='function'&&typeof myMode==='function'&&myMode()!=='mine')stGo((typeof setup!=='undefined'&&setup.p)||'US',true);}}};
    const seg=document.getElementById('sYtMus');
    if(seg)for(const b of seg.querySelectorAll('button')){
      b.onclick=()=>{
        const on=+b.dataset.v;
        SET.ytMus=on;SET.shiaYt=on;if(typeof saveSet==='function')saveSet();
        if(on&&YT_MUS.api==='fail')YT_MUS.api='idle';
        if(!on){if(typeof stHalt==='function')stHalt();ytStop();}
        restartCurrent();ytSetUI();};}
    const dyn=document.getElementById('sYtDyn');
    if(dyn)for(const b of dyn.querySelectorAll('button')){
      b.onclick=()=>{
        SET.ytDyn=+b.dataset.v;if(typeof saveSet==='function')saveSet();
        clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;YT_MUS.fadingOut=false;YT_MUS.xfade=false;YT_MUS.fade=1;YT_MUS.manualCombat=false;
        restartCurrent();ytSetUI();};}
    const smEl=document.getElementById('sYtShiaMode');
    if(smEl)for(const b of smEl.querySelectorAll('button')){
      b.onclick=()=>{ytCycleMode(b.dataset.v);};}
    const ap=document.getElementById('ytCustApply'),rs=document.getElementById('ytCustReset');
    if(ap)ap.onclick=()=>{
      const sel=(cf&&cf.value)||'gen';
      const calm=(inCalm?.value||'').trim();
      const comb=(inComb?.value||'').trim();
      const sad=sel==='gen'?'':(inSad?.value||'').trim();
      for(const raw of [calm,comb,sad]){
        if(raw&&!ytParseUrl(raw)){if(msg)msg.textContent='Enter a valid YouTube playlist or video link/ID.';return;}}
      if(sel==='gen'){
        SET.ytGenCalm=calm;SET.ytGenCombat=comb;
      }else{
        if(!SET.ytCustom||typeof SET.ytCustom!=='object')SET.ytCustom={};
        if(calm||comb||sad)SET.ytCustom[sel]={calm,combat:comb,sad};
        else delete SET.ytCustom[sel];
        if(isShiaMusicFac(sel)){SET.ytShiaCalm='';SET.ytShiaCombat='';SET.ytShiaSad='';}
      }
      if(typeof saveSet==='function')saveSet();
      if(msg)msg.textContent='Saved custom links.';
      restartCurrent();ytSetUI();};
    if(rs)rs.onclick=()=>{
      SET.ytCustom={};SET.ytShiaCalm='';SET.ytShiaCombat='';SET.ytShiaSad='';SET.ytGenCalm='';SET.ytGenCombat='';
      if(typeof saveSet==='function')saveSet();
      syncInputs();if(msg)msg.textContent='Restored default playlists.';
      restartCurrent();ytSetUI();};
    const nx=document.getElementById('ytSetNext');if(nx)nx.onclick=()=>ytNext();
    ytSetUI();
  }catch(e){}})();

if(typeof myUI==='function'){
  const _myUI0=myUI;
  myUI=function(){const r=_myUI0.apply(this,arguments);try{ytSetUI();}catch(e){}return r;};}
if(typeof sndStatus==='function'){
  const _snd0=sndStatus;
  sndStatus=function(){const s=_snd0.apply(this,arguments);return(YT_MUS.want||YT_MUS.st!=='idle')?s+' · YouTube ('+(ytSlotConfig(YT_MUS.kind||'gen')||YT_PLAYLISTS.gen).label+'): '+YT_MUS.st:s;};}
