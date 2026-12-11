/* ==========================================================================
   BAŞKAN: EFSANE TAKIM — FC 27 (2026/27) Güncel Gerçek Kulüpler, Gerçek Reytingler,
   Geniş Oyuncu Arama Havuzu, Serbest Oyuncular ve Zorlu Sürdürülebilir Ekonomi v3
   ========================================================================== */

window.GAME_DATA = {
  countries: [
    {
      id: "TR",
      name: "Türkiye",
      flag: "🇹🇷",
      cupName: "Ziraat Türkiye Kupası",
      leaguePrestige: [78, 66, 58, 50],
      euroSpots: { ucl: [1, 2], uel: [3, 4], uecl: [5], rel: 3 },
      firstNames: [
        "Arda", "Kenan", "Hakan", "Barış Alper", "Kerem", "Orkun", "Ferdi", "İsmail", "Semih", "Yunus",
        "Mert", "Uğurcan", "İrfan Can", "Oğuz", "Abdülkerim", "Kaan", "Salih", "Can", "Emirhan", "Eren",
        "Yusuf", "Rıdvan", "Taha", "Berat", "Mustafa", "Poyraz", "Efe", "Atakan", "Deniz", "Gökdeniz",
        "Cihan", "Taylan", "Doğucan", "Ahmetcan", "Yasin", "Ali", "Burak", "Metehan", "Ege", "Kartal"
      ],
      lastNames: [
        "Güler", "Yıldız", "Çalhanoğlu", "Yılmaz", "Aktürkoğlu", "Kökçü", "Kadıoğlu", "Yüksek", "Kılıçsoy", "Akgün",
        "Günok", "Çakır", "Kahveci", "Aydın", "Bardakcı", "Ayhan", "Özcan", "Uzun", "Topçu", "Elmalı",
        "Akçiçek", "Saatçı", "Altıkardeş", "Özdemir", "Hekimoğlu", "Demir", "Söyüncü", "Çelik", "Tıknaz", "Bulut",
        "Kabak", "Destanoğlu", "Alemdar", "Karazor", "Sarı", "Kutucu", "Akaydın", "Yardımcı", "Vural", "Karataş"
      ],
      tiers: [
        {
          level: 1,
          name: "Trendyol Süper Lig",
          baseTv: 520000,
          winPrize: 185000,
          baseOvr: 73,
          baseCap: 28000,
          baseCash: 10500000,
          clubs: [
            ["Galatasaray", "GS", "#a90432", "#fdb912", "RAMS Park", 52500, 44000000, 80],
            ["Fenerbahçe", "FB", "#ffed00", "#002d72", "Ülker Stadyumu", 47800, 40000000, 80],
            ["Beşiktaş", "BJK", "#f8f9fa", "#141414", "Tüpraş Stadyumu", 42500, 26000000, 77],
            ["Trabzonspor", "TS", "#7c162e", "#38b6ff", "Papara Park", 40800, 20000000, 76],
            ["Başakşehir FK", "IBFK", "#f37021", "#16294a", "Fatih Terim Stadyumu", 17100, 13000000, 74],
            ["Samsunspor", "SAM", "#d90429", "#ffffff", "Samsun 19 Mayıs", 33900, 10000000, 73],
            ["Göztepe", "GOZ", "#ffd100", "#d90429", "Gürsel Aksel Stadyumu", 20000, 11000000, 73],
            ["Eyüpspor", "EYP", "#f5b700", "#4c1d95", "Eyüp Stadyumu", 14500, 8800000, 72],
            ["Çaykur Rizespor", "RIZ", "#007f5f", "#0077b6", "Çaykur Didi Stadyumu", 15300, 8000000, 72],
            ["Konyaspor", "KON", "#1b8a3d", "#ffffff", "MEDAŞ Büyükşehir", 42000, 8500000, 72],
            ["Alanyaspor", "ALN", "#f77f00", "#1b8a3d", "GAİN Park", 10100, 7500000, 71],
            ["Gaziantep FK", "GFK", "#d90429", "#18181b", "Gaziantep Stadyumu", 33500, 7200000, 71],
            ["Kasımpaşa", "KAS", "#1d3557", "#ffffff", "Recep Tayyip Erdoğan", 14200, 7800000, 71],
            ["Kocaelispor", "KOC", "#1b8a3d", "#111111", "Yıldız Entegre Kocaeli", 34700, 7400000, 70],
            ["Gençlerbirliği", "GB", "#d90429", "#111111", "Eryaman Stadyumu", 20500, 6200000, 70],
            ["Çorum FK", "COR", "#d90429", "#111111", "Çorum Şehir Stadyumu", 15000, 5800000, 69],
            ["Erzurumspor FK", "ERZ", "#0077b6", "#ffffff", "Kazım Karabekir", 21300, 5500000, 69],
            ["Amed SK", "AMD", "#1b8a3d", "#d90429", "Diyarbakır Stadyumu", 33000, 6400000, 69]
          ]
        },
        {
          level: 2,
          name: "Trendyol 1. Lig",
          baseTv: 165000,
          winPrize: 55000,
          baseOvr: 66,
          baseCap: 15000,
          baseCash: 2400000,
          clubs: [
            ["Antalyaspor", "ANT", "#e63946", "#ffffff", "Corendon Airlines Park", 29300, 3800000, 68],
            ["Sivasspor", "SIV", "#d90429", "#ffffff", "BG Grup 4 Eylül", 27500, 3400000, 68],
            ["Kayserispor", "KAY", "#ffb703", "#d90429", "RHG Enertürk Enerji", 32800, 3200000, 67],
            ["Fatih Karagümrük", "FKG", "#d90429", "#111111", "Atatürk Olimpiyat", 18000, 2900000, 67],
            ["MKE Ankaragücü", "AG", "#ffd60a", "#001d3d", "Eryaman Stadyumu", 20500, 3100000, 67],
            ["Sakaryaspor", "SAK", "#1b8a3d", "#111111", "Yeni Sakarya Atatürk", 28100, 2600000, 66],
            ["Bursaspor", "BUR", "#1b8a3d", "#ffffff", "Yüzüncü Yıl Atatürk", 43300, 3400000, 66],
            ["Bandırmaspor", "BAN", "#800f2f", "#ffffff", "Bandırma 17 Eylül", 12700, 2200000, 66],
            ["Bodrum FK", "BOD", "#1b8a3d", "#ffffff", "Bodrum İlçe Stadyumu", 5000, 2500000, 66],
            ["Boluspor", "BOL", "#e63946", "#ffffff", "Bolu Atatürk", 8500, 2000000, 65],
            ["İstanbulspor", "IST", "#ffb703", "#111111", "Esenyurt Necmi Kadıoğlu", 7500, 2200000, 65],
            ["Pendikspor", "PEN", "#e63946", "#ffffff", "Pendik Stadyumu", 4500, 2100000, 65],
            ["Iğdır FK", "IGD", "#1b8a3d", "#ffffff", "Iğdır Şehir", 6000, 2400000, 65],
            ["Manisa FK", "MAN", "#212529", "#ffffff", "Manisa 19 Mayıs", 16500, 1950000, 64],
            ["Ümraniyespor", "UMR", "#d90429", "#ffffff", "Ümraniye Şehir", 3500, 1850000, 64],
            ["Keçiörengücü", "KEC", "#7e22ce", "#ffffff", "Aktepe Stadyumu", 4800, 1800000, 64]
          ]
        },
        {
          level: 3,
          name: "Nesine 2. Lig",
          baseTv: 55000,
          winPrize: 18000,
          baseOvr: 59,
          baseCap: 8000,
          baseCash: 850000,
          clubs: [
            ["Adana Demirspor", "ADS", "#0077b6", "#1d3557", "Yeni Adana Stadyumu", 33000, 1250000, 61],
            ["Eskişehirspor", "ESK", "#d90429", "#111111", "Eskişehir Yeni Atatürk", 32500, 1150000, 60],
            ["Altay", "ALT", "#212529", "#ffffff", "Alsancak Mustafa Denizli", 15000, 820000, 59],
            ["Elazığspor", "ELA", "#800f2f", "#ffffff", "Elazığ Atatürk", 18400, 920000, 60],
            ["Batman Petrolspor", "BAT", "#d90429", "#ffffff", "Batman Yeni Şehir", 15000, 980000, 60],
            ["Vanspor FK", "VAN", "#d90429", "#111111", "Van Atatürk", 10500, 880000, 59],
            ["Sarıyer", "SAR", "#1d3557", "#ffffff", "Yusuf Ziya Öniş", 4500, 900000, 59],
            ["Kastamonuspor", "KST", "#d90429", "#111111", "Gazi Stadyumu", 4500, 800000, 59],
            ["Menemen FK", "MEN", "#ffd60a", "#1d3557", "Menemen İlçe", 5000, 760000, 58],
            ["İskenderunspor", "ISK", "#f77f00", "#0077b6", "Kırıkhan Stadyumu", 5000, 760000, 58],
            ["68 Aksarayspor", "AKS", "#212529", "#ffffff", "Dağılgan Stadyumu", 5000, 740000, 58],
            ["1461 Trabzon FK", "TRK", "#800f2f", "#48cae4", "Ortahisar Yavuz Selim", 3000, 720000, 58],
            ["Fethiyespor", "FET", "#1d3557", "#ffffff", "Fethiye Şehir", 6500, 700000, 57],
            ["Bucaspor 1928", "BUC", "#ffd60a", "#1d3557", "Yeni Buca Stadyumu", 8800, 750000, 58]
          ]
        },
        {
          level: 4,
          name: "Nesine 3. Lig",
          baseTv: 22000,
          winPrize: 8000,
          baseOvr: 53,
          baseCap: 4200,
          baseCash: 360000,
          clubs: [
            ["Karşıyaka", "KSK", "#1b8a3d", "#d90429", "Alsancak Stadyumu", 15000, 520000, 55],
            ["Orduspor 1967", "ORD", "#6d28d9", "#ffffff", "Yeni Ordu Stadyumu", 16700, 440000, 55],
            ["Zonguldakspor", "ZON", "#d90429", "#1d3557", "Karaelmas Kemal Köksal", 13700, 380000, 54],
            ["Mersin İdman Yurdu", "MIY", "#d90429", "#1d3557", "Mersin Stadyumu", 25000, 410000, 54],
            ["Sebat Gençlik", "SEB", "#d90429", "#ffffff", "Akçaabat Fatih", 6200, 350000, 53],
            ["Düzcespor", "DUZ", "#d90429", "#1d3557", "Düzce 18 Temmuz", 7200, 340000, 53],
            ["Ayvalıkgücü", "AYV", "#d90429", "#ffffff", "Hüsnü Uğural", 3500, 310000, 52],
            ["Mardin 1969 Spor", "MRD", "#d90429", "#1d3557", "21 Kasım Şehir", 5700, 340000, 53],
            ["Edirnespor", "EDI", "#ffd60a", "#d90429", "25 Kasım Stadyumu", 5000, 300000, 52],
            ["Amasyaspor FK", "AMA", "#1b8a3d", "#ffffff", "12 Haziran Stadyumu", 7800, 300000, 52],
            ["Kütahyaspor", "KUT", "#0077b6", "#1d3557", "Dumlupınar Stadyumu", 11500, 330000, 53],
            ["Turgutluspor", "TUR", "#d90429", "#111111", "7 Eylül Stadyumu", 4100, 290000, 52],
            ["Pazarspor", "PAZ", "#0077b6", "#ffffff", "Pazar İlçe Stadyumu", 3200, 280000, 51],
            ["Çanakkale Dardanel", "DAR", "#d90429", "#ffffff", "18 Mart Stadyumu", 10500, 310000, 52]
          ]
        }
      ]
    },
    {
      id: "EN",
      name: "İngiltere",
      flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      cupName: "FA Cup",
      leaguePrestige: [90, 74, 64],
      euroSpots: { ucl: [1, 2, 3, 4], uel: [5, 6], uecl: [7], rel: 3 },
      firstNames: [
        "Bukayo", "Cole", "Phil", "Declan", "Ollie", "Kobbie", "Anthony", "Jarrod", "Morgan", "Trent",
        "Jarrad", "Marc", "Elliot", "Harvey", "Archie", "Ethan", "Myles", "Liam", "Adam", "Conor",
        "Eberechi", "Noni", "Levi", "Rico", "Tino", "Curtis", "Dominic", "James", "Jack", "Aaron"
      ],
      lastNames: [
        "Saka", "Palmer", "Foden", "Rice", "Watkins", "Mainoo", "Gordon", "Bowen", "Rogers", "Alexander-Arnold",
        "Branthwaite", "Guéhi", "Anderson", "Elliott", "Gray", "Nwaneri", "Lewis-Skelly", "Delap", "Wharton", "Gallagher",
        "Eze", "Madueke", "Colwill", "Lewis", "Livramento", "Jones", "Solanke", "Maddison", "Grealish", "Ramsdale"
      ],
      tiers: [
        {
          level: 1,
          name: "Premier League",
          baseTv: 2250000,
          winPrize: 580000,
          baseOvr: 80,
          baseCap: 45000,
          baseCash: 68000000,
          clubs: [
            ["Manchester City", "MCI", "#6cabdd", "#ffffff", "Etihad Stadium", 53400, 165000000, 86],
            ["Arsenal", "ARS", "#ef0107", "#ffffff", "Emirates Stadium", 60700, 140000000, 86],
            ["Liverpool", "LIV", "#c8102e", "#f6eb61", "Anfield", 61200, 138000000, 86],
            ["Chelsea", "CHE", "#034694", "#ffffff", "Stamford Bridge", 40300, 125000000, 83],
            ["Manchester United", "MUN", "#da291c", "#111111", "Old Trafford", 74300, 112000000, 82],
            ["Newcastle United", "NEW", "#241f20", "#ffffff", "St James' Park", 52300, 98000000, 81],
            ["Aston Villa", "AVL", "#670e36", "#95bfe5", "Villa Park", 42600, 86000000, 81],
            ["Tottenham Hotspur", "TOT", "#f8f9fa", "#132257", "Tottenham Hotspur Stadium", 62800, 94000000, 80],
            ["Brighton & Hove Albion", "BHA", "#0057b8", "#ffffff", "Amex Stadium", 31800, 74000000, 79],
            ["Nottingham Forest", "NFO", "#dd0000", "#ffffff", "City Ground", 30400, 68000000, 78],
            ["West Ham United", "WHU", "#7a263a", "#1bb1e7", "London Stadium", 62500, 72000000, 78],
            ["Crystal Palace", "CRY", "#1b458f", "#c4122e", "Selhurst Park", 25400, 62000000, 77],
            ["Fulham", "FUL", "#f8f9fa", "#111111", "Craven Cottage", 29600, 60000000, 77],
            ["AFC Bournemouth", "BOU", "#da291c", "#111111", "Vitality Stadium", 11300, 58000000, 77],
            ["Brentford", "BRE", "#e30613", "#ffffff", "Gtech Community Stadium", 17250, 56000000, 77],
            ["Wolverhampton", "WOL", "#fdb913", "#231f20", "Molineux Stadium", 31750, 54000000, 76],
            ["Everton", "EVE", "#003399", "#ffffff", "Everton Stadium", 52800, 58000000, 76],
            ["Leeds United", "LEE", "#f8f9fa", "#ffcd00", "Elland Road", 37600, 52000000, 75],
            ["Burnley", "BUR", "#6c1d45", "#99d6ea", "Turf Moor", 21900, 48000000, 75],
            ["Sunderland", "SUN", "#eb172b", "#ffffff", "Stadium of Light", 48700, 50000000, 75]
          ]
        },
        {
          level: 2,
          name: "EFL Championship",
          baseTv: 480000,
          winPrize: 145000,
          baseOvr: 71,
          baseCap: 26000,
          baseCash: 14000000,
          clubs: [
            ["Sheffield United", "SHU", "#ee2737", "#111111", "Bramall Lane", 32000, 18000000, 72],
            ["Leicester City", "LEI", "#003090", "#fdbe11", "King Power Stadium", 32200, 22000000, 73],
            ["Southampton", "SOU", "#d71920", "#ffffff", "St Mary's Stadium", 32300, 20000000, 73],
            ["Ipswich Town", "IPS", "#3a64a3", "#ffffff", "Portman Road", 30000, 17000000, 72],
            ["Coventry City", "COV", "#59b2e6", "#1d3557", "CBS Arena", 32600, 13000000, 71],
            ["Middlesbrough", "MID", "#e11b22", "#ffffff", "Riverside Stadium", 34700, 13500000, 71],
            ["West Bromwich Albion", "WBA", "#122f67", "#ffffff", "The Hawthorns", 26800, 12000000, 70],
            ["Norwich City", "NOR", "#fff200", "#00a650", "Carrow Road", 27200, 12000000, 70],
            ["Birmingham City", "BIR", "#00509d", "#ffffff", "St Andrew's", 29400, 16000000, 71],
            ["Wrexham AFC", "WRX", "#d90429", "#ffffff", "Racecourse Ground", 13300, 15500000, 70],
            ["Bristol City", "BRC", "#e21836", "#ffffff", "Ashton Gate", 27000, 11500000, 70],
            ["Blackburn Rovers", "ROV", "#009ee0", "#ffffff", "Ewood Park", 31300, 11000000, 70]
          ]
        }
      ]
    },
    {
      id: "ES",
      name: "İspanya",
      flag: "🇪🇸",
      cupName: "Copa del Rey",
      leaguePrestige: [88, 71],
      euroSpots: { ucl: [1, 2, 3, 4], uel: [5, 6], uecl: [7], rel: 3 },
      firstNames: [
        "Lamine", "Pedri", "Gavi", "Dani", "Nico", "Rodri", "Álvaro", "Mikel", "Ferran", "Pau",
        "Álex", "Alejandro", "Fermín", "Yeremy", "Martín", "Unai", "Marc", "Samu", "Pablo", "Isco"
      ],
      lastNames: [
        "Yamal", "González", "Olmo", "Williams", "Hernández", "Oyarzabal", "Torres", "Cubarsí", "Baena", "Balde",
        "López", "Pino", "Zubimendi", "Simón", "Casadó", "Barrios", "Méndez", "Sancet", "Huijsen", "García"
      ],
      tiers: [
        {
          level: 1,
          name: "LaLiga EA Sports",
          baseTv: 1650000,
          winPrize: 420000,
          baseOvr: 78,
          baseCap: 38000,
          baseCash: 42000000,
          clubs: [
            ["Real Madrid", "RMA", "#f8f9fa", "#d4af37", "Santiago Bernabéu", 81000, 160000000, 87],
            ["FC Barcelona", "BAR", "#004d98", "#a50044", "Spotify Camp Nou", 65000, 105000000, 86],
            ["Atlético Madrid", "ATM", "#cb3524", "#272e61", "Riyadh Air Metropolitano", 70400, 82000000, 83],
            ["Athletic Bilbao", "ATH", "#ee2523", "#ffffff", "San Mamés", 53300, 54000000, 80],
            ["Villarreal CF", "VIL", "#ffe667", "#005187", "La Cerámica", 23000, 48000000, 79],
            ["Real Sociedad", "RSO", "#0067b1", "#ffffff", "Reale Arena", 39500, 46000000, 78],
            ["Real Betis", "BET", "#0bb363", "#ffffff", "Benito Villamarín", 60700, 40000000, 78],
            ["Sevilla FC", "SEV", "#f8f9fa", "#d90429", "Ramón Sánchez-Pizjuán", 42700, 30000000, 76],
            ["Valencia CF", "VAL", "#f8f9fa", "#ff6900", "Mestalla", 49400, 26000000, 75],
            ["Girona FC", "GIR", "#d90429", "#ffffff", "Montilivi", 14600, 32000000, 76],
            ["Celta Vigo", "CEL", "#8ac3ee", "#ffffff", "Balaídos", 24800, 24000000, 75],
            ["CA Osasuna", "OSA", "#a4133c", "#1d3557", "El Sadar", 23500, 22000000, 75],
            ["RCD Mallorca", "MAL", "#d90429", "#111111", "Son Moix", 23100, 21000000, 74],
            ["Rayo Vallecano", "RAY", "#f8f9fa", "#d90429", "Vallecas", 14700, 18000000, 74],
            ["Getafe CF", "GET", "#005999", "#ffffff", "Coliseum", 16500, 20000000, 74],
            ["RCD Espanyol", "ESP", "#007fc8", "#ffffff", "RCDE Stadium", 40000, 21000000, 74],
            ["Deportivo Alavés", "ALA", "#0057a4", "#ffffff", "Mendizorrotza", 19800, 17000000, 73],
            ["UD Las Palmas", "LPA", "#ffe600", "#0053a0", "Gran Canaria", 32400, 17500000, 73],
            ["Levante UD", "LEV", "#004e89", "#a4133c", "Ciutat de València", 26300, 16500000, 73],
            ["Elche CF", "ELC", "#008542", "#ffffff", "Martínez Valero", 31300, 16000000, 72]
          ]
        },
        {
          level: 2,
          name: "LaLiga Hypermotion",
          baseTv: 270000,
          winPrize: 88000,
          baseOvr: 69,
          baseCap: 20000,
          baseCash: 8000000,
          clubs: [
            ["Racing Santander", "RAC", "#2b9348", "#ffffff", "El Sardinero", 22200, 9200000, 71],
            ["UD Almería", "ALM", "#d90429", "#ffffff", "UD Almería Stadium", 18300, 11500000, 71],
            ["Granada CF", "GRA", "#d90429", "#ffffff", "Nuevo Los Cármenes", 19300, 9500000, 70],
            ["Real Zaragoza", "ZAR", "#f8f9fa", "#00509d", "La Romareda", 33600, 8600000, 70],
            ["Deportivo La Coruña", "DEP", "#00509d", "#ffffff", "Riazor", 32400, 9000000, 70],
            ["Sporting Gijón", "SPO", "#d90429", "#ffffff", "El Molinón", 29300, 7800000, 69],
            ["Málaga CF", "MLG", "#48cae4", "#ffffff", "La Rosaleda", 30000, 7800000, 69],
            ["Cádiz CF", "CAD", "#ffd60a", "#00509d", "Nuevo Mirandilla", 20700, 7500000, 69],
            ["Real Valladolid", "VLL", "#5b2b82", "#ffffff", "José Zorrilla", 27600, 8500000, 70],
            ["SD Eibar", "EIB", "#a4133c", "#004e89", "Ipurua", 8100, 6800000, 68]
          ]
        }
      ]
    },
    {
      id: "DE",
      name: "Almanya",
      flag: "🇩🇪",
      cupName: "DFB-Pokal",
      leaguePrestige: [86, 71],
      euroSpots: { ucl: [1, 2, 3, 4], uel: [5, 6], uecl: [7], rel: 3 },
      firstNames: [
        "Florian", "Jamal", "Joshua", "Aleksandar", "Maximilian", "Deniz", "Angelo", "Nico", "Jonathan", "Karim",
        "Felix", "Julian", "David", "Rocco", "Brajan", "Tom", "Paul", "Robin", "Serge", "Tim"
      ],
      lastNames: [
        "Wirtz", "Musiala", "Kimmich", "Pavlović", "Beier", "Undav", "Stiller", "Schlotterbeck", "Tah", "Adeyemi",
        "Nmecha", "Brandt", "Raum", "Führich", "Reitz", "Gruda", "Bischof", "Wanner", "Koch", "Burkardt"
      ],
      tiers: [
        {
          level: 1,
          name: "Bundesliga",
          baseTv: 1580000,
          winPrize: 390000,
          baseOvr: 78,
          baseCap: 42000,
          baseCash: 40000000,
          clubs: [
            ["Bayern München", "FCB", "#dc052d", "#ffffff", "Allianz Arena", 75000, 128000000, 86],
            ["Bayer Leverkusen", "B04", "#e32221", "#111111", "BayArena", 30200, 72000000, 82],
            ["Borussia Dortmund", "BVB", "#fde100", "#111111", "Signal Iduna Park", 81300, 74000000, 82],
            ["RB Leipzig", "RBL", "#f8f9fa", "#dd0741", "Red Bull Arena", 47000, 68000000, 81],
            ["VfB Stuttgart", "VFB", "#f8f9fa", "#e32219", "MHPArena", 60000, 48000000, 79],
            ["Eintracht Frankfurt", "SGE", "#e1000f", "#111111", "Deutsche Bank Park", 58000, 52000000, 79],
            ["SC Freiburg", "SCF", "#d90429", "#111111", "Europa-Park Stadion", 34700, 34000000, 77],
            ["Werder Bremen", "SVW", "#1d9053", "#ffffff", "Weserstadion", 42100, 28000000, 76],
            ["Borussia M'gladbach", "BMG", "#f8f9fa", "#1b8a3d", "Borussia-Park", 54000, 30000000, 76],
            ["VfL Wolfsburg", "WOB", "#65b32e", "#ffffff", "Volkswagen Arena", 28900, 38000000, 76],
            ["1. FSV Mainz 05", "M05", "#c3141e", "#ffffff", "MEWA Arena", 33300, 26000000, 75],
            ["FC Augsburg", "FCA", "#ba3733", "#ffffff", "WWK Arena", 30660, 24000000, 75],
            ["TSG Hoffenheim", "TSG", "#1961b5", "#ffffff", "PreZero Arena", 30150, 29000000, 75],
            ["1. FC Union Berlin", "FCU", "#d4011d", "#ffffff", "An der Alten Försterei", 22012, 24000000, 74],
            ["Hamburger SV", "HSV", "#005ca9", "#ffffff", "Volksparkstadion", 57000, 28000000, 75],
            ["1. FC Köln", "KOE", "#ed1c24", "#ffffff", "RheinEnergieStadion", 50000, 26000000, 75],
            ["1. FC Heidenheim", "HDH", "#e2001a", "#003e7e", "Voith-Arena", 15000, 18000000, 73],
            ["FC St. Pauli", "STP", "#624839", "#ffffff", "Millerntor-Stadion", 29500, 19000000, 73]
          ]
        },
        {
          level: 2,
          name: "2. Bundesliga",
          baseTv: 290000,
          winPrize: 92000,
          baseOvr: 70,
          baseCap: 29000,
          baseCash: 9500000,
          clubs: [
            ["FC Schalke 04", "S04", "#004d9d", "#ffffff", "VELTINS-Arena", 62200, 12500000, 71],
            ["Hertha BSC", "BSC", "#005ca9", "#ffffff", "Olympiastadion", 74600, 11500000, 71],
            ["1. FC Kaiserslautern", "FCK", "#d90429", "#ffffff", "Fritz-Walter-Stadion", 49300, 9200000, 70],
            ["Fortuna Düsseldorf", "F95", "#d90429", "#ffffff", "Merkur Spiel-Arena", 54600, 9800000, 70],
            ["Hannover 96", "H96", "#d90429", "#1b8a3d", "Heinz von Heiden Arena", 49000, 9000000, 70],
            ["1. FC Nürnberg", "FCN", "#a4133c", "#ffffff", "Max-Morlock-Stadion", 50000, 8800000, 69],
            ["Karlsruher SC", "KSC", "#00509d", "#ffffff", "BBBank Wildpark", 34300, 8200000, 69],
            ["SC Paderborn 07", "SCP", "#00509d", "#111111", "Home Deluxe Arena", 15000, 7600000, 69],
            ["Dynamo Dresden", "SGD", "#ffd60a", "#111111", "Rudolf-Harbig-Stadion", 32200, 7200000, 68],
            ["Arminia Bielefeld", "DSC", "#00509d", "#111111", "SchücoArena", 27300, 7200000, 68]
          ]
        }
      ]
    },
    {
      id: "IT",
      name: "İtalya",
      flag: "🇮🇹",
      cupName: "Coppa Italia",
      leaguePrestige: [87, 71],
      euroSpots: { ucl: [1, 2, 3, 4], uel: [5, 6], uecl: [7], rel: 3 },
      firstNames: [
        "Nicolò", "Alessandro", "Federico", "Riccardo", "Sandro", "Gianluigi", "Matteo", "Lorenzo", "Andrea", "Samuele",
        "Davide", "Destiny", "Giacomo", "Giovanni", "Pietro", "Marco", "Francesco", "Tommaso", "Giorgio", "Raoul"
      ],
      lastNames: [
        "Barella", "Bastoni", "Dimarco", "Calafiori", "Tonali", "Donnarumma", "Retegui", "Pellegrini", "Cambiaso", "Ricci",
        "Frattesi", "Udogie", "Raspadori", "Di Lorenzo", "Comuzzo", "Carnesecchi", "Camarda", "Baldanzi", "Scalvini", "Bellanova"
      ],
      tiers: [
        {
          level: 1,
          name: "Serie A Enilive",
          baseTv: 1520000,
          winPrize: 380000,
          baseOvr: 78,
          baseCap: 39000,
          baseCash: 38000000,
          clubs: [
            ["Inter Milano", "INT", "#010e80", "#111111", "Giuseppe Meazza (San Siro)", 75800, 82000000, 85],
            ["SSC Napoli", "NAP", "#12a0d7", "#ffffff", "Stadio Diego Armando Maradona", 54700, 70000000, 83],
            ["AC Milan", "MIL", "#fb090b", "#111111", "San Siro", 75800, 72000000, 83],
            ["Juventus", "JUV", "#f8f9fa", "#111111", "Allianz Stadium", 41500, 74000000, 83],
            ["Atalanta BC", "ATA", "#1e71b8", "#111111", "Gewiss Stadium", 24950, 58000000, 82],
            ["AS Roma", "ROM", "#8e1f2f", "#f0bc42", "Stadio Olimpico", 70600, 52000000, 80],
            ["SS Lazio", "LAZ", "#87d8f7", "#ffffff", "Stadio Olimpico", 70600, 44000000, 79],
            ["ACF Fiorentina", "FIO", "#482e92", "#ffffff", "Artemio Franchi", 43100, 42000000, 79],
            ["Bologna FC", "BOL", "#1a2f48", "#a21c26", "Renato Dall'Ara", 36500, 38000000, 78],
            ["Como 1907", "COM", "#0055a4", "#ffffff", "Giuseppe Sinigaglia", 13600, 44000000, 76],
            ["Torino FC", "TOR", "#8a1e2e", "#ffffff", "Olimpico Grande Torino", 28100, 28000000, 76],
            ["Udinese Calcio", "UDI", "#f8f9fa", "#111111", "Bluenergy Stadium", 25100, 25000000, 75],
            ["Genoa CFC", "GEN", "#b11226", "#0b2239", "Luigi Ferraris", 33200, 24000000, 75],
            ["Parma Calcio", "PAR", "#ffd100", "#00338d", "Ennio Tardini", 22300, 24000000, 74],
            ["Cagliari Calcio", "CAG", "#002350", "#b21f2d", "Unipol Domus", 16400, 21000000, 74],
            ["US Sassuolo", "SAS", "#00a752", "#111111", "Mapei Stadium", 21500, 23000000, 74],
            ["Hellas Verona", "VER", "#00338d", "#ffd100", "Marcantonio Bentegodi", 31700, 20000000, 73],
            ["US Lecce", "LEC", "#ffd100", "#c8102e", "Via del Mare", 31500, 19000000, 73],
            ["Palermo FC", "PAL", "#f38fb1", "#111111", "Renzo Barbera", 36300, 22000000, 73],
            ["UC Sampdoria", "SAM", "#0057b8", "#ffffff", "Luigi Ferraris", 33200, 21000000, 73]
          ]
        },
        {
          level: 2,
          name: "Serie BKT",
          baseTv: 250000,
          winPrize: 82000,
          baseOvr: 69,
          baseCap: 19000,
          baseCash: 7500000,
          clubs: [
            ["Empoli FC", "EMP", "#0057b8", "#ffffff", "Carlo Castellani", 16200, 9000000, 71],
            ["AC Monza", "MON", "#d90429", "#ffffff", "U-Power Stadium", 17100, 9200000, 71],
            ["Venezia FC", "VEN", "#111111", "#f37021", "Pier Luigi Penzo", 12000, 8200000, 70],
            ["Spezia Calcio", "SPE", "#f8f9fa", "#111111", "Alberto Picco", 11900, 7800000, 70],
            ["US Cremonese", "CRE", "#9a9a9a", "#d90429", "Giovanni Zini", 15100, 8000000, 70],
            ["Pisa SC", "PIS", "#00509d", "#111111", "Arena Garibaldi", 14800, 7600000, 69],
            ["SSC Bari", "BAR", "#f8f9fa", "#d90429", "San Nicola", 58200, 8400000, 69],
            ["Frosinone Calcio", "FRO", "#ffd100", "#0057b8", "Benito Stirpe", 16200, 7400000, 69],
            ["Brescia Calcio", "BRE", "#0057b8", "#ffffff", "Mario Rigamonti", 19500, 7200000, 69],
            ["Salernitana", "SAL", "#6d1829", "#ffffff", "Arechi", 29700, 7600000, 69]
          ]
        }
      ]
    },
    {
      id: "FR",
      name: "Fransa",
      flag: "🇫🇷",
      cupName: "Coupe de France",
      leaguePrestige: [84, 69],
      euroSpots: { ucl: [1, 2, 3, 4], uel: [5, 6], uecl: [7], rel: 3 },
      firstNames: [
        "Kylian", "Ousmane", "Bradley", "Warren", "Désiré", "Eduardo", "Aurélien", "William", "Theo", "Jules",
        "Rayan", "Lucas", "Mathys", "Maghnes", "Leny", "Manu", "Malo", "Khéphren", "Eli", "Ayyoub"
      ],
      lastNames: [
        "Mbappé", "Dembélé", "Barcola", "Zaïre-Emery", "Doué", "Camavinga", "Tchouaméni", "Saliba", "Hernández", "Koundé",
        "Cherki", "Chevalier", "Tel", "Akliouche", "Yoro", "Koné", "Gusto", "Thuram", "Kroupi", "Bouaddi"
      ],
      tiers: [
        {
          level: 1,
          name: "Ligue 1 McDonald's",
          baseTv: 1120000,
          winPrize: 310000,
          baseOvr: 77,
          baseCap: 36000,
          baseCash: 32000000,
          clubs: [
            ["Paris Saint-Germain", "PSG", "#004170", "#da291c", "Parc des Princes", 47900, 150000000, 86],
            ["Olympique de Marseille", "OM", "#2faee0", "#ffffff", "Stade Vélodrome", 67300, 56000000, 81],
            ["AS Monaco", "MON", "#e51b24", "#ffffff", "Stade Louis-II", 18500, 58000000, 81],
            ["LOSC Lille", "LIL", "#e01e13", "#1d2951", "Stade Pierre-Mauroy", 50100, 44000000, 79],
            ["Olympique Lyonnais", "OL", "#14387f", "#da291c", "Groupama Stadium", 59100, 42000000, 79],
            ["OGC Nice", "NIC", "#d90429", "#111111", "Allianz Riviera", 36100, 38000000, 78],
            ["RC Lens", "RCL", "#e30613", "#ffd200", "Stade Bollaert-Delelis", 38200, 34000000, 77],
            ["RC Strasbourg", "RCS", "#009ee0", "#ffffff", "Stade de la Meinau", 26100, 36000000, 77],
            ["Stade Rennais", "REN", "#d90429", "#111111", "Roazhon Park", 29700, 34000000, 77],
            ["Stade Brestois 29", "BRE", "#d90429", "#ffffff", "Francis-Le Blé", 15200, 24000000, 76],
            ["Toulouse FC", "TFC", "#5b2b82", "#ffffff", "Stadium de Toulouse", 33100, 23000000, 75],
            ["FC Nantes", "FCN", "#ffd60a", "#1b8a3d", "La Beaujoire", 35300, 22000000, 75],
            ["AJ Auxerre", "AJA", "#f8f9fa", "#0057b8", "Abbé-Deschamps", 18500, 19000000, 74],
            ["AS Saint-Étienne", "ASSE", "#00854a", "#ffffff", "Geoffroy-Guichard", 41900, 22000000, 74],
            ["FC Lorient", "FCL", "#f37021", "#111111", "Stade du Moustoir", 18800, 19000000, 74],
            ["Paris FC", "PFC", "#0b2239", "#38bdf8", "Stade Jean-Bouin", 20000, 35000000, 75],
            ["Angers SCO", "ANG", "#111111", "#ffffff", "Raymond Kopa", 19800, 16500000, 73],
            ["Le Havre AC", "HAC", "#002350", "#75b2dd", "Stade Océane", 25100, 16500000, 73]
          ]
        },
        {
          level: 2,
          name: "Ligue 2 BKT",
          baseTv: 210000,
          winPrize: 70000,
          baseOvr: 68,
          baseCap: 18000,
          baseCash: 6500000,
          clubs: [
            ["Stade de Reims", "SDR", "#d90429", "#ffffff", "Auguste-Delaune", 21000, 9500000, 71],
            ["Montpellier HSC", "MHSC", "#002350", "#f37021", "La Mosson", 22000, 8800000, 70],
            ["FC Metz", "FCM", "#7c162e", "#ffffff", "Saint-Symphorien", 28700, 8200000, 70],
            ["SM Caen", "SMC", "#00338d", "#d90429", "Michel d'Ornano", 20300, 7200000, 69],
            ["EA Guingamp", "EAG", "#d90429", "#111111", "Stade de Roudourou", 18300, 6800000, 69],
            ["SC Bastia", "SCB", "#0057b8", "#ffffff", "Armand-Cesari", 16000, 6400000, 68],
            ["Grenoble Foot 38", "GF38", "#0057b8", "#ffffff", "Stade des Alpes", 20000, 6400000, 68],
            ["Amiens SC", "ASC", "#f8f9fa", "#111111", "Licorne", 12000, 6200000, 68],
            ["Red Star FC", "RED", "#00854a", "#ffffff", "Stade Bauer", 10000, 6500000, 68],
            ["Troyes AC", "EST", "#0057b8", "#ffffff", "Stade de l'Aube", 20400, 7000000, 69]
          ]
        }
      ]
    },
    {
      id: "PT",
      name: "Portekiz",
      flag: "🇵🇹",
      cupName: "Taça de Portugal",
      leaguePrestige: [81, 66],
      euroSpots: { ucl: [1, 2], uel: [3, 4], uecl: [5], rel: 3 },
      firstNames: [
        "Rafael", "Bruno", "João", "Pedro", "Gonçalo", "Diogo", "Vitinha", "Nuno", "António", "Rodrigo",
        "Geovany", "Francisco", "Renato", "Fábio", "Tiago", "Tomás", "Gustavo", "Martim", "Henrique", "Mateus"
      ],
      lastNames: [
        "Leão", "Fernandes", "Neves", "Neto", "Inácio", "Costa", "Mendes", "Silva", "Mora", "Quenda",
        "Conceição", "Trincão", "Araújo", "Veiga", "Essugo", "Fernandes", "Sá", "Ribeiro", "Pereira", "Tavares"
      ],
      tiers: [
        {
          level: 1,
          name: "Liga Portugal Betclic",
          baseTv: 620000,
          winPrize: 195000,
          baseOvr: 74,
          baseCap: 24000,
          baseCash: 14000000,
          clubs: [
            ["Sporting CP", "SCP", "#008057", "#ffffff", "Estádio José Alvalade", 50095, 48000000, 82],
            ["SL Benfica", "BEN", "#e83030", "#ffffff", "Estádio da Luz", 64642, 52000000, 82],
            ["FC Porto", "POR", "#00428c", "#ffffff", "Estádio do Dragão", 50033, 44000000, 81],
            ["SC Braga", "BRA", "#c8102e", "#ffffff", "Estádio Municipal de Braga", 30286, 24000000, 77],
            ["Vitória SC", "VIT", "#f8f9fa", "#111111", "D. Afonso Henriques", 30000, 15000000, 75],
            ["FC Famalicão", "FAM", "#00428c", "#ffffff", "Municipal de Famalicão", 5200, 12500000, 74],
            ["CD Santa Clara", "STC", "#d90429", "#ffffff", "São Miguel", 12500, 10500000, 73],
            ["Casa Pia AC", "CAS", "#111111", "#ffffff", "Rio Maior", 7000, 9500000, 72],
            ["GD Estoril Praia", "EST", "#ffd60a", "#00428c", "António Coimbra", 8000, 9500000, 72],
            ["Moreirense FC", "MOR", "#00854a", "#ffffff", "Parque Joaquim Almeida", 6150, 9000000, 72],
            ["Rio Ave FC", "RIO", "#00854a", "#ffffff", "Estádio dos Arcos", 5300, 9000000, 72],
            ["Gil Vicente FC", "GIL", "#d90429", "#00428c", "Cidade de Barcelos", 12000, 8800000, 72],
            ["FC Arouca", "ARO", "#ffd60a", "#00428c", "Municipal de Arouca", 5600, 8200000, 71],
            ["CD Nacional", "NAC", "#111111", "#ffffff", "Estádio da Madeira", 5200, 7800000, 71],
            ["Estrela Amadora", "EAM", "#d90429", "#00854a", "José Gomes", 9288, 7600000, 71],
            ["AVS Futebol", "AVS", "#d90429", "#ffffff", "Estádio do CD Aves", 6230, 7400000, 70],
            ["Boavista FC", "BOA", "#111111", "#ffffff", "Estádio do Bessa", 28263, 8500000, 71],
            ["FC Alverca", "ALV", "#00428c", "#d90429", "Complexo de Alverca", 7700, 7200000, 70]
          ]
        },
        {
          level: 2,
          name: "Liga Portugal 2",
          baseTv: 145000,
          winPrize: 48000,
          baseOvr: 66,
          baseCap: 10000,
          baseCash: 2800000,
          clubs: [
            ["SC Farense", "FAR", "#111111", "#ffffff", "São Luís", 7000, 3400000, 68],
            ["CD Tondela", "TON", "#ffd60a", "#00854a", "João Cardoso", 5000, 3200000, 68],
            ["CS Marítimo", "MAR", "#00854a", "#d90429", "Estádio do Marítimo", 10600, 3600000, 68],
            ["FC Vizela", "VIZ", "#0057b8", "#ffffff", "Estádio do FC Vizela", 6000, 3000000, 67],
            ["GD Chaves", "CHA", "#d90429", "#00428c", "Municipal de Chaves", 8400, 3000000, 67],
            ["Paços de Ferreira", "PAC", "#ffd60a", "#00854a", "Capital do Móvel", 9076, 2900000, 67],
            ["Portimonense SC", "PTM", "#111111", "#ffffff", "Municipal de Portimão", 4961, 2900000, 67],
            ["Académico de Viseu", "ACV", "#111111", "#ffffff", "Fontelo", 6912, 2700000, 66],
            ["União de Leiria", "UDL", "#f8f9fa", "#d90429", "Dr. Magalhães Pessoa", 23888, 3000000, 66],
            ["SCU Torreense", "TOR", "#00428c", "#d90429", "Manuel Marques", 2431, 2500000, 66]
          ]
        }
      ]
    },
    {
      id: "NL",
      name: "Hollanda",
      flag: "🇳🇱",
      cupName: "KNVB Beker",
      leaguePrestige: [80, 66],
      euroSpots: { ucl: [1, 2], uel: [3, 4], uecl: [5], rel: 3 },
      firstNames: [
        "Virgil", "Frenkie", "Xavi", "Cody", "Ryan", "Tijjani", "Jeremie", "Micky", "Jorrel", "Brian",
        "Kenneth", "Quinten", "Joey", "Mats", "Bart", "Jurriën", "Noa", "Sem", "Kees", "Givairo"
      ],
      lastNames: [
        "van Dijk", "de Jong", "Simons", "Gakpo", "Gravenberch", "Reijnders", "Frimpong", "van de Ven", "Hato", "Brobbey",
        "Taylor", "Timber", "Veerman", "Wieffer", "Verbruggen", "Timber", "Lang", "Steijn", "Smit", "Read"
      ],
      tiers: [
        {
          level: 1,
          name: "Eredivisie",
          baseTv: 600000,
          winPrize: 185000,
          baseOvr: 74,
          baseCap: 25000,
          baseCash: 13500000,
          clubs: [
            ["PSV Eindhoven", "PSV", "#ed1c24", "#ffffff", "Philips Stadion", 35000, 46000000, 81],
            ["AFC Ajax", "AJA", "#d2122e", "#ffffff", "Johan Cruijff ArenA", 55865, 48000000, 80],
            ["Feyenoord", "FEY", "#e30613", "#111111", "De Kuip", 47500, 42000000, 80],
            ["AZ Alkmaar", "AZA", "#db0029", "#ffffff", "AFAS Stadion", 19478, 25000000, 77],
            ["FC Twente", "TWE", "#e2001a", "#ffffff", "De Grolsch Veste", 30205, 21000000, 76],
            ["FC Utrecht", "UTR", "#e30613", "#ffffff", "Stadion Galgenwaard", 23750, 17500000, 75],
            ["Go Ahead Eagles", "GAE", "#e30613", "#ffd60a", "De Adelaarshorst", 10000, 12000000, 74],
            ["NEC Nijmegen", "NEC", "#e30613", "#00854a", "Goffertstadion", 12500, 11500000, 73],
            ["SC Heerenveen", "HEE", "#0057b8", "#ffffff", "Abe Lenstra Stadion", 27224, 12000000, 73],
            ["FC Groningen", "GRO", "#00854a", "#ffffff", "Euroborg", 22550, 11000000, 73],
            ["Sparta Rotterdam", "SPA", "#e30613", "#ffffff", "Het Kasteel", 11000, 10500000, 73],
            ["PEC Zwolle", "PEC", "#0057b8", "#ffffff", "MAC³PARK Stadion", 14000, 9500000, 72],
            ["Heracles Almelo", "HER", "#111111", "#ffffff", "Asito Stadion", 12080, 9000000, 72],
            ["Fortuna Sittard", "FOR", "#ffd60a", "#00854a", "Fortuna Sittard Stadion", 12500, 9000000, 72],
            ["NAC Breda", "NAC", "#ffd60a", "#111111", "Rat Verlegh Stadion", 19000, 9500000, 72],
            ["Willem II", "WIL", "#d90429", "#00428c", "Koning Willem II", 14700, 8800000, 71],
            ["SBV Excelsior", "EXC", "#e30613", "#111111", "Van Donge & De Roo", 4400, 8200000, 71],
            ["FC Volendam", "VOL", "#f37021", "#111111", "Kras Stadion", 6984, 8000000, 70]
          ]
        },
        {
          level: 2,
          name: "Keuken Kampioen Divisie",
          baseTv: 140000,
          winPrize: 45000,
          baseOvr: 66,
          baseCap: 11000,
          baseCash: 2600000,
          clubs: [
            ["RKC Waalwijk", "RKC", "#ffd60a", "#0057b8", "Mandemakers Stadion", 7508, 3400000, 68],
            ["Almere City FC", "ALM", "#e30613", "#111111", "Yanmar Stadion", 4501, 3200000, 68],
            ["ADO Den Haag", "ADO", "#00854a", "#ffd60a", "Bingoal Stadion", 15000, 3600000, 68],
            ["SC Cambuur", "CAM", "#ffd60a", "#0057b8", "Kooi Stadion", 15000, 3200000, 68],
            ["De Graafschap", "GRA", "#0057b8", "#ffffff", "De Vijverberg", 12600, 3000000, 67],
            ["FC Emmen", "EMM", "#e30613", "#ffffff", "De Oude Meerdijk", 8600, 2900000, 67],
            ["Roda JC", "ROD", "#ffd60a", "#111111", "Parkstad Limburg", 19979, 3000000, 67],
            ["Vitesse", "VIT", "#ffd60a", "#111111", "GelreDome", 21248, 3100000, 67],
            ["VVV-Venlo", "VVV", "#ffd60a", "#111111", "De Koel", 8000, 2600000, 66],
            ["FC Dordrecht", "DOR", "#00854a", "#ffffff", "M-Scores Stadion", 4100, 2500000, 66]
          ]
        }
      ]
    },
    {
      id: "BR",
      name: "Brezilya",
      flag: "🇧🇷",
      cupName: "Copa do Brasil",
      continentalType: "conmebol",
      leaguePrestige: [81, 68],
      euroSpots: { ucl: [1, 2, 3, 4], uel: [5, 6, 7, 8], uecl: [9, 10], rel: 4 },
      firstNames: [
        "Vinícius", "Estêvão", "Endrick", "Pedro", "Gabriel", "Bruno", "Lucas", "Matheus", "Raphinha", "Gerson",
        "Savinho", "João", "Luiz", "Murillo", "Igor", "Kauã", "Vitor", "Breno", "Danilo", "Caio"
      ],
      lastNames: [
        "Júnior", "Willian", "Roque", "Barbosa", "Magalhães", "Guimarães", "Paquetá", "Cunha", "Henrique", "Santos",
        "Oliveira", "Silva", "Costa", "Jesus", "Teixeira", "Reis", "Gomes", "Almeida", "Souza", "Ferreira"
      ],
      tiers: [
        {
          level: 1,
          name: "Brasileirão Série A",
          baseTv: 690000,
          winPrize: 215000,
          baseOvr: 75,
          baseCap: 46000,
          baseCash: 16500000,
          clubs: [
            ["CR Flamengo", "FLA", "#c8102e", "#111111", "Estádio do Maracanã", 78838, 48000000, 81],
            ["SE Palmeiras", "PAL", "#006437", "#ffffff", "Allianz Parque", 43713, 45000000, 81],
            ["Botafogo FR", "BOT", "#111111", "#ffffff", "Nilton Santos", 46831, 36000000, 79],
            ["São Paulo FC", "SAO", "#d90429", "#111111", "MorumBIS", 66795, 28000000, 78],
            ["SC Internacional", "INT", "#e30613", "#ffffff", "Estádio Beira-Rio", 50842, 27000000, 78],
            ["SC Corinthians", "COR", "#f8f9fa", "#111111", "Neo Química Arena", 49205, 30000000, 78],
            ["Atlético Mineiro", "CAM", "#111111", "#ffffff", "Arena MRV", 44892, 28000000, 78],
            ["Cruzeiro EC", "CRU", "#00509d", "#ffffff", "Mineirão", 61927, 26000000, 77],
            ["Fluminense FC", "FLU", "#7c162e", "#006437", "Estádio do Maracanã", 78838, 25000000, 77],
            ["Grêmio FBPA", "GRE", "#0d80bf", "#111111", "Arena do Grêmio", 55662, 23000000, 76],
            ["EC Bahia", "BAH", "#0057b8", "#e30613", "Arena Fonte Nova", 47907, 26000000, 76],
            ["Fortaleza EC", "FOR", "#00428c", "#d90429", "Arena Castelão", 63903, 21000000, 76],
            ["Santos FC", "SAN", "#f8f9fa", "#111111", "Vila Belmiro", 16068, 22000000, 76],
            ["CR Vasco da Gama", "VAS", "#111111", "#ffffff", "São Januário", 21880, 19500000, 75],
            ["RB Bragantino", "RBB", "#f8f9fa", "#dd0741", "Nabi Abi Chedid", 15010, 22000000, 75],
            ["Athletico Paranaense", "CAP", "#d90429", "#111111", "Ligga Arena", 42372, 18500000, 75],
            ["EC Vitória", "VIT", "#d90429", "#111111", "Barradão", 30618, 14000000, 73],
            ["EC Juventude", "JUV", "#00854a", "#ffffff", "Alfredo Jaconi", 19924, 12500000, 73],
            ["Sport Recife", "SPT", "#d90429", "#111111", "Ilha do Retiro", 32983, 13000000, 73],
            ["Ceará SC", "CEA", "#111111", "#ffffff", "Arena Castelão", 63903, 13000000, 73]
          ]
        },
        {
          level: 2,
          name: "Brasileirão Série B",
          baseTv: 175000,
          winPrize: 55000,
          baseOvr: 68,
          baseCap: 22000,
          baseCash: 4200000,
          clubs: [
            ["Coritiba FC", "CFC", "#006437", "#ffffff", "Couto Pereira", 40502, 5600000, 70],
            ["Goiás EC", "GOI", "#00854a", "#ffffff", "Serrinha", 14450, 5000000, 69],
            ["América Mineiro", "AME", "#00854a", "#111111", "Independência", 23018, 4800000, 69],
            ["Cuiabá EC", "CUI", "#ffd60a", "#006437", "Arena Pantanal", 44097, 5200000, 69],
            ["Criciúma EC", "CRI", "#ffd60a", "#111111", "Heriberto Hülse", 19225, 4500000, 69],
            ["Atlético Goianiense", "ACG", "#d90429", "#111111", "Antônio Accioly", 12500, 4400000, 68],
            ["Avaí FC", "AVA", "#0057b8", "#ffffff", "Ressacada", 17826, 4200000, 68],
            ["Paysandu SC", "PAY", "#48cae4", "#ffffff", "Curuzu", 16200, 4000000, 68],
            ["Vila Nova FC", "VIL", "#d90429", "#ffffff", "Onésio Brasileiro", 11788, 3900000, 68],
            ["Chapecoense", "CHA", "#00854a", "#ffffff", "Arena Condá", 20089, 3800000, 67]
          ]
        }
      ]
    },
    {
      id: "AR",
      name: "Arjantin",
      flag: "🇦🇷",
      cupName: "Copa Argentina",
      continentalType: "conmebol",
      leaguePrestige: [79, 65],
      euroSpots: { ucl: [1, 2, 3, 4], uel: [5, 6, 7, 8], uecl: [9, 10], rel: 3 },
      firstNames: [
        "Julián", "Lautaro", "Enzo", "Alexis", "Franco", "Claudio", "Valentín", "Thiago", "Nicolás", "Alejandro",
        "Cristian", "Lisandro", "Exequiel", "Facundo", "Mateo", "Lucas", "Santiago", "Agustín", "Kevin", "Tomás"
      ],
      lastNames: [
        "Álvarez", "Martínez", "Fernández", "Mac Allister", "Mastantuono", "Echeverri", "Barco", "Almada", "Paz", "Garnacho",
        "Romero", "Palacios", "Buonanotte", "Retegui", "Beltrán", "Castro", "Medina", "Zenón", "Domínguez", "Gómez"
      ],
      tiers: [
        {
          level: 1,
          name: "Liga Profesional Argentina",
          baseTv: 450000,
          winPrize: 145000,
          baseOvr: 74,
          baseCap: 42000,
          baseCash: 12000000,
          clubs: [
            ["CA River Plate", "RIV", "#f8f9fa", "#d90429", "Estadio Mâs Monumental", 84567, 36000000, 80],
            ["CA Boca Juniors", "BOC", "#003580", "#f3b229", "La Bombonera", 54000, 32000000, 79],
            ["Racing Club", "RAC", "#6cabdd", "#ffffff", "El Cilindro", 51389, 22000000, 77],
            ["CA Independiente", "IND", "#d90429", "#ffffff", "Libertadores de América", 42069, 17000000, 76],
            ["CA San Lorenzo", "SLO", "#00338d", "#d90429", "Nuevo Gasómetro", 47964, 15500000, 75],
            ["CA Vélez Sarsfield", "VEL", "#f8f9fa", "#00428c", "José Amalfitani", 49540, 18500000, 76],
            ["Estudiantes LP", "EST", "#d90429", "#ffffff", "Estadio UNO", 32530, 17500000, 76],
            ["CA Talleres", "TAL", "#00338d", "#ffffff", "Mario Alberto Kempes", 57000, 16500000, 75],
            ["CA Rosario Central", "ROS", "#003580", "#ffd60a", "Gigante de Arroyito", 46955, 14500000, 75],
            ["Newell's Old Boys", "NOB", "#d90429", "#111111", "Marcelo Bielsa", 42000, 13500000, 74],
            ["CA Huracán", "HUR", "#f8f9fa", "#d90429", "Tomás Adolfo Ducó", 48314, 13000000, 74],
            ["CA Lanús", "LAN", "#7c162e", "#ffffff", "La Fortaleza", 47027, 13500000, 74],
            ["Argentinos Juniors", "ARG", "#d90429", "#ffffff", "Diego Armando Maradona", 26000, 14000000, 74],
            ["Defensa y Justicia", "DYJ", "#00854a", "#ffd60a", "Norberto Tomaghello", 20000, 12000000, 73],
            ["CA Belgrano", "BEL", "#6cabdd", "#ffffff", "Julio César Villagra", 38000, 11500000, 73],
            ["CA Banfield", "BAN", "#00854a", "#ffffff", "Florencio Sola", 34900, 10500000, 72],
            ["Gimnasia LP", "GLP", "#f8f9fa", "#00338d", "Juan Carmelo Zerillo", 31000, 10000000, 72],
            ["CD Godoy Cruz", "GOD", "#0057b8", "#ffffff", "Feliciano Gambarte", 21000, 11000000, 73],
            ["CA Tigre", "TIG", "#003580", "#d90429", "José Dellagiovanna", 26282, 10500000, 72],
            ["CA Unión", "UNI", "#d90429", "#ffffff", "15 de Abril", 30000, 10000000, 72]
          ]
        },
        {
          level: 2,
          name: "Primera Nacional",
          baseTv: 120000,
          winPrize: 38000,
          baseOvr: 66,
          baseCap: 18000,
          baseCash: 2800000,
          clubs: [
            ["CA Colón", "COL", "#d90429", "#111111", "Brigadier López", 40000, 4200000, 69],
            ["Ferro Carril Oeste", "FCO", "#00854a", "#ffffff", "Arquitecto Etcheverri", 24442, 3400000, 68],
            ["San Martín Tucumán", "SMT", "#d90429", "#ffffff", "La Ciudadela", 30500, 3600000, 68],
            ["Quilmes AC", "QUI", "#f8f9fa", "#00338d", "Centenario", 30200, 3300000, 68],
            ["Chacarita Juniors", "CHA", "#d90429", "#111111", "Estadio Chacarita", 20844, 3000000, 67],
            ["CA Atlanta", "ATL", "#ffd60a", "#00338d", "Don León Kolbowski", 18000, 2800000, 67],
            ["Nueva Chicago", "CHI", "#00854a", "#111111", "República de Mataderos", 25000, 2900000, 67],
            ["Gimnasia Jujuy", "GEJ", "#6cabdd", "#ffffff", "23 de Agosto", 23000, 2700000, 66],
            ["Almirante Brown", "ALM", "#ffd60a", "#111111", "Fragata Sarmiento", 25000, 2600000, 66],
            ["CA Temperley", "TEM", "#6cabdd", "#ffffff", "Alfredo Beranger", 26000, 2600000, 66]
          ]
        }
      ]
    }
  ],

  /* EA SPORTS FC 27 (2026/27) Resmi Kadrolar ve Gerçek Reytingler */
  realRosters: {
    "Galatasaray": {
      manager: ["Okan Buruk", 52, 81, "gegenpress"],
      players: [
        ["Uğurcan Çakır", "KL", 30, 80, 81], ["Günay Güvenç", "KL", 35, 72, 72],
        ["Davinson Sánchez", "DF", 30, 80, 80], ["Abdülkerim Bardakcı", "DF", 31, 79, 79],
        ["Wilfried Singo", "DF", 25, 78, 82], ["Ismail Jakobs", "DF", 27, 75, 77],
        ["Eren Elmalı", "DF", 26, 75, 78], ["Victor Nelsson", "DF", 27, 74, 76],
        ["Kaan Ayhan", "DF", 31, 73, 73], ["Arda Ünyay", "DF", 19, 65, 81],
        ["Lucas Torreira", "OS", 30, 81, 81], ["Gabriel Sara", "OS", 27, 80, 83],
        ["Barış Alper Yılmaz", "OS", 26, 80, 83], ["Yunus Akgün", "OS", 26, 79, 82],
        ["İlkay Gündoğan", "OS", 35, 78, 78], ["Mario Lemina", "OS", 33, 78, 78],
        ["Roland Sallai", "OS", 29, 78, 78], ["Lesley Ugochukwu", "OS", 22, 76, 83],
        ["Victor Osimhen", "FV", 27, 85, 86], ["Leroy Sané", "FV", 30, 80, 80]
      ]
    },
    "Fenerbahçe": {
      manager: ["İsmail Kartal", 65, 79, "balanced"],
      players: [
        ["Ederson", "KL", 33, 82, 82], ["Mert Günok", "KL", 37, 73, 73],
        ["Milan Škriniar", "DF", 31, 81, 81], ["Nathan Aké", "DF", 31, 80, 80],
        ["Nélson Semedo", "DF", 32, 77, 77], ["Jayden Oosterwolde", "DF", 25, 76, 81],
        ["Mert Müldür", "DF", 27, 73, 75], ["Levent Mercan", "DF", 25, 73, 76],
        ["Archie Brown", "DF", 24, 73, 78],
        ["N'Golo Kanté", "OS", 35, 83, 83], ["Marco Asensio", "OS", 30, 82, 82],
        ["Mattéo Guendouzi", "OS", 27, 81, 83], ["İsmail Yüksek", "OS", 27, 77, 79],
        ["İrfan Can Kahveci", "OS", 31, 74, 74], ["Oğuz Aydın", "OS", 25, 74, 79],
        ["Bartuğ Elmaz", "OS", 23, 66, 75],
        ["Mason Greenwood", "FV", 24, 83, 86], ["Anderson Talisca", "FV", 32, 81, 81],
        ["Vedat Muriqi", "FV", 32, 81, 81], ["Kerem Aktürkoğlu", "FV", 27, 79, 80],
        ["Nene Dorgeles", "FV", 23, 75, 81]
      ]
    },
    "Beşiktaş": {
      manager: ["Vincenzo Italiano", 48, 80, "attack"],
      players: [
        ["Alexander Nübel", "KL", 29, 80, 81], ["Doğan Alemdar", "KL", 23, 68, 77],
        ["Emmanuel Agbadou", "DF", 29, 77, 78], ["Amir Murillo", "DF", 30, 74, 74],
        ["Tiago Djaló", "DF", 26, 74, 78], ["Emirhan Topçu", "DF", 25, 74, 79],
        ["Rıdvan Yılmaz", "DF", 25, 72, 77], ["Kassoum Ouattara", "DF", 21, 72, 81],
        ["Yasin Özcan", "DF", 20, 70, 82], ["Taylan Bulut", "DF", 20, 67, 79],
        ["Orkun Kökçü", "OS", 25, 82, 85], ["Václav Černý", "OS", 28, 77, 77],
        ["Wilfred Ndidi", "OS", 29, 75, 75], ["Salih Özcan", "OS", 28, 74, 75],
        ["Milot Rashica", "OS", 30, 74, 74], ["Junior Olaitan", "OS", 24, 71, 77],
        ["Kartal Kayra Yılmaz", "OS", 25, 69, 73],
        ["Leandro Trossard", "FV", 31, 82, 82], ["Oh Hyeon-gyu", "FV", 25, 75, 79],
        ["Semih Kılıçsoy", "FV", 21, 73, 84], ["Mustafa Erhan Hekimoğlu", "FV", 19, 67, 83]
      ]
    },
    "Trabzonspor": {
      manager: ["Fatih Tekke", 49, 78, "attack"],
      players: [
        ["André Onana", "KL", 30, 80, 80], ["Muhammet Taha Tepe", "KL", 25, 68, 73],
        ["Stefan Savić", "DF", 35, 78, 78], ["Cenk Özkaçar", "DF", 25, 74, 78],
        ["Arseniy Batagov", "DF", 24, 74, 80], ["Mustafa Eskihellaç", "DF", 29, 74, 74],
        ["Sidny Lopes Cabral", "DF", 24, 74, 79], ["Samet Akaydın", "DF", 32, 73, 73],
        ["Wagner Pina", "DF", 23, 73, 79],
        ["Fabinho", "OS", 32, 82, 82], ["Ernest Muçi", "OS", 25, 77, 81],
        ["Ruslan Malinovskyi", "OS", 33, 77, 77], ["Batista Mendy", "OS", 26, 76, 80],
        ["Aral Şimşir", "OS", 24, 76, 81], ["Melih Kabasakal", "OS", 30, 71, 71],
        ["Noah Saviolo", "OS", 22, 71, 80],
        ["Mohamed Salah", "FV", 34, 86, 86], ["Franculino Djú", "FV", 22, 77, 84],
        ["Danylo Sikan", "FV", 25, 75, 80]
      ]
    },
    "Real Madrid": {
      manager: ["Xabi Alonso", 44, 88, "gegenpress"],
      players: [
        ["Thibaut Courtois", "KL", 34, 90, 90], ["Andriy Lunin", "KL", 27, 81, 83],
        ["Trent Alexander-Arnold", "DF", 27, 86, 87], ["Antonio Rüdiger", "DF", 33, 85, 85],
        ["Éder Militão", "DF", 28, 84, 85], ["Dean Huijsen", "DF", 21, 81, 89],
        ["Álvaro Carreras", "DF", 23, 80, 85], ["Raúl Asencio", "DF", 23, 79, 84],
        ["Jude Bellingham", "OS", 23, 90, 93], ["Federico Valverde", "OS", 28, 88, 89],
        ["Bernardo Silva", "OS", 32, 86, 86], ["Aurélien Tchouaméni", "OS", 26, 84, 86],
        ["Eduardo Camavinga", "OS", 23, 83, 88], ["Arda Güler", "OS", 21, 83, 90],
        ["Franco Mastantuono", "OS", 19, 78, 90],
        ["Kylian Mbappé", "FV", 27, 91, 92], ["Vinícius Júnior", "FV", 26, 89, 91],
        ["Rodrygo", "FV", 25, 85, 87], ["Endrick", "FV", 20, 78, 89]
      ]
    },
    "FC Barcelona": {
      manager: ["Hansi Flick", 61, 87, "gegenpress"],
      players: [
        ["Marc-André ter Stegen", "KL", 34, 85, 85], ["Iñaki Peña", "KL", 27, 77, 79],
        ["Jules Koundé", "DF", 27, 86, 87], ["Pau Cubarsí", "DF", 19, 85, 92],
        ["Ronald Araújo", "DF", 27, 84, 86], ["Alejandro Balde", "DF", 22, 83, 88],
        ["Eric García", "DF", 25, 79, 81],
        ["Rodri", "OS", 30, 90, 90], ["Pedri", "OS", 23, 89, 92],
        ["Frenkie de Jong", "OS", 29, 85, 85], ["Dani Olmo", "OS", 28, 84, 85],
        ["Gavi", "OS", 22, 84, 90], ["Fermín López", "OS", 23, 81, 86],
        ["Marc Casadó", "OS", 22, 80, 85],
        ["Lamine Yamal", "FV", 19, 90, 95], ["Raphinha", "FV", 29, 87, 87],
        ["Gabriel Jesus", "FV", 29, 82, 82], ["Ferran Torres", "FV", 26, 80, 82]
      ]
    },
    "Manchester City": {
      manager: ["Pep Guardiola", 55, 90, "attack"],
      players: [
        ["Gianluigi Donnarumma", "KL", 27, 89, 90], ["Stefan Ortega", "KL", 33, 79, 79],
        ["Rúben Dias", "DF", 29, 88, 88], ["Joško Gvardiol", "DF", 24, 86, 89],
        ["Manuel Akanji", "DF", 31, 83, 83], ["Rico Lewis", "DF", 21, 81, 87],
        ["Abdukodir Khusanov", "DF", 22, 80, 86],
        ["Phil Foden", "OS", 26, 87, 89], ["Enzo Fernández", "OS", 25, 86, 88],
        ["Rayan Cherki", "OS", 23, 82, 88], ["Nico González", "OS", 24, 81, 85],
        ["Mateo Kovačić", "OS", 32, 81, 81], ["Oscar Bobb", "OS", 23, 80, 86],
        ["Erling Haaland", "FV", 26, 91, 92], ["Omar Marmoush", "FV", 27, 84, 85],
        ["Jérémy Doku", "FV", 24, 83, 87]
      ]
    },
    "Liverpool": {
      manager: ["Arne Slot", 48, 87, "gegenpress"],
      players: [
        ["Alisson Becker", "KL", 33, 88, 88], ["Giorgi Mamardashvili", "KL", 25, 83, 87],
        ["Virgil van Dijk", "DF", 35, 88, 88], ["Ibrahima Konaté", "DF", 27, 85, 87],
        ["Jeremie Frimpong", "DF", 25, 84, 86], ["Milos Kerkez", "DF", 22, 82, 87],
        ["Andrew Robertson", "DF", 32, 82, 82], ["Conor Bradley", "DF", 23, 79, 85],
        ["Florian Wirtz", "OS", 23, 89, 93], ["Alexis Mac Allister", "OS", 27, 86, 87],
        ["Ryan Gravenberch", "OS", 24, 85, 88], ["Dominik Szoboszlai", "OS", 25, 84, 87],
        ["Alexander Isak", "FV", 26, 88, 89], ["Bradley Barcola", "FV", 24, 86, 90],
        ["Cody Gakpo", "FV", 27, 83, 84], ["Hugo Ekitiké", "FV", 24, 82, 86]
      ]
    },
    "Bayern München": {
      manager: ["Vincent Kompany", 40, 84, "attack"],
      players: [
        ["Manuel Neuer", "KL", 40, 84, 84], ["Jonas Urbig", "KL", 23, 77, 85],
        ["Dayot Upamecano", "DF", 27, 84, 85], ["Alphonso Davies", "DF", 25, 84, 87],
        ["Kim Min-jae", "DF", 29, 83, 83], ["Josip Stanišić", "DF", 26, 80, 82],
        ["Hiroki Ito", "DF", 27, 79, 80],
        ["Jamal Musiala", "OS", 23, 90, 94], ["Joshua Kimmich", "OS", 31, 87, 87],
        ["Aleksandar Pavlović", "OS", 22, 83, 89], ["João Palhinha", "OS", 31, 82, 82],
        ["Konrad Laimer", "OS", 29, 82, 82],
        ["Harry Kane", "FV", 33, 90, 90], ["Michael Olise", "FV", 24, 90, 92],
        ["Luis Díaz", "FV", 29, 85, 85], ["Serge Gnabry", "FV", 31, 81, 81]
      ]
    },
    "Inter Milano": {
      manager: ["Simone Inzaghi", 50, 86, "balanced"],
      players: [
        ["Yann Sommer", "KL", 37, 84, 84], ["Josep Martínez", "KL", 28, 79, 82],
        ["Alessandro Bastoni", "DF", 27, 88, 90], ["Federico Dimarco", "DF", 28, 86, 87],
        ["Benjamin Pavard", "DF", 30, 84, 84], ["Denzel Dumfries", "DF", 30, 83, 83],
        ["Yann Bisseck", "DF", 25, 81, 86], ["Carlos Augusto", "DF", 27, 80, 82],
        ["Nicolò Barella", "OS", 29, 88, 88], ["Hakan Çalhanoğlu", "OS", 32, 86, 86],
        ["Davide Frattesi", "OS", 26, 82, 85], ["Piotr Zieliński", "OS", 32, 82, 82],
        ["Petar Sučić", "OS", 22, 78, 86], ["Kristjan Asllani", "OS", 24, 78, 84],
        ["Lautaro Martínez", "FV", 29, 89, 89], ["Marcus Thuram", "FV", 29, 86, 87],
        ["Mehdi Taremi", "FV", 34, 79, 79], ["Francesco Pio Esposito", "FV", 21, 75, 86]
      ]
    },
    "AC Milan": {
      manager: ["Sérgio Conceição", 51, 83, "gegenpress"],
      players: [
        ["Mike Maignan", "KL", 31, 87, 87], ["Marco Sportiello", "KL", 34, 76, 76],
        ["Theo Hernández", "DF", 28, 86, 87], ["Fikayo Tomori", "DF", 28, 83, 84],
        ["Malick Thiaw", "DF", 25, 81, 86], ["Strahinja Pavlović", "DF", 25, 80, 85],
        ["Matteo Gabbia", "DF", 26, 79, 82], ["Álex Jiménez", "DF", 21, 76, 85],
        ["Tijjani Reijnders", "OS", 28, 86, 87], ["Youssouf Fofana", "OS", 27, 82, 84],
        ["Christian Pulisic", "OS", 27, 85, 86], ["Samuele Ricci", "OS", 25, 81, 86],
        ["Yunus Musah", "OS", 23, 78, 84], ["Warren Bondo", "OS", 22, 76, 83],
        ["Rafael Leão", "FV", 27, 86, 88], ["Santiago Giménez", "FV", 25, 83, 87],
        ["Tammy Abraham", "FV", 28, 80, 81], ["Francesco Camarda", "FV", 18, 72, 89]
      ]
    },
    "Juventus": {
      manager: ["Igor Tudor", 48, 82, "gegenpress"],
      players: [
        ["Michele Di Gregorio", "KL", 29, 83, 85], ["Mattia Perin", "KL", 33, 79, 79],
        ["Gleison Bremer", "DF", 29, 86, 86], ["Andrea Cambiaso", "DF", 26, 83, 86],
        ["Pierre Kalulu", "DF", 26, 81, 84], ["Federico Gatti", "DF", 28, 81, 82],
        ["Nicolò Savona", "DF", 23, 76, 83], ["Juan Cabal", "DF", 25, 77, 82],
        ["Teun Koopmeiners", "OS", 28, 84, 85], ["Khéphren Thuram", "OS", 25, 83, 87],
        ["Manuel Locatelli", "OS", 28, 82, 83], ["Weston McKennie", "OS", 28, 80, 81],
        ["Francisco Conceição", "OS", 23, 82, 88], ["Nicolò Fagioli", "OS", 25, 79, 84],
        ["Kenan Yıldız", "FV", 21, 84, 91], ["Dušan Vlahović", "FV", 26, 84, 86],
        ["Randal Kolo Muani", "FV", 27, 83, 85], ["Nico González", "FV", 28, 81, 82]
      ]
    },
    "SSC Napoli": {
      manager: ["Antonio Conte", 57, 87, "counter"],
      players: [
        ["Alex Meret", "KL", 29, 82, 83], ["Elia Caprile", "KL", 25, 78, 83],
        ["Alessandro Buongiorno", "DF", 27, 84, 87], ["Giovanni Di Lorenzo", "DF", 33, 82, 82],
        ["Amir Rrahmani", "DF", 32, 82, 82], ["Mathías Olivera", "DF", 28, 80, 81],
        ["Leonardo Spinazzola", "DF", 33, 79, 79], ["Rafa Marín", "DF", 24, 76, 82],
        ["Scott McTominay", "OS", 29, 84, 84], ["Stanislav Lobotka", "OS", 31, 84, 84],
        ["André-Frank Zambo Anguissa", "OS", 30, 83, 83], ["Billy Gilmour", "OS", 25, 79, 83],
        ["David Neres", "OS", 29, 82, 82], ["Matteo Politano", "OS", 33, 81, 81],
        ["Romelu Lukaku", "FV", 33, 83, 83], ["Giacomo Raspadori", "FV", 26, 80, 83],
        ["Giovanni Simeone", "FV", 31, 78, 78], ["Noah Okafor", "FV", 26, 78, 81]
      ]
    },
    "Paris Saint-Germain": {
      manager: ["Luis Enrique", 56, 88, "attack"],
      players: [
        ["Lucas Chevalier", "KL", 24, 84, 89], ["Matvey Safonov", "KL", 27, 80, 82],
        ["Achraf Hakimi", "DF", 27, 88, 89], ["Nuno Mendes", "DF", 24, 86, 90],
        ["Marquinhos", "DF", 32, 86, 86], ["Willian Pacho", "DF", 24, 84, 88],
        ["Lucas Beraldo", "DF", 22, 80, 87], ["Lucas Hernández", "DF", 30, 82, 82],
        ["Vitinha", "OS", 26, 88, 90], ["João Neves", "OS", 21, 86, 92],
        ["Warren Zaïre-Emery", "OS", 20, 84, 91], ["Fabián Ruiz", "OS", 30, 84, 84],
        ["Désiré Doué", "OS", 21, 84, 91], ["Lee Kang-in", "OS", 25, 81, 85],
        ["Ousmane Dembélé", "FV", 29, 90, 90], ["Khvicha Kvaratskhelia", "FV", 25, 88, 90],
        ["Gonçalo Ramos", "FV", 25, 83, 86], ["Senny Mayulu", "FV", 20, 75, 86]
      ]
    },
    "Olympique de Marseille": {
      manager: ["Roberto De Zerbi", 47, 84, "attack"],
      players: [
        ["Gerónimo Rulli", "KL", 34, 81, 81], ["Jeffrey de Lange", "KL", 28, 75, 77],
        ["Leonardo Balerdi", "DF", 27, 81, 84], ["Amir Murillo", "DF", 30, 77, 77],
        ["Quentin Merlin", "DF", 24, 78, 83], ["Derek Cornelius", "DF", 28, 76, 77],
        ["Luiz Felipe", "DF", 29, 78, 78], ["Pol Lirola", "DF", 29, 75, 75],
        ["Pierre-Emile Højbjerg", "OS", 31, 83, 83], ["Adrien Rabiot", "OS", 31, 83, 83],
        ["Ismaël Bennacer", "OS", 28, 82, 83], ["Valentin Rongier", "OS", 31, 79, 79],
        ["Bilal Nadir", "OS", 22, 74, 82], ["Amine Harit", "OS", 29, 78, 78],
        ["Amine Gouiri", "FV", 26, 81, 84], ["Luis Henrique", "FV", 24, 79, 84],
        ["Jonathan Rowe", "FV", 23, 77, 84], ["Neal Maupay", "FV", 30, 77, 77]
      ]
    },
    "Sporting CP": {
      manager: ["Rui Borges", 45, 81, "gegenpress"],
      players: [
        ["Franco Israel", "KL", 26, 79, 82], ["Rui Silva", "KL", 32, 80, 80],
        ["Gonçalo Inácio", "DF", 25, 83, 88], ["Ousmane Diomande", "DF", 22, 82, 89],
        ["Zeno Debast", "DF", 22, 80, 87], ["Eduardo Quaresma", "DF", 24, 78, 83],
        ["Maximiliano Araújo", "DF", 26, 79, 82], ["Iván Fresneda", "DF", 21, 77, 85],
        ["Morten Hjulmand", "OS", 27, 84, 86], ["Pedro Gonçalves", "OS", 28, 84, 85],
        ["Geovany Quenda", "OS", 19, 81, 91], ["Hidemasa Morita", "OS", 31, 80, 80],
        ["Daniel Bragança", "OS", 27, 79, 81], ["João Simões", "OS", 19, 74, 86],
        ["Francisco Trincão", "FV", 26, 83, 85], ["Conrad Harder", "FV", 21, 78, 87],
        ["Geny Catamo", "FV", 25, 78, 82], ["Rodrigo Ribeiro", "FV", 21, 73, 83]
      ]
    },
    "SL Benfica": {
      manager: ["Bruno Lage", 50, 82, "attack"],
      players: [
        ["Anatoliy Trubin", "KL", 25, 83, 88], ["Samuel Soares", "KL", 24, 75, 81],
        ["António Silva", "DF", 22, 82, 89], ["Tomás Araújo", "DF", 24, 81, 87],
        ["Nicolás Otamendi", "DF", 38, 79, 79], ["Alexander Bah", "DF", 28, 80, 81],
        ["Samuel Dahl", "DF", 23, 76, 83], ["Adrian Bajrami", "DF", 24, 74, 80],
        ["Fredrik Aursnes", "OS", 30, 82, 82], ["Florentino Luís", "OS", 27, 81, 83],
        ["Leandro Barreiro", "OS", 26, 78, 81], ["Gianluca Prestianni", "OS", 20, 76, 87],
        ["Andreas Schjelderup", "OS", 22, 79, 87], ["João Rego", "OS", 21, 73, 84],
        ["Vangelis Pavlidis", "FV", 27, 83, 85], ["Ángel Di María", "FV", 38, 80, 80],
        ["Zeki Amdouni", "FV", 25, 79, 83], ["Bruma", "FV", 31, 78, 78]
      ]
    },
    "FC Porto": {
      manager: ["Martín Anselmi", 41, 80, "gegenpress"],
      players: [
        ["Diogo Costa", "KL", 27, 86, 89], ["Cláudio Ramos", "KL", 34, 76, 76],
        ["Nehuén Pérez", "DF", 26, 80, 84], ["Otávio Ataíde", "DF", 24, 79, 84],
        ["Francisco Moura", "DF", 27, 79, 81], ["Martim Fernandes", "DF", 20, 77, 87],
        ["João Mário", "DF", 26, 78, 80], ["Zé Pedro", "DF", 29, 76, 76],
        ["Alan Varela", "OS", 25, 83, 87], ["Rodrigo Mora", "OS", 19, 80, 91],
        ["Stephen Eustáquio", "OS", 29, 79, 79], ["Fábio Vieira", "OS", 26, 80, 83],
        ["Vasco Sousa", "OS", 23, 76, 83], ["Iván Jaime", "OS", 25, 77, 82],
        ["Samu Aghehowa", "FV", 22, 83, 90], ["Pepê", "FV", 29, 81, 81],
        ["William Gomes", "FV", 20, 75, 86], ["Danny Namaso", "FV", 26, 76, 79]
      ]
    },
    "PSV Eindhoven": {
      manager: ["Peter Bosz", 62, 83, "attack"],
      players: [
        ["Walter Benítez", "KL", 33, 81, 81], ["Joël Drommel", "KL", 29, 75, 76],
        ["Olivier Boscagli", "DF", 28, 81, 82], ["Sergiño Dest", "DF", 25, 80, 83],
        ["Ryan Flamingo", "DF", 23, 79, 86], ["Mauro Júnior", "DF", 27, 78, 79],
        ["Richard Ledezma", "DF", 26, 75, 78], ["Adamo Nagalo", "DF", 24, 76, 82],
        ["Joey Veerman", "OS", 27, 82, 84], ["Jerdy Schouten", "OS", 29, 82, 82],
        ["Malik Tillman", "OS", 24, 82, 87], ["Ismael Saibari", "OS", 25, 81, 86],
        ["Guus Til", "OS", 28, 79, 79], ["Tygo Land", "OS", 20, 73, 85],
        ["Johan Bakayoko", "FV", 23, 82, 88], ["Noa Lang", "FV", 27, 81, 82],
        ["Ricardo Pepi", "FV", 23, 80, 86], ["Luuk de Jong", "FV", 36, 80, 80]
      ]
    },
    "AFC Ajax": {
      manager: ["Francesco Farioli", 37, 81, "balanced"],
      players: [
        ["Diant Ramaj", "KL", 24, 79, 84], ["Remko Pasveer", "KL", 42, 76, 76],
        ["Jorrel Hato", "DF", 20, 81, 90], ["Josip Šutalo", "DF", 26, 80, 83],
        ["Youri Baas", "DF", 23, 77, 84], ["Anton Gaaei", "DF", 23, 76, 81],
        ["Ahmetcan Kaplan", "DF", 23, 76, 83], ["Devyne Rensch", "DF", 23, 78, 83],
        ["Kenneth Taylor", "OS", 24, 81, 86], ["Jordan Henderson", "OS", 36, 78, 78],
        ["Kian Fitz-Jim", "OS", 23, 77, 84], ["Davy Klaassen", "OS", 33, 77, 77],
        ["Jorthy Mokio", "OS", 18, 74, 88], ["Branco van den Boomen", "OS", 31, 76, 76],
        ["Brian Brobbey", "FV", 24, 80, 85], ["Mika Godts", "FV", 21, 78, 87],
        ["Wout Weghorst", "FV", 34, 79, 79], ["Bertrand Traoré", "FV", 31, 78, 78]
      ]
    },
    "CR Flamengo": {
      manager: ["Filipe Luís", 41, 81, "gegenpress"],
      players: [
        ["Agustín Rossi", "KL", 31, 80, 80], ["Matheus Cunha", "KL", 25, 75, 79],
        ["Léo Ortiz", "DF", 30, 81, 81], ["Léo Pereira", "DF", 30, 80, 80],
        ["Wesley França", "DF", 23, 80, 87], ["Alex Sandro", "DF", 35, 79, 79],
        ["Ayrton Lucas", "DF", 29, 78, 78], ["Danilo", "DF", 35, 79, 79],
        ["Gerson", "OS", 29, 83, 83], ["Giorgian de Arrascaeta", "OS", 32, 83, 83],
        ["Nicolás de la Cruz", "OS", 29, 81, 81], ["Erick Pulgar", "OS", 32, 79, 79],
        ["Evertton Araújo", "OS", 23, 75, 83], ["Lorran", "OS", 20, 74, 86],
        ["Pedro", "FV", 29, 83, 83], ["Bruno Henrique", "FV", 35, 79, 79],
        ["Gonzalo Plata", "FV", 25, 79, 83], ["Luiz Araújo", "FV", 30, 79, 79]
      ]
    },
    "SE Palmeiras": {
      manager: ["Abel Ferreira", 47, 84, "counter"],
      players: [
        ["Weverton", "KL", 38, 80, 80], ["Marcelo Lomba", "KL", 39, 74, 74],
        ["Gustavo Gómez", "DF", 33, 81, 81], ["Murilo Cerqueira", "DF", 29, 80, 80],
        ["Joaquín Piquerez", "DF", 28, 80, 81], ["Agustín Giay", "DF", 22, 77, 85],
        ["Marcos Rocha", "DF", 37, 76, 76], ["Naves", "DF", 24, 75, 81],
        ["Richard Ríos", "OS", 26, 81, 85], ["Raphael Veiga", "OS", 31, 82, 82],
        ["Aníbal Moreno", "OS", 27, 80, 82], ["Maurício", "OS", 25, 79, 84],
        ["Lucas Evangelista", "OS", 31, 77, 77], ["Thalys", "OS", 21, 73, 85],
        ["Vitor Roque", "FV", 21, 81, 89], ["Paulinho", "FV", 26, 81, 84],
        ["Facundo Torres", "FV", 26, 80, 83], ["Flaco López", "FV", 25, 79, 83]
      ]
    },
    "CA River Plate": {
      manager: ["Marcelo Gallardo", 50, 84, "gegenpress"],
      players: [
        ["Franco Armani", "KL", 39, 79, 79], ["Jeremías Ledesma", "KL", 33, 79, 79],
        ["Lucas Martínez Quarta", "DF", 30, 80, 80], ["Germán Pezzella", "DF", 35, 79, 79],
        ["Gonzalo Montiel", "DF", 29, 80, 80], ["Marcos Acuña", "DF", 34, 80, 80],
        ["Paulo Díaz", "DF", 32, 79, 79], ["Fabricio Bustos", "DF", 30, 78, 78],
        ["Kevin Castaño", "OS", 25, 79, 84], ["Enzo Pérez", "OS", 40, 76, 76],
        ["Giuliano Galoppo", "OS", 27, 78, 80], ["Rodrigo Aliendro", "OS", 35, 76, 76],
        ["Maximiliano Meza", "OS", 33, 78, 78], ["Ian Subiabre", "OS", 19, 74, 87],
        ["Sebastián Driussi", "FV", 30, 80, 80], ["Facundo Colidio", "FV", 26, 79, 83],
        ["Miguel Borja", "FV", 33, 79, 79], ["Agustín Ruberto", "FV", 20, 74, 86]
      ]
    },
    "CA Boca Juniors": {
      manager: ["Fernando Gago", 40, 79, "attack"],
      players: [
        ["Agustín Marchesín", "KL", 38, 79, 79], ["Leandro Brey", "KL", 23, 76, 84],
        ["Marcos Rojo", "DF", 36, 77, 77], ["Rodrigo Battaglia", "DF", 35, 78, 78],
        ["Luis Advíncula", "DF", 36, 77, 77], ["Lautaro Blanco", "DF", 27, 77, 80],
        ["Ayrton Costa", "DF", 27, 76, 79], ["Lucas Blondel", "DF", 30, 76, 76],
        ["Ander Herrera", "OS", 37, 78, 78], ["Kevin Zenón", "OS", 25, 80, 85],
        ["Carlos Palacios", "OS", 26, 79, 83], ["Alan Velasco", "OS", 24, 79, 85],
        ["Williams Alarcón", "OS", 25, 77, 81], ["Milton Delgado", "OS", 21, 74, 85],
        ["Edinson Cavani", "FV", 39, 79, 79], ["Miguel Merentiel", "FV", 30, 79, 79],
        ["Exequiel Zeballos", "FV", 24, 78, 85], ["Milton Giménez", "FV", 30, 77, 77]
      ]
    }
  },

  /* Detaylı Oyuncu Arama Havuzu: [İsim, Mevki, Yaş, OVR, POT, Kulüp, Durum ("club"|"listed"|"loan"|"free")] */
  worldDatabase: [
    // Elit Dünya Yıldızları (Transfermarkt 60M € – 200M € bandı)
    ["Bukayo Saka", "FV", 25, 89, 91, "Arsenal", "club"],
    ["Declan Rice", "OS", 27, 88, 89, "Arsenal", "club"],
    ["William Saliba", "DF", 25, 88, 91, "Arsenal", "club"],
    ["Cole Palmer", "OS", 24, 88, 91, "Chelsea", "club"],
    ["Estêvão Willian", "FV", 19, 82, 93, "Chelsea", "club"],
    ["Ousmane Dembélé", "FV", 29, 90, 90, "Paris Saint-Germain", "club"],
    ["Khvicha Kvaratskhelia", "FV", 25, 88, 90, "Paris Saint-Germain", "club"],
    ["Vitinha", "OS", 26, 88, 90, "Paris Saint-Germain", "club"],
    ["João Neves", "OS", 21, 86, 92, "Paris Saint-Germain", "club"],
    ["Hakan Çalhanoğlu", "OS", 32, 86, 86, "Inter Milano", "club"],
    ["Lautaro Martínez", "FV", 29, 89, 89, "Inter Milano", "club"],
    ["Alessandro Bastoni", "DF", 27, 88, 90, "Inter Milano", "club"],
    ["Rafael Leão", "FV", 27, 86, 88, "AC Milan", "club"],
    ["Julián Álvarez", "FV", 26, 88, 90, "Atlético Madrid", "club"],
    ["Nico Williams", "FV", 24, 85, 89, "Athletic Bilbao", "club"],
    ["Kenan Yıldız", "FV", 21, 84, 91, "Juventus", "club"],
    ["Viktor Gyökeres", "FV", 28, 87, 88, "Manchester United", "club"],
    ["Xavi Simons", "OS", 23, 85, 90, "RB Leipzig", "club"],
    ["Benjamin Šeško", "FV", 23, 84, 89, "RB Leipzig", "club"],
    ["Geovany Quenda", "OS", 19, 81, 91, "Sporting CP", "club"],
    ["Rodrigo Mora", "OS", 19, 80, 91, "FC Porto", "club"],
    ["Samu Aghehowa", "FV", 22, 83, 90, "FC Porto", "club"],
    ["Vitor Roque", "FV", 21, 81, 89, "SE Palmeiras", "club"],
    ["Nico Paz", "OS", 22, 81, 89, "Como 1907", "listed"],
    ["Thiago Almada", "OS", 25, 81, 85, "Olympique Lyonnais", "club"],
    ["Ferdi Kadıoğlu", "DF", 26, 81, 84, "Brighton & Hove Albion", "club"],

    // Süper Lig Üst Sıra & Avrupa Orta-Üst Gerçekçi Hedefler (73 - 81 OVR)
    ["Can Uzun", "OS", 20, 77, 86, "Eintracht Frankfurt", "loan"],
    ["Ege Tıknaz", "OS", 21, 74, 83, "Braga", "listed"],
    ["Ahmetcan Kaplan", "DF", 23, 74, 82, "Ajax", "listed"],
    ["Yusuf Akçiçek", "DF", 20, 74, 84, "Marsilya", "loan"],
    ["Zeki Çelik", "DF", 29, 76, 76, "Roma", "listed"],
    ["Enes Ünal", "FV", 29, 76, 76, "Bournemouth", "listed"],
    ["Salih Uçan", "OS", 32, 74, 74, "Başakşehir FK", "club"],
    ["Krzysztof Piątek", "FV", 31, 77, 77, "Başakşehir FK", "club"],
    ["Rômulo Cardoso", "FV", 24, 76, 82, "Göztepe", "club"],
    ["Carlo Holse", "OS", 27, 75, 77, "Samsunspor", "club"],
    ["Marius Mouandilmadji", "FV", 28, 74, 75, "Samsunspor", "listed"],
    ["Taha Altıkardeş", "DF", 23, 73, 80, "Göztepe", "club"],
    ["Berke Özer", "KL", 26, 75, 80, "Eyüpspor", "club"],
    ["Ahmed Kutucu", "FV", 26, 75, 78, "Eyüpspor", "listed"],
    ["Alexandru Maxim", "OS", 36, 74, 74, "Gaziantep FK", "club"],
    [" Ali Sowe", "FV", 32, 74, 74, "Çaykur Rizespor", "club"],
    ["Amir Hadžiahmetović", "OS", 29, 72, 73, "Ludogorets", "listed"],
    ["Sverre Nypan", "OS", 19, 74, 87, "Rosenborg", "listed"],
    ["Roony Bardghji", "FV", 20, 74, 85, "FC Kopenhag", "loan"],
    ["Jorrel Hato", "DF", 20, 79, 88, "Ajax", "club"],
    ["Evann Guessand", "FV", 25, 78, 81, "OGC Nice", "listed"],
    ["Albert Grønbæk", "OS", 25, 76, 80, "Rennes", "listed"],
    ["Yusuf Yazıcı", "OS", 29, 76, 76, "Olympiakos", "listed"],
    ["Eray Cömert", "DF", 28, 74, 75, "Valencia CF", "listed"],
    ["Okay Yokuşlu", "OS", 32, 73, 73, "Konyaspor", "club"],
    ["Deniz Gül", "FV", 22, 72, 81, "FC Porto", "loan"],
    ["Erencan Yardımcı", "FV", 24, 71, 78, "Hoffenheim", "loan"],

    // 1. Lig & Süper Lig Alt/Orta Sıra Gerçekçi Havuz (62 - 72 OVR)
    ["Poyraz Efe Yıldırım", "FV", 21, 68, 79, "Muğlaspor (Kiralık)", "loan"],
    ["Cihan Çanak", "OS", 21, 70, 79, "Trabzonspor", "loan"],
    ["Serdar Saatçı", "DF", 23, 71, 77, "Çorum FK", "club"],
    ["Gökhan Akkan", "KL", 31, 71, 71, "Gençlerbirliği", "club"],
    ["Efkan Bekiroğlu", "OS", 30, 71, 71, "MKE Ankaragücü", "listed"],
    ["Rey Manaj", "FV", 29, 73, 73, "Sivasspor", "listed"],
    ["Uğur Çiftçi", "DF", 34, 70, 70, "Sivasspor", "club"],
    ["Bünyamin Balcı", "DF", 26, 72, 75, "Antalyaspor", "club"],
    ["Emre Bilgin", "KL", 22, 66, 76, "Karagümrük", "listed"],
    ["Metehan Baltacı", "DF", 23, 69, 76, "Kocaelispor", "loan"],
    ["Eyüp Aydın", "OS", 22, 66, 75, "Sakaryaspor", "loan"],
    ["Yunus Emre Konak", "OS", 20, 69, 81, "Brentford", "loan"],
    ["İsak Vural", "OS", 20, 68, 81, "Frosinone", "listed"],
    ["Ravzacan Kaya", "FV", 19, 63, 77, "Altınordu", "listed"],
    ["Sami Satılmış", "OS", 21, 64, 75, "Altınordu", "listed"],
    ["Furkan Soyalp", "OS", 31, 67, 67, "Gaziantep FK", "listed"],
    ["Muhammet Demir", "FV", 34, 67, 67, "Bursaspor", "club"],
    ["Ahmet İlhan Özek", "OS", 38, 64, 64, "Bursaspor", "club"],

    // 2. Lig & 3. Lig Uygun Bütçeli Hedefler (52 - 63 OVR)
    ["Eren Tozlu", "FV", 35, 64, 64, "Erzurumspor FK", "listed"],
    ["Yasin Öztekin", "OS", 39, 62, 62, "Bucaspor 1928", "club"],
    ["Mehmet Akyüz", "FV", 39, 59, 59, "2. Lig Havuzu", "listed"],
    ["Batuhan Karadeniz", "DF", 23, 58, 68, "Sarıyer", "listed"],
    ["Kaan Mert Nasırcılar", "KL", 21, 57, 69, "3. Lig Havuzu", "listed"],
    ["Emirhan Kayar", "OS", 21, 60, 72, "2. Lig Havuzu", "loan"],
    ["Baran Demiroğlu", "FV", 21, 61, 73, "Karagümrük", "loan"],
    ["Ali Habeşoğlu", "FV", 21, 63, 75, "Bodrum FK", "loan"],
    ["Boran Başkan", "DF", 20, 60, 73, "Bodrum FK", "listed"],

    // GERÇEKÇİ SERBEST OYUNCULAR (Bonservis 0 €, İmza Parası + Maaşla Alınabilir!)
    ["Sergio Ramos", "DF", 39, 77, 77, "Serbest Oyuncu", "free"],
    ["Hakim Ziyech", "OS", 33, 76, 76, "Serbest Oyuncu", "free"],
    ["Memphis Depay", "FV", 32, 78, 78, "Serbest Oyuncu", "free"],
    ["Wissam Ben Yedder", "FV", 35, 75, 75, "Serbest Oyuncu", "free"],
    ["Miralem Pjanić", "OS", 36, 73, 73, "Serbest Oyuncu", "free"],
    ["Cengiz Ünder", "OS", 29, 73, 74, "Serbest Oyuncu", "free"],
    ["Umut Meraş", "DF", 30, 68, 68, "Serbest Oyuncu", "free"],
    ["Serdar Aziz", "DF", 35, 69, 69, "Serbest Oyuncu", "free"],
    ["Sinan Bolat", "KL", 37, 69, 69, "Serbest Oyuncu", "free"],
    ["Halil Akbunar", "OS", 32, 69, 69, "Serbest Oyuncu", "free"],
    ["Kenan Karaman", "FV", 32, 71, 71, "Serbest Oyuncu", "free"],
    ["Dorukhan Toköz", "OS", 30, 70, 71, "Serbest Oyuncu", "free"],
    ["Emre Mor", "OS", 29, 70, 71, "Serbest Oyuncu", "free"],
    ["Alpaslan Öztürk", "DF", 33, 65, 65, "Serbest Oyuncu", "free"],
    ["İsmail Çipe", "KL", 31, 61, 61, "Serbest Oyuncu", "free"],
    ["Oğuzhan Akgün", "FV", 25, 62, 67, "Serbest Oyuncu", "free"],
    ["Atabey Çiçek", "FV", 30, 63, 64, "Serbest Oyuncu", "free"],
    ["Erkan Kaş", "DF", 34, 60, 60, "Serbest Oyuncu", "free"],
    ["Gökhan Değirmenci", "KL", 36, 63, 63, "Serbest Oyuncu", "free"],
    ["Sefa Yılmaz", "OS", 35, 58, 58, "Serbest Oyuncu", "free"],

    // =========================================================================
    // GENİŞLETİLMİŞ TRANSFERMARKT 2026/27 DÜNYA VERİTABANI (+240 GERÇEK FUTBOLCU)
    // =========================================================================
    // Küresel Efsaneler, MLS & Suudi Pro Lig Yıldızları
    ["Lionel Messi", "FV", 39, 87, 87, "Inter Miami CF", "club"],
    ["Cristiano Ronaldo", "FV", 41, 85, 85, "Al-Nassr", "club"],
    ["Neymar Jr", "FV", 34, 83, 83, "Santos FC", "club"],
    ["Karim Benzema", "FV", 38, 84, 84, "Al-Ittihad", "club"],
    ["Kevin De Bruyne", "OS", 35, 86, 86, "SSC Napoli", "club"],
    ["Luka Modrić", "OS", 40, 82, 82, "AC Milan", "club"],
    ["Robert Lewandowski", "FV", 38, 86, 86, "FC Barcelona", "club"],
    ["Antoine Griezmann", "FV", 35, 85, 85, "Atlético Madrid", "club"],
    ["Sadio Mané", "FV", 34, 82, 82, "Al-Nassr", "club"],
    ["Riyad Mahrez", "FV", 35, 82, 82, "Al-Ahli", "club"],
    ["Aleksandar Mitrović", "FV", 31, 83, 83, "Al-Hilal", "club"],
    ["Sergej Milinković-Savić", "OS", 31, 84, 84, "Al-Hilal", "club"],
    ["Kalidou Koulibaly", "DF", 35, 81, 81, "Al-Hilal", "club"],
    ["João Cancelo", "DF", 32, 83, 83, "Al-Hilal", "club"],
    ["Rúben Neves", "OS", 29, 83, 84, "Al-Hilal", "club"],
    ["Malcom", "FV", 29, 81, 81, "Al-Hilal", "club"],
    ["Ivan Toney", "FV", 30, 81, 81, "Al-Ahli", "club"],
    ["Moussa Diaby", "FV", 27, 82, 84, "Al-Ittihad", "club"],
    ["Merih Demiral", "DF", 28, 80, 81, "Al-Ahli", "club"],
    ["Luis Suárez", "FV", 39, 79, 79, "Inter Miami CF", "club"],
    ["Sergio Busquets", "OS", 38, 78, 78, "Inter Miami CF", "club"],
    ["Jordi Alba", "DF", 37, 79, 79, "Inter Miami CF", "club"],
    ["Ángel Di María", "FV", 38, 80, 80, "Rosario Central", "club"],
    ["Paul Pogba", "OS", 33, 78, 78, "AS Monaco", "listed"],

    // Premier League Yıldızları (Arsenal, Chelsea, Man Utd, Spurs, Newcastle, Villa, vb.)
    ["Martin Ødegaard", "OS", 27, 89, 90, "Arsenal", "club"],
    ["Gabriel Magalhães", "DF", 28, 87, 88, "Arsenal", "club"],
    ["David Raya", "KL", 30, 86, 87, "Arsenal", "club"],
    ["Jurriën Timber", "DF", 25, 84, 88, "Arsenal", "club"],
    ["Riccardo Calafiori", "DF", 24, 82, 87, "Arsenal", "club"],
    ["Mikel Merino", "OS", 30, 83, 83, "Arsenal", "club"],
    ["Kai Havertz", "FV", 27, 84, 85, "Arsenal", "club"],
    ["Gabriel Martinelli", "FV", 25, 84, 87, "Arsenal", "club"],
    ["Ethan Nwaneri", "OS", 19, 78, 90, "Arsenal", "loan"],
    ["Myles Lewis-Skelly", "DF", 19, 78, 89, "Arsenal", "club"],
    ["Bruno Fernandes", "OS", 31, 88, 88, "Manchester United", "club"],
    ["Kobbie Mainoo", "OS", 21, 82, 89, "Manchester United", "club"],
    ["Alejandro Garnacho", "FV", 22, 82, 88, "Manchester United", "club"],
    ["Amad Diallo", "FV", 24, 82, 87, "Manchester United", "club"],
    ["Leny Yoro", "DF", 20, 80, 90, "Manchester United", "club"],
    ["Matthijs de Ligt", "DF", 27, 84, 86, "Manchester United", "club"],
    ["Lisandro Martínez", "DF", 28, 84, 85, "Manchester United", "club"],
    ["Noussair Mazraoui", "DF", 28, 81, 82, "Manchester United", "club"],
    ["Altay Bayındır", "KL", 28, 77, 79, "Manchester United", "listed"],
    ["Marcus Rashford", "FV", 28, 82, 83, "Aston Villa", "listed"],
    ["Moisés Caicedo", "OS", 24, 86, 89, "Chelsea", "club"],
    ["Pedro Neto", "FV", 26, 83, 85, "Chelsea", "club"],
    ["Nicolas Jackson", "FV", 25, 82, 86, "Chelsea", "club"],
    ["Reece James", "DF", 26, 83, 85, "Chelsea", "club"],
    ["Levi Colwill", "DF", 23, 82, 88, "Chelsea", "club"],
    ["Marc Cucurella", "DF", 28, 83, 84, "Chelsea", "club"],
    ["Malo Gusto", "DF", 23, 81, 87, "Chelsea", "club"],
    ["Son Heung-min", "FV", 34, 85, 85, "Tottenham Hotspur", "club"],
    ["Cristian Romero", "DF", 28, 86, 87, "Tottenham Hotspur", "club"],
    ["Micky van de Ven", "DF", 25, 84, 88, "Tottenham Hotspur", "club"],
    ["James Maddison", "OS", 29, 84, 84, "Tottenham Hotspur", "club"],
    ["Dejan Kulusevski", "OS", 26, 84, 86, "Tottenham Hotspur", "club"],
    ["Dominic Solanke", "FV", 28, 82, 83, "Tottenham Hotspur", "club"],
    ["Pedro Porro", "DF", 26, 83, 85, "Tottenham Hotspur", "club"],
    ["Guglielmo Vicario", "KL", 29, 84, 85, "Tottenham Hotspur", "club"],
    ["Brennan Johnson", "FV", 25, 80, 84, "Tottenham Hotspur", "club"],
    ["Lucas Bergvall", "OS", 20, 77, 87, "Tottenham Hotspur", "loan"],
    ["Archie Gray", "DF", 20, 77, 87, "Tottenham Hotspur", "loan"],
    ["Sandro Tonali", "OS", 26, 85, 88, "Newcastle United", "club"],
    ["Bruno Guimarães", "OS", 28, 86, 87, "Newcastle United", "club"],
    ["Anthony Gordon", "FV", 25, 84, 87, "Newcastle United", "club"],
    ["Joelinton", "OS", 30, 82, 82, "Newcastle United", "club"],
    ["Sven Botman", "DF", 26, 82, 85, "Newcastle United", "club"],
    ["Tino Livramento", "DF", 23, 80, 86, "Newcastle United", "club"],
    ["Ollie Watkins", "FV", 30, 84, 84, "Aston Villa", "club"],
    ["Morgan Rogers", "OS", 24, 82, 88, "Aston Villa", "club"],
    ["Emiliano Martínez", "KL", 33, 87, 87, "Aston Villa", "club"],
    ["Youri Tielemans", "OS", 29, 83, 83, "Aston Villa", "club"],
    ["Amadou Onana", "OS", 25, 81, 86, "Aston Villa", "club"],
    ["Ezri Konsa", "DF", 28, 82, 83, "Aston Villa", "club"],
    ["Eberechi Eze", "OS", 28, 83, 84, "Crystal Palace", "club"],
    ["Marc Guéhi", "DF", 26, 83, 86, "Crystal Palace", "club"],
    ["Adam Wharton", "OS", 22, 80, 88, "Crystal Palace", "club"],
    ["Jean-Philippe Mateta", "FV", 29, 81, 81, "Crystal Palace", "club"],
    ["Jarrod Bowen", "FV", 29, 83, 83, "West Ham United", "club"],
    ["Mohammed Kudus", "FV", 26, 83, 86, "West Ham United", "club"],
    ["Lucas Paquetá", "OS", 29, 82, 82, "West Ham United", "club"],
    ["Kaoru Mitoma", "FV", 29, 82, 82, "Brighton & Hove Albion", "club"],
    ["Carlos Baleba", "OS", 22, 81, 88, "Brighton & Hove Albion", "club"],
    ["João Pedro", "FV", 24, 81, 86, "Brighton & Hove Albion", "club"],
    ["Yankuba Minteh", "FV", 22, 78, 86, "Brighton & Hove Albion", "club"],
    ["Bryan Mbeumo", "FV", 27, 83, 84, "Brentford", "club"],
    ["Yoane Wissa", "FV", 29, 80, 80, "Brentford", "club"],
    ["Antoine Semenyo", "FV", 26, 81, 85, "Bournemouth", "club"],
    ["Milos Kerkez", "DF", 22, 81, 87, "Bournemouth", "club"],
    ["Morgan Gibbs-White", "OS", 26, 82, 85, "Nottingham Forest", "club"],
    ["Murillo", "DF", 24, 82, 87, "Nottingham Forest", "club"],
    ["Nikola Milenković", "DF", 28, 81, 82, "Nottingham Forest", "club"],
    ["Antonee Robinson", "DF", 29, 81, 81, "Fulham", "club"],
    ["Jack Grealish", "FV", 30, 81, 81, "Manchester City", "listed"],
    ["Jadon Sancho", "FV", 26, 80, 82, "Chelsea", "listed"],
    ["Jordan Pickford", "KL", 32, 83, 83, "Everton", "club"],
    ["Jarrad Branthwaite", "DF", 24, 81, 87, "Everton", "club"],
    ["Joško Gvardiol", "DF", 24, 86, 90, "Manchester City", "club"],
    ["Savinho", "FV", 22, 83, 89, "Manchester City", "club"],

    // La Liga Yıldızları (Atlético, Athletic, Real Sociedad, Villarreal, Betis, Sevilla, Valencia, Girona)
    ["Jan Oblak", "KL", 33, 87, 87, "Atlético Madrid", "club"],
    ["Rodrigo De Paul", "OS", 32, 84, 84, "Atlético Madrid", "club"],
    ["Conor Gallagher", "OS", 26, 82, 84, "Atlético Madrid", "club"],
    ["Robin Le Normand", "DF", 29, 83, 83, "Atlético Madrid", "club"],
    ["Alexander Sørloth", "FV", 30, 82, 82, "Atlético Madrid", "club"],
    ["Pablo Barrios", "OS", 23, 81, 88, "Atlético Madrid", "club"],
    ["Giuliano Simeone", "FV", 23, 79, 85, "Atlético Madrid", "club"],
    ["Unai Simón", "KL", 29, 85, 86, "Athletic Bilbao", "club"],
    ["Oihan Sancet", "OS", 26, 83, 86, "Athletic Bilbao", "club"],
    ["Dani Vivian", "DF", 27, 82, 84, "Athletic Bilbao", "club"],
    ["Iñaki Williams", "FV", 32, 81, 81, "Athletic Bilbao", "club"],
    ["Martín Zubimendi", "OS", 27, 85, 87, "Real Sociedad", "club"],
    ["Takefusa Kubo", "FV", 25, 83, 87, "Real Sociedad", "club"],
    ["Mikel Oyarzabal", "FV", 29, 82, 82, "Real Sociedad", "club"],
    ["Álex Remiro", "KL", 31, 82, 82, "Real Sociedad", "club"],
    ["Álex Baena", "OS", 25, 84, 88, "Villarreal CF", "club"],
    ["Yeremy Pino", "FV", 23, 80, 86, "Villarreal CF", "club"],
    ["Ayoze Pérez", "FV", 33, 80, 80, "Villarreal CF", "club"],
    ["Isco", "OS", 34, 82, 82, "Real Betis", "club"],
    ["Antony", "FV", 26, 81, 83, "Real Betis", "listed"],
    ["Giovani Lo Celso", "OS", 30, 81, 81, "Real Betis", "club"],
    ["Johnny Cardoso", "OS", 24, 80, 85, "Real Betis", "club"],
    ["Dodi Lukébakio", "FV", 28, 80, 81, "Sevilla FC", "club"],
    ["Loïc Badé", "DF", 26, 80, 84, "Sevilla FC", "club"],
    ["Javi Guerra", "OS", 23, 79, 86, "Valencia CF", "club"],
    ["Cristhian Mosquera", "DF", 22, 80, 87, "Valencia CF", "club"],
    ["Miguel Gutiérrez", "DF", 25, 80, 85, "Girona FC", "club"],
    ["Viktor Tsygankov", "FV", 28, 80, 81, "Girona FC", "club"],
    ["Bryan Zaragoza", "FV", 24, 78, 83, "CA Osasuna", "listed"],
    ["Iago Aspas", "FV", 39, 78, 78, "Celta Vigo", "club"],

    // Bundesliga Yıldızları (Dortmund, Leverkusen, Leipzig, Frankfurt, Stuttgart, Wolfsburg, Freiburg)
    ["Gregor Kobel", "KL", 28, 87, 88, "Borussia Dortmund", "club"],
    ["Serhou Guirassy", "FV", 30, 85, 85, "Borussia Dortmund", "club"],
    ["Karim Adeyemi", "FV", 24, 82, 87, "Borussia Dortmund", "club"],
    ["Nico Schlotterbeck", "DF", 26, 85, 88, "Borussia Dortmund", "club"],
    ["Julian Brandt", "OS", 30, 83, 83, "Borussia Dortmund", "club"],
    ["Jamie Gittens", "FV", 22, 81, 88, "Borussia Dortmund", "club"],
    ["Felix Nmecha", "OS", 25, 80, 84, "Borussia Dortmund", "club"],
    ["Maximilian Beier", "FV", 23, 80, 86, "Borussia Dortmund", "club"],
    ["Granit Xhaka", "OS", 33, 85, 85, "Bayer Leverkusen", "club"],
    ["Álex Grimaldo", "DF", 30, 85, 85, "Bayer Leverkusen", "club"],
    ["Jonathan Tah", "DF", 30, 85, 85, "Bayer Leverkusen", "club"],
    ["Piero Hincapié", "DF", 24, 83, 87, "Bayer Leverkusen", "club"],
    ["Patrik Schick", "FV", 30, 83, 83, "Bayer Leverkusen", "club"],
    ["Victor Boniface", "FV", 25, 82, 85, "Bayer Leverkusen", "club"],
    ["Exequiel Palacios", "OS", 27, 83, 84, "Bayer Leverkusen", "club"],
    ["Loïs Openda", "FV", 26, 84, 86, "RB Leipzig", "club"],
    ["Castello Lukeba", "DF", 23, 82, 88, "RB Leipzig", "club"],
    ["David Raum", "DF", 28, 81, 81, "RB Leipzig", "club"],
    ["Hugo Ekitike", "FV", 24, 82, 88, "Eintracht Frankfurt", "club"],
    ["Hugo Larsson", "OS", 22, 79, 87, "Eintracht Frankfurt", "club"],
    ["Nathaniel Brown", "DF", 23, 78, 85, "Eintracht Frankfurt", "club"],
    ["Angelo Stiller", "OS", 25, 82, 86, "VfB Stuttgart", "club"],
    ["Nick Woltemade", "FV", 24, 80, 86, "VfB Stuttgart", "club"],
    ["Enzo Millot", "OS", 24, 80, 86, "VfB Stuttgart", "club"],
    ["Deniz Undav", "FV", 30, 81, 81, "VfB Stuttgart", "club"],
    ["Atakan Karazor", "OS", 29, 78, 79, "VfB Stuttgart", "club"],
    ["Maximilian Mittelstädt", "DF", 29, 80, 81, "VfB Stuttgart", "club"],
    ["Jonathan Burkardt", "FV", 26, 80, 84, "FSV Mainz 05", "club"],
    ["Mohamed Amoura", "FV", 26, 79, 83, "VfL Wolfsburg", "club"],
    ["Ozan Kabak", "DF", 26, 76, 80, "TSG Hoffenheim", "listed"],
    ["Kingsley Coman", "FV", 30, 82, 82, "Bayern München", "listed"],
    ["Leon Goretzka", "OS", 31, 82, 82, "Bayern München", "listed"],
    ["Min-jae Kim", "DF", 29, 83, 84, "Bayern München", "club"],

    // Serie A Yıldızları (Atalanta, Roma, Lazio, Fiorentina, Bologna, Juve, Torino, Como)
    ["Ademola Lookman", "FV", 28, 85, 86, "Atalanta", "club"],
    ["Mateo Retegui", "FV", 27, 83, 85, "Atalanta", "club"],
    ["Éderson Silva", "OS", 27, 84, 86, "Atalanta", "club"],
    ["Charles De Ketelaere", "OS", 25, 82, 86, "Atalanta", "club"],
    ["Marco Carnesecchi", "KL", 26, 82, 86, "Atalanta", "club"],
    ["Giorgio Scalvini", "DF", 22, 81, 88, "Atalanta", "club"],
    ["Paulo Dybala", "FV", 32, 84, 84, "AS Roma", "club"],
    ["Artem Dovbyk", "FV", 29, 82, 82, "AS Roma", "club"],
    ["Matías Soulé", "FV", 23, 79, 86, "AS Roma", "club"],
    ["Manu Koné", "OS", 25, 81, 85, "AS Roma", "club"],
    ["Mile Svilar", "KL", 27, 82, 85, "AS Roma", "club"],
    ["Gianluca Mancini", "DF", 30, 81, 81, "AS Roma", "club"],
    ["Mattia Zaccagni", "FV", 31, 81, 81, "SS Lazio", "club"],
    ["Nicolò Rovella", "OS", 24, 80, 85, "SS Lazio", "club"],
    ["Nuno Tavares", "DF", 26, 80, 83, "SS Lazio", "club"],
    ["Moise Kean", "FV", 26, 82, 85, "ACF Fiorentina", "club"],
    ["Albert Guðmundsson", "FV", 29, 80, 80, "ACF Fiorentina", "club"],
    ["David de Gea", "KL", 35, 82, 82, "ACF Fiorentina", "club"],
    ["Pietro Comuzzo", "DF", 21, 78, 86, "ACF Fiorentina", "club"],
    ["Riccardo Orsolini", "FV", 29, 81, 81, "Bologna FC", "club"],
    ["Santiago Castro", "FV", 21, 78, 86, "Bologna FC", "club"],
    ["Dan Ndoye", "FV", 25, 80, 84, "Bologna FC", "club"],
    ["Samuele Ricci", "OS", 25, 81, 86, "Torino FC", "club"],
    ["Dušan Vlahović", "FV", 26, 84, 86, "Juventus", "listed"],
    ["Federico Chiesa", "FV", 28, 82, 83, "Liverpool", "listed"],
    ["Lorenzo Lucca", "FV", 25, 78, 83, "Udinese", "club"],
    ["Assane Diao", "FV", 20, 77, 86, "Como 1907", "club"],

    // Ligue 1 Yıldızları (Monaco, Lille, Lyon, Nice, Strasbourg, Lens)
    ["Maghnes Akliouche", "OS", 24, 81, 87, "AS Monaco", "club"],
    ["Eliesse Ben Seghir", "OS", 21, 80, 88, "AS Monaco", "club"],
    ["Denis Zakaria", "OS", 29, 81, 81, "AS Monaco", "club"],
    ["Mika Biereth", "FV", 23, 79, 85, "AS Monaco", "club"],
    ["Vanderson", "DF", 25, 80, 84, "AS Monaco", "club"],
    ["Jonathan David", "FV", 26, 83, 85, "LOSC Lille", "listed"],
    ["Edon Zhegrova", "FV", 27, 81, 83, "LOSC Lille", "club"],
    ["Ayyoub Bouaddi", "OS", 18, 76, 88, "LOSC Lille", "club"],
    ["Malick Fofana", "FV", 21, 79, 87, "Olympique Lyonnais", "club"],
    ["Georges Mikautadze", "FV", 25, 80, 84, "Olympique Lyonnais", "club"],
    ["Corentin Tolisso", "OS", 32, 80, 80, "Olympique Lyonnais", "club"],
    ["Marcin Bułka", "KL", 26, 81, 84, "OGC Nice", "club"],
    ["Andrey Santos", "OS", 22, 80, 87, "RC Strasbourg", "loan"],
    ["Emanuel Emegha", "FV", 23, 79, 85, "RC Strasbourg", "club"],
    ["Habib Diarra", "OS", 22, 78, 85, "RC Strasbourg", "club"],
    ["Arnaud Kalimuendo", "FV", 24, 79, 84, "Stade Rennais", "club"],

    // Süper Lig, Türk Yıldızlar & Türkiye Eski/Mevcut İkonları
    ["Mauro Icardi", "FV", 33, 82, 82, "Galatasaray", "listed"],
    ["Edin Džeko", "FV", 40, 79, 79, "ACF Fiorentina", "listed"],
    ["Dušan Tadić", "OS", 37, 80, 80, "AFC Ajax", "listed"],
    ["Ciro Immobile", "FV", 36, 79, 79, "Bologna FC", "listed"],
    ["Rafa Silva", "OS", 33, 81, 81, "SL Benfica", "club"],
    ["Çağlar Söyüncü", "DF", 30, 77, 77, "Fenerbahçe", "listed"],
    ["Mert Müldür", "DF", 27, 76, 78, "Fenerbahçe", "club"],
    ["Yusuf Sarı", "FV", 27, 75, 77, "Başakşehir FK", "club"],
    ["Deniz Türüç", "OS", 33, 74, 74, "Başakşehir FK", "club"],
    ["Olivier Kemen", "OS", 30, 74, 75, "Başakşehir FK", "club"],
    ["Miguel Crespo", "OS", 29, 74, 74, "Başakşehir FK", "club"],
    ["Berat Özdemir", "OS", 28, 74, 75, "Başakşehir FK", "club"],
    ["Jerome Opoku", "DF", 27, 74, 77, "Başakşehir FK", "club"],
    ["Léo Duarte", "DF", 30, 74, 74, "Başakşehir FK", "club"],
    ["Anthony Dennis", "OS", 22, 73, 81, "Göztepe", "club"],
    ["Mateusz Lis", "KL", 29, 74, 75, "Göztepe", "club"],
    ["Juan Santos", "FV", 24, 74, 80, "Göztepe", "club"],
    ["Rick van Drongelen", "DF", 27, 74, 76, "Samsunspor", "club"],
    ["Olivier Ntcham", "OS", 30, 75, 75, "Samsunspor", "club"],
    ["Emre Kılınç", "OS", 32, 74, 74, "Samsunspor", "club"],
    ["Okan Kocuk", "KL", 31, 74, 74, "Samsunspor", "club"],
    ["Mame Thiam", "FV", 33, 74, 74, "Eyüpspor", "club"],
    ["Emre Akbaba", "OS", 33, 73, 73, "Eyüpspor", "club"],
    ["Prince Ampem", "FV", 28, 73, 75, "Eyüpspor", "club"],
    ["Nuno da Costa", "FV", 35, 73, 73, "Kasımpaşa", "club"],
    ["Haris Hajradinović", "OS", 32, 74, 74, "Kasımpaşa", "club"],
    ["Yusuf Erdoğan", "OS", 34, 72, 72, "Konyaspor", "club"],
    ["Blaz Kramer", "FV", 30, 73, 73, "Konyaspor", "club"],
    ["Yusuf Özdemir", "DF", 25, 73, 78, "Alanyaspor", "club"],
    ["Florent Hadergjonaj", "DF", 32, 73, 73, "Alanyaspor", "club"],
    ["Jakub Kałuziński", "OS", 23, 73, 79, "Antalyaspor", "club"],
    ["Sam Larsson", "FV", 33, 73, 73, "Antalyaspor", "club"],
    ["Ibrahim Olawoyin", "OS", 28, 74, 75, "Çaykur Rizespor", "club"],
    ["Kacper Kozłowski", "OS", 22, 74, 82, "Gaziantep FK", "club"],
    ["David Okereke", "FV", 29, 74, 75, "Gaziantep FK", "club"],
    ["Miguel Cardoso", "FV", 32, 74, 74, "Kayserispor", "club"],
    ["Kartal Kayra Yılmaz", "OS", 25, 73, 78, "Kayserispor", "club"],
    ["Berkay Özcan", "OS", 28, 73, 74, "Çaykur Rizespor", "listed"],
    ["Bertuğ Yıldırım", "FV", 24, 72, 79, "Getafe CF", "loan"],
    ["Doğan Alemdar", "KL", 23, 72, 80, "Stade Rennais", "loan"],
    ["Ersin Destanoğlu", "KL", 25, 73, 78, "Beşiktaş", "listed"],
    ["Halil Dervişoğlu", "FV", 26, 71, 74, "Gaziantep FK", "listed"],

    // Portekiz, Hollanda, Güney Amerika, Kuzey Amerika & Dünya Wonderkidleri
    ["Morten Hjulmand", "OS", 27, 83, 86, "Sporting CP", "club"],
    ["Ousmane Diomande", "DF", 22, 82, 88, "Sporting CP", "club"],
    ["Gonçalo Inácio", "DF", 25, 82, 86, "Sporting CP", "club"],
    ["Tomás Araújo", "DF", 24, 81, 87, "SL Benfica", "club"],
    ["António Silva", "DF", 22, 82, 88, "SL Benfica", "club"],
    ["Florentino Luís", "OS", 27, 81, 83, "SL Benfica", "club"],
    ["Alan Varela", "OS", 25, 81, 85, "FC Porto", "club"],
    ["Quinten Timber", "OS", 25, 81, 85, "Feyenoord", "club"],
    ["Igor Paixão", "FV", 26, 80, 84, "Feyenoord", "club"],
    ["Dávid Hancko", "DF", 28, 82, 83, "Feyenoord", "club"],
    ["Antoni Milambo", "OS", 21, 76, 85, "Feyenoord", "club"],
    ["Kenneth Taylor", "OS", 24, 79, 84, "AFC Ajax", "club"],
    ["Brian Brobbey", "FV", 24, 79, 84, "AFC Ajax", "club"],
    ["Mika Godts", "FV", 21, 77, 86, "AFC Ajax", "club"],
    ["Malik Tillman", "OS", 24, 81, 86, "PSV Eindhoven", "club"],
    ["Johan Bakayoko", "FV", 23, 81, 87, "PSV Eindhoven", "club"],
    ["Joey Veerman", "OS", 27, 81, 82, "PSV Eindhoven", "club"],
    ["Claudio Echeverri", "OS", 20, 78, 89, "Manchester City", "loan"],
    ["Kendry Páez", "OS", 19, 78, 90, "Chelsea", "loan"],
    ["Christian Pulisic", "FV", 27, 84, 85, "AC Milan", "club"],
    ["Weston McKennie", "OS", 28, 80, 81, "Juventus", "club"],
    ["Alphonso Davies", "DF", 25, 85, 88, "Bayern München", "club"],
    ["Santiago Giménez", "FV", 25, 82, 86, "AC Milan", "club"],
    ["Edson Álvarez", "OS", 28, 81, 82, "West Ham United", "club"],
    ["Bilal El Khannouss", "OS", 22, 79, 86, "Leicester City", "club"],
    ["Pape Matar Sarr", "OS", 23, 80, 86, "Tottenham Hotspur", "club"],
    ["Simon Adingra", "FV", 24, 79, 85, "Brighton & Hove Albion", "club"],
    ["Oscar Gloukh", "OS", 22, 79, 87, "RB Salzburg", "club"],
    ["Martin Baturina", "OS", 23, 79, 87, "Dinamo Zagreb", "club"],
    ["Petar Sučić", "OS", 22, 78, 86, "Inter Milano", "club"],
    ["Ardon Jashari", "OS", 24, 79, 85, "Club Brugge", "club"],
    ["Christos Tzolis", "FV", 24, 79, 85, "Club Brugge", "club"],
    ["Konstantinos Karetsas", "OS", 18, 75, 88, "KRC Genk", "club"],
    ["Fotis Ioannidis", "FV", 26, 78, 82, "Panathinaikos", "club"]
  ],

  /* 7 Kademeli Stadyum, Akademi ve Sağlık Kompleksi Yatırımları (Transfermarkt 2026/27 Ekonomisi) */
  stadiumUpgrades: [
    {
      key: "stands",
      icon: "🏟️",
      name: "Tribün Katları & Kapasite",
      maxLevel: 6,
      costs: [0, 3200000, 8500000, 18000000, 36000000, 68000000],
      capAdd: 5000,
      desc: "Yeni maraton ve kale arkası katları inşa eder (+5.000 koltuk)"
    },
    {
      key: "roof",
      icon: "🏗️",
      name: "Çelik & Membran Çatı",
      maxLevel: 4,
      costs: [0, 4500000, 12000000, 26000000],
      capAdd: 600,
      desc: "Modern 3D konsol çatı; kötü havada doluluk ve akustiği artırır"
    },
    {
      key: "vip",
      icon: "🥂",
      name: "VIP Skybox & Kurumsal Localar",
      maxLevel: 5,
      costs: [0, 2800000, 7500000, 16000000, 32000000],
      capAdd: 500,
      desc: "Işıklı loca katı; maç günü bilet gelirine +%9 çarpan ekler"
    },
    {
      key: "turf",
      icon: "🟩",
      name: "Hibrit Çim & Dev LED Skorboard",
      maxLevel: 4,
      costs: [0, 1800000, 4800000, 10500000],
      capAdd: 0,
      desc: "Alttan ısıtmalı hibrit zemin; sakatlık riskini azaltır ve oyunu güçlendirir"
    },
    {
      key: "plaza",
      icon: "🛍️",
      name: "Kulüp Store, Müze & Meydan",
      maxLevel: 4,
      costs: [0, 2200000, 5800000, 13500000],
      capAdd: 0,
      desc: "Stadyum dışına 3D mağaza & müze kurar, haftalık ürün gelirini artırır"
    },
    {
      key: "academyPitch",
      icon: "🌱",
      name: "U19 Akademi & Antrenman Sahaları",
      maxLevel: 5,
      costs: [0, 1800000, 4500000, 9800000, 19500000],
      capAdd: 0,
      desc: "Komplekse yan sahalar ekler; U19 Akademi gençlerinin gelişimini hızlandırır"
    },
    {
      key: "medical",
      icon: "🩺",
      name: "Sağlık & Kondisyon Merkezi",
      maxLevel: 5,
      costs: [0, 1500000, 3800000, 8200000, 16500000],
      capAdd: 0,
      desc: "Sakatlık süresini kısaltır ve maç sonrası kondisyon yenilenmesini hızlandırır"
    }
  ],

  /* Faz 2: Uzman Kulüp Personeli Rolleri */
  staffRoles: [
    {
      key: "sportDirector",
      icon: "💼",
      title: "Sportif Direktör",
      desc: "Pazarlıkta kulüp sabrını korur, bonservis indirimi ve satış hızı sağlar"
    },
    {
      key: "chiefScout",
      icon: "🔭",
      title: "Baş Gözlemci (Scout)",
      desc: "Özel bölge taramalarında yüksek potansiyelli genç yetenekler keşfeder"
    },
    {
      key: "youthHead",
      icon: "🌱",
      title: "Altyapı Akademi Direktörü",
      desc: "U19 Akademi oyuncularının başlangıç kalitesini ve haftalık gelişimini artırır"
    },
    {
      key: "headDoctor",
      icon: "🩺",
      title: "Başhekim & Performans Şefi",
      desc: "Sakatlık ihtimalini düşürür, sakatların sahalara dönüş süresini %40'a dek kısaltır"
    }
  ],

  /* Faz 2: Bölgesel Özel Gözlemci (Scout) Operasyonları */
  scoutRegions: [
    {
      id: "domestic",
      flag: "🏟️",
      name: "Ulusal Alt Lig & Akademi Taraması",
      weeks: 2,
      cost: 65000,
      minScoutOvr: 50,
      ovrOffset: -3,
      potBonus: 7,
      desc: "Uygun maaşlı, bonservisi düşük yerli gençler (2 Hafta)"
    },
    {
      id: "balkans",
      flag: "🇭🇷",
      name: "Balkanlar & Doğu Avrupa Avı",
      weeks: 3,
      cost: 165000,
      minScoutOvr: 60,
      ovrOffset: -1,
      potBonus: 9,
      desc: "Hırvatistan, Sırbistan ve Polonya'dan mücadeleci yetenekler (3 Hafta)"
    },
    {
      id: "gurbetci",
      flag: "🇪🇺",
      name: "Batı Avrupa Elit Akademileri",
      weeks: 3,
      cost: 260000,
      minScoutOvr: 65,
      ovrOffset: 0,
      potBonus: 11,
      desc: "Fransa, Hollanda, Portekiz ve Almanya altyapılı wonderkid'ler (3 Hafta)"
    },
    {
      id: "south_america",
      flag: "🇧🇷",
      name: "Güney Amerika Wonderkid Ağı",
      weeks: 4,
      cost: 420000,
      minScoutOvr: 72,
      ovrOffset: 1,
      potBonus: 13,
      sampleFirst: ["Kauã", "Matheus", "Thiago", "Valentín", "Franco", "Estêvão", "Kendry", "Lucas", "Gabriel", "Tomás"],
      sampleLast: ["Silva", "Santos", "Almada", "Mastantuono", "Echeverri", "Moscardo", "Peralta", "Vera", "Gómez", "Ríos"],
      desc: "Brezilya ve Arjantin'den yüksek tavanlı harika çocuklar (4 Hafta)"
    }
  ],

  /* Canlı Borsa (%1.5 Komisyonlu Gerçekçi Dalgalanma) */
  stocks: [
    {
      id: "BIST_SPOR",
      code: "SPORX",
      name: "Global Spor & Yayın Endeksi",
      risk: "Düşük-Orta",
      basePrice: 120,
      volatility: 0.028,
      dividendRate: 0.002,
      desc: "Spor perakendesi ve yayın hakları sepeti"
    },
    {
      id: "EURO_SOLAR",
      code: "ESOL",
      name: "EuroGreen Enerji A.Ş.",
      risk: "Düşük",
      basePrice: 85,
      volatility: 0.02,
      dividendRate: 0.003,
      desc: "Düzenli düşük temettülü enerji hissesi"
    },
    {
      id: "HYPER_AI",
      code: "HYPAI",
      name: "Hyperion Yapay Zeka & Çip",
      risk: "Orta-Yüksek",
      basePrice: 240,
      volatility: 0.055,
      dividendRate: 0,
      desc: "Büyüme odaklı teknoloji hissesi"
    },
    {
      id: "GOLD_SAFE",
      code: "ALTIN",
      name: "Külçe Altın Koruma Fonu",
      risk: "Güvenli",
      basePrice: 150,
      volatility: 0.015,
      dividendRate: 0.001,
      desc: "Nakit değer koruma fonu"
    },
    {
      id: "FAN_CRYPTO",
      code: "FTOK",
      name: "Global Fan Token Havuzu",
      risk: "Çok Yüksek",
      basePrice: 45,
      volatility: 0.11,
      dividendRate: 0,
      desc: "Sert düşüş ve yükseliş riski taşıyan kripto havuz"
    }
  ],

  /* Sürdürülebilir Geri Dönüş Süreli Ticari Yatırımlar (Transfermarkt Ölçeği) */
  ventures: [
    {
      id: "esports_team",
      icon: "🎮",
      name: "Resmi E-Spor & Dijital Stüdyo",
      cost: 2400000,
      weeklyIncome: 29000,
      fanBonus: 2,
      desc: "Genç taraftar etkileşimi ve dijital yayın geliri"
    },
    {
      id: "city_megastore",
      icon: "🏬",
      name: "Şehir Merkezi Mega Store",
      cost: 5200000,
      weeklyIncome: 64000,
      fanBonus: 2,
      desc: "Lisanslı forma ve kulüp ürünleri amiral mağazası"
    },
    {
      id: "solar_roof",
      icon: "☀️",
      name: "Stadyum Güneş Enerji Santrali",
      cost: 9500000,
      weeklyIncome: 115000,
      fanBonus: 1,
      desc: "Tesis elektrik giderini düşürür ve şebekeye enerji satar"
    },
    {
      id: "gourmet_street",
      icon: "🍔",
      name: "Stadyum AVM & Restoran Sokağı",
      cost: 19500000,
      weeklyIncome: 235000,
      fanBonus: 3,
      desc: "Yüksek maliyetli dev ticari kira kompleksi"
    },
    {
      id: "club_hotel",
      icon: "🏨",
      name: "5 Yıldızlı Kulüp Kamp & Spor Oteli",
      cost: 42000000,
      weeklyIncome: 495000,
      fanBonus: 4,
      desc: "Yalnızca dev kulüplerin ulaşabileceği prestij yatırımı"
    }
  ],

  formations: {
    "4-3-3": { label: "4-3-3 Hücum", counts: { KL: 1, DF: 4, OS: 3, FV: 3 } },
    "4-2-3-1": { label: "4-2-3-1 Modern", counts: { KL: 1, DF: 4, OS: 4, FV: 2 } },
    "4-4-2": { label: "4-4-2 Klasik", counts: { KL: 1, DF: 4, OS: 4, FV: 2 } },
    "3-5-2": { label: "3-5-2 Kanat Baskı", counts: { KL: 1, DF: 3, OS: 5, FV: 2 } }
  },

  philosophies: [
    { id: "attack", name: "Hücum Futbolu", atkMod: 1.06, defMod: 0.96, fanBonus: 3 },
    { id: "gegenpress", name: "Önde Şok Baskı", atkMod: 1.05, defMod: 1.01, fanBonus: 2 },
    { id: "balanced", name: "Dengeli Taktik", atkMod: 1.01, defMod: 1.01, fanBonus: 0 },
    { id: "counter", name: "Hızlı Kontra", atkMod: 1.01, defMod: 1.05, fanBonus: -1 }
  ],

  /* Faz 2 & v14: Transfermarkt & Deloitte Money League Uyumlu Hedef Bazlı Sponsorluk Kategorileri */
  sponsors: [
    { id: "local_food", name: "Bölgesel Enerji & Gıda Partneri", minTier: 4, minPrestige: 42, weeklyBase: 16000, winBonus: 5500, titleBonus: 120000, targetGoal: "top6", targetLabel: "Ligde İlk 6 Sıra", targetBonus: 180000 },
    { id: "turk_tech", name: "Fintek & Dijital Banka Partneri", minTier: 3, minPrestige: 54, weeklyBase: 48000, winBonus: 15000, titleBonus: 420000, targetGoal: "top4", targetLabel: "Ligde İlk 4 / Play-Off", targetBonus: 650000 },
    { id: "euro_air", name: "Avrupa Havayolları & Lojistik", minTier: 2, minPrestige: 63, weeklyBase: 135000, winBonus: 42000, titleBonus: 1250000, targetGoal: "top3", targetLabel: "Üst Lig / İlk 3 Sıra", targetBonus: 2200000 },
    { id: "global_auto", name: "THY / SOCAR / Allianz Global", minTier: 1, minPrestige: 73, weeklyBase: 410000, winBonus: 115000, titleBonus: 3800000, targetGoal: "europe", targetLabel: "Kıta Kupasına Katılım (ŞL/AL/Lib)", targetBonus: 5500000 },
    { id: "elite_global", name: "Qatar Airways / Rakuten / Jeep", minTier: 1, minPrestige: 80, weeklyBase: 860000, winBonus: 240000, titleBonus: 8500000, targetGoal: "ucl", targetLabel: "Şampiyonlar Ligi / Libertadores Bileti", targetBonus: 11500000 },
    { id: "mega_global", name: "Emirates / Etihad / Spotify Mega", minTier: 1, minPrestige: 85, weeklyBase: 1450000, winBonus: 380000, titleBonus: 14500000, targetGoal: "title", targetLabel: "Lig Şampiyonluğu veya Kıta Kupası", targetBonus: 18500000 }
  ],

  /* v14: Teknik Direktör Taktik Ekolleri */
  managerSchools: [
    {
      id: "gegenpress",
      icon: "⚡",
      name: "Gegenpress (Şok Baskı)",
      short: "Gegenpress",
      atkBonus: 1.4,
      defBonus: 0.4,
      staminaCost: 1.12,
      youthGrowthBonus: 1.0,
      preferredPos: ["OS", "FV"],
      desc: "Önde boğucu pres ve yüksek tempo (+Hücum, kondisyon harcaması biraz yüksek)"
    },
    {
      id: "possession",
      icon: "🎯",
      name: "Topa Sahip Olma (Tiki-Taka)",
      short: "Pas Oyunu",
      atkBonus: 0.9,
      defBonus: 0.8,
      staminaCost: 0.95,
      youthGrowthBonus: 1.10,
      preferredPos: ["OS", "DF"],
      desc: "Yüksek pas yüzdesi ve oyun kontrolü (+Orta saha üstünlüğü, düşük yorgunluk)"
    },
    {
      id: "counter",
      icon: "🚀",
      name: "Hızlı Geçiş & Kontra",
      short: "Hızlı Kontra",
      atkBonus: 0.8,
      defBonus: 1.1,
      staminaCost: 0.98,
      youthGrowthBonus: 1.0,
      preferredPos: ["FV", "DF"],
      desc: "Büyük maçlarda ölümcül hızlı çıkışlar ve disiplinli savunma"
    },
    {
      id: "youth",
      icon: "🌱",
      name: "Altyapı & Genç Yıldız Mimarı",
      short: "Genç Mimarı",
      atkBonus: 0.6,
      defBonus: 0.6,
      staminaCost: 0.96,
      youthGrowthBonus: 1.38,
      preferredPos: ["OS", "FV"],
      desc: "22 yaş altı oyuncular %38 daha hızlı gelişir, akademi verimi zirveye çıkar"
    },
    {
      id: "catenaccio",
      icon: "🛡️",
      name: "Katı Savunma (Catenaccio)",
      short: "Katı Blok",
      atkBonus: 0.2,
      defBonus: 1.7,
      staminaCost: 0.92,
      youthGrowthBonus: 0.95,
      preferredPos: ["DF", "KL"],
      desc: "Geçilmez savunma bloku, deplasman ve derbilerde minimum gol yeme"
    }
  ],

  /* v14: Başkan Beceri Ağacı (4 Uzmanlık Dalı x 3 Kademe) */
  chairmanSkills: [
    { id: "transfer_1", branch: "transfer", branchLabel: "Transfer Sihirbazı", icon: "🤝", tier: 1, cost: 1, name: "Pazarlık Ustası", desc: "Kulüplerle bonservis pazarlığında -%5 indirim ve -%25 menajer komisyonu sağlar", key: "buyDiscount", val: 0.05 },
    { id: "transfer_2", branch: "transfer", branchLabel: "Transfer Sihirbazı", icon: "💎", tier: 2, cost: 2, req: "transfer_1", name: "Değer Maksimizasyonu", desc: "Oyuncu satış teklifleri +%10 artar, bonservis -%9 olur", key: "sellBoost", val: 0.10 },
    { id: "transfer_3", branch: "transfer", branchLabel: "Transfer Sihirbazı", icon: "🦅", tier: 3, cost: 3, req: "transfer_2", name: "Çalım Kalkanı", desc: "Transfer çalımlarına karşı ikna üstünlüğü ve -%14 bonservis", key: "hijackShield", val: 1 },

    { id: "finance_1", branch: "finance", branchLabel: "Finans Dehası", icon: "💰", tier: 1, cost: 1, name: "Sponsor Avcısı", desc: "Haftalık sponsor ve ticari tesis gelirleri +%8 artar", key: "revBoost", val: 0.08 },
    { id: "finance_2", branch: "finance", branchLabel: "Finans Dehası", icon: "🏦", tier: 2, cost: 2, req: "finance_1", name: "Düşük Faizli Kredi", desc: "Banka kredi faizleri -%25 düşer, ticari gelir +%15 olur", key: "loanDiscount", val: 0.25 },
    { id: "finance_3", branch: "finance", branchLabel: "Finans Dehası", icon: "🌍", tier: 3, cost: 3, req: "finance_2", name: "Küresel Marka İmparatoru", desc: "Forma/ürün satışı ve sponsorluk geliri +%24 zirveye çıkar", key: "globalBrand", val: 0.24 },

    { id: "academy_1", branch: "academy", branchLabel: "Altyapı Mimarı", icon: "🌱", tier: 1, cost: 1, name: "Yetenek Radarı", desc: "U19 Akademi adayları +3 daha yüksek potansiyelle çıkar", key: "youthPot", val: 3 },
    { id: "academy_2", branch: "academy", branchLabel: "Altyapı Mimarı", icon: "⚡", tier: 2, cost: 2, req: "academy_1", name: "Hızlı Olgunlaşma", desc: "Genç oyuncular ve kiradaki yıldızlar %30 daha hızlı gelişir", key: "youthSpeed", val: 0.30 },
    { id: "academy_3", branch: "academy", branchLabel: "Altyapı Mimarı", icon: "🌟", tier: 3, cost: 3, req: "academy_2", name: "Altın Jenerasyon", desc: "Her sezon başında bir süper Wonderkid adayı (+6 POT) garantiler", key: "goldenGen", val: 1 },

    { id: "media_1", branch: "media", branchLabel: "Medya & Kongre Ustası", icon: "🎙️", tier: 1, cost: 1, name: "Kürsü Karizması", desc: "Basın toplantısı ve kampanya etkileri +%25 güçlenir", key: "pressBoost", val: 0.25 },
    { id: "media_2", branch: "media", branchLabel: "Medya & Kongre Ustası", icon: "🛡️", tier: 2, cost: 2, req: "media_1", name: "Kriz Yönetimi", desc: "Mağlubiyetlerde taraftar/medya güven kaybı %35 azalır", key: "crisisShield", val: 0.35 },
    { id: "media_3", branch: "media", branchLabel: "Medya & Kongre Ustası", icon: "🏛️", tier: 3, cost: 3, req: "media_2", name: "Efsane Başkan Dokunulmazlığı", desc: "Kongre seçimlerine +%10 taban oyla başlar, soyunma uyumu +8", key: "congressShield", val: 10 }
  ],

  /* v16 (EVO-002): Oyuncu Menajer Kişilikleri & Komisyon Profilleri */
  agentProfiles: [
    {
      id: "hardball",
      name: "Sert Pazarlıkçı",
      icon: "💼",
      minPct: 6.0,
      maxPct: 8.0,
      wageMod: 1.05,
      patienceDropDelta: 6,
      desc: "Sıkı maaş pazarlığı ve yüksek imza komisyonu ister; düşük tekliflere sabrı çabuk tükenir."
    },
    {
      id: "visionary",
      name: "Vizyon Odaklı",
      icon: "🎯",
      minPct: 4.0,
      maxPct: 6.0,
      wageMod: 0.99,
      patienceDropDelta: -2,
      desc: "Sportif proje ve uzun vadeli kadro rolüne odaklanır; 3+ yıllık sözleşmede esnektir."
    },
    {
      id: "family",
      name: "Aile Dostu",
      icon: "🏡",
      minPct: 3.0,
      maxPct: 5.0,
      wageMod: 0.96,
      patienceDropDelta: -5,
      desc: "İstikrarlı kulüp ortamını ve makul komisyonu tercih eder; masada yapıcı davranır."
    },
    {
      id: "super_agent",
      name: "Süper Menajer",
      icon: "👑",
      minPct: 6.0,
      maxPct: 8.0,
      wageMod: 1.06,
      patienceDropDelta: 4,
      desc: "Küresel yıldız ağına sahip; yüksek komisyon ve prestijli sözleşme şartları talep eder."
    }
  ],

  /* v14: Pilot / Kardeş Kulüp Ağı (Multi-Club Ownership) */
  partnerClubs: [
    {
      id: "pilot_altinordu",
      flag: "🇹🇷",
      name: "Ege Akademi FK (Türkiye 2. Lig)",
      region: "Türkiye",
      cost: 2800000,
      weeklyUpkeep: 28000,
      youthBoost: 3,
      minPrestige: 45,
      desc: "Genç yerli yeteneklere ilk 11 garantisi verir (+3 OVR/sezon kiralık gelişimi)"
    },
    {
      id: "pilot_portugal",
      flag: "🇵🇹",
      name: "Atlântico SC (Portekiz Liga 2)",
      region: "Portekiz / Güney Amerika Köprüsü",
      cost: 7500000,
      weeklyUpkeep: 62000,
      youthBoost: 4,
      minPrestige: 62,
      desc: "Avrupa uyum köprüsü; kiradaki gençlere +4 OVR gelişimi ve Portekiz scout raporu"
    },
    {
      id: "pilot_dutch",
      flag: "🇳🇱",
      name: "Noordzee Jong FC (Hollanda Eerste Divisie)",
      region: "Hollanda / Benelüks",
      cost: 12500000,
      weeklyUpkeep: 95000,
      youthBoost: 4,
      minPrestige: 70,
      desc: "Taktik ve teknik eğitim okulu; kiradaki oyunculara +4 OVR ve +2 POT bonusu"
    },
    {
      id: "pilot_brazil",
      flag: "🇧🇷",
      name: "Estrela Paulista FC (Brezilya Série B)",
      region: "Brezilya",
      cost: 18000000,
      weeklyUpkeep: 130000,
      youthBoost: 5,
      minPrestige: 76,
      desc: "Her sezon öncelikli Brezilyalı Wonderkid radarı ve kiradaki gençlere +5 OVR!"
    },
    {
      id: "pilot_argentina",
      flag: "🇦🇷",
      name: "Club Atlético del Sur (Arjantin Primera Nacional)",
      region: "Arjantin",
      cost: 16500000,
      weeklyUpkeep: 118000,
      youthBoost: 5,
      minPrestige: 75,
      desc: "Savaşçı Arjantin ekolü; her sezon öncelikli genç yıldız ve +5 OVR kiralık gelişimi"
    }
  ],

  /* v14: Dinamik Maç Hava Durumları */
  weatherTypes: {
    clear: { id: "clear", code: 0, icon: "🌙", label: "Açık Gece", short: "Açık", desc: "İdeal zemin ve projektör atmosferi", shotVariance: 1.0, staminaMult: 1.0, defBonus: 0 },
    rain: { id: "rain", code: 1, icon: "🌧️", label: "Yağmurlu", short: "Yağmur", desc: "Islak zeminde şutlar hızlanır ve seker (+uzaktan şut tehlikesi)", shotVariance: 1.18, staminaMult: 1.08, defBonus: -0.4 },
    snow: { id: "snow", code: 2, icon: "❄️", label: "Kar Yağışlı", short: "Karlı", desc: "Ağır zemin, yüksek kondisyon harcaması ve fiziksel mücadele", shotVariance: 0.94, staminaMult: 1.16, defBonus: 0.7 },
    sunny: { id: "sunny", code: 3, icon: "☀️", label: "Güneşli Öğlen", short: "Güneşli", desc: "Sıcak gündüz maçı, tempolu hücum futbolu", shotVariance: 1.05, staminaMult: 1.06, defBonus: 0 }
  },

  /* v14/v17: Gerçekçi Kademeli Transfer Çalımı Rakip Kulüp Başkanları
     tier: "super_elite" (82..99 OVR, 260M €) | "euro_elite" (78..87 OVR, 90M €)
         | "continental" (74..83 OVR, 36M €) | "domestic_mid" (68..77 OVR, 14M €)
  */
  rivalChairmen: [
    // Süper Devler (Yalnızca bu kademe 86+ OVR / 75M €+ süper yıldız çalımına girebilir!)
    { name: "Florentino Pérez", club: "Real Madrid", country: "ES", tier: "super_elite", minOvr: 82, maxOvr: 99, maxBidEuro: 260000000 },
    { name: "Khaldoon Al Mubarak", club: "Manchester City", country: "EN", tier: "super_elite", minOvr: 82, maxOvr: 99, maxBidEuro: 250000000 },
    { name: "Nasser Al-Khelaïfi", club: "Paris Saint-Germain", country: "FR", tier: "super_elite", minOvr: 82, maxOvr: 99, maxBidEuro: 250000000 },
    { name: "Joan Laporta", club: "FC Barcelona", country: "ES", tier: "super_elite", minOvr: 81, maxOvr: 99, maxBidEuro: 180000000 },
    { name: "Jan-Christian Dreesen", club: "Bayern München", country: "DE", tier: "super_elite", minOvr: 81, maxOvr: 99, maxBidEuro: 190000000 },
    { name: "Billy Hogan", club: "Liverpool", country: "EN", tier: "super_elite", minOvr: 81, maxOvr: 99, maxBidEuro: 200000000 },
    { name: "Josh Kroenke", club: "Arsenal", country: "EN", tier: "super_elite", minOvr: 81, maxOvr: 99, maxBidEuro: 200000000 },
    { name: "Todd Boehly", club: "Chelsea FC", country: "EN", tier: "super_elite", minOvr: 80, maxOvr: 99, maxBidEuro: 220000000 },
    { name: "Sir Jim Ratcliffe", club: "Manchester United", country: "EN", tier: "super_elite", minOvr: 80, maxOvr: 99, maxBidEuro: 185000000 },
    { name: "Fahad bin Nafel", club: "Al-Hilal", country: "SA", tier: "super_elite", minOvr: 82, maxOvr: 99, maxBidEuro: 240000000 },

    // Avrupa Üst Sınıfı
    { name: "Giuseppe Marotta", club: "Inter Milano", country: "IT", tier: "euro_elite", minOvr: 78, maxOvr: 87, maxBidEuro: 85000000 },
    { name: "Giorgio Furlani", club: "AC Milan", country: "IT", tier: "euro_elite", minOvr: 78, maxOvr: 87, maxBidEuro: 75000000 },
    { name: "Maurizio Scanavino", club: "Juventus", country: "IT", tier: "euro_elite", minOvr: 78, maxOvr: 87, maxBidEuro: 82000000 },
    { name: "Enrique Cerezo", club: "Atlético Madrid", country: "ES", tier: "euro_elite", minOvr: 79, maxOvr: 87, maxBidEuro: 90000000 },
    { name: "Hans-Joachim Watzke", club: "Borussia Dortmund", country: "DE", tier: "euro_elite", minOvr: 77, maxOvr: 86, maxBidEuro: 70000000 },
    { name: "Daniel Levy", club: "Tottenham Hotspur", country: "EN", tier: "euro_elite", minOvr: 78, maxOvr: 87, maxBidEuro: 90000000 },
    { name: "Yasir Al-Rumayyan", club: "Newcastle United", country: "EN", tier: "euro_elite", minOvr: 78, maxOvr: 87, maxBidEuro: 95000000 },
    { name: "Aurelio De Laurentiis", club: "SSC Napoli", country: "IT", tier: "euro_elite", minOvr: 78, maxOvr: 86, maxBidEuro: 78000000 },
    { name: "Fernando Carro", club: "Bayer Leverkusen", country: "DE", tier: "euro_elite", minOvr: 77, maxOvr: 86, maxBidEuro: 68000000 },
    { name: "Nassef Sawiris", club: "Aston Villa", country: "EN", tier: "euro_elite", minOvr: 77, maxOvr: 86, maxBidEuro: 78000000 },

    // Kıta & Şampiyonlar Ligi Kulüpleri (TR Devleri, Portekiz, Hollanda, Güney Amerika Devleri)
    { name: "Dursun Özbek", club: "Galatasaray", country: "TR", tier: "continental", minOvr: 74, maxOvr: 84, maxBidEuro: 38000000 },
    { name: "Ali Koç", club: "Fenerbahçe", country: "TR", tier: "continental", minOvr: 74, maxOvr: 84, maxBidEuro: 36000000 },
    { name: "Serdal Adalı", club: "Beşiktaş", country: "TR", tier: "continental", minOvr: 73, maxOvr: 82, maxBidEuro: 26000000 },
    { name: "Rui Costa", club: "SL Benfica", country: "PT", tier: "continental", minOvr: 74, maxOvr: 83, maxBidEuro: 35000000 },
    { name: "André Villas-Boas", club: "FC Porto", country: "PT", tier: "continental", minOvr: 74, maxOvr: 83, maxBidEuro: 32000000 },
    { name: "Frederico Varandas", club: "Sporting CP", country: "PT", tier: "continental", minOvr: 74, maxOvr: 83, maxBidEuro: 32000000 },
    { name: "Alex Kroes", club: "AFC Ajax", country: "NL", tier: "continental", minOvr: 73, maxOvr: 82, maxBidEuro: 28000000 },
    { name: "Marcel Brands", club: "PSV Eindhoven", country: "NL", tier: "continental", minOvr: 73, maxOvr: 82, maxBidEuro: 28000000 },
    { name: "Dan Friedkin", club: "AS Roma", country: "IT", tier: "continental", minOvr: 75, maxOvr: 83, maxBidEuro: 38000000 },
    { name: "Antonio Percassi", club: "Atalanta", country: "IT", tier: "continental", minOvr: 75, maxOvr: 83, maxBidEuro: 36000000 },
    { name: "Pablo Longoria", club: "Olympique de Marseille", country: "FR", tier: "continental", minOvr: 75, maxOvr: 83, maxBidEuro: 35000000 },
    { name: "Luiz Eduardo Baptista", club: "CR Flamengo", country: "BR", tier: "continental", minOvr: 74, maxOvr: 82, maxBidEuro: 26000000 },
    { name: "Leila Pereira", club: "SE Palmeiras", country: "BR", tier: "continental", minOvr: 74, maxOvr: 82, maxBidEuro: 25000000 },
    { name: "Jorge Brito", club: "CA River Plate", country: "AR", tier: "continental", minOvr: 73, maxOvr: 81, maxBidEuro: 20000000 },

    // Ulusal & Orta Ölçekli Kulüpler (Asla 78+ OVR / 15M €+ süper yıldız çalımına giremez!)
    { name: "Ertuğrul Doğan", club: "Trabzonspor", country: "TR", tier: "domestic_mid", minOvr: 70, maxOvr: 79, maxBidEuro: 15000000 },
    { name: "Göksel Gümüşdağ", club: "Başakşehir FK", country: "TR", tier: "domestic_mid", minOvr: 68, maxOvr: 77, maxBidEuro: 10000000 },
    { name: "Rasmus Ankersen", club: "Göztepe", country: "TR", tier: "domestic_mid", minOvr: 67, maxOvr: 76, maxBidEuro: 8000000 },
    { name: "Yüksel Yıldırım", club: "Samsunspor", country: "TR", tier: "domestic_mid", minOvr: 67, maxOvr: 76, maxBidEuro: 7500000 },
    { name: "Ángel Haro", club: "Real Betis", country: "ES", tier: "domestic_mid", minOvr: 72, maxOvr: 79, maxBidEuro: 16000000 },
    { name: "Joey Saputo", club: "Bologna FC", country: "IT", tier: "domestic_mid", minOvr: 72, maxOvr: 79, maxBidEuro: 16000000 }
  ],

  stadiumNamingSponsors: [
    { id: "none", prefix: "", name: "Sponsor Yok (Geleneksel İsim)", minPrestige: 0, signingBonus: 0, weeklyPay: 0, fanEffect: 2 },
    { id: "medas", prefix: "MEDAŞ", name: "Bölgesel Enerji İsim Hakkı", minPrestige: 52, signingBonus: 220000, weeklyPay: 14000, fanEffect: -2 },
    { id: "gain", prefix: "GAİN", name: "Ulusal Medya Park Anlaşması", minPrestige: 63, signingBonus: 850000, weeklyPay: 45000, fanEffect: -2 },
    { id: "papara_st", prefix: "Papara", name: "Fintek Arena İsim Sponsorluğu", minPrestige: 72, signingBonus: 2600000, weeklyPay: 135000, fanEffect: -3 },
    { id: "rams_st", prefix: "RAMS", name: "RAMS / Allianz Stadyum Paketi", minPrestige: 78, signingBonus: 5500000, weeklyPay: 260000, fanEffect: -3 },
    { id: "global_arena", prefix: "Spotify", name: "Global Mega Stadyum İsim Hakkı", minPrestige: 85, signingBonus: 12000000, weeklyPay: 460000, fanEffect: -3 }
  ],

  apparelSponsors: [
    { id: "hummel", name: "Hummel / Kappa", minPrestige: 42, weeklyBase: 6500, merchMult: 1.08, desc: "+%8 Mağaza & Forma Satışı" },
    { id: "macron", name: "Macron / Umbro", minPrestige: 56, weeklyBase: 22000, merchMult: 1.15, desc: "+%15 Mağaza & Forma Satışı" },
    { id: "puma", name: "Puma Pro", minPrestige: 68, weeklyBase: 78000, merchMult: 1.24, desc: "+%24 Mağaza & Forma Satışı" },
    { id: "adidas", name: "Adidas Elit", minPrestige: 76, weeklyBase: 195000, merchMult: 1.34, desc: "+%34 Mağaza & Forma Satışı" },
    { id: "nike", name: "Nike Global", minPrestige: 82, weeklyBase: 360000, merchMult: 1.44, desc: "+%44 Mağaza & Forma Satışı" }
  ],

  /* Faz 2+: Kulüp Ölçekli, Kısa Vadeli & Gerçekçi Faizli Banka Kredi Şablonları */
  loanPackages: [
    {
      id: "short_cash",
      name: "Acil Nakit Kredisi",
      principal: 1500000,
      scaleMult: 1.0,
      interestRate: 0.20,
      weeks: 8,
      minPrestige: 40,
      desc: "Acil maaş & kasa akışı için 8 haftalık kısa vade"
    },
    {
      id: "mid_transfer",
      name: "Transfer Operasyon Kredisi",
      principal: 4500000,
      scaleMult: 2.8,
      interestRate: 0.26,
      weeks: 14,
      minPrestige: 55,
      desc: "Transfer peşinatı & imza hamleleri için 14 haftalık vade"
    },
    {
      id: "long_stadium",
      name: "Tesis & Stadyum Finansmanı",
      principal: 10000000,
      scaleMult: 6.0,
      interestRate: 0.31,
      weeks: 22,
      minPrestige: 66,
      desc: "Tribün, çatı ve tesis yatırımları için 22 haftalık vade"
    },
    {
      id: "mega_syndicate",
      name: "Uluslararası Banka Sendikasyonu",
      principal: 22000000,
      scaleMult: 11.0,
      interestRate: 0.36,
      weeks: 30,
      minPrestige: 76,
      desc: "Büyük kulüplere özel yüksek limitli 30 haftalık konsorsiyum kredisi"
    }
  ],

  /* 10 Büyük Futbol Ülkesi Ulusal Kupa Metadata */
  nationalCupMeta: {
    tr: { name: "Ziraat Türkiye Kupası", short: "ZTK" },
    en: { name: "FA Cup", short: "FAC" },
    es: { name: "Copa del Rey", short: "CDR" },
    de: { name: "DFB-Pokal", short: "DFB" },
    it: { name: "Coppa Italia", short: "CIT" },
    fr: { name: "Coupe de France", short: "CDF" },
    pt: { name: "Taça de Portugal", short: "TDP" },
    nl: { name: "KNVB Beker", short: "KNVB" },
    br: { name: "Copa do Brasil", short: "CDB" },
    ar: { name: "Copa Argentina", short: "CAR" }
  },

  /* Gerçek 2025/26 UEFA & CONMEBOL Kıta Kupaları + Gerçekçi Ödül Havuzları */
  euroCompetitions: {
    champions: {
      id: "champions",
      name: "UEFA Şampiyonlar Ligi",
      short: "UŞL",
      icon: "🔵",
      leagueMatches: 8,
      winBonus: 2100000,
      drawBonus: 700000,
      playoffBonus: 1000000,
      r16Bonus: 11000000,
      qfBonus: 12500000,
      sfBonus: 15000000,
      titlePrize: 25000000,
      clubs: [
        ["Real Madrid", "RMA", "#ffffff", "#d4af37", "Santiago Bernabéu", 88],
        ["Manchester City", "MCI", "#6cabdd", "#1c2c5b", "Etihad Stadium", 87],
        ["Bayern München", "FCB", "#dc052d", "#ffffff", "Allianz Arena", 87],
        ["Liverpool", "LIV", "#c8102e", "#f6eb61", "Anfield", 86],
        ["FC Barcelona", "BAR", "#a50044", "#004d98", "Spotify Camp Nou", 86],
        ["Arsenal", "ARS", "#ef0107", "#ffffff", "Emirates Stadium", 86],
        ["Paris Saint-Germain", "PSG", "#004170", "#da291c", "Parc des Princes", 86],
        ["Inter Milano", "INT", "#010e80", "#111111", "Giuseppe Meazza", 85],
        ["Atlético Madrid", "ATM", "#cb3524", "#272e61", "Metropolitano", 84],
        ["Bayer Leverkusen", "B04", "#e32221", "#111111", "BayArena", 83],
        ["Borussia Dortmund", "BVB", "#fde100", "#111111", "Signal Iduna Park", 83],
        ["AC Milan", "MIL", "#fb090b", "#111111", "San Siro", 83],
        ["Juventus", "JUV", "#111111", "#ffffff", "Allianz Stadium", 83],
        ["SSC Napoli", "NAP", "#12a0d7", "#ffffff", "Diego Armando Maradona", 83],
        ["Atalanta BC", "ATA", "#1e71b8", "#111111", "Gewiss Stadium", 82],
        ["Chelsea", "CHE", "#034694", "#ffffff", "Stamford Bridge", 82],
        ["RB Leipzig", "RBL", "#ffffff", "#dd0741", "Red Bull Arena", 81],
        ["Sporting CP", "SCP", "#008057", "#ffffff", "José Alvalade", 81],
        ["SL Benfica", "BEN", "#e83030", "#ffffff", "Estádio da Luz", 81],
        ["FC Porto", "POR", "#00428c", "#ffffff", "Estádio do Dragão", 80],
        ["AS Monaco", "MON", "#e51b24", "#ffffff", "Stade Louis-II", 80],
        ["Aston Villa", "AVL", "#670e36", "#95bfe5", "Villa Park", 80],
        ["Olympique de Marseille", "OM", "#2faee0", "#ffffff", "Stade Vélodrome", 80],
        ["PSV Eindhoven", "PSV", "#ed1c24", "#ffffff", "Philips Stadion", 80],
        ["Feyenoord", "FEY", "#e30613", "#ffffff", "De Kuip", 79],
        ["VfB Stuttgart", "VFB", "#ffffff", "#e32219", "MHPArena", 79],
        ["LOSC Lille", "LIL", "#e01e13", "#1d2951", "Pierre-Mauroy", 79],
        ["Villarreal CF", "VIL", "#ffe667", "#005187", "La Cerámica", 79],
        ["Club Brugge", "CLB", "#0055a4", "#111111", "Jan Breydel", 78],
        ["Celtic FC", "CEL", "#018749", "#ffffff", "Celtic Park", 78],
        ["Galatasaray", "GS", "#a90432", "#fdb912", "RAMS Park", 79],
        ["Fenerbahçe", "FB", "#ffed00", "#002d72", "Ülker Stadyumu", 79],
        ["Shakhtar Donetsk", "SHA", "#f37021", "#111111", "Arena", 77],
        ["RB Salzburg", "RBS", "#dd0741", "#ffffff", "Red Bull Arena", 76],
        ["Sparta Prag", "SPA", "#a6192e", "#f4c300", "epet ARENA", 76],
        ["GNK Dinamo Zagreb", "DIN", "#00529f", "#ffffff", "Maksimir", 75],
        ["BSC Young Boys", "YB", "#ffd200", "#111111", "Wankdorf", 75],
        ["Kızılyıldız", "CZV", "#e30613", "#ffffff", "Rajko Mitić", 75]
      ]
    },
    europa: {
      id: "europa",
      name: "UEFA Avrupa Ligi",
      short: "UAL",
      icon: "🟡",
      leagueMatches: 8,
      winBonus: 450000,
      drawBonus: 150000,
      playoffBonus: 300000,
      r16Bonus: 1750000,
      qfBonus: 2500000,
      sfBonus: 4200000,
      titlePrize: 13000000,
      clubs: [
        ["Manchester United", "MUN", "#da291c", "#111111", "Old Trafford", 81],
        ["Tottenham Hotspur", "TOT", "#ffffff", "#132257", "Tottenham Stadium", 80],
        ["AS Roma", "ROM", "#8e1f2f", "#f0bc42", "Stadio Olimpico", 81],
        ["Athletic Bilbao", "ATH", "#ee2523", "#ffffff", "San Mamés", 81],
        ["SS Lazio", "LAZ", "#87d8f7", "#ffffff", "Stadio Olimpico", 80],
        ["Eintracht Frankfurt", "SGE", "#e1000f", "#111111", "Deutsche Bank Park", 79],
        ["Real Sociedad", "RSO", "#0067b1", "#ffffff", "Reale Arena", 79],
        ["AFC Ajax", "AJA", "#d2122e", "#ffffff", "Johan Cruijff ArenA", 79],
        ["Olympique Lyonnais", "OL", "#14387f", "#da291c", "Groupama Stadium", 79],
        ["Bologna FC", "BOL", "#1a2f48", "#a21c26", "Renato Dall'Ara", 78],
        ["OGC Nice", "NIC", "#d90429", "#111111", "Allianz Riviera", 78],
        ["SC Freiburg", "SCF", "#d90429", "#111111", "Europa-Park Stadion", 77],
        ["SC Braga", "BRA", "#c8102e", "#ffffff", "Pedreira", 77],
        ["Olympiakos", "OLY", "#d00027", "#ffffff", "Karaiskakis", 77],
        ["Beşiktaş", "BJK", "#f8f9fa", "#141414", "Tüpraş Stadyumu", 76],
        ["Trabzonspor", "TS", "#7c162e", "#38b6ff", "Papara Park", 76],
        ["AZ Alkmaar", "AZA", "#db0029", "#ffffff", "AFAS Stadion", 76],
        ["FC Twente", "TWE", "#e2001a", "#ffffff", "De Grolsch Veste", 76],
        ["Rangers FC", "RAN", "#1b458f", "#ffffff", "Ibrox Stadium", 76],
        ["Slavia Prag", "SLA", "#e2001a", "#ffffff", "Fortuna Arena", 76],
        ["PAOK", "PAO", "#111111", "#ffffff", "Toumba", 76],
        ["RSC Anderlecht", "AND", "#4f2d7f", "#ffffff", "Lotto Park", 76],
        ["Union SG", "USG", "#ffd100", "#004b9b", "Joseph Marien", 76],
        ["TSG Hoffenheim", "TSG", "#1961b5", "#ffffff", "PreZero Arena", 75],
        ["Viktoria Plzen", "PLZ", "#e30613", "#004b93", "Doosan Arena", 75],
        ["Bodø/Glimt", "BOD", "#ffd200", "#111111", "Aspmyra", 75],
        ["FC Midtjylland", "FCM", "#111111", "#d90429", "MCH Arena", 75],
        ["Dynamo Kiev", "DYK", "#005baa", "#ffffff", "Olimpiyat", 75],
        ["Ferencváros", "FER", "#00854a", "#ffffff", "Groupama Aréna", 74],
        ["Qarabağ FK", "QAR", "#111111", "#ffffff", "Tofiq Bahramov", 74],
        ["FCSB Bükreş", "FCS", "#d91a2a", "#143d8d", "Arena Națională", 73],
        ["Malmö FF", "MFF", "#75b2dd", "#ffffff", "Eleda Stadion", 73],
        ["Ludogorets", "LUD", "#006b3f", "#ffffff", "Huvepharma Arena", 73],
        ["FC Basel", "BAS", "#d90429", "#004b9b", "St. Jakob-Park", 74],
        ["Sturm Graz", "STU", "#111111", "#ffffff", "Merkur Arena", 74],
        ["IF Elfsborg", "ELF", "#ffd200", "#111111", "Borås Arena", 72],
        ["RFS Riga", "RFS", "#004b9b", "#ffffff", "LNK Sporta Parks", 70],
        ["Maccabi Tel Aviv", "MTA", "#ffd200", "#004b9b", "Bloomfield", 73]
      ]
    },
    conference: {
      id: "conference",
      name: "UEFA Konferans Ligi",
      short: "UKL",
      icon: "🟢",
      leagueMatches: 6,
      winBonus: 400000,
      drawBonus: 133000,
      playoffBonus: 200000,
      r16Bonus: 800000,
      qfBonus: 1300000,
      sfBonus: 2500000,
      titlePrize: 7000000,
      clubs: [
        ["ACF Fiorentina", "FIO", "#482e92", "#ffffff", "Artemio Franchi", 79],
        ["Real Betis", "BET", "#0bb363", "#ffffff", "Benito Villamarín", 78],
        ["Brighton & Hove Albion", "BHA", "#0057b8", "#ffffff", "Amex Stadium", 78],
        ["RC Lens", "RCL", "#e30613", "#ffd200", "Bollaert-Delelis", 77],
        ["Celta Vigo", "CEL", "#8ac3ee", "#ffffff", "Balaídos", 76],
        ["1. FSV Mainz 05", "M05", "#c3141e", "#ffffff", "MEWA Arena", 75],
        ["FC Kopenhag", "FCK", "#0d47a1", "#ffffff", "Parken", 75],
        ["Panathinaikos", "PAN", "#007934", "#ffffff", "OAKA", 75],
        ["KAA Gent", "GNT", "#00479a", "#ffffff", "Planet Group Arena", 75],
        ["KRC Genk", "GNK", "#00529f", "#ffffff", "Cegeka Arena", 75],
        ["AEK Atina", "AEK", "#ffd200", "#111111", "OPAP Arena", 75],
        ["Başakşehir FK", "IBFK", "#f37021", "#16294a", "Fatih Terim Stadyumu", 74],
        ["Vitória SC", "VIT", "#111111", "#ffffff", "D. Afonso Henriques", 75],
        ["Legia Varşova", "LEG", "#126e37", "#ffffff", "Wojska Polskiego", 73],
        ["Lech Poznań", "LPO", "#00529f", "#ffffff", "Enea Stadion", 73],
        ["Rapid Wien", "RAP", "#00854a", "#ffffff", "Allianz Stadion", 73],
        ["Austria Wien", "FAK", "#512888", "#ffffff", "Generali Arena", 72],
        ["Hajduk Split", "HAJ", "#ffffff", "#0054a6", "Poljud", 73],
        ["Partizan", "PAR", "#111111", "#ffffff", "Partizan Stadyumu", 72],
        ["Molde FK", "MOL", "#005baa", "#ffffff", "Aker Stadion", 72],
        ["SK Brann", "BRA", "#e30613", "#ffffff", "Brann Stadion", 72],
        ["Djurgårdens IF", "DIF", "#003876", "#6cabdd", "Tele2 Arena", 72],
        ["FC Lugano", "LUG", "#111111", "#ffffff", "Cornaredo", 72],
        ["Servette FC", "SER", "#7a1c34", "#ffffff", "Stade de Genève", 72],
        ["CFR Cluj", "CFR", "#7a1c34", "#ffffff", "Dr. Constantin Rădulescu", 72],
        ["APOEL", "APO", "#ffd200", "#004b9b", "GSP", 71],
        ["Omonia Nicosia", "OMO", "#00854a", "#ffffff", "GSP", 71],
        ["NK Olimpija", "OLI", "#00854a", "#ffffff", "Stožice", 70],
        ["NK Celje", "CEL", "#ffd200", "#004b9b", "Z'dežele", 70],
        ["Jagiellonia", "JAG", "#e30613", "#ffd200", "Białystok", 72],
        ["Heart of Midlothian", "HEA", "#7a1c34", "#ffffff", "Tynecastle", 71],
        ["Aberdeen FC", "ABE", "#e30613", "#ffffff", "Pittodrie", 71],
        ["CSKA Sofya", "CSK", "#e30613", "#ffffff", "Vasil Levski", 71],
        ["Astana FK", "AST", "#48cae4", "#ffd200", "Astana Arena", 71],
        ["HJK Helsinki", "HJK", "#00529f", "#ffffff", "Bolt Arena", 69],
        ["Shamrock Rovers", "SHA", "#00854a", "#ffffff", "Tallaght", 68],
        ["Slovan Bratislava", "SLO", "#48cae4", "#ffffff", "Tehelné pole", 72],
        ["Brøndby IF", "BIF", "#ffd200", "#004b9b", "Brøndby Stadion", 73]
      ]
    },
    libertadores: {
      id: "libertadores",
      name: "CONMEBOL Libertadores",
      short: "LIB",
      icon: "🏆",
      leagueMatches: 8,
      winBonus: 650000,
      drawBonus: 220000,
      playoffBonus: 600000,
      r16Bonus: 1250000,
      qfBonus: 1700000,
      sfBonus: 2300000,
      titlePrize: 23000000,
      clubs: [
        ["CR Flamengo", "FLA", "#c8102e", "#111111", "Maracanã", 79],
        ["SE Palmeiras", "PAL", "#006437", "#ffffff", "Allianz Parque", 79],
        ["Botafogo FR", "BOT", "#111111", "#ffffff", "Nilton Santos", 78],
        ["Atlético Mineiro", "CAM", "#111111", "#ffffff", "Arena MRV", 77],
        ["CA River Plate", "RIV", "#ffffff", "#d5001c", "Mâs Monumental", 78],
        ["CA Boca Juniors", "BOC", "#0033a0", "#ffd100", "La Bombonera", 77],
        ["Racing Club", "RAC", "#62b5e5", "#ffffff", "El Cilindro", 76],
        ["São Paulo FC", "SAO", "#d90429", "#111111", "MorumBIS", 76],
        ["SC Internacional", "INT", "#e30613", "#ffffff", "Beira-Rio", 76],
        ["SC Corinthians", "COR", "#111111", "#ffffff", "Neo Química Arena", 76],
        ["Fluminense FC", "FLU", "#8d1b3d", "#006437", "Maracanã", 75],
        ["Cruzeiro EC", "CRU", "#003da5", "#ffffff", "Mineirão", 75],
        ["Grêmio FBPA", "GRE", "#0095d9", "#111111", "Arena do Grêmio", 75],
        ["Fortaleza EC", "FOR", "#0055a4", "#d90429", "Castelão", 75],
        ["Estudiantes LP", "EST", "#d90429", "#ffffff", "UNO", 74],
        ["CA Vélez Sarsfield", "VEL", "#ffffff", "#004b9b", "José Amalfitani", 74],
        ["CA San Lorenzo", "SLO", "#003366", "#c8102e", "Nuevo Gasómetro", 73],
        ["CA Independiente", "IND", "#d90429", "#ffffff", "Libertadores de América", 73],
        ["Talleres de Córdoba", "TAL", "#0033a0", "#ffffff", "Mario Kempes", 74],
        ["CA Peñarol", "PEN", "#ffd100", "#111111", "Campeón del Siglo", 74],
        ["Club Nacional", "NAC", "#003da5", "#d90429", "Gran Parque Central", 74],
        ["Atlético Nacional", "ATN", "#00843d", "#ffffff", "Atanasio Girardot", 74],
        ["Millonarios FC", "MIL", "#0033a0", "#ffffff", "El Campín", 73],
        ["Junior Barranquilla", "JUN", "#d90429", "#0033a0", "Metropolitano", 73],
        ["Colo-Colo", "COL", "#ffffff", "#111111", "Monumental David Arellano", 74],
        ["Universidad de Chile", "UCH", "#0033a0", "#d90429", "Nacional de Chile", 73],
        ["LDU Quito", "LDU", "#ffffff", "#0033a0", "Rodrigo Paz Delgado", 74],
        ["Independiente del Valle", "IDV", "#1b365d", "#e30613", "Banco Guayaquil", 74],
        ["Barcelona SC", "BSC", "#ffd100", "#111111", "Monumental Banco Pichincha", 73],
        ["Club Olimpia", "OLI", "#ffffff", "#111111", "Defensores del Chaco", 73],
        ["Cerro Porteño", "CER", "#c8102e", "#0033a0", "La Nueva Olla", 73],
        ["Club Libertad", "LIB", "#111111", "#ffffff", "La Huerta", 73],
        ["Universitario", "UNI", "#f5f0dc", "#800000", "Monumental de Lima", 72],
        ["Alianza Lima", "ALI", "#003366", "#ffffff", "Alejandro Villanueva", 72],
        ["Club Bolívar", "BOL", "#5bc2e7", "#ffffff", "Hernando Siles", 72],
        ["The Strongest", "STR", "#ffd100", "#111111", "Hernando Siles", 71],
        ["Deportivo Táchira", "TAC", "#ffd100", "#111111", "Pueblo Nuevo", 70],
        ["Sporting Cristal", "SCR", "#5bc2e7", "#ffffff", "Alberto Gallardo", 71]
      ]
    },
    sudamericana: {
      id: "sudamericana",
      name: "CONMEBOL Sudamericana",
      short: "SUD",
      icon: "🟡",
      leagueMatches: 6,
      winBonus: 320000,
      drawBonus: 110000,
      playoffBonus: 300000,
      r16Bonus: 600000,
      qfBonus: 700000,
      sfBonus: 800000,
      titlePrize: 6000000,
      clubs: [
        ["EC Bahia", "BAH", "#0055a4", "#d90429", "Fonte Nova", 74],
        ["CR Vasco da Gama", "VAS", "#111111", "#ffffff", "São Januário", 74],
        ["Red Bull Bragantino", "RBB", "#ffffff", "#d90429", "Nabi Abi Chedid", 73],
        ["Santos FC", "SAN", "#ffffff", "#111111", "Vila Belmiro", 74],
        ["Athletico Paranaense", "CAP", "#d90429", "#111111", "Ligga Arena", 73],
        ["CA Lanús", "LAN", "#7a1c34", "#ffffff", "La Fortaleza", 73],
        ["CA Huracán", "HUR", "#ffffff", "#d90429", "Tomás Ducó", 73],
        ["Rosario Central", "ROS", "#0033a0", "#ffd100", "Gigante de Arroyito", 73],
        ["Argentinos Juniors", "ARG", "#d90429", "#ffffff", "Diego Maradona", 73],
        ["Defensa y Justicia", "DYJ", "#00843d", "#ffd100", "Norberto Tomaghello", 72],
        ["Newell's Old Boys", "NOB", "#d90429", "#111111", "Coloso Marcelo Bielsa", 72],
        ["Godoy Cruz", "GOD", "#0055a4", "#ffffff", "Malvinas Argentinas", 72],
        ["América de Cali", "AME", "#d90429", "#ffffff", "Pascual Guerrero", 72],
        ["Independiente Medellín", "DIM", "#d90429", "#0033a0", "Atanasio Girardot", 72],
        ["Once Caldas", "ONC", "#ffffff", "#00843d", "Palogrande", 71],
        ["Deportes Tolima", "TOL", "#7a1c34", "#ffd100", "Manuel Murillo Toro", 71],
        ["Universidad Católica", "UCA", "#ffffff", "#0055a4", "San Carlos", 72],
        ["Palestino", "PAL", "#00843d", "#d90429", "La Cisterna", 71],
        ["Unión Española", "UES", "#d90429", "#ffd100", "Santa Laura", 71],
        ["Danubio FC", "DAN", "#ffffff", "#111111", "Jardines", 71],
        ["Defensor Sporting", "DEF", "#512888", "#ffffff", "Luis Franzini", 71],
        ["Boston River", "BOS", "#d90429", "#00843d", "Parque Artigas", 70],
        ["Emelec", "EME", "#0055a4", "#ffffff", "George Capwell", 71],
        ["Universidad Católica EC", "UCE", "#5bc2e7", "#0033a0", "Olímpico Atahualpa", 71],
        ["Mushuc Runa", "MUS", "#00843d", "#d90429", "Echaleche", 70],
        ["Club Guaraní", "GUA", "#ffd100", "#111111", "Rogelio Livieres", 71],
        ["Sportivo Luqueño", "LUQ", "#0033a0", "#ffd100", "Feliciano Cáceres", 70],
        ["Nacional Asunción", "NAS", "#ffffff", "#d90429", "Arsenio Erico", 70],
        ["FBC Melgar", "MEL", "#d90429", "#111111", "UNSA", 71],
        ["Cienciano", "CIE", "#d90429", "#ffffff", "Garcilaso", 70],
        ["Atlético Grau", "GRA", "#ffffff", "#ffd100", "Campeones del 36", 69],
        ["GV San José", "GVS", "#0055a4", "#ffffff", "Jesús Bermúdez", 69],
        ["Nacional Potosí", "NPO", "#ffffff", "#d90429", "Víctor Agustín Ugarte", 70],
        ["Caracas FC", "CAR", "#d90429", "#111111", "Olímpico UCV", 70],
        ["Academia Puerto Cabello", "APC", "#0033a0", "#f37021", "La Bombonerita", 69],
        ["EC Vitória", "VIT", "#d90429", "#111111", "Barradão", 72],
        ["Grêmio Novorizontino", "NOV", "#ffd100", "#111111", "Jorjão", 71],
        ["EC Juventude", "JUV", "#00843d", "#ffffff", "Alfredo Jaconi", 71]
      ]
    }
  },

  electionRivals: [
    { name: "Haluk Soylu", title: "Holding Yönetim Kurulu Başkanı", slogan: "\"Güçlü Sermaye, Şeffaf Bilanço ve Kıta Kupası!\"", power: 76 },
    { name: "Cemil Karahan", title: "Eski Asbaşkan & Sanayici", slogan: "\"Özümüze Döneceğiz, Borçları Sıfırlayacağız!\"", power: 72 },
    { name: "Serdar Vural", title: "Uluslararası Yatırım Fonu Lideri", slogan: "\"Modern Futbol Aklı ve Dünya Yıldızları!\"", power: 79 },
    { name: "Murat Özdemir", title: "Camiadaki Muhalefet Lideri", slogan: "\"Tribünlerin Sesi, Yeniden Şampiyonluk!\"", power: 74 }
  ],

  /* Çok Turlu Başkanlık Seçimi Kampanya & Propaganda Paketleri */
  electionCampaignActions: [
    {
      id: "tv_debate",
      title: "📺 Ulusal TV & Medya Vizyon Kampanyası",
      cost: 120000,
      successProb: 0.82,
      winGain: [6, 10],
      failLoss: [-3, -1],
      desc: "Spor kanallarında mali tabloyu ve yeni dönem projelerini anlatırsın. Başarılı olursa kararsız delegeleri ikna eder."
    },
    {
      id: "delegate_gala",
      title: "🏛️ Genel Kurul Üyeleri & Dernekler Buluşması",
      cost: 260000,
      successProb: 0.88,
      winGain: [9, 13],
      failLoss: [-2, 0],
      desc: "Kongre üyeleriyle büyük lansman yemeği ve tesis maketi tanıtımı. Yüksek bütçeli ama güvenilir kampanya."
    },
    {
      id: "star_promise",
      title: "⭐ Dev Yıldız & Stadyum Finansman Hibesi",
      cost: 520000,
      successProb: 0.94,
      winGain: [13, 18],
      failLoss: [-2, 1],
      desc: "Kulüp kasasından/bütçeden ciddi seçim kaynağı ayırarak camiaya gövde gösterisi yaparsın."
    },
    {
      id: "aggressive_pr",
      title: "🕵️ Rakip Aday Hakkında Sert Dosya & Sosyal Medya Propagandası",
      cost: 180000,
      successProb: 0.56,
      winGain: [11, 17],
      failLoss: [-9, -5],
      desc: "YÜKSEK RİSK! Tutar ise rakibin oylarını çökertir; ancak geri teperse delegeler 'kulüp kültürüne yakışmadı' diyerek rakibe kayar!"
    }
  ],

  onboardingSteps: [
    {
      title: "Göreve Hoş Geldiniz, Sayın Başkan",
      badge: "01 / 05 • YÖNETİM BRİFİNGİ",
      body: "Genel Sekreter Yağız Arda Mazlum olarak kulübün günlük operasyonlarını size raporlayacağım. Sezon, resmi lig başlamadan önce 1 Temmuz Yaz Kampı ile açılır; her gün tek tek ilerlenir ve önünüze gelen yönetim kararları çözümlenmeden yeni güne geçilmez."
    },
    {
      title: "Gerçek Transfer Sezonları & İki Aşamalı Masa",
      badge: "02 / 05 • TRANSFER OPERASYONLARI",
      body: "Transfer tescil penceresi yalnızca Yaz (1 Temmuz – 1 Eylül) ve Kış (4 Ocak – 4 Şubat) dönemlerinde açıktır. Önce kulüp ile bonservis protokolü imzalanır, ardından futbolcu ve menajeriyle maaş, imza bedeli ve kadro rolü müzakere edilir."
    },
    {
      title: "Avrupa Kupaları & Renk Kodlu Puan Tablosu",
      badge: "03 / 05 • LİG VE UEFA FORMATI",
      body: "Puan tablosundaki mavi, sarı, yeşil ve kırmızı hatlar gerçek ülke UEFA kontenjanlarını yansıtır. UEFA Şampiyonlar Ligi, Avrupa Ligi ve Konferans Ligi 36 takımlı yeni lig formatı, Play-Off ve eleme turlarıyla birebir simüle edilir."
    },
    {
      title: "Yeni Nesil 3D Yayın Kamerası & 360° Stadyum",
      badge: "04 / 05 • STADYUM VE MAÇ YAYINI",
      body: "Müsabakaları üç farklı yayın kamerasından, canlı taktik radar eşliğinde takip edebilir; maç sonu istatistiklerini ve haftanın tüm skorlarını detaylı maç raporunda inceleyebilirsiniz. Stadyum sekmesinde tesisleri 360° açıyla geliştirebilirsiniz."
    },
    {
      title: "Genel Kurul ve Başkanlık Seçim Kongresi",
      badge: "05 / 05 • KONGRE VE YÖNETİM",
      body: "Her üç sezonun sonunda genel kurul delegelerinin oylarıyla başkanlık seçimine girersiniz. Kulüp mali disiplini, sportif başarı ve üç turlu seçim kampanyası stratejiniz yeni dönem yetkinizi belirler."
    }
  ],

  /* Faz 3: 52 Dinamik, Dallanan Medya / Taraftar / Soyunma Odası / Maliye / Kupa Olayı */
  events: [
    {
      id: "ev_01_var_scandal",
      title: "Tartışmalı VAR ve Hakem Kararı!",
      body: "Son maçtaki 90. dakika VAR kararından sonra taraftar grupları {clubName} yönetiminin sert bir açıklama yapmasını bekliyor.",
      choices: [
        { label: "Sert Basın Bildirisi Yayınla", hint: "Taraftar +7, PFDK -35B € ceza keser", effect: { fans: 7, squad: 3, media: -4, cash: -35000, msg: "Taraftarlar kenetlendi, Federasyon 35.000 € para cezası verdi." } },
        { label: "Sağduyulu ve Kurumsal Konuş", hint: "Medya +6, Taraftar -3", effect: { fans: -3, squad: 0, media: 6, cash: 0, msg: "Spor kamuoyu sağduyulu duruşunuzu takdir etti." } }
      ]
    },
    {
      id: "ev_02_tax_audit",
      title: "UEFA / TFF Harcama Limiti Denetimi",
      body: "Mali kurul kulüplerin vergi ve maaş bordrolarını inceliyor. Erken yapılandırma ödemesi yaparsak kurumsal itibarımız artacak.",
      choices: [
        { label: "Yapılandırmayı Peşin Öde (-45.000 €)", hint: "Medya +8, Taraftar +2", effect: { fans: 2, squad: 1, media: 8, cash: -45000, msg: "Kulübümüz mali şeffaflık teşekkür belgesi aldı." } },
        { label: "Sezon Sonuna Ertele", hint: "Nakit korunur, Medya -6", effect: { fans: -2, squad: -1, media: -6, cash: 0, msg: "Basında kulübün nakit sıkışıklığı yaşadığı konuşuluyor." } }
      ]
    },
    {
      id: "ev_03_cryo_unit",
      title: "Başhekimden Kriyoterapi Ünitesi Talebi",
      body: "Sağlık ekibimiz futbolcuların yoğun kupa ve lig trafiğinde kas yenilenmesini hızlandıracak yeni bir ünite öneriyor.",
      choices: [
        { label: "Cihazı Kirala (-28.000 €)", hint: "Tüm kadronun kondisyonu %100 olur", effect: { fans: 1, squad: 6, media: 3, cash: -28000, boostStamina: true, msg: "Futbolcuların kondisyonu tam kapasiteye ulaştı!" } },
        { label: "Mevcut Ekipman Yeterli", hint: "Masraf çıkmaz, Soyunma -2", effect: { fans: 0, squad: -2, media: 0, cash: 0, msg: "Mevcut sağlık imkanlarıyla devam edildi." } }
      ]
    },
    {
      id: "ev_04_captain_camp",
      title: "Kaptan {captain} Özel Kamp İstiyor",
      body: "Takım kaptanımız {captain}, kritik fikstür öncesi 3 günlük moral kampı organize edilmesini rica etti.",
      choices: [
        { label: "Kamp Masrafını Onayla (-22.000 €)", hint: "Soyunma +8, kadro morali yükselir", effect: { fans: 1, squad: 8, media: 2, cash: -22000, moraleAll: 4, msg: "Kamp harika geçti, takım içi kenetlenme zirvede!" } },
        { label: "Bütçe Disiplinini Koru", hint: "Masraf çıkmaz, Soyunma -4", effect: { fans: 0, squad: -4, media: 0, cash: 0, msg: "Standart tesis idman programıyla devam edildi." } }
      ]
    },
    {
      id: "ev_05_youth_trial",
      title: "Altyapı Seçmelerinde Parlayan İsim",
      body: "Altyapı hocalarımız sokak turnuvasında 16 yaşında çok özel bir yetenek buldu. Yetiştirme bedeliyle U19 Akademimize katabiliriz.",
      choices: [
        { label: "Akademiye Kazandır (-30.000 €)", hint: "U19 Akademi kadrosuna genç yetenek ekler", effect: { fans: 4, squad: 2, media: 3, cash: -30000, spawnYouth: true, msg: "Genç yıldız adayı U19 Akademimize katıldı!" } },
        { label: "Şimdilik Vazgeç", hint: "Nakit korunur", effect: { fans: 0, squad: 0, media: 0, cash: 0, msg: "Transferden vazgeçildi." } }
      ]
    },
    {
      id: "ev_06_star_nightlife",
      title: "Yıldız Oyuncu Gece Kulübünde Yakalandı!",
      body: "Magazin basını {starPlayer}'in maçtan iki gün önce gece yarısı eğlencede olduğunu manşetlere taşıdı. Hoca {manager} kararınızı bekliyor.",
      choices: [
        { label: "Ağır Para Cezası Kes (+20.000 €)", hint: "Disiplin korunur, Medya +5, oyuncu morali düşer", effect: { fans: 4, squad: -3, media: 5, cash: 20000, msg: "Disiplin yönetmeliği işletildi, kasaya 20.000 € ceza geliri girdi." } },
        { label: "Basına Karşı Oyuncuyu Savun", hint: "Soyunma +5, Medya -6", effect: { fans: -3, squad: 5, media: -6, cash: 0, msg: "Oyuncunuza sahip çıktınız ama spor basını sert eleştirdi." } }
      ]
    },
    {
      id: "ev_07_coach_captain_feud",
      title: "Soyunma Odasında Gerginlik!",
      body: "Teknik Direktör {manager} ile kaptan {captain} taktik toplantısında tartıştı. İki taraf da başkanın tavrını merak ediyor.",
      choices: [
        { label: "Hocanın Otoritesini Destekle", hint: "Medya +4, Kaptan sitem eder", effect: { fans: 2, squad: -3, media: 4, cash: 0, msg: "Teknik direktörün otoritesi korundu." } },
        { label: "Akşam Yemeğinde İkisini Barıştır (-12.000 €)", hint: "Soyunma +7, Medya +3", effect: { fans: 2, squad: 7, media: 3, cash: -12000, moraleAll: 3, msg: "Başkanlık ağırlığınızı koydunuz, buzlar tamamen eridi!" } }
      ]
    },
    {
      id: "ev_08_ultras_choreo",
      title: "Taraftar Grubundan Dev Koreografi Projesi",
      body: "Kale arkası tribün liderleri önümüzdeki iç saha maçı için tüm stadyumu kaplayacak 3 boyutlu pankart koreografisi hazırlamak istiyor.",
      choices: [
        { label: "Kulüp Kasasından Destek Ol (-18.000 €)", hint: "Taraftar +9, Medya +4", effect: { fans: 9, squad: 3, media: 4, cash: -18000, msg: "Görsel şölen Avrupa basınında bile gündem oldu!" } },
        { label: "Kendi Bütçeleriyle Yapsınlar", hint: "Taraftar -4", effect: { fans: -4, squad: 0, media: 0, cash: 0, msg: "Tribün grupları yönetimin mesafeli tavrına kırıldı." } }
      ]
    },
    {
      id: "ev_09_away_train",
      title: "Deplasman Taraftarına Ücretsiz Otobüs/Tren",
      body: "Zorlu deplasman öncesi taraftar dernekleri deplasman tribününü tamamen doldurmak için ulaşım sponsorluğu talep ediyor.",
      choices: [
        { label: "Deplasman Konvoyunu Karşıla (-20.000 €)", hint: "Taraftar +8, Soyunma +3", effect: { fans: 8, squad: 3, media: 2, cash: -20000, msg: "Deplasman tribünü tıklım tıklım doldu!" } },
        { label: "Maliyetli Bulup Reddet", hint: "Nakit korunur, Taraftar -3", effect: { fans: -3, squad: 0, media: 0, cash: 0, msg: "Ulaşım desteği verilmedi." } }
      ]
    },
    {
      id: "ev_10_retro_jersey",
      title: "100. Yıl / Nostalji Çubuklu Forma Fikri",
      body: "Pazarlama ekibimiz sınırlı sayıda üretilecek altın işlemeli retro forma koleksiyonu için onayınızı istiyor.",
      choices: [
        { label: "Üretimi Başlat (-35.000 € Maliyet)", hint: "Satış patlamasıyla net +85.000 € kâr potansiyeli!", effect: { fans: 6, squad: 1, media: 5, cash: 55000, msg: "Retro formalar yok sattı! Net +55.000 € kâr kasaya girdi." } },
        { label: "Stok Riskine Girme", hint: "Etkisiz", effect: { fans: -1, squad: 0, media: 0, cash: 0, msg: "Mevcut sezon formalarıyla devam edildi." } }
      ]
    },
    {
      id: "ev_11_tv_documentary",
      title: "Dijital Platformdan 'Soyunma Odası' Belgeseli!",
      body: "Uluslararası bir yayın platformu {clubName} sezonunu anlatan belgesel çekmek için cazip bir telif teklif ediyor, ancak hoca {manager} mahremiyetten endişeli.",
      choices: [
        { label: "Anlaşmayı İmzala (+95.000 €)", hint: "Kasaya sıcak para, Medya +7, Soyunma -5", effect: { fans: 5, squad: -5, media: 7, cash: 95000, msg: "Belgesel anlaşmasından +95.000 € telif geliri alındı!" } },
        { label: "Hocayı Dinle, Kameraları Sokma", hint: "Soyunma +6, odak bozulmaz", effect: { fans: -1, squad: 6, media: -2, cash: 0, msg: "Teknik heyet mahremiyete saygınızdan çok memnun kaldı." } }
      ]
    },
    {
      id: "ev_12_pitch_concert",
      title: "Stadyumda Dünya Yıldızı Konser Teklifi",
      body: "Organizatörler stadyumumuzu dev bir yaz sonu konseri için kiralamak istiyor. Yüksek kira geliri var ama çim zemin yıpranabilir.",
      choices: [
        { label: "Stadyumu Kiraya Ver (+110.000 €)", hint: "Yüksek gelir, takım zeminden şikayetçi (-4 Soyunma)", effect: { fans: 1, squad: -4, media: 4, cash: 110000, msg: "Konserden +110.000 € kira geliri elde edildi." } },
        { label: "Zemini Koru, Teklifi Reddet", hint: "Soyunma +4", effect: { fans: 2, squad: 4, media: 0, cash: 0, msg: "Futbolcular ve hoca zeminin korunmasına sevindi." } }
      ]
    },
    {
      id: "ev_13_pfdk_pyro",
      title: "Meşale ve Merdiven Boşluğu Cezası!",
      body: "Son iç saha maçında yakılan meşaleler nedeniyle Disiplin Kurulu kulübümüze 40.000 € ceza kesti.",
      choices: [
        { label: "Tahkim Kuruluna İtiraz Et (-10.000 € Harç)", hint: "Cezayı yarıya indirme şansı, Medya +2", effect: { fans: 3, squad: 0, media: 2, cash: -22000, msg: "Tahkim itirazımızı kısmen kabul etti, toplam maliyet 22.000 €'ya düştü." } },
        { label: "Cezayı Öde ve Taraftarı Uyar (-40.000 €)", hint: "Medya +4, Taraftar -3", effect: { fans: -3, squad: 0, media: 4, cash: -40000, msg: "40.000 € ceza ödendi ve resmi uyarı yayınlandı." } }
      ]
    },
    {
      id: "ev_14_agent_leak",
      title: "Menajer Basına Zam Haberi Sızdırdı!",
      body: "{starPlayer}'in menajeri Avrupa kulüplerinin peşinde olduğunu iddia ederek sözleşme iyileştirmesi için medyayı kullanıyor.",
      choices: [
        { label: "Menajeri Sertçe Uyar, Taviz Verme", hint: "Taraftar +5, Medya +3, Soyunma -3", effect: { fans: 5, squad: -3, media: 3, cash: 0, msg: "Kulübün menajer oyunlarına boyun eğmeyeceği gösterildi!" } },
        { label: "Performans Primi Sözüyle Kapat (-25.000 €)", hint: "Soyunma +4, yıldız mutlu olur", effect: { fans: -2, squad: 4, media: -2, cash: -25000, msg: "Yıldız oyuncunun kafası rahatladı." } }
      ]
    },
    {
      id: "ev_15_charity_gala",
      title: "Çocuklar İçin Dayanışma Maçı ve Müzayede",
      body: "Belediye ve vakıflar kulübümüzün öncülüğünde imzalı forma müzayedesi düzenlenmesini öneriyor.",
      choices: [
        { label: "Ev Sahipliği Yap (-15.000 € Bağış)", hint: "Taraftar +6, Medya +9", effect: { fans: 6, squad: 2, media: 9, cash: -15000, msg: "Sosyal sorumluluk gecesi kulüp itibarını zirveye taşıdı!" } },
        { label: "Sembolik Katılım Sağla", hint: "Masrafsız, Medya +1", effect: { fans: 0, squad: 0, media: 1, cash: 0, msg: "Temsili heyet gönderildi." } }
      ]
    },
    {
      id: "ev_16_rival_president_jab",
      title: "Ezeli Rakip Başkanından Polemik!",
      body: "Rakip kulüp başkanı canlı yayında {clubName} kadro kalitesini küçümseyen alaycı ifadeler kullandı.",
      choices: [
        { label: "Esprili ve Zeki Bir Cevap Ver", hint: "Taraftar +7, Medya +5", effect: { fans: 7, squad: 4, media: 5, cash: 0, msg: "Cevabınız sosyal medyada rekor etkileşim aldı, takım hırslandı!" } },
        { label: "'Cevabımızı Sahada Vereceğiz' De", hint: "Soyunma +6, profesyonel duruş", effect: { fans: 2, squad: 6, media: 3, cash: 0, msg: "Soyunma odası bu sözü duvarına astı!" } }
      ]
    },
    {
      id: "ev_17_data_analytics",
      title: "Yapay Zeka Destekli Maç Analiz Yazılımı",
      body: "Sportif direktörümüz oyuncu izleme ve duran top analizleri için yeni nesil veri paketine abone olmamızı öneriyor.",
      choices: [
        { label: "Lisansı Satın Al (-32.000 €)", hint: "Soyunma +5, Medya +4, kadro morali artar", effect: { fans: 2, squad: 5, media: 4, cash: -32000, moraleAll: 3, msg: "Teknik ekip modern veri analiz sistemine kavuştu." } },
        { label: "Geleneksel Gözlem Yeterli", hint: "Masrafsız", effect: { fans: 0, squad: -1, media: -1, cash: 0, msg: "Mevcut analiz ekibiyle yola devam edildi." } }
      ]
    },
    {
      id: "ev_18_winter_flu",
      title: "Tesiste Mevsimsel Grip Salgını!",
      body: "Soğuk hava dalgasıyla birlikte birkaç oyuncumuzda halsizlik başladı. Başhekim özel karantina ve vitamin protokolü öneriyor.",
      choices: [
        { label: "Özel Sağlık Protokolü Uygula (-16.000 €)", hint: "Salgın önlenir, kondisyon korunur", effect: { fans: 1, squad: 4, media: 2, cash: -16000, boostStamina: true, msg: "Salgın büyümeden önlendi, takım dinç kaldı!" } },
        { label: "Normal Tedaviyle Geçmesini Bekle", hint: "1 oyuncunun 1 hafta dinlenmesi gerekebilir", effect: { fans: 0, squad: -4, media: 0, cash: 0, injureRandom: 1, msg: "Bir oyuncumuz yüksek ateş nedeniyle bu hafta kadrodan uzak kaldı." } }
      ]
    },
    {
      id: "ev_19_vip_catering",
      title: "VIP Localardan Gurme İkram Şikayeti",
      body: "Stadyum localarını kiralayan iş insanları devre arası ikram kalitesinin düştüğünü iletti.",
      choices: [
        { label: "Ünlü Şef ve İkram Firmasıyla Anlaş (-24.000 €)", hint: "Yeni loca talebiyle +50.000 € ek gelir!", effect: { fans: 3, squad: 0, media: 5, cash: 26000, msg: "Yenilenen VIP localara iş dünyasından yoğun talep geldi (+26.000 € net gelir)!" } },
        { label: "Mevcut Sözleşmeyi Bozma", hint: "Medya -4, Taraftar -2", effect: { fans: -2, squad: 0, media: -4, cash: 0, msg: "Bazı loca sahipleri memnuniyetsizliğini dile getirdi." } }
      ]
    },
    {
      id: "ev_20_academy_dorm",
      title: "U19 Akademi Yurdu Yenileme İhtiyacı",
      body: "Şehir dışından gelen genç oyuncularımızın kaldığı tesis odalarının yenilenmesi gündemde.",
      choices: [
        { label: "Modern Kampüs Odaları Yap (-35.000 €)", hint: "Taraftar +5, Medya +5, yeni genç yetenek katılır", effect: { fans: 5, squad: 3, media: 5, cash: -35000, spawnYouth: true, msg: "Aileler kulübümüze hayran kaldı, seçmelerden 1 yeni yetenek akademiye katıldı!" } },
        { label: "Bütçeyi Sezon Sonuna Bırak", hint: "Medya -3", effect: { fans: -2, squad: -1, media: -3, cash: 0, msg: "Tesis tadilatı gelecek döneme ertelendi." } }
      ]
    },
    {
      id: "ev_21_gulf_friendly",
      title: "Körfez Turnuvasından Gösteri Maçı Daveti!",
      body: "Yurt dışından 3 günlük özel dostluk kupası daveti geldi. Kasaya ciddi gelir girecek ama futbolcular uçuş nedeniyle yorulabilir.",
      choices: [
        { label: "Daveti Kabul Et (+85.000 €)", hint: "Nakit +85B €, Medya +5, Soyunma -3", effect: { fans: 2, squad: -3, media: 5, cash: 85000, msg: "Özel maçtan kulüp kasasına +85.000 € gelir sağlandı!" } },
        { label: "Lig ve Kupa Odağını Bozma", hint: "Soyunma +4, takım dinç kalır", effect: { fans: 1, squad: 4, media: 0, cash: 0, boostStamina: true, msg: "Takım hafta içi dinlenerek maça tam kondisyonla hazırlandı." } }
      ]
    },
    {
      id: "ev_22_former_legend",
      title: "Kulüp Efsanesinden Jübile ve Görev Talebi",
      body: "{clubName} tarihine geçmiş eski kaptanlarımızdan biri altyapı ve A takım arasında elçi olarak görev almak istiyor.",
      choices: [
        { label: "Kulüp Elçisi Olarak Göreve Başlat (-18.000 €)", hint: "Taraftar +8, Soyunma +5", effect: { fans: 8, squad: 5, media: 4, cash: -18000, moraleAll: 3, msg: "Efsane ismin tesislere dönüşü camiada büyük heyecan yarattı!" } },
        { label: "Nazikçe Teşekkür Et", hint: "Taraftar -4", effect: { fans: -4, squad: 0, media: -2, cash: 0, msg: "Taraftarlar vefa gösterilmemesine üzüldü." } }
      ]
    },
    {
      id: "ev_23_social_media_hack",
      title: "Kulüp Sosyal Medya Hesabında Kriz!",
      body: "Gece yarısı resmi hesabımızdan yanlışlıkla tartışmalı bir paylaşım yapıldı ve kısa sürede gündem oldu.",
      choices: [
        { label: "Profesyonel Dijital Ajansla Yenilen (-15.000 €)", hint: "Medya +6, Taraftar +4", effect: { fans: 4, squad: 0, media: 6, cash: -15000, msg: "Yeni iletişim ekibinin esprili videosu krizi fırsata çevirdi!" } },
        { label: "Kısa Bir Özür Metniyle Kapat", hint: "Medya -3", effect: { fans: -1, squad: 0, media: -3, cash: 0, msg: "Konu birkaç gün spor programlarında konuşuldu." } }
      ]
    },
    {
      id: "ev_24_stadium_wifi",
      title: "Tribünlerde İnternet ve Mobil Sipariş Sistemi",
      body: "Taraftarlar maç günü stadyumda hızlı internet ve koltuğa büfe siparişi uygulaması istiyor.",
      choices: [
        { label: "5G ve Büfe Uygulamasını Kur (-40.000 €)", hint: "Taraftar +7, maç günü büfe geliri +55.000 €!", effect: { fans: 7, squad: 0, media: 4, cash: 15000, msg: "Sponsorlu 5G altyapısı kuruldu, büfe satışlarından net +15.000 € kâr kaldı!" } },
        { label: "Şimdilik Gerek Yok", hint: "Taraftar -2", effect: { fans: -2, squad: 0, media: 0, cash: 0, msg: "Yatırım ertelendi." } }
      ]
    },
    {
      id: "ev_25_bus_stone",
      title: "Deplasman Dönüşü Takım Otobüsü Arızası",
      body: "Takım otobüsümüz otoyolda arıza yaptı. Futbolcular yorgun; özel charter uçak kiralayabilir veya yedek otobüs bekleyebiliriz.",
      choices: [
        { label: "Özel Charter Uçak Kaldır (-26.000 €)", hint: "Soyunma +8, kondisyon korunur", effect: { fans: 3, squad: 8, media: 4, cash: -26000, boostStamina: true, msg: "Başkanın anında özel uçak göndermesi oyuncuları mest etti!" } },
        { label: "Yedek Otobüs Gönder (-4.000 €)", hint: "Soyunma -5", effect: { fans: -1, squad: -5, media: -2, cash: -40000 * 0.1, msg: "Gece geç saatte tesislere dönüldü, oyuncular yorgun düştü." } }
      ]
    },
    {
      id: "ev_26_local_businessman",
      title: "Şehrin İş İnsanlarından Galibiyet Primi Desteği!",
      body: "Ticaret odası üyesi iş insanları kulübe destek olmak için bu haftaki maça sponsorlu prim kasası oluşturmak istiyor.",
      choices: [
        { label: "Memnuniyetle Kabul Et (+45.000 €)", hint: "Kasaya +45B €, Soyunma +4", effect: { fans: 4, squad: 4, media: 3, cash: 45000, moraleAll: 3, msg: "İş dünyasının +45.000 € bağışı kulüp kasasına eklendi!" } },
        { label: "Kulüp Bağımsızlığını Koru, Loca Sat (+30.000 €)", hint: "Medya +5, Nakit +30B €", effect: { fans: 2, squad: 1, media: 5, cash: 30000, msg: "Bağış yerine kurumsal loca satışı yapılarak +30.000 € kazanıldı." } }
      ]
    },
    {
      id: "ev_27_youth_poach",
      title: "Avrupa Kulübü Akademi Oyuncumuza Kanca Attı!",
      body: "Yurt dışından bir kulüp U19 akademimizdeki en parlak gencin ailesiyle temasa geçti.",
      choices: [
        { label: "Aileye Burs ve Eğitim Garantisi Ver (-20.000 €)", hint: "Genç yetenek kalır, Taraftar +6", effect: { fans: 6, squad: 2, media: 4, cash: -20000, msg: "Genç oyuncumuz kulübümüzde kalmaya karar verdi!" } },
        { label: "Yetiştirme Tazminatı Alıp Bırak (+50.000 €)", hint: "Kasaya +50B €, Taraftar -5", effect: { fans: -5, squad: -1, media: -2, cash: 50000, msg: "50.000 € yetiştirme bedeli alındı ancak taraftarlar tepkili." } }
      ]
    },
    {
      id: "ev_28_kit_stockout",
      title: "Kulüp Mağazasında {starPlayer} Forması Tükendi!",
      body: "{starPlayer}'in son haftalardaki performansı sonrası taraftarlar mağazalara akın etti. Hızlı ek parti baskı yapabiliriz.",
      choices: [
        { label: "Hızlı Ek Üretim Siparişi Ver", hint: "Net +48.000 € mağaza geliri!", effect: { fans: 5, squad: 3, media: 2, cash: 48000, msg: "Yeni parti formalar 48 saatte tükendi (+48.000 € net gelir)!" } },
        { label: "Normal Sevkiyat Takvimini Bekle", hint: "Net +15.000 € gelir", effect: { fans: -1, squad: 0, media: 0, cash: 15000, msg: "Standart stok satışından +15.000 € gelir elde edildi." } }
      ]
    },
    {
      id: "ev_29_coach_poach_rumor",
      title: "Teknik Direktör {manager} İçin Milli Takım İddiası!",
      body: "Spor programlarında {manager}'in sezon sonu için başka bir teklif aldığı konuşuluyor. Takımın kafası karışık.",
      choices: [
        { label: "Ortak Basın Toplantısıyla Güven Tazele", hint: "Soyunma +6, Medya +5", effect: { fans: 5, squad: 6, media: 5, cash: 0, msg: "Başkan ve hocanın omuz omuza açıklaması dedikoduları bitirdi!" } },
        { label: "Hocaya Sadakat Primi Ver (-20.000 €)", hint: "Soyunma +8, Taraftar +4", effect: { fans: 4, squad: 8, media: 3, cash: -20000, msg: "Hocamız kulübe olan bağlılığını tüm takıma ilan etti." } }
      ]
    },
    {
      id: "ev_30_referee_seminar",
      title: "Kulüpler Birliği Toplantısında Söz Hakkı",
      body: "Yayın gelirleri dağılımı ve yabancı kuralı gündemiyle toplanan zirvede bütün kameralar size çevrildi.",
      choices: [
        { label: "Anadolu ve Alt Lig Dayanışmasını Savun", hint: "Medya +8, Taraftar +4", effect: { fans: 4, squad: 1, media: 8, cash: 0, msg: "Türk futbolunun ortak marka değerini savunan konuşmanız büyük alkış aldı." } },
        { label: "Kulübün Yayın Havuzu Payını Artır (+35.000 €)", hint: "Kasaya +35B €, Medya -3", effect: { fans: 3, squad: 0, media: -3, cash: 35000, msg: "Sıkı pazarlıkla kulübümüze +35.000 € ek yayın havuzu payı kopardınız!" } }
      ]
    },
    {
      id: "ev_31_training_turf_ice",
      title: "Antrenman Sahasında Drenaj ve Buzlanma Sorunu",
      body: "Şiddetli yağış sonrası idman sahası ağırlaştı. Sakatlık riskini önlemek için acil zemin bakımı gerekiyor.",
      choices: [
        { label: "Acil Alttan Isıtma & Bakım Yap (-24.000 €)", hint: "Sakatlık önlenir, Soyunma +5", effect: { fans: 2, squad: 5, media: 2, cash: -24000, msg: "Antrenman zemini halı gibi yenilendi." } },
        { label: "Halı Saha / Salon İdmanıyla İdare Et", hint: "1 oyuncuda hafif sakatlık riski", effect: { fans: -1, squad: -4, media: -1, cash: 0, injureRandom: 1, msg: "Ağır zeminde bir oyuncumuz hafif adale çekmesi yaşadı." } }
      ]
    },
    {
      id: "ev_32_student_tickets",
      title: "Üniversite Öğrencilerinden 'Genç Tribün' Talebi",
      body: "Şehirdeki üniversite kulüpleri kale arkası üst blokta indirimli öğrenci kontenjanı açılmasını talep ediyor.",
      choices: [
        { label: "Öğrenci Tribününü Aç", hint: "Taraftar +9, Medya +5, coşkulu atmosfer", effect: { fans: 9, squad: 3, media: 5, cash: 8000, msg: "Genç taraftarlar stadyuma müthiş bir enerji kattı!" } },
        { label: "Tam Bilet Tarifesini Koru", hint: "Kasa +22.000 €, Taraftar -4", effect: { fans: -4, squad: 0, media: -2, cash: 22000, msg: "Tam fiyatlı bilet satışından ekstra gelir sağlandı." } }
      ]
    },
    {
      id: "ev_33_nutritionist",
      title: "Soyunma Odasında 'Menü Yasakları' İsyanı!",
      body: "Diyetisyenin tesis mutfağından tatlı ve hamur işini tamamen kaldırması bazı futbolcuların canını sıktı.",
      choices: [
        { label: "Bilimsel Beslenmeden Taviz Yok!", hint: "Kondisyon tazelenir, Soyunma -2", effect: { fans: 2, squad: -2, media: 4, cash: 0, boostStamina: true, msg: "Disiplinli beslenme sayesinde takımın atletik seviyesi yükseldi!" } },
        { label: "Galibiyet Sonrası Barbekü Günü İlan Et (-10.000 €)", hint: "Soyunma +7, kadro morali tavan yapar", effect: { fans: 2, squad: 7, media: 1, cash: -10000, moraleAll: 4, msg: "Tesislerdeki barbekü partisi takım ruhunu ateşledi!" } }
      ]
    },
    {
      id: "ev_34_crypto_token",
      title: "Taraftar Dijital Sadakat Kartı Lansmanı",
      body: "Fintek firmaları kulübümüze özel taraftar sadakat ve oylama kartı çıkarmak için ön ödeme teklif ediyor.",
      choices: [
        { label: "Kurumsal Lansmanı Onayla (+65.000 €)", hint: "Kasaya +65B €, Taraftar -2", effect: { fans: -2, squad: 0, media: 3, cash: 65000, msg: "Dijital sadakat kartı anlaşmasından +65.000 € peşinat alındı." } },
        { label: "Taraftarı Ticari Görme, Reddet", hint: "Taraftar +6", effect: { fans: 6, squad: 0, media: 2, cash: 0, msg: "Taraftar dernekleri bu hassas tavrınızı alkışladı." } }
      ]
    },
    {
      id: "ev_35_bench_unrest",
      title: "Yedek Oyunculardan Süre Sitemi",
      body: "Rotasyonda az süre bulan 3 oyuncumuz basına 'Oynamak istiyoruz' mesajı verdi.",
      choices: [
        { label: "Kupa Maçlarında Şans Sözü Ver", hint: "Soyunma +6, kadro morali dengelenir", effect: { fans: 2, squad: 6, media: 3, cash: 0, moraleAll: 2, msg: "Rotasyon oyuncuları kupa hedefiyle yeniden motive oldu!" } },
        { label: "'Formayı Hak Eden Alır' De", hint: "Taraftar +3, Soyunma -3", effect: { fans: 3, squad: -3, media: 2, cash: 0, msg: "Rekabet ortamının sertliği vurgulandı." } }
      ]
    },
    {
      id: "ev_36_opposition_speech",
      title: "Genel Kurul Muhalefetinden Mali Eleştiri!",
      body: "Eski yöneticilerden biri divan toplantısında harcamaları eleştirerek erken seçim imasında bulundu.",
      choices: [
        { label: "Şeffaf Bilanço Sunumuyla Cevap Ver", hint: "Medya +8, Taraftar +4", effect: { fans: 4, squad: 1, media: 8, cash: 0, msg: "Rakamlarla yaptığınız sunum divan üyelerinden tam not aldı!" } },
        { label: "Eski Dönemin Borçlarını Açıkla", hint: "Taraftar +6, Medya -3", effect: { fans: 6, squad: 0, media: -3, cash: 0, msg: "Sert çıkışınız tribünlerin hoşuna gitti ama camiada tansiyon yükseldi." } }
      ]
    },
    {
      id: "ev_37_euro_scouts_tribune",
      title: "Protokol Tribününde Avrupa Devlerinin Gözlemcileri!",
      body: "Bu haftaki maçımızı izlemek için 5 büyük ligden scout ekipleri akreditasyon istedi. {starPlayer} vitrine çıkıyor!",
      choices: [
        { label: "VIP Ağırlama Yap ve İlişki Kur (-8.000 €)", hint: "Medya +7, oyuncu vitrin motivasyonu artar", effect: { fans: 3, squad: 5, media: 7, cash: -8000, moraleAll: 2, msg: "Avrupa kulüpleri organizasyon kalitemize hayran kaldı!" } },
        { label: "'Oyuncumuz Satılık Değil' Mesajı Ver", hint: "Taraftar +7", effect: { fans: 7, squad: 2, media: 2, cash: 0, msg: "Hedefimizin yıldız satmak değil kupa kazanmak olduğu vurgulandı." } }
      ]
    },
    {
      id: "ev_38_stadium_naming_rumor",
      title: "Taraftardan Stadyum Kültürü Hassasiyeti",
      body: "Sosyal medyada stadyumun tarihi ruhunu yaşatacak bir 'Efsaneler Duvarı' yapılması için imza kampanyası başlatıldı.",
      choices: [
        { label: "Efsaneler Duvarını İnşa Et (-19.000 €)", hint: "Taraftar +9, Medya +5", effect: { fans: 9, squad: 2, media: 5, cash: -19000, msg: "Stadyum girişindeki Efsaneler Duvarı taraftarların buluşma noktası oldu!" } },
        { label: "Dijital Müze Köşesiyle Yetin (-4.000 €)", hint: "Taraftar +2", effect: { fans: 2, squad: 0, media: 1, cash: -4000, msg: "Kulüp sitesinde dijital tarihçe bölümü açıldı." } }
      ]
    },
    {
      id: "ev_39_women_branch",
      title: "Kadın Futbol Şubesi ve Akademi Destek Fonu",
      body: "Federasyon kadın futbol ve kız çocukları altyapı projelerine katılan kulüplere prestij ve teşvik fonu sunuyor.",
      choices: [
        { label: "Akademi Şubesini Kur (-25.000 € Net Yatırım)", hint: "Medya +9, Taraftar +6, TFF Teşvikiyle net -10B €", effect: { fans: 6, squad: 2, media: 9, cash: -10000, msg: "Teşvik hibesiyle birlikte kulübümüz büyük takdir topladı!" } },
        { label: "Bütçeyi A Takıma Ayır", hint: "Medya -3", effect: { fans: -1, squad: 0, media: -3, cash: 0, msg: "Yatırım planı ertelendi." } }
      ]
    },
    {
      id: "ev_40_bonus_delay_rumor",
      title: "Basında 'Maaşlar Gecikti' Yalan Haberi!",
      body: "Bir spor gazetesi kulüpte ödemelerin aksadığını iddia etti. Soyunma odası tedirgin.",
      choices: [
        { label: "Maaşları 1 Hafta Erken Yatır + Tekzip Yayınla (-15.000 €)", hint: "Soyunma +8, Medya +6", effect: { fans: 5, squad: 8, media: 6, cash: -15000, moraleAll: 3, msg: "Dedikodular anında çürütüldü, oyuncular başkana teşekkür etti!" } },
        { label: "Hukuki Tazminat Davası Aç", hint: "Kasaya +18.000 € tazminat, Medya -2", effect: { fans: 4, squad: 2, media: -2, cash: 18000, msg: "Yalan habere karşı kazanılan 18.000 € tazminat kulübe aktarıldı." } }
      ]
    },
    {
      id: "ev_41_goalkeeper_gloves",
      title: "Kaleci Antrenöründen Özel Refleks Robotu İsteği",
      body: "Teknik ekip kalecilerimizin penaltı ve yakın mesafe reflekslerini geliştirecek şut makinesi talep ediyor.",
      choices: [
        { label: "Ekipmanı Satın Al (-21.000 €)", hint: "Soyunma +5, takım güveni artar", effect: { fans: 2, squad: 5, media: 3, cash: -21000, moraleAll: 2, msg: "Kalecilerimiz yeni teknolojiyle idmanlara başladı!" } },
        { label: "Reddet", hint: "Soyunma -2", effect: { fans: 0, squad: -2, media: 0, cash: 0, msg: "Talep bütçe dışı bırakıldı." } }
      ]
    },
    {
      id: "ev_42_esports_cup",
      title: "E-Spor FC 27 Turnuvasında Şampiyonluk Fırsatı!",
      body: "Kulübümüzü dijital ligde temsil etmek isteyen profesyonel oyuncular sponsorlu forma lansmanı öneriyor.",
      choices: [
        { label: "E-Spor Takımına Destek Ver (-12.000 €)", hint: "Genç taraftar ilgisi +6, Sponsor ödülü +32.000 €!", effect: { fans: 6, squad: 1, media: 6, cash: 20000, msg: "E-Spor takımımız kupayı aldı, net +20.000 € sponsor ödülü kazandık!" } },
        { label: "Sadece Yeşil Sahaya Odaklan", hint: "Etkisiz", effect: { fans: 0, squad: 1, media: 0, cash: 0, msg: "Teklif kabul edilmedi." } }
      ]
    },
    {
      id: "ev_43_raincoat_fans",
      title: "Sağanak Yağışlı Maç Günü Jest Önerisi",
      body: "Meteoroloji maç saatinde fırtına bekliyor. Açık tribündeki taraftarlara ücretsiz kulüp yağmurluğu dağıtabiliriz.",
      choices: [
        { label: "Ücretsiz Yağmurluk ve Sıcak Çay Dağıt (-14.000 €)", hint: "Taraftar +9, tribünler dolup taşar!", effect: { fans: 9, squad: 3, media: 5, cash: -14000, msg: "Yağmur altında 90 dakika susmayan tribünler unutulmaz bir atmosfer yarattı!" } },
        { label: "Mağazada Satışa Sun (+12.000 €)", hint: "Nakit +12B €, Taraftar -3", effect: { fans: -3, squad: 0, media: -1, cash: 12000, msg: "Yağmurluk satışından gelir elde edildi ama taraftar sitem etti." } }
      ]
    },
    {
      id: "ev_44_derby_ticket_blackmarket",
      title: "Karaborsa Bilet Çetesi Tespit Edildi!",
      body: "Güvenlik ekibimiz önemli maçlar öncesi biletleri toplayıp fahiş fiyata satan hesapları belirledi.",
      choices: [
        { label: "Biletleri İptal Et ve Gerçek Taraftara Devret (-8.000 €)", hint: "Taraftar +10, Medya +6", effect: { fans: 10, squad: 2, media: 6, cash: -8000, msg: "Karaborsaya vurduğunuz neşter tüm taraftarların gönlünü fethetti!" } },
        { label: "Ek VIP Paket Olarak Yeniden Sat (+30.000 €)", hint: "Nakit +30B €, Taraftar -5", effect: { fans: -5, squad: 0, media: -3, cash: 30000, msg: "İptal edilen koltuklar VIP kategorisinden satıldı." } }
      ]
    },
    {
      id: "ev_45_psychologist",
      title: "Spor Psikoloğu ve Zihinsel Performans Koçu",
      body: "Son dakikalarda yenilen goller üzerine {manager}, ekibe tam zamanlı spor psikoloğu katılmasını öneriyor.",
      choices: [
        { label: "Uzman Psikoloğu Göreve Al (-19.000 €)", hint: "Soyunma +7, tüm kadro morali +4", effect: { fans: 2, squad: 7, media: 4, cash: -19000, moraleAll: 4, msg: "Oyuncuların baskı altındaki özgüveni gözle görülür biçimde arttı!" } },
        { label: "'Futbolcunun Psikoloğu Hocasıdır' De", hint: "Soyunma -2", effect: { fans: 0, squad: -2, media: -2, cash: 0, msg: "Klasik yöntemlerle devam edildi." } }
      ]
    },
    {
      id: "ev_46_sponsor_commercial",
      title: "Ana Sponsordan Reklam Filmi Çekimi",
      body: "Sponsorumuz {starPlayer} ve {captain} ile tam gün sürecek televizyon reklamı çekmek için ekstra ödeme teklif ediyor.",
      choices: [
        { label: "Çekime İzin Ver (+55.000 €)", hint: "Kasaya +55B €, Medya +5, oyuncular biraz yorulur", effect: { fans: 4, squad: -2, media: 5, cash: 55000, msg: "Reklam filmi büyük beğeni topladı, kasaya +55.000 € girdi!" } },
        { label: "İdman Programını Aksatma", hint: "Soyunma +3", effect: { fans: 0, squad: 3, media: -2, cash: 0, msg: "Takım tamamen maça odaklandı." } }
      ]
    },
    {
      id: "ev_47_foreign_academy_partner",
      title: "Brezilya / Balkan Altyapı Kardeş Kulüp Protokolü",
      body: "Yurt dışından bir yetiştirici kulüp, genç yeteneklerde öncelik hakkı karşılığında yıllık işbirliği öneriyor.",
      choices: [
        { label: "Kardeş Kulüp Anlaşmasını İmzala (-38.000 €)", hint: "U19 Akademiye 1 yüksek potansiyelli genç katılır!", effect: { fans: 5, squad: 2, media: 6, cash: -38000, spawnYouth: true, msg: "Uluslararası protokol imzalandı, ilk genç yetenek akademimize katıldı!" } },
        { label: "Yerli Kaynaklara Odaklan", hint: "Taraftar +2", effect: { fans: 2, squad: 0, media: 0, cash: 0, msg: "Öz kaynak düzeniyle devam kararı alındı." } }
      ]
    },
    {
      id: "ev_48_museum_tour_school",
      title: "İlkokul Öğrencilerine Stadyum ve Müze Turu",
      body: "Milli Eğitim Müdürlüğü şehirdeki binlerce çocuğun kulüp müzesini gezmesi için davet bekliyor.",
      choices: [
        { label: "Forma Hediye Ederek Ağırlama Yap (-12.000 €)", hint: "Taraftar +8, Medya +7 (Yeni nesil taraftar!)", effect: { fans: 8, squad: 2, media: 7, cash: -12000, msg: "Binlerce çocuk {clubName} sevgisiyle büyümeye başladı!" } },
        { label: "Standart Biletli Müze Turu Uygula (+9.000 €)", hint: "Nakit +9B €, Medya -2", effect: { fans: -1, squad: 0, media: -2, cash: 9000, msg: "Müze gişesinden gelir sağlandı." } }
      ]
    },
    {
      id: "ev_49_captain_testimonial",
      title: "{captain} Soyunma Odasında Prim Talebi İletti",
      body: "Kaptan {captain}, son haftalardaki özverili mücadele için takıma moral ikramiyesi dağıtılmasını rica ediyor.",
      choices: [
        { label: "Takıma 30.000 € Moral İkramiyesi Dağıt", hint: "Soyunma +9, tüm oyuncuların morali +5!", effect: { fans: 2, squad: 9, media: 2, cash: -30000, moraleAll: 5, msg: "Soyunma odasında 'Büyük Başkan!' tezahüratları yükseldi!" } },
        { label: "'Sezon Sonu Hedefe Ulaşınca Alırsınız' De", hint: "Nakit korunur, Soyunma -4", effect: { fans: 1, squad: -4, media: 1, cash: 0, msg: "Prim ödemesi sezon sonu başarısına bağlandı." } }
      ]
    },
    {
      id: "ev_50_energy_saving",
      title: "Stadyum Projektörlerinde LED Dönüşüm Fırsatı",
      body: "Enerji şirketi eski projektörleri yeni nesil şov ışıklı LED sistemle değiştirmek için kampanyalı teklif sundu.",
      choices: [
        { label: "LED Işık Şov Sistemine Geç (-29.000 €)", hint: "Taraftar +7, Medya +4", effect: { fans: 7, squad: 2, media: 4, cash: -29000, msg: "Gece maçlarındaki yeni ışık şovu stadyumu Avrupa standardına taşıdı!" } },
        { label: "Mevcut Aydınlatmayla Devam Et", hint: "Masrafsız", effect: { fans: 0, squad: 0, media: 0, cash: 0, msg: "Mevcut projektörler korundu." } }
      ]
    },
    {
      id: "ev_51_investor_dinner",
      title: "Yurt Dışı Yatırım Fonundan Azınlık Sponsorluk Paketi",
      body: "Uluslararası bir spor fonu, kulübün yönetim hakkına karışmadan ticari gelir ortaklığı karşılığı sıcak nakit teklif ediyor.",
      choices: [
        { label: "Ticari Paketi Onayla (+120.000 €)", hint: "Kasaya +120B €, Taraftar -4 (Yabancı sermaye şüphesi)", effect: { fans: -4, squad: 1, media: 4, cash: 120000, msg: "Uluslararası fondan kasaya +120.000 € nakit girişi sağlandı!" } },
        { label: "Teklifi Geri Çevir, Tam Bağımsız Kal", hint: "Taraftar +7, Genel Kurul desteği artar", effect: { fans: 7, squad: 1, media: 3, cash: 0, msg: "Genel kurul üyeleri tam bağımsızlık kararınızı ayakta alkışladı!" } }
      ]
    },
    {
      id: "ev_52_cup_fever",
      title: "Şehirde Bayrak Kampanyası ve Kupa Havası!",
      body: "Esnaf odası ve belediye tüm caddeleri {clubName} bayraklarıyla donatmak için kulüple ortak kampanya başlatmak istiyor.",
      choices: [
        { label: "Dev Bayraklarla Şehri Donat (-16.000 €)", hint: "Taraftar +8, Soyunma +4, Medya +5", effect: { fans: 8, squad: 4, media: 5, cash: -16000, moraleAll: 3, msg: "Tüm şehir kulüp renklerine büründü, kenetlenme en üst seviyede!" } },
        { label: "Lisanslı Bayrak Satışı Yap (+20.000 €)", hint: "Kasaya +20B €, Taraftar +2", effect: { fans: 2, squad: 1, media: 2, cash: 20000, msg: "Mağazalardaki bayrak satışlarından +20.000 € gelir elde edildi." } }
      ]
    },
    {
      id: "ev_53_manager_tactic_clash",
      title: "Teknik Direktör {manager} Transfer Politikasına Tepkili!",
      body: "Teknik Direktör {manager}, basın toplantısında kendi taktik ekolüne uygun oyuncu alınmadığını ima etti. Yönetim-hoca ilişkisi gündemde.",
      choices: [
        { label: "Hocayı Makama Çağır ve Tam Destek Ver", hint: "Soyunma +6, Hoca İlişkisi +12, Medya +2", effect: { fans: 2, squad: 6, media: 2, cash: 0, msg: "{manager} ile özel zirve yapıldı; hoca tam yetki aldığını açıkladı!" } },
        { label: "'Transfer Stratejisini Başkan Belirler' Mesajı Ver", hint: "Taraftar +3, Medya +4, Soyunma -5", effect: { fans: 3, squad: -5, media: 4, cash: 0, msg: "Kulüpte otorite tesis edildi ancak soyunma odasında soğuk rüzgarlar esti." } }
      ]
    },
    {
      id: "ev_54_star_ego_press",
      title: "{starPlayer} Basına Maaş İması Yaptı!",
      body: "Yıldız oyuncunuz {starPlayer}, verdiği röportajda 'Bu kulübe sahada en büyük katkıyı veriyorum, yönetim de bunu görmeli' diyerek zam sinyali gönderdi.",
      choices: [
        { label: "Performans Primiyle Gönlünü Al (-65.000 €)", hint: "Soyunma +7, Yıldız Morali +10", effect: { fans: 2, squad: 7, media: 2, cash: -65000, moraleAll: 4, msg: "{starPlayer} takımla kenetlendi ve antrenmanda ekstra tempo yaptı!" } },
        { label: "Disiplin Uyarısı Gönder", hint: "Nakit korunur, Soyunma -3, Medya +3", effect: { fans: 3, squad: -3, media: 3, cash: 0, msg: "Yönetim kulüp disiplinini her şeyin üzerinde tuttuğunu gösterdi." } }
      ]
    },
    {
      id: "ev_55_global_tour_offer",
      title: "Asya & Amerika Dijital Forma Kampanyası Teklifi",
      body: "Uluslararası bir spor pazarlama ajansı, {clubName} markasını Uzak Doğu ve Amerika'da tanıtmak için ortak dijital forma kampanyası önerdi.",
      choices: [
        { label: "Global Pazarlama Paketini Onayla (-95.000 €)", hint: "Taraftar +6, Medya +8, Forma Satışı Patlar (+180B € geri dönüş!)", effect: { fans: 6, squad: 2, media: 8, cash: 85000, msg: "Tokyo'dan New York'a {clubName} formaları tükendi; net +85.000 € ticari gelir sağlandı!" } },
        { label: "Sadece Yerel Pazara Odaklan", hint: "Risk yok, Taraftar +2", effect: { fans: 2, squad: 0, media: 0, cash: 0, msg: "Yerel mağaza kampanyalarına öncelik verildi." } }
      ]
    }
  ]
};

window.renderClubCrestSVG = function (club, size = 38) {
  const p = club?.primary || "#d4a017";
  const s = club?.secondary || "#0f5132";
  const pattern = club?.pattern || 0;
  const code = (club?.short || "FK").slice(0, 4).toUpperCase();
  const uid = "c_" + (club?.id || code).replace(/[^a-zA-Z0-9]/g, "") + "_" + size + "_" + pattern;

  let innerPattern = "";
  if (pattern === 1) {
    innerPattern = `<rect x="18" y="6" width="11" height="52" fill="${s}" /><rect x="41" y="6" width="11" height="52" fill="${s}" />`;
  } else if (pattern === 2) {
    innerPattern = `<polygon points="8,14 22,6 58,48 44,58" fill="${s}" />`;
  } else if (pattern === 3) {
    innerPattern = `<rect x="32" y="4" width="30" height="56" fill="${s}" />`;
  } else {
    innerPattern = `<rect x="6" y="6" width="52" height="17" fill="${s}" />`;
  }

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <clipPath id="${uid}">
          <path d="M32 4L56 12V31C56 45.5 45.8 55.6 32 60C18.2 55.6 8 45.5 8 31V12L32 4Z"/>
        </clipPath>
      </defs>
      <g clip-path="url(#${uid})">
        <rect x="6" y="4" width="52" height="58" fill="${p}"/>
        ${innerPattern}
        <path d="M8 4H56V26C42 31 22 31 8 26V4Z" fill="white" fill-opacity="0.12"/>
      </g>
      <path d="M32 4L56 12V31C56 45.5 45.8 55.6 32 60C18.2 55.6 8 45.5 8 31V12L32 4Z" stroke="rgba(255,255,255,0.8)" stroke-width="2.4"/>
      <rect x="11" y="25" width="42" height="15" rx="4" fill="rgba(8,12,18,0.82)"/>
      <text x="32" y="36" text-anchor="middle" fill="#ffffff" font-size="${code.length > 3 ? 9.5 : 11}" font-weight="800" font-family="system-ui, sans-serif">${code}</text>
    </svg>
  `;
};
