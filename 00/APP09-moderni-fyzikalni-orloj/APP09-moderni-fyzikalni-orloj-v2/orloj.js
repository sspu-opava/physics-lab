
    (function () {
      "use strict";

      const DEG = Math.PI / 180;
      const RAD = 180 / Math.PI;
      const OBLIQUITY = 23.43928;
      const C_LIGHT = 299792458;

      const WORLD_CITIES = [
        { id: "opava", name: "Opava", country: "Česko", lat: 49.94, lon: 17.90, tz: "Europe/Prague", utcOff: 1 },
        { id: "tromso", name: "Tromsø", country: "Norsko", lat: 69.65, lon: 18.96, tz: "Europe/Oslo", utcOff: 1 },
        { id: "kathmandu", name: "Káthmándú", country: "Nepál", lat: 27.72, lon: 85.32, tz: "Asia/Kathmandu", utcOff: 5.75 },
        { id: "kiritimati", name: "Kiritimati", country: "Kiribati", lat: 1.87, lon: -157.4, tz: "Pacific/Kiritimati", utcOff: 14 },
        { id: "praha", name: "Praha", country: "Česko", lat: 50.08, lon: 14.44, tz: "Europe/Prague", utcOff: 1 },
        { id: "london", name: "Londýn", country: "Velká Británie", lat: 51.51, lon: -0.13, tz: "Europe/London", utcOff: 0 },
        { id: "newyork", name: "New York", country: "USA", lat: 40.71, lon: -74.01, tz: "America/New_York", utcOff: -5 },
        { id: "tokyo", name: "Tokio", country: "Japonsko", lat: 35.68, lon: 139.69, tz: "Asia/Tokyo", utcOff: 9 },
        { id: "sydney", name: "Sydney", country: "Austrálie", lat: -33.87, lon: 151.21, tz: "Australia/Sydney", utcOff: 11 },
        { id: "cairo", name: "Káhira", country: "Egypt", lat: 30.04, lon: 31.24, tz: "Africa/Cairo", utcOff: 2 },
        { id: "rio", name: "Rio de Janeiro", country: "Brazílie", lat: -22.91, lon: -43.17, tz: "America/Sao_Paulo", utcOff: -3 },
        { id: "reykjavik", name: "Reykjavík", country: "Island", lat: 64.15, lon: -21.94, tz: "Atlantic/Reykjavik", utcOff: 0 },
        { id: "delhi", name: "Nové Dillí", country: "Indie", lat: 28.61, lon: 77.21, tz: "Asia/Kolkata", utcOff: 5.5 },
        { id: "anchorage", name: "Anchorage", country: "Aljaška (USA)", lat: 61.22, lon: -149.90, tz: "America/Anchorage", utcOff: -9 }
      ];

      // Detailní realistické obrysy pevnin a hlavních ostrovů [lon, lat]
      const CONTINENTS = [
        // 1. Severní a Střední Amerika (Aljaška, Kanada, Hudsonův záliv, USA, Florida, Baja California, Mexiko, Panama)
        [
          [-168, 65], [-162, 70], [-152, 71], [-140, 70], [-128, 70], [-115, 69], [-98, 71],
          [-84, 70], [-81, 64], [-92, 62], [-94, 56], [-82, 53], [-79, 61], [-76, 62],
          [-64, 60], [-56, 53], [-61, 47], [-67, 45], [-71, 41], [-75, 39], [-76, 35],
          [-81, 31], [-80, 25], [-82, 25], [-83, 29], [-89, 29], [-95, 29], [-97, 26],
          [-97, 20], [-92, 18], [-87, 21], [-88, 18], [-83, 15], [-84, 10], [-78, 8],
          [-80, 9], [-85, 11], [-92, 15], [-99, 17], [-105, 20], [-109, 25], [-113, 30],
          [-111, 24], [-115, 28], [-118, 34], [-122, 38], [-124, 43], [-124, 49], [-131, 55],
          [-138, 59], [-148, 61], [-152, 58], [-161, 55], [-165, 60]
        ],
        // Baffinův ostrov a arktické ostrovy
        [[-86, 73], [-75, 73], [-64, 66], [-66, 62], [-73, 64], [-79, 69], [-86, 70]],
        [[-116, 75], [-96, 76], [-94, 72], [-112, 71]],
        // Kuba a Hispaniola
        [[-85, 22], [-79, 23], [-74, 20], [-78, 20], [-83, 21]],
        [[-74, 19], [-69, 19], [-69, 18], [-74, 18]],
        // 2. Jižní Amerika
        [
          [-78, 9], [-75, 11], [-71, 12], [-62, 10], [-52, 4], [-48, -1], [-41, -3],
          [-35, -6], [-35, -10], [-39, -15], [-41, -22], [-48, -26], [-53, -33], [-58, -36],
          [-62, -40], [-66, -45], [-68, -52], [-66, -55], [-72, -54], [-75, -48], [-73, -40],
          [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 1], [-78, 6]
        ],
        // 3. Evropa (Pyrenejský poloostrov, Francie, Itálie, Balkán, Řecko, Skandinávie, Pobaltí)
        [
          [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [6, 53], [9, 54], [8, 57],
          [11, 57], [12, 54], [15, 54], [19, 55], [24, 57], [24, 60], [28, 60], [21, 61],
          [21, 64], [25, 65], [20, 63], [17, 59], [14, 56], [12, 56], [11, 59], [8, 58],
          [5, 60], [7, 63], [14, 68], [20, 70], [28, 71], [32, 69], [40, 66], [44, 67],
          [55, 69], [60, 68], [58, 52], [48, 46], [40, 44], [38, 46], [33, 46], [29, 45],
          [28, 41], [26, 40], [23, 38], [22, 36], [20, 39], [19, 42], [14, 45], [13, 44],
          [16, 41], [18, 40], [16, 38], [13, 41], [10, 44], [7, 43], [3, 42], [0, 39],
          [-5, 36]
        ],
        // Velká Británie, Irsko, Island, Sicílie, Sardinie
        [[-5, 50], [-5, 55], [-3, 58], [-1, 57], [1, 53], [1, 51], [-2, 50]],
        [[-10, 52], [-10, 55], [-6, 55], [-6, 52]],
        [[-24, 64], [-22, 66], [-14, 66], [-15, 64]],
        [[12, 38], [15, 38], [15, 37], [13, 37]],
        [[8, 39], [9, 41], [10, 41], [9, 39]],
        // 4. Afrika (včetně Afrického rohu a Sinajského poloostrova)
        [
          [-17, 15], [-16, 21], [-13, 27], [-9, 32], [-6, 36], [3, 37], [10, 37],
          [11, 33], [16, 32], [20, 33], [25, 31], [32, 31], [34, 28], [38, 21],
          [43, 12], [51, 12], [49, 5], [41, -2], [40, -10], [35, -18], [35, -24],
          [31, -30], [26, -34], [18, -34], [17, -29], [14, -22], [12, -16], [12, -6],
          [9, 0], [9, 4], [4, 4], [-3, 5], [-8, 4], [-13, 9]
        ],
        // Madagaskar
        [[44, -25], [44, -16], [49, -12], [50, -16], [47, -25]],
        // 5. Asie (Malá Asie, Arabský poloostrov, Indie, Indočína, Čína, Korea, Sibiř, Kamčatka)
        [
          [26, 40], [35, 42], [41, 41], [49, 40], [53, 37], [51, 45], [58, 52],
          [60, 68], [72, 72], [85, 74], [104, 77], [120, 73], [140, 72], [160, 70],
          [178, 66], [168, 60], [162, 56], [156, 51], [160, 60], [142, 59], [137, 54],
          [135, 44], [129, 41], [129, 35], [126, 35], [126, 39], [122, 40], [118, 39],
          [122, 37], [120, 35], [122, 31], [120, 26], [114, 22], [108, 21], [109, 13],
          [105, 9], [102, 13], [100, 13], [103, 2], [101, 3], [98, 8], [97, 16],
          [92, 21], [88, 22], [85, 19], [80, 13], [77, 8], [74, 15], [72, 21],
          [68, 24], [62, 25], [56, 27], [51, 29], [48, 30], [50, 26], [55, 24],
          [59, 22], [54, 17], [44, 13], [41, 17], [37, 24], [35, 29], [35, 33],
          [36, 36], [31, 36], [27, 37]
        ],
        // Srí Lanka, Japonsko, Tchaj-wan, Filipíny, Indonésie
        [[80, 9], [82, 8], [81, 6], [80, 7]],
        [[131, 33], [136, 34], [140, 36], [141, 41], [139, 40], [136, 36], [131, 34]],
        [[140, 42], [145, 43], [144, 45], [141, 45]],
        [[120, 22], [122, 25], [121, 25], [120, 23]],
        [[120, 18], [122, 18], [125, 12], [126, 7], [122, 7], [121, 14]],
        [[96, 5], [100, 1], [105, -5], [103, -5], [98, 1]],
        [[106, -6], [114, -7], [114, -8], [106, -7]],
        [[109, 1], [115, 5], [118, 1], [116, -3], [111, -3]],
        [[119, -5], [122, -4], [124, 1], [120, 1], [119, -2]],
        [[132, -1], [141, -3], [148, -9], [142, -9], [135, -4]],
        // 6. Austrálie, Tasmánie a Nový Zéland
        [
          [114, -22], [122, -17], [127, -14], [131, -12], [136, -12], [136, -15],
          [141, -17], [142, -11], [145, -15], [150, -22], [153, -28], [150, -37],
          [145, -38], [139, -35], [135, -34], [131, -32], [124, -34], [116, -35],
          [114, -28]
        ],
        [[145, -41], [148, -41], [147, -43], [145, -43]],
        [[173, -35], [178, -38], [175, -41], [174, -39]],
        [[172, -41], [174, -42], [170, -46], [167, -45]],
        // 7. Grónsko
        [
          [-44, 60], [-51, 64], [-54, 70], [-60, 75], [-68, 77], [-55, 82],
          [-32, 83], [-20, 81], [-18, 76], [-23, 70], [-36, 65]
        ],
        // 8. Antarktida
        [
          [-180, -76], [-150, -75], [-120, -74], [-90, -72], [-65, -64], [-58, -64],
          [-60, -74], [-35, -77], [-10, -71], [20, -70], [50, -67], [80, -67],
          [110, -66], [140, -67], [168, -71], [170, -78], [180, -78], [180, -89], [-180, -89]
        ]
      ];

      // Velká noční města pro svit na noční straně glóbu [lon, lat]
      const NIGHT_LIGHTS = [
        [14.4, 50.1], [-0.1, 51.5], [2.3, 48.9], [37.6, 55.8], [31.2, 30.0],
        [-74.0, 40.7], [-87.6, 41.9], [-118.2, 34.1], [-46.6, -23.5], [-58.4, -34.6],
        [77.2, 28.6], [72.8, 19.1], [116.4, 39.9], [121.5, 31.2], [139.7, 35.7], [151.2, -33.9]
      ];

      const CZECH_WEEKDAYS = ["neděle", "pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota"];
      const CZECH_MONTHS_GEN = [
        "ledna", "února", "března", "dubna", "května", "června",
        "července", "srpna", "září", "října", "listopadu", "prosince"
      ];
      const ZODIAC = [
        "Beran ♈", "Býk ♉", "Blíženci ♊", "Rak ♋", "Lev ♌", "Panna ♍",
        "Váhy ♎", "Štír ♏", "Střelec ♐", "Kozoroh ♑", "Vodnář ♒", "Ryby ♓"
      ];

      // Stav aplikace
      const state = {
        simTimeMs: Date.now(),
        speed: 1,
        paused: true,
        live: false,
        autoRotate: false,
        showAnalogHands: true,

        // Aktuálně vybraná lokalita na Zemi
        selectedLat: 50.08,
        selectedLon: 14.44,
        selectedName: "Praha (Česko)",
        selectedTz: "Europe/Prague",
        selectedUtcOff: 1,

        // Orientace glóbu (otáčení výhradně kolem vlastní zemské osy viewLonDeg)
        viewLonDeg: 14.44,
        viewLatDeg: 32.0,
        targetViewLon: null,

        // Tažení glóbu
        isDragging: false,
        dragStartX: 0,
        dragStartY: 0,
        dragMoved: false,

        activeCal: "gregorian",
      };

      const pad2 = (n) => String(Math.floor(Math.abs(n))).padStart(2, "0");

      const mod = (x,n) => ((x%n)+n)%n;
      function utcDate(y,m,d,h=0,mi=0,s=0){const t=new Date(0);t.setUTCFullYear(y,m-1,d);t.setUTCHours(h,mi,s,0);return t;}
      function validDate(y,m,d,h=0,mi=0){return [y,m,d,h,mi].every(Number.isInteger)&&y>=-5000&&y<=5000&&m>=1&&m<=12&&d>=1&&d<=31&&h>=0&&h<24&&mi>=0&&mi<60&&utcDate(y,m,d,h,mi).getUTCMonth()===m-1&&utcDate(y,m,d,h,mi).getUTCDate()===d;}
      function calendarShift(date,months){const n=date.getUTCFullYear()*12+date.getUTCMonth()+months,y=Math.floor(n/12),m=mod(n,12)+1;const last=utcDate(y,m+1,0).getUTCDate();return utcDate(y,m,Math.min(date.getUTCDate(),last),date.getUTCHours(),date.getUTCMinutes(),date.getUTCSeconds());}
      function horizonCos(lat,decl,alt){const a=Math.sin(lat*DEG)*Math.sin(decl*DEG),b=Math.cos(lat*DEG)*Math.cos(decl*DEG);return Math.abs(b)<1e-12?(a>Math.sin(alt*DEG)?-2:2):(Math.sin(alt*DEG)-a)/b;}
      function hoursAbove(lat,decl,alt=0){const v=horizonCos(lat,decl,alt);return v<=-1?24:v>=1?0:2*Math.acos(v)*RAD/15;}
      function offsetLabel(n){const mins=Math.round(Math.abs(n)*60);return 'UTC'+(n<0?'−':'+')+pad2(Math.floor(mins/60))+':'+pad2(mins%60);}
      function clockHours(h){const m=mod(Math.round(h*60),1440);return pad2(Math.floor(m/60))+':'+pad2(m%60);}
      function duration(h){const m=Math.round(h*60);return Math.floor(m/60)+' h '+pad2(m%60)+' min';}
      const dtCache=new Map();
      function localJdn(local){return Math.floor(getJulianDate(utcDate(local.year,local.month,local.day))+0.5);}
      function formatYearCz(y) {
        if (y <= 0) return `${1 - y} př. n. l.`;
        return `${y}`;
      }

      /* =======================================================================
         1. ASTRONOMICKÉ VÝPOČTY (SLUNCE, MĚSÍC, HVĚZDNÝ ČAS, SVĚTELNÝ DEN)
         ======================================================================= */
      function getJulianDate(dateObj) {
        return dateObj.getTime() / 86400000 + 2440587.5;
      }

      function getGMSTHours(jd) {
        const d = jd - 2451545.0;
        return ((18.697374558 + 24.06570982441908 * d) % 24 + 24) % 24;
      }

      function getSunCoordinates(jd) {
        const d = jd - 2451545.0;
        const g = ((357.529 + 0.98560028 * d) % 360 + 360) % 360;
        const q = ((280.459 + 0.98564736 * d) % 360 + 360) % 360;
        const gRad = g * DEG;
        const lonDeg = ((q + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad)) % 360 + 360) % 360;
        const distAu = 1.00014 - 0.01671 * Math.cos(gRad) - 0.00014 * Math.cos(2 * gRad);

        const declRad = Math.asin(Math.sin(OBLIQUITY * DEG) * Math.sin(lonDeg * DEG));
        const declDeg = declRad * RAD;
        const ra = Math.atan2(Math.cos(OBLIQUITY * DEG) * Math.sin(lonDeg * DEG), Math.cos(lonDeg * DEG)) * RAD;
        const eotMin = 4 * (((q - ra + 540) % 360) - 180);
        return { lonDeg, distAu, declDeg, declRad, eotMin };
      }

      function getSubsolarLonDeg(dateObj, eotMin) {
        const utcHours =
          dateObj.getUTCHours() +
          dateObj.getUTCMinutes() / 60 +
          dateObj.getUTCSeconds() / 3600 +
          eotMin / 60;
        const lon = (12 - utcHours) * 15;
        return ((lon + 540) % 360) - 180;
      }

      function getSolarElevationAndDaylight(latDeg, lonDeg, dateObj, sun) {
        const subLon = getSubsolarLonDeg(dateObj, sun.eotMin);
        const hourAngleDeg = ((lonDeg - subLon + 540) % 360) - 180;
        const haRad = hourAngleDeg * DEG;
        const latRad = latDeg * DEG;

        const sinAlt =
          Math.sin(latRad) * Math.sin(sun.declRad) +
          Math.cos(latRad) * Math.cos(sun.declRad) * Math.cos(haRad);
        const elevationDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD;
        const noonElevDeg = 90 - Math.abs(latDeg - sun.declDeg);

        const cosH0 = horizonCos(latDeg, sun.declDeg, 0);
        let dayHours = 12;
        if (cosH0 <= -1) dayHours = 24;
        else if (cosH0 >= 1) dayHours = 0;
        else dayHours = (2 * Math.acos(cosH0) * RAD) / 15;

        const nightHours = 24 - dayHours;
        const utcHours =
          dateObj.getUTCHours() +
          dateObj.getUTCMinutes() / 60 +
          dateObj.getUTCSeconds() / 3600;
        const trueSolarHours = ((utcHours + lonDeg / 15 + sun.eotMin / 60) % 24 + 24) % 24;

        return { elevationDeg, noonElevDeg, dayHours, nightHours, trueSolarHours, subLon };
      }

      function getMoonInfo(jd) {
        const synodic = 29.530588853;
        const age = (((jd - 2451550.26) % synodic) + synodic) % synodic;
        const phaseAngle = (age / synodic) * 2 * Math.PI;
        const illum = 0.5 * (1 - Math.cos(phaseAngle));

        let name = "Dorůstající srpek";
        if (age < 1.1 || age > synodic - 1.1) name = "Okolí novu";
        else if (age < 6.4) name = "Dorůstající srpek";
        else if (age < 8.4) name = "Okolí první čtvrti";
        else if (age < 13.8) name = "Dorůstající vypouklý Měsíc";
        else if (age < 15.8) name = "Okolí úplňku";
        else if (age < 21.1) name = "Couvající vypouklý Měsíc";
        else if (age < 23.1) name = "Okolí poslední čtvrti";
        else name = "Couvající srpek";

        const fullMoonAge = synodic / 2;
        const daysToFull = age <= fullMoonAge ? fullMoonAge - age : synodic - age + fullMoonAge;
        return { age, phaseAngle, illum, name, daysToFull, synodic };
      }

      /* =======================================================================
         2. VÝPOČTY CIVILIZAČNÍCH A HISTORICKÝCH KALENDÁŘŮ
         ======================================================================= */
      function getLocalPartsForOffset(dateObj, utcOffsetHours, tzName) {
        const y=dateObj.getUTCFullYear();
        if(tzName && y>=1970 && y<=2100){try{
          if(!dtCache.has(tzName))dtCache.set(tzName,new Intl.DateTimeFormat('en-GB',{timeZone:tzName,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}));
          const p=Object.fromEntries(dtCache.get(tzName).formatToParts(dateObj).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
          const local=utcDate(p.year,p.month,p.day,p.hour,p.minute,p.second);
          return {...p,weekday:local.getUTCDay(),offset:(local.getTime()-Math.floor(dateObj.getTime()/1000)*1000)/3600000,estimated:false};
        }catch(e){}}
        const t=new Date(dateObj.getTime()+utcOffsetHours*3600000);
        return {year:t.getUTCFullYear(),month:t.getUTCMonth()+1,day:t.getUTCDate(),hour:t.getUTCHours(),minute:t.getUTCMinutes(),second:t.getUTCSeconds(),weekday:t.getUTCDay(),offset:utcOffsetHours,estimated:true};
      }

      function jdnToJulian(jdn) {
        const j = jdn + 1402;
        const k = Math.floor((j - 1) / 1461);
        const l = j - 1461 * k;
        const n = Math.floor((l - 1) / 365) - Math.floor(l / 1461);
        const i = l - 365 * n + 30;
        const m = Math.floor((80 * i) / 2447);
        const day = i - Math.floor((2447 * m) / 80);
        const mm = Math.floor(m / 11);
        const month = m + 2 - 12 * mm;
        const year = 4 * k + n + mm - 4716;
        return { year, month, day };
      }



      function formatIntlCalendar(local, calendarCode) {
        if(local.year<1900||local.year>2100)return 'Mimo rozsah převodu (1900–2100)';
        try { const f=new Intl.DateTimeFormat('cs-CZ',{calendar:calendarCode,timeZone:'UTC',year:'numeric',month:'long',day:'numeric'});if(f.resolvedOptions().calendar!==calendarCode)return 'Kalendář není podporován';return f.format(utcDate(local.year,local.month,local.day,12)); }catch(e){return 'Kalendář není podporován';}
      }



      function getMayanCalendarInfo(jdn) {
        if(jdn<584283)return {longCount:"Před epochou GMT",tzolkin:"—",haab:"—"};
        const kinTotal = jdn - 584283;
        const baktun = Math.floor(kinTotal / 144000);
        let rem = kinTotal % 144000;
        const katun = Math.floor(rem / 7200);
        rem %= 7200;
        const tun = Math.floor(rem / 360);
        rem %= 360;
        const uinal = Math.floor(rem / 20);
        const kin = rem % 20;

        const tzolkinNames = [
          "Imix'", "Ik'", "Ak'b'al", "K'an", "Chikchan", "Kimi", "Manik'", "Lamat",
          "Muluk", "Ok", "Chuwen", "Eb'", "B'en", "Ix", "Men", "K'ib'", "Kab'an",
          "Etz'nab'", "Kawak", "Ajaw"
        ];
        const haabMonths = [
          "Pop", "Wo'", "Sip", "Sotz'", "Sek", "Xul", "Yaxk'in", "Mol", "Ch'en",
          "Yax", "Sak'", "Keh", "Mak", "K'ank'in", "Muwan", "Pax", "K'ayab'", "Kumk'u", "Wayeb'"
        ];
        const tNum = ((kinTotal + 3) % 13) + 1;
        const tName = tzolkinNames[(((kinTotal + 19) % 20) + 20) % 20];
        const hPos = (((kinTotal + 348) % 365) + 365) % 365;
        const hMonth = haabMonths[Math.min(18, Math.floor(hPos / 20))];
        const hDay = hPos % 20;

        return {
          longCount: `${baktun}.${katun}.${tun}.${uinal}.${kin}`,
          tzolkin: `${tNum} ${tName}`,
          haab: `${hDay} ${hMonth}`,
        };
      }

      function getFrenchRepublicanInfo(jdn) {
        const start=Math.floor(getJulianDate(utcDate(1792,9,22))+.5); const end=Math.floor(getJulianDate(utcDate(1806,1,1))+.5);
        if(jdn<start||jdn>=end)return 'Mimo období 22. 9. 1792 – 31. 12. 1805';
        const months=['Vendémiaire','Brumaire','Frimaire','Nivôse','Pluviôse','Ventôse','Germinal','Floréal','Prairial','Messidor','Thermidor','Fructidor'];
        let d=jdn-start,y=1;while(d>=365+([3,7,11].includes(y)?1:0)){d-=365+([3,7,11].includes(y)?1:0);y++;}
        return d<360?`${d%30+1}. ${months[Math.floor(d/30)]}, rok ${y}`:`${d-359}. doplňkový den, rok ${y}`;
      }

      /* =======================================================================
         3. INTERAKTIVNÍ 3D GLÓBUS (OSA 23,44°) + CIFERNÍK + ANALOGOVÉ RUČIČKY
         ======================================================================= */
      const canvas = document.getElementById("orlojCanvas");
      const ctx = canvas.getContext("2d");
      const stage = document.getElementById("canvasStage");
      const tooltip = document.getElementById("orlojTooltip");

      let globeGeom = { cx: 0, cy: 0, rGlobe: 100, rSolarIn: 120, rZodiacIn: 140, rDialOut: 160 };
      let projectedCities = [];

      function resizeMainCanvas() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(rect.width * dpr));
        canvas.height = Math.max(1, Math.round(rect.height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      
      resizeMainCanvas();

      function projectSpherePoint(latDeg, lonDeg, viewLatDeg, viewLonDeg, tiltDeg, cx, cy, rGlobe) {
        const lat = latDeg * DEG;
        const dLon = (lonDeg - viewLonDeg) * DEG;
        const vLat = viewLatDeg * DEG;
        const tilt = tiltDeg * DEG;

        const x0 = Math.cos(lat) * Math.sin(dLon);
        const y0 = Math.sin(lat);
        const z0 = Math.cos(lat) * Math.cos(dLon);

        const y1 = y0 * Math.cos(vLat) - z0 * Math.sin(vLat);
        const z1 = y0 * Math.sin(vLat) + z0 * Math.cos(vLat);

        const x2 = x0 * Math.cos(tilt) + y1 * Math.sin(tilt);
        const y2 = -x0 * Math.sin(tilt) + y1 * Math.cos(tilt);

        return {
          x: cx + x2 * rGlobe,
          y: cy - y2 * rGlobe,
          z: z1,
          visible: z1 >= 0,
        };
      }

      function unprojectScreenToLatLon(px, py, viewLatDeg, viewLonDeg, tiltDeg, cx, cy, rGlobe) {
        const dx = (px - cx) / rGlobe;
        const dy = -(py - cy) / rGlobe;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1.0) return null;

        const z1 = Math.sqrt(Math.max(0, 1 - r2));
        const tilt = tiltDeg * DEG;
        const vLat = viewLatDeg * DEG;

        const x0 = dx * Math.cos(tilt) - dy * Math.sin(tilt);
        const y1 = dx * Math.sin(tilt) + dy * Math.cos(tilt);

        const y0 = y1 * Math.cos(vLat) + z1 * Math.sin(vLat);
        const z0 = -y1 * Math.sin(vLat) + z1 * Math.cos(vLat);

        const latDeg = Math.asin(Math.max(-1, Math.min(1, y0))) * RAD;
        const dLonDeg = Math.atan2(x0, z0) * RAD;
        const lonDeg = ((viewLonDeg + dLonDeg + 540) % 360) - 180;
        return { latDeg, lonDeg };
      }

      // Plynulý ořez uzavřeného polygonu kontinentu na horizontu koule (z >= 0)
      function drawClippedContinentPolygon(pts3D, cx, cy, rGlobe) {
        const clipped = [];
        const n = pts3D.length;
        for (let i = 0; i < n; i++) {
          const cur = pts3D[i];
          const next = pts3D[(i + 1) % n];

          if (cur.z >= 0) {
            clipped.push({ x2: cur.x2, y2: cur.y2, onHorizon: false });
          }

          if ((cur.z >= 0 && next.z < 0) || (cur.z < 0 && next.z >= 0)) {
            const t = cur.z / (cur.z - next.z);
            let ix = cur.x2 + t * (next.x2 - cur.x2);
            let iy = cur.y2 + t * (next.y2 - cur.y2);
            const len = Math.hypot(ix, iy) || 1;
            ix /= len;
            iy /= len;
            clipped.push({ x2: ix, y2: iy, onHorizon: true });
          }
        }

        if (clipped.length < 3) return;

        ctx.beginPath();
        for (let i = 0; i < clipped.length; i++) {
          const pt = clipped[i];
          const px = cx + pt.x2 * rGlobe;
          const py = cy - pt.y2 * rGlobe;
          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            const prev = clipped[i - 1];
            if (prev.onHorizon && pt.onHorizon) {
              const a1 = Math.atan2(-prev.y2, prev.x2);
              const a2 = Math.atan2(-pt.y2, pt.x2);
              let diff = a2 - a1;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              ctx.arc(cx, cy, rGlobe, a1, a2, diff < 0);
            } else {
              ctx.lineTo(px, py);
            }
          }
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(16, 185, 129, 0.42)";
        ctx.fill();
        ctx.strokeStyle = "rgba(110, 231, 183, 0.8)";
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }

      function renderHorologium(nowDate, sun, solarInfo, moon) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.width / dpr;
        const h = canvas.height / dpr;
        const cx = w / 2;
        const cy = h / 2;
        const R = Math.min(cx, cy) * 0.94;

        ctx.clearRect(0, 0, w, h);

        const rOuter = R;
        const rSolarIn = R * 0.85;
        const rZodiacIn = R * 0.73;
        const rLunarIn = R * 0.64;
        const rGlobe = R * 0.61;

        globeGeom = { cx, cy, rGlobe, rSolarIn, rZodiacIn, rDialOut: rOuter };

        // 1. Vnější obruba orloje
        ctx.beginPath();
        ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
        ctx.fillStyle = "#091122";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
        ctx.stroke();

        // 2. 24hodinový prstenec dne, soumraku a noci
        const localParts = getLocalPartsForOffset(nowDate, state.selectedUtcOff, state.selectedTz);
        const localH = localParts.hour + localParts.minute / 60 + localParts.second / 3600;
        const hToAng = (hv) => ((hv - 12) / 24) * Math.PI * 2 - Math.PI / 2;

        const halfDay=solarInfo.dayHours/2, halfCivil=hoursAbove(state.selectedLat,sun.declDeg,-6)/2;
        const sunriseH=12-halfDay,sunsetH=12+halfDay,dawnH=12-halfCivil,duskH=12+halfCivil;
        const segs=[{a:0,b:dawnH,col:'#060b18'},{a:dawnH,b:sunriseH,col:'#805527'},{a:sunriseH,b:sunsetH,col:'#215678'},{a:sunsetH,b:duskH,col:'#805527'},{a:duskH,b:24,col:'#060b18'}];
        segs.forEach((s) => {
          if (s.b <= s.a) return;
          ctx.beginPath();
          ctx.arc(cx, cy, rOuter, hToAng(s.a), hToAng(s.b));
          ctx.arc(cx, cy, rSolarIn, hToAng(s.b), hToAng(s.a), true);
          ctx.closePath();
          ctx.fillStyle = s.col;
          ctx.fill();
        });

        const rSolarTxt = (rOuter + rSolarIn) / 2;
        ctx.save();
        ctx.font = `700 ${Math.max(9.5, R * 0.036)}px ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (let h24 = 0; h24 < 24; h24 += 2) {
          const ang = hToAng(h24);
          ctx.fillStyle = h24 === 12 ? "#fde047" : h24 === 0 ? "#38bdf8" : "#cbd5e1";
          ctx.fillText(pad2(h24), cx + rSolarTxt * Math.cos(ang), cy + rSolarTxt * Math.sin(ang));
        }
        ctx.restore();

        // Ukazatel Slunce na 24h prstenci
        const sunAng = hToAng(solarInfo.trueSolarHours);
        const sunX = cx + rSolarTxt * Math.cos(sunAng);
        const sunY = cy + rSolarTxt * Math.sin(sunAng);
        ctx.beginPath();
        ctx.arc(sunX, sunY, R * 0.03, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(251, 191, 36, 0.35)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sunX, sunY, R * 0.016, 0, Math.PI * 2);
        ctx.fillStyle = "#fbbf24";
        ctx.fill();

        // 3. Zvěrokruh / Ekliptika
        ctx.beginPath();
        ctx.arc(cx, cy, rSolarIn, 0, Math.PI * 2);
        ctx.arc(cx, cy, rZodiacIn, 0, Math.PI * 2, true);
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.fill();
        ctx.strokeStyle = "rgba(192, 132, 252, 0.4)";
        ctx.lineWidth = 1.1;
        ctx.stroke();

        const rZodiacTxt = (rSolarIn + rZodiacIn) / 2;
        const zodiacSymbols = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
        ctx.save();
        ctx.font = `700 ${Math.max(10, R * 0.038)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (let z = 0; z < 12; z++) {
          const degMid = z * 30 + 15 - sun.lonDeg;
          const ang = degMid * DEG - Math.PI / 2;
          const isCurrentSunSign = Math.floor(sun.lonDeg / 30) === z;
          ctx.fillStyle = isCurrentSunSign ? "#fde047" : "rgba(196, 181, 253, 0.72)";
          ctx.fillText(zodiacSymbols[z], cx + rZodiacTxt * Math.cos(ang), cy + rZodiacTxt * Math.sin(ang));
        }
        ctx.restore();

        // 4. Lunární prstenec
        ctx.beginPath();
        ctx.arc(cx, cy, rZodiacIn, 0, Math.PI * 2);
        ctx.arc(cx, cy, rLunarIn, 0, Math.PI * 2, true);
        ctx.fillStyle = "rgba(8, 14, 28, 0.96)";
        ctx.fill();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();

        const moonAng = (moon.age / moon.synodic) * Math.PI * 2 - Math.PI / 2;
        const rMoonOrb = (rZodiacIn + rLunarIn) / 2;
        const mx = cx + rMoonOrb * Math.cos(moonAng);
        const my = cy + rMoonOrb * Math.sin(moonAng);
        ctx.beginPath();
        ctx.arc(mx, my, R * 0.017, 0, Math.PI * 2);
        ctx.fillStyle = "#e2e8f0";
        ctx.fill();

        // 5. 3D Glóbus Země se sklonem osy 23,44°
        render3DGlobe(cx, cy, rGlobe, solarInfo.subLon, sun.declDeg);

        // 6. Poloprůhledné analogové hodinové ručičky v kruhu ciferníku
        if (state.showAnalogHands) {
          renderAnalogClockHands(cx, cy, rGlobe, rZodiacIn, localParts, nowDate);
        }
      }

      function renderAnalogClockHands(cx, cy, rGlobe, rDialMax, localParts, nowDate) {
        const msFrac = nowDate.getUTCMilliseconds() / 1000;
        const secExact = localParts.second + msFrac;
        const minExact = localParts.minute + secExact / 60;
        const hr12Exact = (localParts.hour % 12) + minExact / 60;

        const secAng = (secExact / 60) * Math.PI * 2 - Math.PI / 2;
        const minAng = (minExact / 60) * Math.PI * 2 - Math.PI / 2;
        const hrAng = (hr12Exact / 12) * Math.PI * 2 - Math.PI / 2;

        ctx.save();

        // Jemné minutové/hodinové indexy na obvodu glóbu
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
          const isHour = i % 5 === 0;
          const r1 = rGlobe * (isHour ? 0.90 : 0.945);
          const r2 = rGlobe * 0.985;
          ctx.strokeStyle = isHour ? "rgba(251, 191, 36, 0.58)" : "rgba(226, 232, 240, 0.22)";
          ctx.lineWidth = isHour ? 2 : 1;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
          ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
          ctx.stroke();
        }

        const drawSkeletonHand = (ang, lenFwd, lenBack, width, fillCol, strokeCol) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(-lenBack, -width * 0.45);
          ctx.lineTo(lenFwd * 0.86, -width * 0.55);
          ctx.lineTo(lenFwd, 0);
          ctx.lineTo(lenFwd * 0.86, width * 0.55);
          ctx.lineTo(-lenBack, width * 0.45);
          ctx.closePath();
          ctx.fillStyle = fillCol;
          ctx.fill();
          ctx.strokeStyle = strokeCol;
          ctx.lineWidth = 1.3;
          ctx.stroke();
          ctx.restore();
        };

        // Poloprůhledná hodinová a minutová ručička
        drawSkeletonHand(hrAng, rGlobe * 0.62, rGlobe * 0.14, 7.5, "rgba(251, 191, 36, 0.24)", "rgba(253, 224, 71, 0.85)");
        drawSkeletonHand(minAng, rGlobe * 0.92, rGlobe * 0.18, 5.2, "rgba(56, 189, 248, 0.22)", "rgba(125, 211, 252, 0.88)");

        // Vteřinová ručička
        ctx.strokeStyle = "rgba(251, 113, 133, 0.82)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(secAng) * (rGlobe * 0.22), cy - Math.sin(secAng) * (rGlobe * 0.22));
        ctx.lineTo(cx + Math.cos(secAng) * (rDialMax * 0.96), cy + Math.sin(secAng) * (rDialMax * 0.96));
        ctx.stroke();

        // Středový čep ručiček
        ctx.beginPath();
        ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(15, 23, 42, 0.74)";
        ctx.fill();
        ctx.strokeStyle = "rgba(251, 191, 36, 0.9)";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.restore();
      }

      function render3DGlobe(cx, cy, rGlobe, subsolarLonDeg, subsolarLatDeg) {
        const tiltDeg = OBLIQUITY;

        // Zemská osa otáčení (severní a jižní pól)
        const axisRad = tiltDeg * DEG;
        const axisLen = rGlobe * 1.13;
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.78)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(cx - Math.sin(axisRad) * axisLen, cy + Math.cos(axisRad) * axisLen);
        ctx.lineTo(cx + Math.sin(axisRad) * axisLen, cy - Math.cos(axisRad) * axisLen);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rGlobe, 0, Math.PI * 2);
        ctx.clip();

        // Oceán
        const oceanGrad = ctx.createRadialGradient(
          cx - rGlobe * 0.25,
          cy - rGlobe * 0.25,
          rGlobe * 0.1,
          cx,
          cy,
          rGlobe
        );
        oceanGrad.addColorStop(0, "#1d4ed8");
        oceanGrad.addColorStop(0.65, "#0f2952");
        oceanGrad.addColorStop(1, "#050c1a");
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(cx - rGlobe, cy - rGlobe, rGlobe * 2, rGlobe * 2);

        // Poledníky a rovnoběžky
        const drawParallel = (latDeg, color, width, dash = []) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.setLineDash(dash);
          ctx.beginPath();
          let started = false;
          for (let lon = -180; lon <= 180; lon += 6) {
            const p = projectSpherePoint(latDeg, lon, state.viewLatDeg, state.viewLonDeg, tiltDeg, cx, cy, rGlobe);
            if (!p.visible) { started = false; continue; }
            if (!started) { ctx.moveTo(p.x, p.y); started = true; }
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        };

        for (let lon = -150; lon <= 180; lon += 30) {
          ctx.strokeStyle = lon === 0 ? "rgba(251, 191, 36, 0.28)" : "rgba(148, 163, 184, 0.15)";
          ctx.lineWidth = lon === 0 ? 1.1 : 0.8;
          ctx.beginPath();
          let started = false;
          for (let lat = -85; lat <= 85; lat += 6) {
            const p = projectSpherePoint(lat, lon, state.viewLatDeg, state.viewLonDeg, tiltDeg, cx, cy, rGlobe);
            if (!p.visible) { started = false; continue; }
            if (!started) { ctx.moveTo(p.x, p.y); started = true; }
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }

        drawParallel(0, "rgba(56, 189, 248, 0.55)", 1.3);
        drawParallel(23.44, "rgba(251, 191, 36, 0.35)", 0.9, [3, 3]);
        drawParallel(-23.44, "rgba(251, 191, 36, 0.35)", 0.9, [3, 3]);
        drawParallel(66.56, "rgba(148, 163, 184, 0.3)", 0.8, [2, 3]);

        // Realistické kontinenty s čistým ořezem na horizontu koule
        CONTINENTS.forEach((poly) => {
          const pts3D = poly.map(([lon, lat]) => {
            const p = projectSpherePoint(lat, lon, state.viewLatDeg, state.viewLonDeg, tiltDeg, cx, cy, rGlobe);
            return {
              x2: (p.x - cx) / rGlobe,
              y2: -(p.y - cy) / rGlobe,
              z: p.z
            };
          });
          drawClippedContinentPolygon(pts3D, cx, cy, rGlobe);
        });

        // Terminátor dne a noci
        const sunLatR = subsolarLatDeg * DEG;
        const sunLonR = subsolarLonDeg * DEG;
        const sx = Math.cos(sunLatR) * Math.sin(sunLonR);
        const sy = Math.sin(sunLatR);
        const sz = Math.cos(sunLatR) * Math.cos(sunLonR);

        const stepLat = 9;
        const stepLon = 9;
        for (let lat = -85; lat <= 85; lat += stepLat) {
          const latR = lat * DEG;
          const cosLat = Math.cos(latR);
          const sinLat = Math.sin(latR);
          for (let lon = -180; lon < 180; lon += stepLon) {
            const p = projectSpherePoint(lat, lon, state.viewLatDeg, state.viewLonDeg, tiltDeg, cx, cy, rGlobe);
            if (!p.visible) continue;
            const lonR = lon * DEG;
            const dotSun = cosLat * Math.sin(lonR) * sx + sinLat * sy + cosLat * Math.cos(lonR) * sz;
            if (dotSun < 0.08) {
              const alpha = Math.min(0.76, Math.max(0, (0.08 - dotSun) * 1.45));
              ctx.fillStyle = `rgba(2, 6, 16, ${alpha.toFixed(2)})`;
              const patchR = (rGlobe * stepLon * DEG) * 0.88;
              ctx.beginPath();
              ctx.arc(p.x, p.y, patchR, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Svit měst na noční straně
        NIGHT_LIGHTS.forEach(([lon, lat]) => {
          const p = projectSpherePoint(lat, lon, state.viewLatDeg, state.viewLonDeg, tiltDeg, cx, cy, rGlobe);
          if (!p.visible) return;
          const lonR = lon * DEG;
          const latR = lat * DEG;
          const dotSun = Math.cos(latR) * Math.sin(lonR) * sx + Math.sin(latR) * sy + Math.cos(latR) * Math.cos(lonR) * sz;
          if (dotSun < -0.04) {
            ctx.fillStyle = "rgba(253, 224, 71, 0.85)";
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Subsolární bod (Slunce v zenitu)
        const subPt = projectSpherePoint(subsolarLatDeg, subsolarLonDeg, state.viewLatDeg, state.viewLonDeg, tiltDeg, cx, cy, rGlobe);
        if (subPt.visible) {
          ctx.beginPath();
          ctx.arc(subPt.x, subPt.y, 9, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(251, 191, 36, 0.35)";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(subPt.x, subPt.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = "#fef08a";
          ctx.fill();
        }

        // Body světových měst
        projectedCities = [];
        WORLD_CITIES.forEach((city) => {
          const p = projectSpherePoint(city.lat, city.lon, state.viewLatDeg, state.viewLonDeg, tiltDeg, cx, cy, rGlobe);
          if (!p.visible) return;
          projectedCities.push({ city, x: p.x, y: p.y });
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = "#38bdf8";
          ctx.fill();
          ctx.strokeStyle = "#04070f";
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Zaměřovací kříž vybrané lokality
        const selPt = projectSpherePoint(state.selectedLat, state.selectedLon, state.viewLatDeg, state.viewLonDeg, tiltDeg, cx, cy, rGlobe);
        if (selPt.visible) {
          ctx.beginPath();
          ctx.arc(selPt.x, selPt.y, 7.5, 0, Math.PI * 2);
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(selPt.x, selPt.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#6ee7b7";
          ctx.fill();
        }

        ctx.restore();

        // Atmosférický okraj glóbu
        ctx.beginPath();
        ctx.arc(cx, cy, rGlobe, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      /* =======================================================================
         4. OVLÁDÁNÍ OTÁČENÍ GLÓBU KOLEM OSY A VÝBĚR MÍSTA KLIKNUTÍM
         ======================================================================= */
      function handleGlobeClick(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const px = clientX - rect.left;
        const py = clientY - rect.top;

        for (const item of projectedCities) {
          if (Math.hypot(px - item.x, py - item.y) <= 13) {
            selectPredefinedCity(item.city);
            return;
          }
        }

        const geo = unprojectScreenToLatLon(
          px,
          py,
          state.viewLatDeg,
          state.viewLonDeg,
          OBLIQUITY,
          globeGeom.cx,
          globeGeom.cy,
          globeGeom.rGlobe
        );
        if (!geo) return;

        let nearest = null;
        let minDeg = Infinity;
        for (const c of WORLD_CITIES) {
          const d = Math.hypot(c.lat - geo.latDeg, c.lon - geo.lonDeg);
          if (d < minDeg) {
            minDeg = d;
            nearest = c;
          }
        }

        if (nearest && minDeg < 0.15) {
          selectPredefinedCity(nearest);
        } else {
          const utcOff = Math.round(geo.lonDeg / 15);
          const latStr = `${Math.abs(geo.latDeg).toFixed(1).replace(".", ",")}° ${geo.latDeg >= 0 ? "s. š." : "j. š."}`;
          const lonStr = `${Math.abs(geo.lonDeg).toFixed(1).replace(".", ",")}° ${geo.lonDeg >= 0 ? "v. d." : "z. d."}`;
          state.selectedLat = geo.latDeg;
          state.selectedLon = geo.lonDeg;
          state.selectedName = `Vybraný bod (${latStr}, ${lonStr})`;
          state.selectedTz = null;
          state.selectedUtcOff = geo.lonDeg/15;
          renderCitiesList();
          updateAllUI();
        }
      }

      function selectPredefinedCity(city) {
        state.selectedLat = city.lat;
        state.selectedLon = city.lon;
        state.selectedName = `${city.name} (${city.country})`;
        state.selectedTz = city.tz;
        state.selectedUtcOff = city.utcOff;
        if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){state.viewLonDeg=city.lon;state.targetViewLon=null;}else state.targetViewLon = city.lon;
        renderCitiesList();
        updateAllUI();
      }

      // Otáčení glóbu POUZE kolem vlastní skloněné zemské osy (změna viewLonDeg)
      canvas.addEventListener("mousedown", (e) => {
        state.isDragging = true;
        state.dragMoved = false;
        state.dragStartX = e.clientX;
        state.dragStartY = e.clientY;
        state.targetViewLon = null;
      });

      window.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        if (state.isDragging) {
          const dx = e.clientX - state.dragStartX;
          const dy = e.clientY - state.dragStartY;
          if (Math.hypot(dx, dy) > 4) state.dragMoved = true;
          state.dragStartX = e.clientX;
          state.dragStartY = e.clientY;

          const tiltRad = OBLIQUITY * DEG;
          const rotDelta = dx * Math.cos(tiltRad) + dy * Math.sin(tiltRad);
          state.viewLonDeg = ((state.viewLonDeg - rotDelta * 0.48 + 540) % 360) - 180;
          return;
        }

        const dist = Math.hypot(mx - globeGeom.cx, my - globeGeom.cy);
        if (dist > globeGeom.rDialOut || mx < 0 || my < 0 || mx > rect.width || my > rect.height) {
          tooltip.classList.remove("visible");
          return;
        }

        let title = "3D glóbus Země (osa 23,44°)";
        let desc = "Tažením otáčejte Zemí kolem její zemské osy, kliknutím vyberte libovolné místo.";
        if (dist > globeGeom.rSolarIn) {
          title = "24hodinový sluneční prstenec";
          desc = "Zobrazuje denní světlo, soumrak a noc pro zeměpisnou šířku vybraného místa.";
        } else if (dist > globeGeom.rZodiacIn) {
          title = "Ekliptika a zvěrokruh";
          desc = "Dvanáct stejně širokých úseků ekliptiky po 30°, nikoli skutečné hranice souhvězdí.";
        } else if (dist > globeGeom.rGlobe) {
          title = "Lunární cyklus (29,53 dne)";
          desc = "Ukazuje aktuální stáří Měsíce od novu k úplňku.";
        }

        document.getElementById("ttTitle").textContent = title;
        document.getElementById("ttDesc").textContent = desc;
        tooltip.style.left = `${Math.min(rect.width - 255, Math.max(10, mx + 12))}px`;
        tooltip.style.top = `${Math.min(rect.height - 90, Math.max(10, my + 12))}px`;
        tooltip.classList.add("visible");
      });

      window.addEventListener("mouseup", (e) => {
        if (state.isDragging) {
          state.isDragging = false;
          updateAllUI();
          if (!state.dragMoved) {
            handleGlobeClick(e.clientX, e.clientY);
          }
        }
      });

      canvas.addEventListener("mouseleave", () => tooltip.classList.remove("visible"));

      canvas.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) {
          state.isDragging = true;
          state.dragMoved = false;
          state.dragStartX = e.touches[0].clientX;
          state.dragStartY = e.touches[0].clientY;
          state.targetViewLon = null;
        }
      }, { passive: true });

      canvas.addEventListener("touchmove", (e) => {
        if (state.isDragging && e.touches.length === 1) {
          const dx = e.touches[0].clientX - state.dragStartX;
          const dy = e.touches[0].clientY - state.dragStartY;
          if (Math.hypot(dx, dy) > 5) state.dragMoved = true;
          state.dragStartX = e.touches[0].clientX;
          state.dragStartY = e.touches[0].clientY;

          const tiltRad = OBLIQUITY * DEG;
          const rotDelta = dx * Math.cos(tiltRad) + dy * Math.sin(tiltRad);
          state.viewLonDeg = ((state.viewLonDeg - rotDelta * 0.52 + 540) % 360) - 180;
        }
      }, { passive: true });

      canvas.addEventListener("touchend", (e) => {
        if (state.isDragging) {
          state.isDragging = false;
          updateAllUI();
          if (!state.dragMoved && e.changedTouches.length > 0) {
            handleGlobeClick(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
          }
        }
      });

      /* =======================================================================
         5. AKTUALIZACE DATOVÝCH PANELŮ, KALENDÁŘŮ, MĚSÍCE A ROČNÍCH OBDOBÍ
         ======================================================================= */
      function drawMoonMiniCanvas(moon) {
        const mc=document.getElementById('moonCanvas'),c=mc.getContext('2d'),r=mc.width*.43,x=mc.width/2,y=mc.height/2,k=Math.cos(moon.phaseAngle),wax=moon.phaseAngle<=Math.PI;
        c.clearRect(0,0,mc.width,mc.height);c.fillStyle='#24354c';c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();c.fillStyle='#f8eed3';
        for(let dy=-r;dy<r;dy+=.5){let a=Math.sqrt(Math.max(0,r*r-dy*dy)),w=(1-k)*a;c.fillRect(wax?x+k*a:x-a,y+dy,w,.55);}
      }

      function drawOrbitMiniCanvas(sunLonDeg) {
        const oc = document.getElementById("orbitMiniCanvas");
        const octx = oc.getContext("2d");
        const w = oc.width;
        const h = oc.height;
        const cx = w / 2;
        const cy = h / 2;
        const rx = w * 0.38;
        const ry = h * 0.30;

        octx.clearRect(0, 0, w, h);

        octx.strokeStyle = "rgba(148, 163, 184, 0.38)";
        octx.lineWidth = 1.2;
        octx.beginPath();
        octx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        octx.stroke();

        octx.beginPath();
        octx.arc(cx, cy, 7, 0, Math.PI * 2);
        octx.fillStyle = "#fbbf24";
        octx.fill();

        const earthAng = (sunLonDeg + 180) * DEG;
        const ex = cx + rx * Math.cos(earthAng);
        const ey = cy - ry * Math.sin(earthAng);

        octx.beginPath();
        octx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        octx.fillStyle = "#38bdf8";
        octx.fill();

        const tilt = OBLIQUITY * DEG;
        octx.strokeStyle = "#fde047";
        octx.lineWidth = 1.2;
        octx.beginPath();
        octx.moveTo(ex - Math.sin(tilt) * 8, ey + Math.cos(tilt) * 8);
        octx.lineTo(ex + Math.sin(tilt) * 8, ey - Math.cos(tilt) * 8);
        octx.stroke();
      }

      function updateAllUI() {
        const nowDate = new Date(state.simTimeMs);
        const jd = getJulianDate(nowDate);
        
        const gmstH = getGMSTHours(jd);
        const sun = getSunCoordinates(jd);
        const solarInfo = getSolarElevationAndDaylight(state.selectedLat, state.selectedLon, nowDate, sun);
        const moon = getMoonInfo(jd);
        const local = getLocalPartsForOffset(nowDate, state.selectedUtcOff, state.selectedTz);
        const jdn=localJdn(local);

        const clockStr = `${pad2(local.hour)}:${pad2(local.minute)}:${pad2(local.second)}`;
        const gH = Math.floor(gmstH);
        const gM = Math.floor((gmstH - gH) * 60);
        const gS = Math.floor(((gmstH - gH) * 60 - gM) * 60);

        document.getElementById("hdrLocationName").textContent = state.selectedName;
        document.getElementById("hdrLocalClock").textContent = clockStr;
        document.getElementById("hdrGmst").textContent = `${pad2(gH)}:${pad2(gM)}:${pad2(gS)}`;
        document.getElementById("hdrJd").textContent = jd.toFixed(5);

        const latStr = `${Math.abs(state.selectedLat).toFixed(2).replace(".", ",")}° ${state.selectedLat >= 0 ? "s. š." : "j. š."}`;
        const lonStr = `${Math.abs(state.selectedLon).toFixed(2).replace(".", ",")}° ${state.selectedLon >= 0 ? "v. d." : "z. d."}`;
        const solarClock=clockHours(solarInfo.trueSolarHours);
        document.getElementById("globeLocTitle").textContent = state.selectedName;
        document.getElementById("globeCoordsText").textContent = `${latStr}, ${lonStr}`;
        document.getElementById("globeSolarElevText").textContent =
          `Výška Slunce: ${solarInfo.elevationDeg.toFixed(1).replace(".", ",")}° • Pravý slun. čas: ${solarClock}`;

        const wd = CZECH_WEEKDAYS[local.weekday];
        const mGen = CZECH_MONTHS_GEN[local.month - 1];
        const yearDisp = formatYearCz(local.year);
        document.getElementById("czechFullDate").textContent = `${wd} ${local.day}. ${mGen} ${yearDisp}`;
        document.getElementById("panelLocalTime").textContent = clockStr;

        if(!dateDirty){document.getElementById('inpYearJump').value=nowDate.getUTCFullYear();document.getElementById('inpDayJump').value=nowDate.getUTCDate();document.getElementById('selMonthJump').value=nowDate.getUTCMonth()+1;document.getElementById('jumpHour').value=nowDate.getUTCHours();document.getElementById('jumpMinute').value=nowDate.getUTCMinutes();}
        document.getElementById('eraYearSlider').value=nowDate.getUTCFullYear();
        document.getElementById('utcOffsetBadge').textContent=offsetLabel(local.offset)+(state.selectedTz?(local.estimated?' · pevný modelový posun':' · IANA'):' · zeměpisný střední čas');
        document.getElementById('dayNightSummary').textContent='Geometrický den: '+duration(solarInfo.dayHours)+' • noc: '+duration(solarInfo.nightHours);
        document.getElementById('utcInstant').textContent=nowDate.toISOString().replace('T',' ').replace(/\.\d+Z$/,' UTC');
        document.getElementById('timeMode').textContent=state.live?'Živý čas zařízení':state.paused?'Pozastavený model':'Simulace '+state.speed+'×';
        document.getElementById('modelNotice').textContent=(nowDate.getUTCFullYear()<1900||nowDate.getUTCFullYear()>2100?'Historická / vzdálená epocha: astronomické údaje pouze ilustrativní. ':'Přibližný astronomický model (1900–2100), nikoli efemeridy. ')+(local.estimated?'Občanský čas není historicky doložen; použit pevný / zeměpisný posun.':'Časové pásmo podle dat prohlížeče; budoucí pravidla se mohou změnit.');
        document.getElementById('solarReadout').textContent='Pravý sluneční čas '+clockHours(solarInfo.trueSolarHours)+' · střední místní '+clockHours(solarInfo.trueSolarHours-sun.eotMin/60)+' · místní hvězdný '+clockHours(gmstH+state.selectedLon/15)+' · rovnice času '+sun.eotMin.toFixed(2)+' min';
        renderExtra(nowDate,sun,solarInfo,moon);
        const jul = jdnToJulian(jdn);
        const islStr = formatIntlCalendar(local, "islamic-civil");
        const hebStr = formatIntlCalendar(local, "hebrew");
        const chn = formatIntlCalendar(local,"chinese");
        const may = getMayanCalendarInfo(jdn);
        const fr = getFrenchRepublicanInfo(jdn);

        

        const calData = {
          gregorian: {
            p: `${wd}, ${local.day}. ${mGen} ${yearDisp}`,
            s: `Proleptický gregoriánský kalendář • JD (UTC, bez přestupných sekund) ${jd.toFixed(5)}`,
            d: "Proleptický gregoriánský kalendář: pravidla používáme i před reformou roku 1582; skutečné země přecházely postupně."
          },
          julian: {
            p: `${jul.day}. ${CZECH_MONTHS_GEN[jul.month - 1]} ${formatYearCz(jul.year)} (juliánský kalendář)`,
            s: `Stejný místní den (proleptický převod) • JDN ${jdn}`,
            d: "Zaveden Juliem Caesarem roku 45 př. n. l. s průměrnou délkou roku 365,25 dne."
          },
          islamic: {
            p: islStr,
            s: `Tabulkový islámský kalendář (islamic-civil), ne pozorování srpku`,
            d: "Čistě lunární kalendář o 12 měsících (354 nebo 355 dní); svátky putují napříč ročními obdobími."
          },
          hebrew: {
            p: hebStr,
            s: `Převod Intl/ICU; občanský den, nikoli hranice západu Slunce`,
            d: "Kombinuje lunární měsíce se slunečním rokem pomocí 19letého metonického cyklu."
          },
          chinese: {
            p: chn,
            s: "Převod Intl/ICU · místní občanský den",
            d: "Lunisolární kalendář používaný ve východní Asii, vázaný na novoluní a sluneční slunovraty."
          },
          mayan: {
            p: `Dlouhý počet: ${may.longCount}`,
            s: `Tzolk'in: ${may.tzolkin} • Haab: ${may.haab}`,
            d: "Mezoamerický dlouhý počet, korelace GMT 584283. Datum odpovídá zvolenému občanskému dni; jiné korelace dávají jiný převod."
          },
          french: {
            p: fr,
            s: `Historický převod 1792–1805, mimo období se nezobrazuje`,
            d: "Zaveden během Velké francouzské revoluce: 12 měsíců po 30 dnech rozdělených na tři dekády."
          }
        };

        const curCal = calData[state.activeCal] || calData.gregorian;
        document.getElementById("calPrimaryLine").textContent = curCal.p;
        document.getElementById("calSecondaryLine").textContent = curCal.s;
        document.getElementById("calDescriptionLine").textContent = curCal.d;

        document.getElementById("moonIllumBadge").textContent = `Osvětlení: ${Math.round(moon.illum * 100)} %`;
        document.getElementById("moonPhaseTitle").textContent = moon.name;
        document.getElementById("moonAgeDays").textContent = `${moon.age.toFixed(1).replace(".", ",")} d`;
        document.getElementById("moonNextMilestone").textContent = `Modelový čas do úplňku: ${moon.daysToFull.toFixed(1).replace(".", ",")} d`;
        drawMoonMiniCanvas(moon);

        let seasonNorth = "Jaro";
        if (sun.lonDeg >= 90 && sun.lonDeg < 180) seasonNorth = "Léto";
        else if (sun.lonDeg >= 180 && sun.lonDeg < 270) seasonNorth = "Podzim";
        else if (sun.lonDeg >= 270) seasonNorth = "Zima";
        const opp = { Jaro: "Podzim", Léto: "Zima", Podzim: "Jaro", Zima: "Léto" };
        const isNorth = state.selectedLat >= 0;
        const localSeason = isNorth ? seasonNorth : opp[seasonNorth];

        document.getElementById("seasonBadge").textContent = `${seasonNorth} (S) / ${opp[seasonNorth]} (J)`;
        document.getElementById("seasonLocalTitle").textContent = `${localSeason} (${isNorth ? "severní polokoule" : "jižní polokoule"}) • ${ZODIAC[Math.floor(sun.lonDeg / 30) % 12]}`;
        document.getElementById("noonSunElev").textContent = `${solarInfo.noonElevDeg.toFixed(1).replace(".", ",")}°`;
        document.getElementById("earthSunDist").textContent = `${sun.distAu.toFixed(3).replace(".", ",")} AU`;
        drawOrbitMiniCanvas(sun.lonDeg);

        renderHorologium(nowDate, sun, solarInfo, moon);
      }

      function renderCitiesList() {
        const nowDate = new Date(state.simTimeMs);
        const grid = document.getElementById("worldCitiesGrid");
        const focusId=grid.contains(document.activeElement)?document.activeElement.dataset.cityId:null;
        grid.innerHTML = WORLD_CITIES.map((c) => {
          const p = getLocalPartsForOffset(nowDate, c.utcOff, c.tz);
          const isSel = Math.abs(c.lat - state.selectedLat) < 0.2 && Math.abs(c.lon - state.selectedLon) < 0.2;
          const offStr=offsetLabel(p.offset)+(p.estimated?" (model)":"");
          const hf = p.hour + p.minute / 60;
          const alt=getSolarElevationAndDaylight(c.lat,c.lon,nowDate,getSunCoordinates(getJulianDate(nowDate))).elevationDeg;const icon=alt>=0?"den":alt>=-6?"soumrak":"noc";
          return `
            <button type="button" data-city-id="${c.id}" class="city-btn ${isSel ? "selected" : ""}">
              <div>
                <div style="font-size:0.78rem; font-weight:800;">${c.name}</div>
                <div style="font-size:0.65rem; font-family:var(--font-mono); color:#94a3b8;">${c.country} • ${offStr}</div>
              </div>
              <div style="text-align:right; font-family:var(--font-mono);">
                <div style="font-size:0.78rem; font-weight:800; color:#38bdf8;">${pad2(p.hour)}:${pad2(p.minute)}</div>
                <div style="font-size:0.65rem; color:#94a3b8;">${icon} · ${p.day}.${p.month}.${formatYearCz(p.year)}</div>
              </div>
            </button>
          `;
        }).join("");

        if(focusId){const focus=grid.querySelector(`[data-city-id="${focusId}"]`);if(focus)focus.focus({preventScroll:true});}
        grid.querySelectorAll("[data-city-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const found = WORLD_CITIES.find((x) => x.id === btn.dataset.cityId);
            if (found) selectPredefinedCity(found);
          });
        });
      }

      /* =======================================================================
         6. ČASOVÁ MĚŘÍTKA VESMÍRU
         ======================================================================= */
      const SCALE_MILESTONES = [
        { exp: Math.log10(5.391247e-44), title: "Planckův čas (~5,39 × 10⁻⁴⁴ s)", desc: "Přirozená časová škála √(ℏG/c⁵); není prokázanou nejmenší jednotkou času." },
        { exp: -24, title: "Joktosekunda (10⁻²⁴ s)", desc: "Časový řád některých procesů v jaderné a částicové fyzice." },
        { exp: -15, title: "Femtosekunda (10⁻¹⁵ s)", desc: "Perioda kmitů atomů v molekulách a pulzů femtosekundových laserů." },
        { exp: -9, title: "Nanosekunda (10⁻⁹ s)", desc: "Doba, za kterou světlo ve vakuu urazí přibližně 30 cm." },
        { exp: -3, title: "Milisekunda (10⁻³ s)", desc: "Typický děj v akustice, elektronice a nervových vzruších." },
        { exp: 0, title: "1 sekunda — základní jednotka času SI", desc: "Definována fixací frekvence neporušeného hyperjemného přechodu základního stavu cesia-133 na 9 192 631 770 Hz." },
        { exp: 4.94, title: "Sluneční den (86 400 s)", desc: "Jedna otočka Země kolem své osy vůči Slunci." },
        { exp: 7.50, title: "Siderický rok (3,156 × 10⁷ s)", desc: "Jeden úplný oběh Země kolem Slunce (365,256 dne)." },
        { exp: 15.85, title: "Galaktický rok (~225 mil. let)", desc: "Doba jednoho oběhu Sluneční soustavy kolem středu Mléčné dráhy." },
        { exp: 17.64, title: "Stáří vesmíru (~13,8 mld. let)", desc: "Čas uplynulý od Velkého třesku po současnost." }
      ];

      function updateLogScale(expVal) {
        const exp = parseFloat(expVal);
        const sec = Math.pow(10, exp);
        document.getElementById("scaleOrderText").textContent = `Exponent: ${exp.toFixed(2)}`;

        const fmtSci = (v) => {
          if (v >= 0.01 && v < 1e6) return v.toLocaleString("cs-CZ", { maximumFractionDigits: 3 });
          const e = Math.floor(Math.log10(v));
          const m = v / Math.pow(10, e);
          return `${m.toFixed(2).replace(".", ",")} × 10^${e}`;
        };

        document.getElementById("scaleValueDisplay").textContent = `${fmtSci(sec)} s`;

        let best = SCALE_MILESTONES[0];
        let minD = Infinity;
        for (const item of SCALE_MILESTONES) {
          const d = Math.abs(item.exp - exp);
          if (d < minD) { minD = d; best = item; }
        }
        document.getElementById("scaleEventTitle").textContent = "Nejbližší milník: " + best.title;
        document.getElementById("scaleEventDesc").textContent = best.desc;

        let alt = `${fmtSci(sec * 1000)} ms`;
        if (sec >= 31557600) alt = `${fmtSci(sec / 31557600)} let`;
        else if (sec >= 86400) alt = `${fmtSci(sec / 86400)} dnů`;
        else if (sec >= 3600) alt = `${fmtSci(sec / 3600)} h`;
        document.getElementById("scaleAltUnit").textContent = alt;

        const distM = sec * C_LIGHT;
        let distStr = `${fmtSci(distM)} m`;
        if (distM >= 9.461e15) distStr = `${fmtSci(distM / 9.46073e15)} ly`;
        else if (distM >= 1000) distStr = `${fmtSci(distM / 1000)} km`;
        document.getElementById("scaleLightDist").textContent = distStr;
      }

      /* =======================================================================
         7. OVLÁDACÍ PRVKY A ANIMAČNÍ SMYČKA
         ======================================================================= */
      let dateDirty=false;
      const $=id=>document.getElementById(id);
      function setMode(){ $('btnPausePlay').textContent=state.paused?'Spustit simulaci':'Pozastavit';$('liveDot').classList.toggle('paused',state.paused);document.querySelectorAll('.speed-btn').forEach(b=>b.classList.toggle('active',Number(b.dataset.speed)===state.speed)); }
      function setTime(d){if(!Number.isFinite(d.getTime())||d.getUTCFullYear()<-5000||d.getUTCFullYear()>5000){$('dateStatus').textContent='Datum mimo rozsah −5000 až 5000.';return false;}state.simTimeMs=d.getTime();state.live=false;state.paused=true;dateDirty=false;$('dateStatus').textContent='';setMode();updateAllUI();renderCitiesList();return true;}
      ['inpYearJump','selMonthJump','inpDayJump','jumpHour','jumpMinute'].forEach(id=>$(id).addEventListener('input',()=>{dateDirty=true;}));
      document.querySelectorAll('.speed-btn').forEach(b=>b.addEventListener('click',()=>{state.speed=Number(b.dataset.speed);state.live=false;state.paused=false;setMode();updateAllUI();}));
      $('btnPausePlay').addEventListener('click',()=>{state.paused=!state.paused;state.live=false;setMode();updateAllUI();});
      $('btnNow').addEventListener('click',()=>{state.simTimeMs=Date.now();state.speed=1;state.live=true;state.paused=false;dateDirty=false;setMode();updateAllUI();renderCitiesList();});
      document.querySelectorAll('.shift-btn').forEach(b=>b.addEventListener('click',()=>{const d=new Date(state.simTimeMs);setTime(b.dataset.months?calendarShift(d,Number(b.dataset.months)):new Date(+d+Number(b.dataset.shiftHours)*3600000));}));
      $('btnApplyDateJump').addEventListener('click',()=>{const ids=['inpYearJump','selMonthJump','inpDayJump','jumpHour','jumpMinute'];const vals=ids.map(id=>$(id).value.trim()===''?NaN:Number($(id).value));if(!validDate(...vals)){$('dateStatus').textContent='Neplatné datum nebo čas UTC. Zkontrolujte den, měsíc a přestupný rok.';return;}setTime(utcDate(...vals));});
      $('eraYearSlider').addEventListener('input',e=>{const d=new Date(state.simTimeMs);setTime(calendarShift(d,(Number(e.target.value)-d.getUTCFullYear())*12));});
      document.querySelectorAll('.year-shift-btn').forEach(b=>b.addEventListener('click',()=>setTime(calendarShift(new Date(state.simTimeMs),Number(b.dataset.shiftYears)*12))));
      $('selEraMilestone').addEventListener('change',e=>{const m=e.target.value.match(/^(-?\d+)-(\d{2})-(\d{2})$/);if(m)setTime(utcDate(+m[1],+m[2],+m[3],12));e.target.value='';});
      document.querySelectorAll(".tilt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".tilt-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          state.viewLatDeg = parseFloat(btn.dataset.latView);
          updateAllUI();
        });
      });

      document.getElementById("chkAnalogHands").addEventListener("change", (e) => {
        state.showAnalogHands = e.target.checked;
        updateAllUI();
      });

      document.getElementById("chkAutoRotate").addEventListener("change", (e) => {
        state.autoRotate = e.target.checked;
      });

      document.querySelectorAll("#calendarTabs .cal-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          state.activeCal = tab.dataset.cal;
          document.querySelectorAll("#calendarTabs .cal-tab").forEach((t) => t.classList.remove("active"));
          tab.classList.add("active");
          updateAllUI();
        });
      });

      const logSlider = document.getElementById("logScaleSlider");
      logSlider.addEventListener("input", () => updateLogScale(logSlider.value));
      updateLogScale(0);

      function renderExtra(d,sun,solar,moon){
        const phase=moon.phaseAngle, mx=180+82*Math.cos(phase),my=105-82*Math.sin(phase);
        $('moonOrbit').innerHTML=`<svg viewBox="0 0 360 218" role="img" aria-label="Model polohy Měsíce vůči Slunci a Zemi"><defs><linearGradient id="earthDay"><stop stop-color="#14283d"/><stop offset=".5" stop-color="#14283d"/><stop offset=".5" stop-color="#438ac6"/></linearGradient></defs><circle cx="180" cy="105" r="82" fill="none" stroke="#547083" stroke-dasharray="4 5"/><circle cx="180" cy="105" r="24" fill="url(#earthDay)" stroke="#88cbe7"/><path d="M300 70H268m0 0 7 -4m-7 4 7 4M300 105H268m0 0 7 -4m-7 4 7 4M300 140H268m0 0 7 -4m-7 4 7 4" fill="none" stroke="#ffcf80" stroke-width="2"/><text x="311" y="54" text-anchor="middle" fill="#ffcf80" font-size="10">Od Slunce</text><circle cx="${mx}" cy="${my}" r="10" fill="#26374c" stroke="#b5c8d8"/><path d="M${mx} ${my-10} A10 10 0 0 1 ${mx} ${my+10}Z" fill="#f5e6bf"/><text x="180" y="109" text-anchor="middle" fill="white" font-size="10">Země</text><text x="180" y="210" text-anchor="middle" fill="#a9bfd2" font-size="11">Geometrie fází, nikoli zatmění · bez měřítka</text></svg>`;
        const x=t=>42+t/24*300,y=a=>130-a/90*100; const path=Array.from({length:145},(_,i)=>{let t=i/6,h=(t-12)*15*DEG,l=state.selectedLat*DEG;let a=Math.asin(Math.max(-1,Math.min(1,Math.sin(l)*Math.sin(sun.declRad)+Math.cos(l)*Math.cos(sun.declRad)*Math.cos(h))))*RAD;return `${i?'L':'M'}${x(t)} ${y(a)}`}).join(' ');
        $('solarGraph').innerHTML=`<svg viewBox="0 0 360 255" role="img" aria-label="Výška Slunce během pravého slunečního dne"><rect x="42" y="30" width="300" height="100" fill="#ffcf80" opacity=".07"/>${[-90,-45,0,45,90].map(a=>`<path d="M42 ${y(a)}H342" stroke="#456075" stroke-dasharray="3 4"/><text x="35" y="${y(a)+4}" text-anchor="end" fill="#a9bfd2" font-size="10">${a}°</text>`).join('')}<path d="${path}" fill="none" stroke="#ffcf80" stroke-width="2.5"/><path d="M${x(solar.trueSolarHours)} 30V230" stroke="#76e3ed" stroke-dasharray="4 4"/>${[0,6,12,18,24].map(t=>`<text x="${x(t)}" y="245" text-anchor="middle" fill="#a9bfd2" font-size="10">${t} h</text>`).join('')}</svg>`;
        $('seasonDetail').textContent='Geometrický den '+duration(solar.dayHours)+' · Slunce nad −6° '+duration(hoursAbove(state.selectedLat,sun.declDeg,-6))+' · deklinace '+sun.declDeg.toFixed(2)+'°';
      }
      const scenarios={
        zones:[2026,1,15,20,0,'praha'],summer:[2026,7,15,20,0,'praha'],midnight:[2026,1,15,16,30,'tokyo'],fraction:[2026,1,15,12,0,'kathmandu'],dateLine:[2026,1,15,12,0,'kiritimati'],
        winter:[2026,12,21,12,0,'opava'],solstice:[2026,6,21,12,0,'opava'],polar:[2026,12,21,12,0,'tromso'],polarDay:[2026,6,21,12,0,'tromso'],south:[2026,12,21,12,0,'sydney'],reform:[1582,10,15,12,0,'praha'],mayan:[2012,12,21,12,0,'praha'],republic:[1792,9,22,12,0,'praha'],newmoon:[2000,1,6,18,14,'praha'],fullmoon:[2000,1,21,12,36,'praha']};
      function applyScenario(id){const a=scenarios[id];if(!a)return;setTime(utcDate(...a.slice(0,5)));selectPredefinedCity(WORLD_CITIES.find(c=>c.id===a[5]));if(['reform','mayan','republic'].includes(id)){state.activeCal={reform:'julian',mayan:'mayan',republic:'french'}[id];document.querySelectorAll('.cal-tab').forEach(b=>b.classList.toggle('active',b.dataset.cal===state.activeCal));}else{state.activeCal='gregorian';document.querySelectorAll('.cal-tab').forEach(b=>b.classList.toggle('active',b.dataset.cal==='gregorian'));}updateAllUI();renderCitiesList();}
      document.querySelectorAll('[data-scenario]').forEach(b=>b.addEventListener('click',()=>{applyScenario(b.dataset.scenario);$('orloj').scrollIntoView({block:'start'});}));
      $('moonQuarter').addEventListener('click',()=>setTime(new Date(state.simTimeMs+29.530588853/4*86400000)));
      $('moonCycle').addEventListener('click',()=>setTime(new Date(state.simTimeMs+29.530588853*86400000)));
      $('scalePlanck').addEventListener('click',()=>{logSlider.value=Math.log10(5.391247e-44);updateLogScale(logSlider.value)});
      $('scaleDay').addEventListener('click',()=>{logSlider.value=Math.log10(86400);updateLogScale(logSlider.value)});
      $('scaleUniverse').addEventListener('click',()=>{logSlider.value=Math.log10(13.8e9*31557600);updateLogScale(logSlider.value)});
      window.addEventListener('resize',()=>{resizeMainCanvas();updateAllUI();});
      canvas.addEventListener('touchcancel',()=>{state.isDragging=false;});
      window.OrlojTest={utcDate,validDate,calendarShift,getLocalPartsForOffset,getJulianDate,getGMSTHours,getSunCoordinates,getSolarElevationAndDaylight,hoursAbove,getMoonInfo,jdnToJulian,localJdn,getMayanCalendarInfo,getFrenchRepublicanInfo};
      let lastFrame=performance.now(),lastDraw=0,lastCitiesSync=0;
      function animate(now){const dt=Math.min(250,now-lastFrame);lastFrame=now;let redraw=false;
        if(!state.paused){state.simTimeMs=state.live?Date.now():state.simTimeMs+dt*state.speed;const y=new Date(state.simTimeMs).getUTCFullYear();if(y<-5000||y>5000){state.simTimeMs=+utcDate(y<0?-5000:5000,y<0?1:12,y<0?1:31);state.paused=true;state.live=false;setMode();}if(state.autoRotate&&!state.isDragging&&state.targetViewLon===null)state.viewLonDeg=mod(state.viewLonDeg+dt*state.speed/240000+180,360)-180;redraw=true;}
        if(state.targetViewLon!==null){const diff=mod(state.targetViewLon-state.viewLonDeg+180,360)-180;state.viewLonDeg=mod(state.viewLonDeg+diff*.2+180,360)-180;if(Math.abs(diff)<.2){state.viewLonDeg=state.targetViewLon;state.targetViewLon=null;}redraw=true;}
        if((redraw||state.isDragging)&&now-lastDraw>80){lastDraw=now;updateAllUI();}
        if(now-lastCitiesSync>1000&&!state.paused){lastCitiesSync=now;renderCitiesList();}requestAnimationFrame(animate);
      }
      window.addEventListener('load',()=>{resizeMainCanvas();setMode();renderCitiesList();updateAllUI();requestAnimationFrame(animate);});
    })();
  