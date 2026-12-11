/* ==========================================================================
   BAŞKAN: EFSANE TAKIM — Gerçekçi & Sabit Futbolcu / Teknik Direktör Karikatür Motoru v4
   - İsim Bazlı %100 Sabit Görünüm (Asla rastgele değişmez!)
   - 95+ Gerçek Yıldız Futbolcu ve Teknik Direktör Birebir Fiziksel Benzerlik Profili
     (Osimhen maskesi & sarı afrosu, Salah kıvırcık saç & sakalı, Kanté/Guardiola/Slot kel profili,
      Guendouzi/Bardakcı/Haaland uzun saçları, Xabi Alonso kızıl-kahve sakalı vb.)
   ========================================================================== */

window.CartoonArt = (function () {
  // Ten Rengi Paleti: [Ana Ten, Gölge Ten, Dudak/Kontur]
  const SKIN = {
    pale: ["#fde4cf", "#e8b996", "#8c3b2b"],
    fair: ["#f7cfa8", "#dca273", "#7c2d12"],
    olive: ["#ebb483", "#c98a55", "#6c2711"],
    tan: ["#d5925b", "#b06d38", "#59200e"],
    brown: ["#9e6234", "#78441d", "#3f170a"],
    dark: ["#63391c", "#44240e", "#291107"]
  };
  const SKIN_KEYS = ["fair", "olive", "pale", "tan", "brown", "dark"];

  const HAIR = {
    black: "#141418",
    darkBrown: "#2b1d12",
    brown: "#4d3119",
    chestnut: "#6e3b1b",
    auburn: "#8a421a",
    blonde: "#dfad43",
    platinum: "#f3d97d",
    grey: "#7b8494",
    silver: "#b8c1cc"
  };

  /* Gerçek Futbolcu & Teknik Direktörler İçin Sabit Benzerlik Veritabanı
     [skinKey, hairStyle, hairColorKey, beardStyle, specialFlag]
     hairStyle: bald | buzz | fade | side_part | curtain | afro | curls_long | braids | headband_long | bun | mohawk | silver_coach
     beardStyle: none | stubble | goatee | full | chinstrap | moustache
     specialFlag: "mask" (Osimhen) | "glasses" | "tattoo_neck" | null
  */
  const LIKENESS_DB = {
    // Galatasaray
    "okan buruk": ["fair", "side_part", "darkBrown", "stubble", null],
    "victor osimhen": ["dark", "afro", "platinum", "goatee", "mask"],
    "uğurcan çakır": ["fair", "fade", "brown", "stubble", null],
    "günay güvenç": ["olive", "side_part", "darkBrown", "stubble", null],
    "davinson sánchez": ["dark", "buzz", "black", "none", null],
    "abdülkerim bardakcı": ["fair", "bun", "darkBrown", "full", null],
    "wilfried singo": ["dark", "braids", "black", "goatee", null],
    "ismail jakobs": ["brown", "fade", "black", "goatee", null],
    "eren elmalı": ["fair", "fade", "darkBrown", "stubble", null],
    "victor nelsson": ["pale", "curtain", "blonde", "stubble", null],
    "kaan ayhan": ["fair", "side_part", "darkBrown", "full", null],
    "lucas torreira": ["olive", "fade", "blonde", "full", null],
    "gabriel sara": ["olive", "curls_long", "darkBrown", "goatee", null],
    "barış alper yılmaz": ["fair", "fade", "blonde", "stubble", null],
    "yunus akgün": ["fair", "curtain", "darkBrown", "stubble", null],
    "ilkay gündoğan": ["olive", "side_part", "black", "full", null],
    "mario lemina": ["brown", "mohawk", "platinum", "goatee", null],
    "roland sallai": ["fair", "fade", "brown", "stubble", null],
    "lesley ugochukwu": ["dark", "braids", "black", "none", null],
    "leroy sané": ["brown", "afro", "black", "moustache", null],

    // Fenerbahçe
    "ismail kartal": ["olive", "silver_coach", "silver", "none", null],
    "ederson": ["tan", "buzz", "black", "stubble", "tattoo_neck"],
    "mert günok": ["fair", "side_part", "darkBrown", "full", null],
    "milan škriniar": ["pale", "buzz", "brown", "stubble", null],
    "nathan aké": ["brown", "braids", "darkBrown", "goatee", null],
    "nélson semedo": ["brown", "buzz", "black", "goatee", null],
    "jayden oosterwolde": ["brown", "fade", "black", "goatee", null],
    "n'golo kanté": ["dark", "bald", "black", "none", null],
    "marco asensio": ["fair", "side_part", "darkBrown", "stubble", null],
    "mattéo guendouzi": ["olive", "curls_long", "darkBrown", "stubble", null],
    "ismail yüksek": ["fair", "fade", "darkBrown", "stubble", null],
    "irfan can kahveci": ["fair", "side_part", "darkBrown", "full", null],
    "oğuz aydın": ["fair", "curtain", "brown", "none", null],
    "mason greenwood": ["brown", "afro", "black", "goatee", null],
    "anderson talisca": ["brown", "mohawk", "black", "goatee", null],
    "vedat muriqi": ["fair", "buzz", "darkBrown", "full", null],
    "kerem aktürkoğlu": ["fair", "fade", "darkBrown", "full", null],

    // Beşiktaş
    "vincenzo italiano": ["olive", "bald", "darkBrown", "full", null],
    "alexander nübel": ["pale", "side_part", "blonde", "none", null],
    "emmanuel agbadou": ["dark", "buzz", "black", "goatee", null],
    "emirhan topçu": ["fair", "curtain", "brown", "stubble", null],
    "rıdvan yılmaz": ["fair", "fade", "black", "none", null],
    "orkun kökçü": ["fair", "buzz", "darkBrown", "full", null],
    "wilfred ndidi": ["dark", "fade", "black", "goatee", null],
    "salih özcan": ["fair", "fade", "darkBrown", "full", null],
    "milot rashica": ["fair", "fade", "brown", "stubble", null],
    "leandro trossard": ["pale", "side_part", "grey", "stubble", null],
    "semih kılıçsoy": ["fair", "curtain", "darkBrown", "none", null],
    "mustafa erhan hekimoğlu": ["fair", "fade", "darkBrown", "none", null],

    // Trabzonspor
    "fatih tekke": ["fair", "side_part", "grey", "stubble", null],
    "andré onana": ["dark", "braids", "black", "goatee", null],
    "stefan savić": ["fair", "curtain", "darkBrown", "full", null],
    "fabinho": ["brown", "bald", "black", "stubble", null],
    "ernest muçi": ["fair", "curtain", "brown", "none", null],
    "ruslan malinovskyi": ["pale", "side_part", "brown", "none", null],
    "batista mendy": ["dark", "fade", "black", "goatee", null],
    "mohamed salah": ["tan", "afro", "black", "full", null],

    // Dünya Yıldızları & Elit Hocalar
    "xabi alonso": ["fair", "side_part", "auburn", "full", null],
    "pep guardiola": ["olive", "bald", "grey", "full", null],
    "hansi flick": ["fair", "side_part", "grey", "none", null],
    "arne slot": ["pale", "bald", "brown", "stubble", null],
    "vincent kompany": ["brown", "bald", "black", "goatee", null],
    "arda güler": ["fair", "curtain", "darkBrown", "none", null],
    "kenan yıldız": ["fair", "curtain", "darkBrown", "none", null],
    "hakan çalhanoğlu": ["fair", "fade", "darkBrown", "full", null],
    "ferdi kadıoğlu": ["fair", "curls_long", "darkBrown", "stubble", null],
    "can uzun": ["fair", "curtain", "brown", "none", null],
    "kylian mbappé": ["brown", "buzz", "black", "goatee", null],
    "vinícius júnior": ["dark", "braids", "black", "goatee", null],
    "jude bellingham": ["brown", "fade", "black", "moustache", null],
    "erling haaland": ["pale", "headband_long", "platinum", "none", null],
    "lamine yamal": ["brown", "afro", "blonde", "none", null],
    "pedri": ["fair", "curtain", "darkBrown", "stubble", null],
    "gavi": ["fair", "curtain", "brown", "none", null],
    "rodri": ["fair", "side_part", "darkBrown", "none", null],
    "thibaut courtois": ["pale", "side_part", "darkBrown", "stubble", null],
    "antonio rüdiger": ["dark", "buzz", "black", "full", null],
    "eduardo camavinga": ["dark", "braids", "black", "goatee", null],
    "federico valverde": ["fair", "fade", "darkBrown", "none", null],
    "alisson becker": ["fair", "curtain", "darkBrown", "full", null],
    "virgil van dijk": ["brown", "bun", "black", "goatee", null],
    "florian wirtz": ["pale", "curtain", "brown", "none", null],
    "alexander isak": ["dark", "afro", "black", "goatee", null],
    "harry kane": ["pale", "side_part", "blonde", "stubble", null],
    "jamal musiala": ["brown", "fade", "black", "none", null],
    "joshua kimmich": ["pale", "side_part", "blonde", "moustache", null],
    "michael olise": ["brown", "braids", "black", "goatee", null],
    "bukayo saka": ["dark", "fade", "black", "none", null],
    "cole palmer": ["pale", "buzz", "blonde", "none", null],
    "declan rice": ["pale", "side_part", "darkBrown", "stubble", null],
    "gianluigi donnarumma": ["fair", "fade", "darkBrown", "full", null],
    "phil foden": ["pale", "buzz", "darkBrown", "none", null],
    "lautaro martínez": ["olive", "mohawk", "black", "goatee", null],
    "ousmane dembélé": ["dark", "buzz", "black", "moustache", null],
    "viktor gyökeres": ["pale", "side_part", "blonde", "none", null],

    // Küresel Efsaneler & Suudi / MLS Yıldızları
    "lionel messi": ["fair", "side_part", "darkBrown", "full", null],
    "cristiano ronaldo": ["olive", "fade", "black", "none", null],
    "neymar jr": ["tan", "mohawk", "black", "goatee", "tattoo_neck"],
    "karim benzema": ["olive", "buzz", "black", "full", null],
    "kevin de bruyne": ["pale", "side_part", "auburn", "stubble", null],
    "luka modrić": ["pale", "headband_long", "blonde", "stubble", null],
    "robert lewandowski": ["pale", "fade", "darkBrown", "stubble", null],
    "antoine griezmann": ["fair", "curtain", "blonde", "stubble", null],
    "sadio mané": ["dark", "fade", "black", "goatee", null],
    "riyad mahrez": ["olive", "fade", "black", "full", null],
    "aleksandar mitrović": ["fair", "buzz", "darkBrown", "stubble", null],
    "sergej milinković-savić": ["fair", "side_part", "brown", "full", null],
    "kalidou koulibaly": ["dark", "buzz", "black", "full", null],
    "joão cancelo": ["olive", "fade", "black", "stubble", null],
    "rúben neves": ["fair", "side_part", "darkBrown", "full", null],
    "merih demiral": ["fair", "fade", "darkBrown", "full", null],
    "luis suárez": ["olive", "side_part", "darkBrown", "stubble", null],
    "sergio busquets": ["fair", "side_part", "darkBrown", "stubble", null],
    "jordi alba": ["fair", "fade", "darkBrown", "stubble", null],
    "ángel di maría": ["olive", "side_part", "darkBrown", "stubble", null],
    "paul pogba": ["dark", "mohawk", "platinum", "goatee", null],
    "ivan toney": ["brown", "buzz", "black", "goatee", null],
    "moussa diaby": ["dark", "fade", "black", "none", null],
    "malcom": ["tan", "fade", "black", "goatee", null],

    // Premier League Yıldızları
    "martin ødegaard": ["pale", "curtain", "blonde", "stubble", null],
    "william saliba": ["dark", "fade", "black", "none", null],
    "gabriel magalhães": ["brown", "buzz", "black", "goatee", null],
    "david raya": ["fair", "fade", "darkBrown", "full", null],
    "jurriën timber": ["brown", "fade", "black", "goatee", null],
    "riccardo calafiori": ["fair", "headband_long", "darkBrown", "stubble", null],
    "mikel merino": ["fair", "side_part", "darkBrown", "stubble", null],
    "kai havertz": ["pale", "curtain", "brown", "none", null],
    "gabriel martinelli": ["olive", "fade", "darkBrown", "none", null],
    "ethan nwaneri": ["dark", "fade", "black", "none", null],
    "myles lewis-skelly": ["dark", "braids", "black", "none", null],
    "bruno fernandes": ["olive", "fade", "darkBrown", "full", null],
    "kobbie mainoo": ["dark", "fade", "black", "none", null],
    "alejandro garnacho": ["fair", "curtain", "blonde", "none", null],
    "amad diallo": ["dark", "fade", "black", "none", null],
    "leny yoro": ["brown", "afro", "black", "none", null],
    "matthijs de ligt": ["pale", "side_part", "blonde", "none", null],
    "lisandro martínez": ["olive", "fade", "darkBrown", "full", null],
    "noussair mazraoui": ["olive", "fade", "black", "full", null],
    "altay bayındır": ["fair", "fade", "darkBrown", "stubble", null],
    "marcus rashford": ["dark", "fade", "black", "goatee", null],
    "moisés caicedo": ["dark", "fade", "black", "none", null],
    "enzo fernández": ["fair", "fade", "darkBrown", "stubble", "tattoo_neck"],
    "estêvão willian": ["tan", "fade", "black", "none", null],
    "pedro neto": ["olive", "fade", "darkBrown", "stubble", null],
    "nicolas jackson": ["dark", "braids", "black", "goatee", null],
    "reece james": ["brown", "fade", "black", "goatee", null],
    "levi colwill": ["brown", "afro", "black", "none", null],
    "marc cucurella": ["fair", "curls_long", "darkBrown", "stubble", null],
    "malo gusto": ["brown", "braids", "black", "none", null],
    "son heung-min": ["fair", "curtain", "black", "none", null],
    "cristian romero": ["olive", "fade", "darkBrown", "stubble", null],
    "micky van de ven": ["pale", "curtain", "blonde", "none", null],
    "james maddison": ["pale", "fade", "brown", "stubble", null],
    "dejan kulusevski": ["pale", "curtain", "auburn", "none", null],
    "dominic solanke": ["brown", "fade", "black", "goatee", null],
    "pedro porro": ["fair", "fade", "darkBrown", "stubble", null],
    "guglielmo vicario": ["fair", "side_part", "darkBrown", "stubble", null],
    "brennan johnson": ["tan", "fade", "black", "none", null],
    "lucas bergvall": ["pale", "curtain", "platinum", "none", null],
    "archie gray": ["pale", "curtain", "brown", "none", null],
    "sandro tonali": ["fair", "headband_long", "darkBrown", "stubble", null],
    "bruno guimarães": ["olive", "fade", "darkBrown", "stubble", null],
    "anthony gordon": ["pale", "curtain", "blonde", "none", null],
    "joelinton": ["brown", "buzz", "black", "goatee", null],
    "sven botman": ["pale", "side_part", "brown", "stubble", null],
    "tino livramento": ["fair", "curtain", "darkBrown", "none", null],
    "ollie watkins": ["brown", "fade", "black", "goatee", null],
    "morgan rogers": ["brown", "fade", "black", "none", null],
    "emiliano martínez": ["olive", "fade", "darkBrown", "stubble", null],
    "youri tielemans": ["brown", "buzz", "black", "goatee", null],
    "amadou onana": ["dark", "braids", "black", "goatee", null],
    "ezri konsa": ["brown", "fade", "black", "goatee", null],
    "eberechi eze": ["dark", "braids", "black", "goatee", null],
    "marc guéhi": ["dark", "buzz", "black", "goatee", null],
    "adam wharton": ["pale", "curtain", "brown", "none", null],
    "jean-philippe mateta": ["dark", "buzz", "black", "full", null],
    "jarrod bowen": ["pale", "side_part", "brown", "stubble", null],
    "mohammed kudus": ["dark", "fade", "black", "goatee", null],
    "lucas paquetá": ["olive", "fade", "darkBrown", "stubble", null],
    "kaoru mitoma": ["fair", "curtain", "black", "none", null],
    "carlos baleba": ["dark", "fade", "black", "none", null],
    "joão pedro": ["tan", "fade", "black", "goatee", null],
    "yankuba minteh": ["dark", "braids", "black", "none", null],
    "bryan mbeumo": ["dark", "bald", "black", "full", null],
    "yoane wissa": ["dark", "mohawk", "black", "goatee", null],
    "antoine semenyo": ["dark", "braids", "black", "goatee", null],
    "milos kerkez": ["pale", "fade", "brown", "none", null],
    "morgan gibbs-white": ["brown", "afro", "black", "goatee", null],
    "murillo": ["tan", "fade", "black", "goatee", null],
    "nikola milenković": ["fair", "buzz", "darkBrown", "stubble", null],
    "antonee robinson": ["brown", "fade", "black", "goatee", null],
    "jack grealish": ["fair", "headband_long", "darkBrown", "stubble", null],
    "jadon sancho": ["brown", "fade", "black", "goatee", null],
    "jordan pickford": ["pale", "side_part", "blonde", "none", null],
    "jarrad branthwaite": ["pale", "curtain", "brown", "none", null],
    "joško gvardiol": ["fair", "fade", "darkBrown", "full", null],
    "savinho": ["tan", "fade", "black", "none", null],

    // La Liga Yıldızları
    "julián álvarez": ["fair", "curtain", "darkBrown", "none", null],
    "jan oblak": ["pale", "side_part", "darkBrown", "full", null],
    "rodrigo de paul": ["olive", "fade", "darkBrown", "full", "tattoo_neck"],
    "conor gallagher": ["pale", "curtain", "blonde", "none", null],
    "robin le normand": ["fair", "fade", "brown", "stubble", null],
    "alexander sørloth": ["pale", "side_part", "blonde", "stubble", null],
    "pablo barrios": ["fair", "curtain", "darkBrown", "none", null],
    "giuliano simeone": ["fair", "curtain", "darkBrown", "none", null],
    "nico williams": ["dark", "braids", "black", "none", null],
    "unai simón": ["fair", "fade", "darkBrown", "stubble", null],
    "oihan sancet": ["fair", "curtain", "darkBrown", "stubble", null],
    "dani vivian": ["fair", "side_part", "darkBrown", "full", null],
    "iñaki williams": ["dark", "fade", "black", "goatee", null],
    "martín zubimendi": ["fair", "curtain", "darkBrown", "stubble", null],
    "takefusa kubo": ["fair", "curtain", "black", "none", null],
    "mikel oyarzabal": ["fair", "side_part", "darkBrown", "stubble", null],
    "álex remiro": ["fair", "fade", "darkBrown", "full", null],
    "álex baena": ["fair", "fade", "darkBrown", "stubble", null],
    "yeremy pino": ["olive", "fade", "black", "none", null],
    "ayoze pérez": ["olive", "fade", "darkBrown", "full", null],
    "isco": ["olive", "side_part", "darkBrown", "full", null],
    "antony": ["tan", "fade", "black", "stubble", "tattoo_neck"],
    "giovani lo celso": ["olive", "fade", "darkBrown", "stubble", null],
    "johnny cardoso": ["olive", "fade", "darkBrown", "none", null],
    "dodi lukébakio": ["dark", "braids", "black", "goatee", null],
    "loïc badé": ["dark", "fade", "black", "goatee", null],
    "javi guerra": ["fair", "curtain", "darkBrown", "none", null],
    "cristhian mosquera": ["dark", "fade", "black", "none", null],
    "miguel gutiérrez": ["fair", "curtain", "darkBrown", "none", null],
    "viktor tsygankov": ["pale", "side_part", "brown", "stubble", null],
    "bryan zaragoza": ["olive", "fade", "black", "none", null],
    "iago aspas": ["fair", "side_part", "darkBrown", "full", null],

    // Bundesliga Yıldızları
    "gregor kobel": ["pale", "side_part", "brown", "stubble", null],
    "serhou guirassy": ["dark", "buzz", "black", "goatee", null],
    "karim adeyemi": ["brown", "afro", "black", "none", null],
    "nico schlotterbeck": ["pale", "side_part", "blonde", "stubble", null],
    "julian brandt": ["pale", "curtain", "blonde", "none", null],
    "jamie gittens": ["brown", "braids", "black", "none", null],
    "felix nmecha": ["brown", "fade", "black", "goatee", null],
    "maximilian beier": ["pale", "curtain", "blonde", "none", null],
    "granit xhaka": ["fair", "fade", "darkBrown", "full", null],
    "álex grimaldo": ["fair", "fade", "darkBrown", "stubble", null],
    "jonathan tah": ["brown", "buzz", "black", "goatee", null],
    "piero hincapié": ["tan", "fade", "black", "none", null],
    "patrik schick": ["pale", "side_part", "brown", "stubble", null],
    "victor boniface": ["dark", "fade", "black", "goatee", null],
    "exequiel palacios": ["olive", "fade", "black", "stubble", null],
    "xavi simons": ["brown", "braids", "black", "none", null],
    "benjamin šeško": ["fair", "curtain", "darkBrown", "none", null],
    "loïs openda": ["dark", "fade", "black", "goatee", null],
    "castello lukeba": ["dark", "fade", "black", "none", null],
    "david raum": ["pale", "side_part", "blonde", "stubble", null],
    "hugo ekitike": ["brown", "braids", "black", "none", null],
    "hugo larsson": ["pale", "curtain", "blonde", "none", null],
    "angelo stiller": ["pale", "curtain", "brown", "none", null],
    "nick woltemade": ["pale", "curtain", "brown", "moustache", null],
    "enzo millot": ["tan", "fade", "black", "none", null],
    "deniz undav": ["olive", "fade", "black", "full", null],
    "atakan karazor": ["olive", "fade", "black", "full", null],
    "ozan kabak": ["fair", "fade", "darkBrown", "stubble", null],
    "kingsley coman": ["dark", "fade", "black", "goatee", null],
    "leon goretzka": ["pale", "side_part", "brown", "stubble", null],
    "min-jae kim": ["fair", "fade", "black", "none", null],
    "alphonso davies": ["dark", "braids", "black", "goatee", null],

    // Serie A, Ligue 1 & Avrupa Yıldızları
    "khvicha kvaratskhelia": ["fair", "curtain", "darkBrown", "full", null],
    "vitinha": ["olive", "fade", "darkBrown", "stubble", null],
    "joão neves": ["fair", "curtain", "darkBrown", "none", null],
    "alessandro bastoni": ["fair", "side_part", "brown", "stubble", null],
    "rafael leão": ["dark", "braids", "black", "goatee", null],
    "ademola lookman": ["dark", "braids", "black", "goatee", null],
    "mateo retegui": ["olive", "fade", "darkBrown", "stubble", null],
    "éderson silva": ["tan", "buzz", "black", "goatee", null],
    "charles de ketelaere": ["pale", "curtain", "blonde", "none", null],
    "paulo dybala": ["fair", "fade", "darkBrown", "stubble", null],
    "artem dovbyk": ["pale", "buzz", "brown", "full", null],
    "matías soulé": ["fair", "curtain", "darkBrown", "none", null],
    "manu koné": ["dark", "braids", "black", "goatee", null],
    "moise kean": ["dark", "braids", "black", "goatee", null],
    "david de gea": ["pale", "side_part", "brown", "full", null],
    "riccardo orsolini": ["fair", "fade", "darkBrown", "full", null],
    "dušan vlahović": ["fair", "curtain", "darkBrown", "stubble", null],
    "federico chiesa": ["fair", "fade", "darkBrown", "stubble", null],
    "christian pulisic": ["fair", "curtain", "brown", "full", null],
    "weston mckennie": ["brown", "afro", "black", "goatee", null],
    "santiago giménez": ["olive", "fade", "darkBrown", "stubble", null],
    "maghnes akliouche": ["olive", "curtain", "darkBrown", "none", null],
    "eliesse ben seghir": ["olive", "curtain", "black", "none", null],
    "denis zakaria": ["dark", "fade", "black", "goatee", null],
    "jonathan david": ["dark", "braids", "black", "goatee", null],
    "edon zhegrova": ["fair", "fade", "darkBrown", "stubble", null],
    "rayan cherki": ["olive", "fade", "black", "stubble", null],
    "andrey santos": ["tan", "fade", "black", "none", null],
    "emanuel emegha": ["dark", "braids", "black", "none", null],

    // Süper Lig, Türk İkonları & Dünya Wonderkidleri
    "mauro icardi": ["fair", "fade", "darkBrown", "full", "tattoo_neck"],
    "edin džeko": ["fair", "side_part", "darkBrown", "stubble", null],
    "dušan tadić": ["fair", "fade", "darkBrown", "stubble", null],
    "ciro immobile": ["fair", "fade", "brown", "full", null],
    "rafa silva": ["fair", "fade", "darkBrown", "full", null],
    "çağlar söyüncü": ["fair", "curls_long", "darkBrown", "stubble", null],
    "mert müldür": ["fair", "fade", "darkBrown", "stubble", null],
    "krzysztof piątek": ["pale", "fade", "brown", "stubble", null],
    "rômulo cardoso": ["tan", "fade", "black", "none", null],
    "berke özer": ["fair", "fade", "darkBrown", "stubble", null],
    "yusuf sarı": ["fair", "fade", "darkBrown", "stubble", null],
    "deniz türüç": ["olive", "fade", "black", "full", null],
    "mame thiam": ["dark", "buzz", "black", "goatee", null],
    "cengiz ünder": ["fair", "fade", "darkBrown", "stubble", null],
    "emre mor": ["fair", "fade", "darkBrown", "stubble", null],
    "sergio ramos": ["olive", "side_part", "darkBrown", "full", "tattoo_neck"],
    "hakim ziyech": ["olive", "fade", "black", "full", null],
    "memphis depay": ["brown", "headband_long", "black", "goatee", "tattoo_neck"],
    "morten hjulmand": ["pale", "side_part", "blonde", "stubble", null],
    "antónio silva": ["fair", "curtain", "darkBrown", "none", null],
    "dávid hancko": ["pale", "side_part", "brown", "stubble", null],
    "johan bakayoko": ["dark", "braids", "black", "none", null],
    "claudio echeverri": ["olive", "curtain", "black", "none", null],
    "kendry páez": ["tan", "fade", "black", "none", null],
    "vitor roque": ["tan", "fade", "black", "none", null],
    "nico paz": ["fair", "curtain", "darkBrown", "none", null],
    "samu aghehowa": ["dark", "fade", "black", "none", null],
    "geovany quenda": ["dark", "braids", "black", "none", null],
    "rodrigo mora": ["fair", "curtain", "darkBrown", "none", null]
  };

  function foldAvatarKey(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ø/g, "o").replace(/Ø/g, "o")
      .replace(/ł/g, "l").replace(/Ł/g, "l")
      .replace(/đ/g, "d").replace(/Đ/g, "d")
      .replace(/ı/g, "i").replace(/İ/g, "i")
      .replace(/ß/g, "ss")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");
  }

  const LIKENESS_FOLDED = {};
  Object.keys(LIKENESS_DB).forEach((k) => {
    LIKENESS_FOLDED[foldAvatarKey(k)] = LIKENESS_DB[k];
  });

  function hashNameOnly(name) {
    let h = 2166136261;
    const s = String(name || "futbolcu").trim().toLowerCase();
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function renderHairFrontAndBack(style, color) {
    switch (style) {
      case "bald":
        return {
          back: "",
          front: `<path d="M27 23C33 19 47 19 53 23" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-linecap="round"/>`
        };
      case "buzz":
        return {
          back: "",
          front: `<path d="M22 31C22 19 30 14.5 40 14.5C50 14.5 58 19 58 31C54 24 47 21.5 40 21.5C33 21.5 26 24 22 31Z" fill="${color}" fill-opacity="0.9"/>`
        };
      case "fade":
        return {
          back: "",
          front: `<path d="M22 32C22 19 29 12.5 40 12.5C51 12.5 58 19 58 32C55 24 48 21 40 21C32 21 25 24 22 32Z" fill="${color}"/>
                  <path d="M26 18C33 12 47 12 54 18C47 16 33 16 26 18Z" fill="rgba(255,255,255,0.1)"/>`
        };
      case "side_part":
        return {
          back: "",
          front: `<path d="M21 34C20 19 29 12.5 41 12.5C53 12.5 60 19.5 59 34C56 25 50 22 43 22C35 22 28 27 21 34Z" fill="${color}"/>
                  <path d="M29 16L33 23" stroke="rgba(255,255,255,0.22)" stroke-width="1.6" stroke-linecap="round"/>`
        };
      case "curtain":
        return {
          back: "",
          front: `<path d="M20 35C19 19 28 12 40 12C52 12 61 19 60 35C56 26 49 21 40 24C31 21 24 26 20 35Z" fill="${color}"/>
                  <path d="M40 13V23" stroke="rgba(0,0,0,0.28)" stroke-width="1.5"/>`
        };
      case "afro":
        return {
          back: `<circle cx="40" cy="24" r="22" fill="${color}"/>`,
          front: `<circle cx="25" cy="23" r="8.5" fill="${color}"/>
                  <circle cx="34" cy="16.5" r="9.5" fill="${color}"/>
                  <circle cx="46" cy="16.5" r="9.5" fill="${color}"/>
                  <circle cx="55" cy="23" r="8.5" fill="${color}"/>
                  <circle cx="40" cy="19" r="8.5" fill="${color}"/>`
        };
      case "curls_long":
        return {
          back: `<path d="M16 48C14 25 24 11 40 11C56 11 66 25 64 48C59 50 21 50 16 48Z" fill="${color}"/>`,
          front: `<circle cx="22" cy="26" r="7" fill="${color}"/>
                  <circle cx="31" cy="17" r="8" fill="${color}"/>
                  <circle cx="41" cy="15.5" r="8" fill="${color}"/>
                  <circle cx="50" cy="17" r="8" fill="${color}"/>
                  <circle cx="58" cy="26" r="7" fill="${color}"/>`
        };
      case "braids":
        return {
          back: `<g stroke="${color}" stroke-width="3.6" stroke-linecap="round">
                   <line x1="21" y1="28" x2="18" y2="49"/><line x1="25" y1="30" x2="23" y2="51"/>
                   <line x1="59" y1="28" x2="62" y2="49"/><line x1="55" y1="30" x2="57" y2="51"/>
                 </g>`,
          front: `<path d="M21 31C21 18 29 12.5 40 12.5C51 12.5 59 18 59 31C54 23 47 20.5 40 20.5C33 20.5 26 23 21 31Z" fill="${color}"/>
                  <g stroke="rgba(255,255,255,0.14)" stroke-width="1.1">
                    <path d="M28 15L26 24"/><path d="M35 13L34 22"/><path d="M45 13L46 22"/><path d="M52 15L54 24"/>
                  </g>`
        };
      case "headband_long":
        return {
          back: `<path d="M18 48C16 24 26 12 40 12C54 12 64 24 62 48H18Z" fill="${color}"/>`,
          front: `<path d="M21 32C21 18 29 12 40 12C51 12 59 18 59 32C54 24 47 22 40 22C33 22 26 24 21 32Z" fill="${color}"/>
                  <rect x="21.5" y="22.5" width="37" height="3.4" rx="1.7" fill="#1e293b"/>`
        };
      case "bun":
        return {
          back: `<circle cx="40" cy="10" r="6.5" fill="${color}"/>`,
          front: `<path d="M21 33C21 19 29 13 40 13C51 13 59 19 59 33C55 24 48 21.5 40 21.5C32 21.5 25 24 21 33Z" fill="${color}"/>`
        };
      case "mohawk":
        return {
          back: "",
          front: `<path d="M33 9L40 6.5L47 9L49 22.5H31L33 9Z" fill="${color}"/>
                  <path d="M23 31C23 22 30 18.5 40 18.5C50 18.5 57 22 57 31C53 25 47 22.5 40 22.5C33 22.5 27 25 23 31Z" fill="#27272a" fill-opacity="0.72"/>`
        };
      case "silver_coach":
      default:
        return {
          back: "",
          front: `<path d="M21 33C20 19 29 13 41 13C52 13 60 20 59 33C55 25 49 22 41 22C33 22 27 26 21 33Z" fill="${color}"/>
                  <path d="M22 30C23 25 26 23 29 23" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
                  <path d="M58 30C57 25 54 23 51 23" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>`
        };
    }
  }

  function renderBeardSVG(style, color) {
    const beardCol = color === HAIR.platinum || color === HAIR.blonde ? "#9a6b32" : color;
    switch (style) {
      case "stubble":
        return `<path d="M25 43C26 53 32 58.5 40 58.5C48 58.5 54 53 55 43C52 49.5 46.5 52.5 40 52.5C33.5 52.5 28 49.5 25 43Z" fill="${beardCol}" fill-opacity="0.28"/>`;
      case "full":
        return `<path d="M24 41.5C25 54.5 31.5 60 40 60C48.5 60 55 54.5 56 41.5C52.5 48 46.5 50.5 40 50.5C33.5 50.5 27.5 48 24 41.5Z" fill="${beardCol}" fill-opacity="0.88"/>
                <path d="M32.5 46C36 43.8 44 43.8 47.5 46" stroke="${beardCol}" stroke-width="2.6" stroke-linecap="round"/>`;
      case "goatee":
        return `<path d="M34.5 52.5C36.5 58 43.5 58 45.5 52.5C43 54.5 37 54.5 34.5 52.5Z" fill="${beardCol}" fill-opacity="0.85"/>
                <path d="M33.5 46C36.5 44.3 43.5 44.3 46.5 46" stroke="${beardCol}" stroke-width="2.1" stroke-linecap="round"/>`;
      case "moustache":
        return `<path d="M33 46C36.5 44 43.5 44 47 46" stroke="${beardCol}" stroke-width="2.6" stroke-linecap="round"/>`;
      default:
        return "";
    }
  }

  function renderMouth(morale, lipCol) {
    if (morale >= 75) {
      return `<path d="M33.5 47.5Q40 53.2 46.5 47.5Z" fill="#ffffff" stroke="${lipCol}" stroke-width="1.3"/>`;
    }
    if (morale >= 50) {
      return `<path d="M34.5 48.6Q40 51.4 45.5 48.6" stroke="${lipCol}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    }
    return `<path d="M34.5 50.5Q40 47.4 45.5 50.5" stroke="${lipCol}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  }

  function resolveTraitProfile(person) {
    const cleanName = String(person?.name || "Futbolcu").trim();
    const key = cleanName.toLowerCase();
    const matched = LIKENESS_DB[key] || LIKENESS_FOLDED[foldAvatarKey(cleanName)];
    if (matched) {
      const [sKey, hStyle, hColKey, bStyle, special] = matched;
      return {
        skin: SKIN[sKey] || SKIN.fair,
        hairStyle: hStyle,
        hairColor: HAIR[hColKey] || HAIR.darkBrown,
        beardStyle: bStyle,
        special,
        seed: hashNameOnly(cleanName)
      };
    }

    const seed = hashNameOnly(cleanName);
    const age = person?.age || 25;
    const isStaff = !!person?.isStaff;

    // İsim karakteristiğine göre gerçekçi, doğal ve %100 sabit görünüm
    const isTrStyle = /[ğüşıöçĞÜŞİÖÇ]/.test(cleanName);
    const isNordicStyle = /[øåæØÅÆ]/.test(cleanName);
    const skinKey = isTrStyle
      ? ["fair", "olive", "fair", "pale"][seed % 4]
      : isNordicStyle
        ? ["pale", "fair", "pale", "fair"][seed % 4]
        : SKIN_KEYS[seed % SKIN_KEYS.length];

    let hairStyle;
    if (isStaff) {
      const staffStyles = ["side_part", "silver_coach", "buzz", "bald", "side_part"];
      hairStyle = staffStyles[(seed >> 3) % staffStyles.length];
    } else if (skinKey === "dark" || skinKey === "brown") {
      const darkStyles = ["fade", "buzz", "afro", "braids", "fade", "mohawk"];
      hairStyle = darkStyles[(seed >> 3) % darkStyles.length];
    } else if (skinKey === "pale") {
      const paleStyles = ["side_part", "fade", "curtain", "buzz", "headband_long", "side_part"];
      hairStyle = paleStyles[(seed >> 3) % paleStyles.length];
    } else {
      const midStyles = ["fade", "side_part", "curtain", "buzz", "curls_long", "fade"];
      hairStyle = midStyles[(seed >> 3) % midStyles.length];
    }

    let hairKeys;
    if (age >= 47) {
      hairKeys = ["silver", "grey", "darkBrown"];
    } else if (skinKey === "dark" || skinKey === "brown") {
      hairKeys = ["black", "black", "darkBrown", "black"];
    } else if (skinKey === "pale") {
      hairKeys = isNordicStyle
        ? ["blonde", "brown", "blonde", "darkBrown"]
        : ["brown", "darkBrown", "blonde", "chestnut", "auburn"];
    } else if (skinKey === "tan" || skinKey === "olive") {
      hairKeys = ["black", "darkBrown", "darkBrown", "brown"];
    } else {
      hairKeys = ["darkBrown", "brown", "black", "chestnut", "blonde"];
    }
    const hairColor = HAIR[hairKeys[(seed >> 6) % hairKeys.length]];

    const beards = age <= 19
      ? ["none"]
      : age <= 21
        ? ["none", "none", "stubble"]
        : ["none", "stubble", "full", "goatee", "stubble"];
    const beardStyle = beards[(seed >> 9) % beards.length];

    return {
      skin: SKIN[skinKey],
      hairStyle,
      hairColor,
      beardStyle,
      special: null,
      seed
    };
  }

  let uidCounter = 0;
  const AVATAR_SVG_CACHE = new Map();
  const AVATAR_CACHE_LIMIT = 600;

  function renderPlayerAvatar(person, club, size = 52) {
    const cleanName = String(person?.name || "Futbolcu").trim();
    const age = person?.age || 25;
    const morale = person?.morale ?? 78;
    const moraleBand = morale >= 75 ? 2 : morale >= 50 ? 1 : 0;
    const primary = club?.primary || "#d4a017";
    const secondary = club?.secondary || "#0f5132";
    const isSuit = !!person?.isStaff;
    const cacheKey = `${cleanName}|${age}|${moraleBand}|${primary}|${secondary}|${size}|${isSuit ? 1 : 0}`;
    const clipId = `av_${hashNameOnly(cleanName)}_${size}_${(++uidCounter) % 9999}`;

    let tpl = AVATAR_SVG_CACHE.get(cacheKey);
    if (!tpl) {
      const prof = resolveTraitProfile(person);
      const browTilt = morale < 50 ? 1.8 : morale >= 80 ? -1.2 : 0;
      const hairParts = renderHairFrontAndBack(prof.hairStyle, prof.hairColor);
      const browColor = prof.hairColor === HAIR.platinum ? "#6b4f26" : prof.hairColor;

      const outfit = isSuit
        ? `
          <path d="M12 79C14 63 25 58 40 58C55 58 66 63 68 79H12Z" fill="#151f2e"/>
          <path d="M28 58L40 75L52 58" fill="#0f172a"/>
          <polygon points="34,58 40,74 46,58" fill="#f8fafc"/>
          <polygon points="38.4,60 41.6,60 42.6,74 37.4,74" fill="${primary}"/>
        `
        : `
          <path d="M12 79C14 63 25 58 40 58C55 58 66 63 68 79H12Z" fill="${primary}"/>
          <path d="M25 59.5H31.5V79H25V59.5ZM48.5 59.5H55V79H48.5V59.5Z" fill="${secondary}" fill-opacity="0.9"/>
          <path d="M30.5 58L40 65.5L49.5 58" stroke="#ffffff" stroke-width="2.2" fill="none"/>
        `;

      const specialSVG = prof.special === "mask"
        ? `<!-- Osimhen Koruyucu Karbon Maske -->
           <path d="M23 32.5C27 29.5 34 29.5 40 31.5C46 29.5 53 29.5 57 32.5L56 42.5C51 44 45 43.5 42 41.5H38C35 43.5 29 44 24 42.5L23 32.5Z" fill="#141619" fill-opacity="0.92" stroke="#3f3f46" stroke-width="0.9"/>
           <ellipse cx="32.5" cy="36.5" rx="4.4" ry="3.3" fill="${prof.skin[0]}"/>
           <ellipse cx="47.5" cy="36.5" rx="4.4" ry="3.3" fill="${prof.skin[0]}"/>`
        : prof.special === "tattoo_neck"
          ? `<path d="M35 54Q37 56 36 58" stroke="#1e293b" stroke-opacity="0.45" stroke-width="1.6" fill="none"/>`
          : "";

      tpl = `
        <svg width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="bg___AVCID__" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#1e2d42"/>
              <stop offset="100%" stop-color="#0b121c"/>
            </radialGradient>
            <clipPath id="__AVCID__">
              <circle cx="40" cy="40" r="37"/>
            </clipPath>
          </defs>
          <circle cx="40" cy="40" r="38" fill="url(#bg___AVCID__)" stroke="rgba(255,255,255,0.16)" stroke-width="1.8"/>
          <g clip-path="url(#__AVCID__)">
            ${hairParts.back}
            ${outfit}
            <!-- Boyun ve Çene Gölgesi -->
            <rect x="33.5" y="50" width="13" height="11" rx="4.5" fill="${prof.skin[1]}"/>
            ${prof.special === "tattoo_neck" ? specialSVG : ""}
            <!-- Kulaklar -->
            <ellipse cx="21" cy="39" rx="3.8" ry="4.8" fill="${prof.skin[1]}"/>
            <ellipse cx="59" cy="39" rx="3.8" ry="4.8" fill="${prof.skin[1]}"/>
            <!-- Yüz / Kafa Anatomisi -->
            <path d="M22 33C22 21.5 29.5 16.5 40 16.5C50.5 16.5 58 21.5 58 33V40C58 50.5 50.5 57.5 40 57.5C29.5 57.5 22 50.5 22 40V33Z" fill="${prof.skin[0]}"/>
            <!-- Elmacık & Alın Işığı -->
            <ellipse cx="40" cy="25" rx="10" ry="4" fill="#ffffff" fill-opacity="0.09"/>
            <ellipse cx="28.5" cy="42.5" rx="3.5" ry="2" fill="#e11d48" fill-opacity="0.11"/>
            <ellipse cx="51.5" cy="42.5" rx="3.5" ry="2" fill="#e11d48" fill-opacity="0.11"/>
            ${prof.special === "mask" ? specialSVG : ""}
            <!-- Gözler -->
            <ellipse cx="32.8" cy="36.5" rx="3.3" ry="3.1" fill="#ffffff"/>
            <ellipse cx="47.2" cy="36.5" rx="3.3" ry="3.1" fill="#ffffff"/>
            <circle cx="33.2" cy="36.7" r="1.85" fill="#111827"/>
            <circle cx="47.6" cy="36.7" r="1.85" fill="#111827"/>
            <circle cx="33.9" cy="35.9" r="0.7" fill="#ffffff"/>
            <circle cx="48.3" cy="35.9" r="0.7" fill="#ffffff"/>
            <!-- Kaşlar -->
            <path d="M28 ${31.5 + browTilt}Q32.8 29.3 37 ${31.4 - browTilt}" stroke="${browColor}" stroke-width="2.3" stroke-linecap="round"/>
            <path d="M43 ${31.4 - browTilt}Q47.2 29.3 52 ${31.5 + browTilt}" stroke="${browColor}" stroke-width="2.3" stroke-linecap="round"/>
            <!-- Burun -->
            <path d="M40 36.2V42.4L42.3 43.2" stroke="${prof.skin[1]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Sakal & Ağız -->
            ${renderBeardSVG(prof.beardStyle, prof.hairColor)}
            ${renderMouth(morale, prof.skin[2])}
            <!-- Ön Saç -->
            ${hairParts.front}
          </g>
        </svg>
      `;
      if (AVATAR_SVG_CACHE.size >= AVATAR_CACHE_LIMIT) {
        const oldestKey = AVATAR_SVG_CACHE.keys().next().value;
        if (oldestKey) AVATAR_SVG_CACHE.delete(oldestKey);
      }
      AVATAR_SVG_CACHE.set(cacheKey, tpl);
    }

    return tpl.replace(/__AVCID__/g, clipId);
  }

  /* Kulüp Genel Sekreteri Yağız Arda Mazlum Sabit Portresi */
  function renderAdvisorAvatar(size = 64) {
    const cid = `adv_${size}_${(++uidCounter) % 9999}`;
    const bgId = `advbg_${size}_${uidCounter % 9999}`;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="${bgId}" cx="50%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#1c5c39"/>
            <stop offset="100%" stop-color="#091f14"/>
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="38" fill="url(#${bgId})" stroke="#f4c430" stroke-width="2.2"/>
        <clipPath id="${cid}"><circle cx="40" cy="40" r="36.8"/></clipPath>
        <g clip-path="url(#${cid})">
          <!-- Takım Elbise & Altın Yaka Rozeti -->
          <path d="M11 80C13 63 24 57.5 40 57.5C56 57.5 67 63 69 80H11Z" fill="#0d2218"/>
          <path d="M24 60L34 78H21L17 65Z" fill="#133324"/>
          <path d="M56 60L46 78H59L63 65Z" fill="#133324"/>
          <polygon points="33,57.5 40,75 47,57.5" fill="#f8fafc"/>
          <polygon points="38.2,59.5 41.8,59.5 43,75.5 37,75.5" fill="#d4a017"/>
          <polygon points="37.6,58 42.4,58 41.2,62 38.8,62" fill="#f4c430"/>
          <circle cx="51" cy="68" r="2.1" fill="#f4c430"/>
          <!-- Boyun & Kulaklar -->
          <rect x="34" y="49.5" width="12" height="10" rx="4" fill="#d89d6d"/>
          <ellipse cx="21.5" cy="39" rx="3.5" ry="4.5" fill="#d89d6d"/>
          <ellipse cx="58.5" cy="39" rx="3.5" ry="4.5" fill="#d89d6d"/>
          <!-- Yüz Hatları -->
          <path d="M22.5 32.5C22.5 21 29.8 16.2 40 16.2C50.2 16.2 57.5 21 57.5 32.5V40C57.5 50.2 50.2 56.8 40 56.8C29.8 56.8 22.5 50.2 22.5 40V32.5Z" fill="#f3c59b"/>
          <path d="M23.2 41.5C24.5 50.5 31 56.5 40 56.5C49 56.5 55.5 50.5 56.8 41.5C54 47.5 47.8 51.8 40 51.8C32.2 51.8 26 47.5 23.2 41.5Z" fill="#1f2937" opacity="0.28"/>
          <!-- Bakımlı Modern Kısa Sakal -->
          <path d="M24.2 41.5C25.2 49.8 31.4 56 40 56C48.6 56 54.8 49.8 55.8 41.5L53.8 42.2C52.6 48.2 47.2 52.8 40 52.8C32.8 52.8 27.4 48.2 26.2 42.2L24.2 41.5Z" fill="#1b222c"/>
          <path d="M33.2 45.2C36.4 43.7 43.6 43.7 46.8 45.2" stroke="#1b222c" stroke-width="2.3" stroke-linecap="round"/>
          <!-- Gözler & Keskin Kaşlar -->
          <ellipse cx="32.4" cy="36.2" rx="2.1" ry="2.2" fill="#0f172a"/>
          <ellipse cx="47.6" cy="36.2" rx="2.1" ry="2.2" fill="#0f172a"/>
          <circle cx="33" cy="35.5" r="0.65" fill="#ffffff"/>
          <circle cx="48.2" cy="35.5" r="0.65" fill="#ffffff"/>
          <path d="M27.8 31.2Q32.5 29.2 36.8 30.8" stroke="#1b222c" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M43.2 30.8Q47.5 29.2 52.2 31.2" stroke="#1b222c" stroke-width="2.3" stroke-linecap="round"/>
          <!-- Burun & Güven Veren Gülümseme -->
          <path d="M40 36V42L42.1 42.8" stroke="#c48653" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M35 48.2Q40 51.3 45 48.2" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Modern Şekilli Koyu Saç -->
          <path d="M21 34C20.5 20.5 28.5 13 40.5 13C51.8 13 59.5 19.5 58.8 34C56.2 27.5 51.8 22.8 43 22.4C34.2 22 27.5 24.5 21 34Z" fill="#151b24"/>
          <path d="M29 19.5C34.5 16.5 43.5 16.2 50 19.2" stroke="#334155" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
        </g>
      </svg>
    `;
  }

  return {
    renderPlayerAvatar,
    renderAdvisorAvatar,
    resolveTraitProfile,
    getLikenessCount: () => Object.keys(LIKENESS_DB).length
  };
})();
