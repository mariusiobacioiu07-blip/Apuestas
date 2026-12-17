// Catálogo local de presentación. No se usa para vincular partidos ni para pronósticos.
// Miniaturas de ESPN Soccer y github.com/luukhopman/football-logos (temporada 2026/27).
// Cada fila corresponde a una celda de 64 px de escudos.webp, de izquierda a derecha.
function crearEscudos29(club,norm,pais){
 const datos=[["SP1 ESP","Alavés"],["SP1 ESP","Athletic Club","Athletic"],["SP1 UCL ESP","Atlético Madrid","Atlético"],["SP1 UCL ESP","Barcelona"],["SP1 UEL ESP","Celta Vigo"],["SP1 ESP","Deportivo","Deportivo La Coruña","La Coruna"],["SP1 ESP","Elche"],["SP1 ESP","Espanyol"],["SP1 UECL ESP","Getafe"],["SP1 ESP","Levante"],["SP1 ESP","Málaga"],["SP1 ESP","Osasuna"],["SP1 ESP","Racing Santander","Racing"],["SP1 ESP","Rayo Vallecano","Rayo"],["SP1 UCL ESP","Real Betis","Betis"],["SP1 UCL ESP","Real Madrid"],["SP1 UEL ESP","Real Sociedad"],["SP1 ESP","Sevilla"],["SP1 ESP","Valencia"],["SP1 UCL ESP","Villarreal"],["SP2 ESP","Albacete"],["SP2 ESP","Almería"],["SP2 ESP","Burgos"],["SP2 ESP","CD Sabadell"],["SP2 ESP","Castellón"],["SP2 ESP","Ceuta"],["SP2 ESP","Cádiz"],["SP2 ESP","Córdoba"],["SP2 ESP","Eibar"],["SP2 ESP","Eldense"],["SP2 ESP","FC Andorra"],["SP2 ESP","Girona"],["SP2 ESP","Granada"],["SP2 ESP","Las Palmas"],["SP2 ESP","Leganés"],["SP2 ESP","Mallorca"],["SP2","RC Celta Fortuna","Celta Fortuna"],["SP2 ESP","Real Oviedo"],["SP2","Real Sociedad II"],["SP2 ESP","Real Valladolid","Valladolid"],["SP2 ESP","Sporting Gijón","Gijón"],["SP2 ESP","Tenerife"],["E0 UEL ENG","AFC Bournemouth","Bournemouth"],["E0 UCL ENG","Arsenal"],["E0 UCL ENG","Aston Villa"],["E0 ENG","Brentford"],["E0 UECL ENG","Brighton & Hove Albion","Brighton"],["E0 ENG","Chelsea"],["E0 ENG","Coventry City","Coventry"],["E0 UEL ENG","Crystal Palace","C Palace"],["E0 ENG","Everton"],["E0 ENG","Fulham"],["E0 ENG","Hull City","Hull"],["E0 ENG","Ipswich Town","Ipswich"],["E0 ENG","Leeds United","Leeds"],["E0 UCL ENG","Liverpool"],["E0 UCL ENG","Manchester City","Man City"],["E0 UCL ENG","Manchester United","Man Utd"],["E0 ENG","Newcastle United","Newcastle"],["E0 ENG","Nottingham Forest","Nottm Forest"],["E0 UEL ENG","Sunderland"],["E0 ENG","Tottenham Hotspur","Spurs"],["E1 ENG","Birmingham City","Birmingham"],["E1 ENG","Blackburn Rovers","Blackburn"],["E1 ENG","Bolton Wanderers","Bolton"],["E1 ENG","Bristol City"],["E1 ENG","Burnley"],["E1 ENG","Cardiff City","Cardiff"],["E1 ENG","Charlton Athletic","Charlton"],["E1 ENG","Derby County","Derby"],["E1 ENG","Lincoln City"],["E1 ENG","Middlesbrough","Boro"],["E1 ENG","Millwall"],["E1 ENG","Norwich City"],["E1 ENG","Portsmouth"],["E1 ENG","Preston North End","Preston"],["E1 ENG","Queens Park Rangers","QPR"],["E1 ENG","Sheffield United","Sheffield Utd"],["E1 ENG","Southampton"],["E1 ENG","Stoke City","Stoke"],["E1 ENG","Swansea City","Swansea"],["E1 ENG","Watford"],["E1 ENG","West Bromwich Albion","West Brom"],["E1 ENG","West Ham United","West Ham"],["E1 ENG","Wolverhampton Wanderers","Wolves"],["E1 ENG","Wrexham"],["E2 ENG","AFC Wimbledon","Wimbledon"],["E2 ENG","Barnsley"],["E2 ENG","Blackpool"],["E2 ENG","Bradford City","Bradford"],["E2 ENG","Bromley"],["E2 ENG","Burton Albion"],["E2 ENG","Cambridge United","Cambridge"],["E2 ENG","Doncaster Rovers","Doncaster"],["E2 ENG","Huddersfield Town","Huddersfield"],["E2 ENG","Leicester City","Leicester"],["E2 ENG","Leyton Orient"],["E2 ENG","Luton Town","Luton"],["E2 ENG","Mansfield Town","Mansfield"],["E2 ENG","Milton Keynes Dons","MK Dons"],["E2 ENG","Notts County"],["E2 ENG","Oxford United","Oxford Utd"],["E2 ENG","Peterborough United","Peterborough"],["E2 ENG","Plymouth Argyle","Plymouth"],["E2 ENG","Reading"],["E2 ENG","Sheffield Wednesday","Sheffield Wed"],["E2 ENG","Stevenage"],["E2 ENG","Stockport County","Stockport"],["E2 ENG","Wigan Athletic","Wigan"],["E2 ENG","Wycombe Wanderers","Wycombe"],["E3 ENG","Accrington Stanley","Accrington"],["E3 ENG","Barnet"],["E3 ENG","Bristol Rovers"],["E3 ENG","Cheltenham Town","Cheltenham"],["E3 ENG","Chesterfield"],["E3 ENG","Colchester United","Colchester"],["E3 ENG","Crawley Town","Crawley"],["E3 ENG","Crewe Alexandra","Crewe","Crewe"],["E3 ENG","Exeter City","Exeter"],["E3 ENG","Fleetwood Town"],["E3 ENG","Gillingham"],["E3 ENG","Grimsby Town","Grimsby"],["E3 ENG","Newport County","Newport"],["E3 ENG","Northampton Town","Northampton"],["E3 ENG","Oldham Athletic","Oldham"],["E3 ENG","Port Vale"],["E3 ENG","Rochdale"],["E3 ENG","Rotherham United","Rotherham"],["E3 ENG","Salford City","Salford"],["E3 ENG","Shrewsbury Town","Shrewsbury"],["E3 ENG","Swindon Town","Swindon"],["E3 ENG","Tranmere Rovers","Tranmere"],["E3 ENG","Walsall"],["E3 ENG","York City"],["EC ENG","AFC Fylde"],["EC ENG","Aldershot Town","Aldershot"],["EC ENG","Altrincham"],["EC ENG","Barrow"],["EC ENG","Boreham Wood"],["EC ENG","Carlisle United","Carlisle"],["EC ENG","Eastleigh"],["EC ENG","FC Halifax Town","Halifax"],["EC ENG","Forest Green Rovers","Forest Green"],["EC","Gateshead"],["EC ENG","Harrogate Town","Harrogate"],["EC","Hartlepool United","Hartlepool"],["EC ENG","Scunthorpe United","Scunthorpe"],["EC","Solihull Moors","Solihull"],["EC","Southend United","Southend Utd"],["EC ENG","Sutton United","Sutton Utd"],["EC ENG","Wealdstone"],["EC","Woking"],["EC ENG","Yeovil Town","Yeovil"],["I1 UEL ITA","AC Milan","Milan","Milan"],["I1 UCL ITA","AS Roma","Roma"],["I1 UECL ITA","Atalanta"],["I1 ITA","Bologna"],["I1 ITA","Cagliari"],["I1 UCL ITA","Como"],["I1 ITA","Fiorentina"],["I1 ITA","Frosinone"],["I1 ITA","Genoa"],["I1 UCL ITA","Internazionale","Inter Milan","Inter","Inter Milan","FC Internazionale Milano"],["I1 UEL ITA","Juventus"],["I1 ITA","Lazio"],["I1 ITA","Lecce"],["I1 ITA","Monza"],["I1 UCL ITA","Napoli"],["I1 ITA","Parma"],["I1 ITA","Sassuolo"],["I1 ITA","Torino"],["I1 ITA","Udinese","Udinese"],["I1 ITA","Venezia"],["I2 ITA","Arezzo"],["I2 ITA","Ascoli"],["I2 ITA","Benevento"],["I2 ITA","Carrarese"],["I2 ITA","Catanzaro"],["I2 ITA","Cesena"],["I2 ITA","Cremonese"],["I2 ITA","Empoli"],["I2 ITA","Hellas Verona","Verona"],["I2 ITA","Juve Stabia"],["I2 ITA","Mantova"],["I2 ITA","Modena"],["I2 ITA","Padova"],["I2 ITA","Palermo"],["I2 ITA","Pisa"],["I2 ITA","Sampdoria"],["I2 ITA","Sudtirol"],["I2 ITA","US Avellino","Avellino"],["I2 ITA","Vicenza"],["I2 ITA","Virtus Entella"],["D1 GER","1. FC Union Berlin","Union Berlin"],["D1 UEL GER","Bayer Leverkusen","Leverkusen"],["D1 UCL GER","Bayern Munich","Bayern","FC Bayern München"],["D1 UCL GER","Borussia Dortmund","Dortmund"],["D1 GER","Borussia Mönchengladbach","Gladbach"],["D1 GER","Eintracht Frankfurt","Frankfurt"],["D1 GER","FC Augsburg","Augsburg"],["D1 GER","FC Cologne","Cologne","FC Köln","Koln","1. FC Köln"],["D1 GER","Hamburg SV","Hamburg","Hamburger SV"],["D1 GER","Mainz","1. FSV Mainz 05","Mainz 05"],["D1 UCL GER","RB Leipzig"],["D1 UECL GER","SC Freiburg","Freiburg"],["D1 GER","SC Paderborn 07","Paderborn"],["D1 GER","SV Elversberg","Elversberg"],["D1 GER","Schalke 04","Schalke"],["D1 UEL GER","TSG Hoffenheim","Hoffenheim"],["D1 UCL GER","VfB Stuttgart","Stuttgart"],["D1 GER","Werder Bremen","Bremen"],["D2 GER","1. FC Heidenheim 1846","Heidenheim"],["D2 GER","1. FC Magdeburg","Magdeburg"],["D2 GER","1. FC Nürnberg"],["D2 GER","Arminia Bielefeld","Bielefeld"],["D2 GER","Dynamo Dresden","D Dresden"],["D2 GER","Energie Cottbus","Cottbus"],["D2 GER","Hannover 96","Hannover"],["D2 GER","Hertha Berlin","Hertha"],["D2 GER","Holstein Kiel"],["D2 GER","Kaiserslautern"],["D2 GER","Karlsruher SC","Karlsruher"],["D2 GER","SV Darmstadt 98","Darmstadt"],["D2 GER","SpVgg Greuther Fürth","Greuther Furth"],["D2 GER","St. Pauli"],["D2 GER","TSV Eintracht Braunschweig","E Braunschweig"],["D2 GER","VfL Bochum","Bochum"],["D2 GER","VfL Osnabruck","Osnabruck"],["D2 GER","VfL Wolfsburg","Wolfsburg"],["F1 FRA","AJ Auxerre","Auxerre"],["F1 UECL FRA","AS Monaco","Monaco"],["F1 FRA","Angers"],["F1 FRA","Brest"],["F1 FRA","Le Havre AC","Le Havre"],["F1 FRA","Le Mans"],["F1 UCL FRA","Lens"],["F1 UCL FRA","Lille"],["F1 FRA","Lorient"],["F1 UEL FRA UCL","Lyon"],["F1 UEL FRA","Marseille"],["F1 FRA","Nice"],["F1 FRA","Paris FC"],["F1 UCL FRA","Paris Saint-Germain","PSG","Paris SG"],["F1 UEL FRA","Stade Rennais","Rennes","Stade Rennais FC"],["F1 FRA","Strasbourg"],["F1 FRA","Toulouse"],["F1 FRA","Troyes"],["F2 FRA","AS Nancy Lorraine","Nancy"],["F2 FRA","Annecy"],["F2 FRA","Boulogne"],["F2 FRA","Clermont Foot"],["F2 FRA","Dijon FCO"],["F2 FRA","Dunkerque"],["F2 FRA","Grenoble"],["F2 FRA","Guingamp"],["F2 FRA","Metz"],["F2 FRA","Montpellier"],["F2 FRA","Nantes"],["F2 FRA","Pau"],["F2 FRA","Red Star FC 93","Red Star FC "],["F2 FRA","Rodez Aveyron"],["F2 FRA","Saint-Étienne","St. Étienne"],["F2 FRA","Sochaux"],["F2 FRA","Stade Laval"],["F2 FRA","Stade de Reims","Reims"],["N1","ADO Den Haag"],["N1 UEL","AZ Alkmaar"],["N1 UECL","Ajax Amsterdam","Ajax"],["N1","Excelsior"],["N1","FC Groningen"],["N1 UECL UEL","FC Twente"],["N1","FC Utrecht"],["N1 UCL","Feyenoord Rotterdam","Feyenoord"],["N1","Fortuna Sittard","Fortuna"],["N1","Go Ahead Eagles"],["N1","Heerenveen"],["N1 UEL UCL","NEC Nijmegen","NEC"],["N1","PEC Zwolle"],["N1 UCL","PSV Eindhoven","PSV"],["N1","SC Cambuur","Cambuur"],["N1","Sparta Rotterdam","Sparta"],["N1","Telstar"],["N1","Willem II"],["P1","Académico de Viseu","Académico"],["P1","Alverca"],["P1","Arouca"],["P1 UEL","Benfica"],["P1 UECL","Braga"],["P1","C.D. Nacional","Nacional"],["P1","Casa Pia"],["P1","Estoril"],["P1","Estrela"],["P1","FC Famalicao"],["P1 UCL","FC Porto"],["P1","Gil Vicente"],["P1","Maritimo"],["P1","Moreirense"],["P1","Rio Ave"],["P1","Santa Clara"],["P1 UCL","Sporting CP","Sporting"],["P1","Vitória de Guimaraes","Vitória "],["B1 UEL","Anderlecht"],["B1","Antwerp"],["B1","Cercle Brugge KSV","Cercle Brugge"],["B1 UCL","Club Brugge"],["B1 UECL","KAA Gent"],["B1","KV Kortrijk"],["B1","KV Mechelen"],["B1","KVC Westerlo","Westerlo"],["B1","Lommel SK"],["B1","OH Leuven","Oud-Heverlee Leuven"],["B1","RAAL La Louvière","La Louvière"],["B1","Racing Genk","Genk"],["B1","Royal Charleroi SC","Royal Charleroi"],["B1 UECL UEL","Sint-Truidense","Sint-Truidense VV","St Truiden","STVV"],["B1","Standard Liege"],["B1 UEL UCL","Union St.-Gilloise","Union SG"],["B1","Waasland-Beveren"],["B1","Zulte-Waregem"],["T1","Alanyaspor"],["T1","Amed SFK"],["T1 UEL","Besiktas"],["T1","Caykur Rizespor"],["T1","Erzurum BB","Erzurum"],["T1","Eyupspor"],["T1 UCL","Fenerbahce"],["T1 UCL","Galatasaray"],["T1","Gaziantep FK","Gaziantep"],["T1","Genclerbirligi","Genclerbirli"],["T1","Goztepe"],["T1 UECL","Istanbul Basaksehir","Istanbul BB"],["T1","Kasimpasa"],["T1","Kocaelispor"],["T1","Konyaspor"],["T1","Samsunspor"],["T1 UECL UEL","Trabzonspor"],["T1","Çorum FK"],["G1 UCL","AEK Athens"],["G1","Aris"],["G1","Asteras Tripoli","Asteras Trip"],["G1","Atromitos"],["G1","Iraklis"],["G1","Kalamata"],["G1","Kifisia"],["G1","Levadiakos"],["G1 UEL","OFI Crete"],["G1 UEL UCL","Olympiacos"],["G1 UECL UEL","PAOK"],["G1 UECL","Panathinaikos"],["G1","Panetolikos"],["G1","Volos NFC","Volos"],["SC0","Aberdeen"],["SC0 UEL UCL","Celtic"],["SC0","Dundee"],["SC0","Dundee United","Dundee Utd"],["SC0","Falkirk"],["SC0 UECL UCL UEL","Heart of Midlothian","Hearts"],["SC0 UECL","Hibernian"],["SC0","Kilmarnock"],["SC0 UECL","Motherwell"],["SC0 UECL UEL","Rangers"],["SC0","St Johnstone"],["SC0","St Mirren"],["SC1","Arbroath"],["SC1","Ayr United","Ayr"],["SC1","Dunfermline Athletic","Dunfermline"],["SC1","Greenock Morton","Morton"],["SC1","Inverness Caledonian Thistle","Inverness CT"],["SC1","Livingston"],["SC1","Partick Thistle","Partick"],["SC1","Queen's Park"],["SC1","Raith Rovers","Raith"],["SC1","Stenhousemuir","Stenhousem'r"],["UCL NOR","Bodo/Glimt"],["UCL AUT","LASK Linz"],["UCL","Sabah FK","Sabah"],["UCL","Shakhtar Donetsk","Shakhtar"],["UCL","Slavia Prague"],["UCL","Slovan Bratislava","S Bratislava"],["UCL NOR","Viking FK"],["UEL UCL","Ararat-Armenia"],["UEL UCL","Dinamo Zagreb"],["UEL","Ferencvaros"],["UEL UCL","Hapoel Be'er"],["UEL","Jagiellonia Bialystok","Jagiellonia "],["UEL UCL","Lech Poznan"],["UEL UCL","Levski Sofia"],["UEL NOR","Lillestrom"],["UEL UCL","NK Celje"],["UEL UCL","Omonia Nicosia","Omonia"],["UEL AUT","RB Salzburg"],["UEL AUT UCL","SK Sturm Graz","Sturm Graz"],["UEL UCL","Sparta Prague","Sparta"],["UEL","Torreense"],["UEL","Viktoria Plzen"],["UECL DNK UCL UEL","AGF"],["UECL UCL","Borac Banja Luka","Borac"],["UECL UEL","CSKA Sofia"],["UECL UCL UEL","Egnatia"],["UECL DNK","F.C. København","København","FC Copenhagen","Copenhagen"],["UECL SWZ","FC Lugano"],["UECL DNK UEL","FC Midtjylland","Midtjylland"],["UECL DNK","FC Nordsjælland","Nordsjælland"],["UECL SWZ UCL UEL","FC Thun"],["UECL UEL","Hajduk Split"],["UECL UCL UEL","Iberia 1999"],["UECL UCL","Inter D'Escaldes"],["UECL","Jablonec"],["UECL UCL UEL","Kairat Almaty"],["UECL UCL UEL","Kauno Zalgiris"],["UECL UCL UEL","KuPS Kuopio"],["UECL UCL UEL","Lincoln Red Imps","Red Imps"],["UECL SWE UCL UEL","Mjällby AIF","Mjällby"],["UECL UEL","Pafos"],["UECL UCL UEL","Red Star Belgrade","Red Star"],["UECL UCL","Riga FC"],["UECL NOR","SK Brann"],["UECL ROU UCL UEL","Universitatea Craiova","Craiova","Universitatea Craiova 1948 Club Sportiv","CS Universitatea Craiova"],["DNK","AC Horsens"],["DNK","Brøndby IF","Brøndby"],["DNK","Lyngby Boldklub","Lyngby"],["DNK","Odense Boldklub","Odense"],["DNK","Randers FC","Randers"],["DNK","Silkeborg IF","Silkeborg"],["DNK","Sønderjyske Fodbold","Sønderjyske"],["DNK","Viborg FF","Viborg"],["NOR","Aalesund"],["NOR","Fredrikstad"],["NOR","Hamarkameratene"],["NOR","IK Start"],["NOR","KFUM Oslo","KFUM"],["NOR","Kristiansund BK","Kristiansund"],["NOR","Molde"],["NOR","Rosenborg"],["NOR","Sandefjord"],["NOR","Sarpsborg FK"],["NOR UECL UEL","Tromso"],["NOR","Vålerenga","Valerenga"],["SWE","AIK"],["SWE","BK Häcken"],["SWE","Degerfors IF","Degerfors"],["SWE","Djurgården"],["SWE UECL","GAIS"],["SWE","Halmstads BK","Halmstads"],["SWE UECL UEL","Hammarby IF","Hammarby"],["SWE","IF Brommapojkarna","Brommapojkar"],["SWE","IF Elfsborg","Elfsborg"],["SWE UECL","IFK Göteborg","Göteborg"],["SWE","IK Sirius","Sirius"],["SWE","Kalmar FF"],["SWE","Malmö FF","Malmö"],["SWE","Västerås SK","Västerås"],["SWE","Örgryte IS","Örgryte"],["AUT","Austria Lustenau"],["AUT UECL","Austria Vienna","Vienna"],["AUT","Grazer AK","Grazer"],["AUT UECL","Rapid Vienna"],["AUT","SC Rheindorf Altach","SC Rheindorf"],["AUT","SV Josko Ried"],["AUT","TSV Hartberg"],["AUT","WSG Swarovski Tirol","Swarovski Tirol"],["AUT","Wolfsberger"],["SWZ","FC Basel"],["SWZ","FC Luzern","Luzern"],["SWZ UECL","FC Sion","FC Sion "],["SWZ","FC Zürich"],["SWZ","Grasshoppers"],["SWZ","Lausanne Sports"],["SWZ","Servette"],["SWZ UECL UEL","St. Gallen"],["SWZ","Winterthur"],["SWZ","Young Boys"],["ROU UECL","CFR Cluj-Napoca","CFR Cluj"],["ROU","Dinamo Bucuresti","D Bucuresti"],["ROU UECL","FCSB"],["ROU","Otelul Galati"],["ROU","Rapid Bucuresti","R Bucuresti"],["RUS","Akhmat Grozny"],["RUS","Akron Tolyatti"],["RUS","CSKA Moscow"],["RUS","Dinamo Moscow"],["RUS","Dynamo Makhachkala","D Makhachkala"],["RUS","FC Baltika Kaliningrad","Baltika"],["RUS","Fakel Voronezh","Voronezh"],["RUS","Gazovik Orenburg","Orenburg"],["RUS","Krasnodar"],["RUS","Krylia Sovetov","Krylia"],["RUS","Lokomotiv Moscow","Lokomotiv"],["RUS","Rodina Moscow","Rodina"],["RUS","Rostov"],["RUS","Rubin Kazan"," Rubin Kazan"],["RUS","Spartak Moscow","Spartak"],["RUS","Zenit St Petersburg","Zenit"],["MEX","América"],["MEX","Atlante"],["MEX","Atlas"],["MEX","Atlético de San Luis","Atl. San Luis"],["MEX","Cruz Azul"],["MEX","FC Juárez","Juárez"],["MEX","Guadalajara"],["MEX","León"],["MEX","Monterrey"],["MEX","Necaxa"],["MEX","Pachuca"],["MEX","Puebla"],["MEX","Pumas UNAM","UNAM"],["MEX","Querétaro","Queretaro"],["MEX","Santos"],["MEX","Tigres UANL","Tigres"],["MEX","Tijuana"],["MEX","Toluca"],["ARG","Aldosivi"],["ARG","Argentinos Juniors","Argentinos "],["ARG","Atlético Tucumán","Atl Tucumán"],["ARG","Banfield"],["ARG","Barracas Central","Barracas"],["ARG","Belgrano (Córdoba)","Belgrano "],["ARG","Boca Juniors","Boca "],["ARG","Central Córdoba (Santiago del Estero)","C. Córdoba (SE)"],["ARG","Defensa y Justicia","Def. y Jus."],["ARG","Deportivo Riestra","Riestra"],["ARG","Estudiantes de La Plata","Estudiantes"],["ARG","Estudiantes de Río Cuarto","Estudiantes RC"],["ARG","Gimnasia (Mendoza)","Gimnasia (M)"],["ARG","Gimnasia La Plata","Gimnasia LP"],["ARG","Huracán","Huracán "],["ARG","Independiente"],["ARG","Independiente Rivadavia","Ind. Rivadavia"],["ARG","Instituto (Córdoba)","Instituto"],["ARG","Lanús","Lanús "],["ARG","Newell's Old Boys","Newell's"],["ARG","Platense"],["ARG","Racing Club","Racing "],["ARG","River Plate"],["ARG","Rosario Central"],["ARG","San Lorenzo","San Lorenzo "],["ARG","Sarmiento (Junín)","Sarmiento (J)"],["ARG","Talleres (Córdoba)","Talleres "],["ARG","Tigre"],["ARG","Unión (Santa Fe)","Unión (SF)"],["ARG","Vélez Sarsfield","Vélez "],["USA","Atlanta United FC","Atlanta"],["USA","Austin FC","Austin"],["USA","CF Montréal"],["USA","Charlotte FC","Charlotte"],["USA","Chicago Fire FC","Chicago"],["USA","Colorado Rapids","Colorado"],["USA","Columbus Crew","Columbus"],["USA","D.C. United"],["USA","FC Cincinnati","Cincinnati"],["USA","FC Dallas","Dallas"],["USA","Houston Dynamo FC","Houston"],["USA","Inter Miami CF","Miami"],["USA","LA Galaxy"],["USA","LAFC"],["USA","Minnesota United FC","Minnesota"],["USA","Nashville SC","Nashville"],["USA","New England Revolution","New England"],["USA","New York City FC","NYCFC"],["USA","Orlando City SC","Orlando"],["USA","Philadelphia Union","Philadelphia"],["USA","Portland Timbers","Portland"],["USA","Real Salt Lake","Salt Lake"],["USA","Red Bull New York","Red Bull NY"],["USA","San Diego FC","San Diego"],["USA","San Jose Earthquakes","San Jose"],["USA","Seattle Sounders FC","Seattle"],["USA","Sporting Kansas City","Kansas City"],["USA","St. Louis CITY SC","St. Louis"],["USA","Toronto FC","Toronto"],["USA","Vancouver Whitecaps","Vancouver"],["PER","ADT"],["PER","Alianza Atlético","Alianza Atl"],["PER","Alianza Lima"],["PER","Atlético Grau"],["PER","Cienciano del Cusco","Cienciano"],["PER","Comerciantes Unidos","Comer Unid"],["PER","Cusco FC","Cusco"],["PER","Deportivo Garcilaso","Garcilaso"],["PER","Deportivo Moquegua","Moquegua"],["PER","FC Cajamarca","Cajamarca"],["PER","Juan Pablo II"],["PER","Los Chankas"],["PER","Melgar"],["PER","Sport Boys"],["PER","Sport Huancayo","Huancayo"],["PER","Sporting Cristal"],["PER","UTC"],["PER","Universitario"],["BRA","Athletico-PR","Athletico Paranaense"],["BRA","Atlético-MG"],["BRA","Bahia"],["BRA","Botafogo"],["BRA","Chapecoense"],["BRA","Corinthians"],["BRA","Coritiba"],["BRA","Cruzeiro"],["BRA","Flamengo"],["BRA","Fluminense"],["BRA","Grêmio"],["BRA","Internacional"],["BRA","Mirassol"],["BRA","Palmeiras"],["BRA","Red Bull Bragantino","Bragantino"],["BRA","Remo"],["BRA","Santos"],["BRA","São Paulo"],["BRA","Vasco da Gama","Vasco"],["BRA","Vitória"],["COL","Alianza FC"],["COL","América de Cali","América Cali"],["COL","Atlético Bucaramanga","Bucaramanga"],["COL","Atlético Junior","Atl. Junior"],["COL","Atlético Nacional","Atl. Nacional"],["COL","Boyacá Chicó FC","Chicó FC"],["COL","Cúcuta Deportivo","Cúcuta"],["COL","Deportes Tolima","Tolima"],["COL","Deportivo Cali","Cali"],["COL","Deportivo Pasto","Pasto"],["COL","Deportivo Pereira","Pereira"],["COL","Fortaleza CEIF","Fortaleza"],["COL","Independiente Medellín","Ind. Medellín"],["COL","Independiente Santa Fe","Santa Fe"],["COL","Internacional de Bogotá","Inter Bogotá"],["COL","Jaguares de Córdoba","Jaguares"],["COL","Llaneros FC"],["COL","Millonarios"],["COL","Once Caldas"],["COL","Águilas Doradas"],["CHL","Audax Italiano"],["CHL","Cobresal"],["CHL","Colo Colo"],["CHL","Coquimbo Unido","Coquimbo"],["CHL","Deportes Concepcion","Concepcion"],["CHL","Deportes Limache","Limache"],["CHL","Everton CD"],["CHL","Huachipato"],["CHL","La Serena"],["CHL","O'Higgins"],["CHL","Palestino"],["CHL","Universidad Católica","U Católica"],["CHL","Universidad de Chile","U de Chile"],["CHL","Universidad de Concepción","U Concepción"],["CHL","Unión La Calera"],["CHL","Ñublense"],["ECU","Aucas"],["ECU","Barcelona SC","Barcelona"],["ECU","Delfín"],["ECU","Deportivo Cuenca","Cuenca"],["ECU","Emelec"],["ECU","Guayaquil City FC","Guayaquil"],["ECU","Independiente del Valle","Ind. del Valle"],["ECU","Leones"],["ECU","Libertad (Ecuador)","Libertad"],["ECU","Liga de Quito","LDU"],["ECU","Macará"],["ECU","Manta F.C."],["ECU","Mushuc Runa"],["ECU","Orense"],["ECU","Técnico Universitario","Tecnico U."],["ECU","Universidad Católica (Quito)","U. Católica"],["URU","Albion FC","Albion"],["URU","Boston River"],["URU","Central Español Fútbol Club","Central Español"],["URU","Cerro"],["URU","Cerro Largo"],["URU","Danubio"],["URU","Defensor Sporting","Defensor"],["URU","Deportivo Maldonado","Maldonado"],["URU","Juventud"],["URU","Liverpool"],["URU","Montevideo City Torque","MC Torque"],["URU","Montevideo Wanderers","Wanderers"],["URU","Nacional"],["URU","Peñarol"],["URU","Progreso"],["URU","Racing (Montevideo)","Racing (M)"],["BOL","ABB"],["BOL","Always Ready"],["BOL","Aurora"],["BOL","Blooming"],["BOL","Bolívar"],["BOL","GV San José"],["BOL","Guabirá"],["BOL","Independiente Petrolero","CI Petrolero"],["BOL","Nacional Potosí","N Potosí"],["BOL","Oriente Petrolero","Oriente"],["BOL","Real Oruro"],["BOL","Real Potosí"],["BOL","Real Tomayapo","Tomayapo"],["BOL","San Antonio Bulo Bulo","Bulo Bulo"],["BOL","The Strongest","Strongest"],["BOL","Universitario de Vinto","Univ. de Vinto"],["PRY","2 de Mayo"],["PRY","Cerro Porteño"],["PRY","Club Olimpia","Olimpia"],["PRY","Deportivo Recoleta","Dep. Recoleta"],["PRY","Guaraní"],["PRY","Libertad"],["PRY","Nacional Asunción","Nacional"],["PRY","Rubio Ñú"],["PRY","Sportivo Ameliano","Ameliano"],["PRY","Sportivo Luqueño","Luqueño"],["PRY","Sportivo San Lorenzo","San Lorenzo"],["PRY","Sportivo Trinidense","Trinidense"],["VEN","Academia Puerto Cabello","Puerto Cabello"],["VEN","Anzoátegui FC"],["VEN","Carabobo"],["VEN","Caracas FC","Caracas"],["VEN","Deportivo La Guaira","La Guaira"],["VEN","Deportivo Táchira","Táchira"],["VEN","Metropolitanos"],["VEN","Monagas SC","Monagas"],["VEN","Portuguesa"],["VEN","Rayo Zuliano"],["VEN","Trujillanos"],["VEN","Zamora FC"],["JPN","Avispa Fukuoka","A Fukuoka"],["JPN","Cerezo Osaka"],["JPN","FC Tokyo","Tokyo"],["JPN","Fagiano Okayama","Okayama"],["JPN","Gamba Osaka"],["JPN","JEF United Ichihara-Chiba","JEF Utd Chiba"],["JPN","Kashima Antlers","Kashima"],["JPN","Kashiwa Reysol","Kashiwa"],["JPN","Kawasaki Frontale","Kawasaki"],["JPN","Kyoto Sanga"],["JPN","Machida Zelvia"],["JPN","Mito Hollyhock"],["JPN","Nagoya Grampus","Nagoya"],["JPN","Sanfrecce Hiroshima","Sanfreece"],["JPN","Shimizu S-Pulse","Shimizu"],["JPN","Tokyo Verdy 1969","Tokyo Verdy"],["JPN","Urawa Red Diamonds","Urawa Reds"],["JPN","V-Varen Nagasaki","V-Varen"],["JPN","Vissel Kobe"],["JPN","Yokohama F. Marinos","Yokohama FM"],["AUS","Adelaide United FC","Adelaide Utd"],["AUS","Auckland FC","Auckland"],["AUS","Brisbane Roar FC","Brisbane"],["AUS","Central Coast Mariners FC","CC Mariners"],["AUS","Macarthur FC","Macarthur"],["AUS","Melbourne City FC","Melbourne C"],["AUS","Melbourne Victory","Melbourne V"],["AUS","Newcastle Jets"],["AUS","Perth Glory FC","Perth Glory"],["AUS","Sydney FC"],["AUS","Wellington Phoenix","Wellington"],["AUS","Western Sydney Wanderers FC","Western Sydney"],["ENG","Dover Athletic","Dover"],["ENG","Guiseley"],["ENG","Macclesfield FC","Macclesfield"],["ESP","Amorebieta"],["ESP","Cultural Leonesa","Leonesa"],["ESP","FC Cartagena"],["ESP","Huesca"],["ESP","Mirandés"],["ESP","Numancia"],["ESP","Ponferradina"],["ESP","Rayo Majadahonda"],["ESP","Real Zaragoza"],["ESP","UD Logroñés"],["ITA","Catania"],["GER","FC Carl Zeiss Jena","Carl Zeiss Jena"],["GER","FC Erzgebirge Aue","Erzgebirge"],["GER","Fortuna Düsseldorf","Düsseldorf"],["GER","Hansa Rostock"],["GER","MSV Duisburg"],["GER","Preußen Münster"],["GER","SV Wehen Wiesbaden","Wiesbaden"],["GER","Saarbrücken"],["GER","TSV 1860 Munich","1860 Munich"],["GER","Würzburger Kickers","Würzburger K"],["FRA","Bourg-Peronnas"],["FRA","Caen"],["FRA","Concarneau"],["FRA","FC Chambly"],["FRA","Nimes"],["FRA","Orléans"],["FRA","SC Amiens"],["FRA","US Quevilly"],["FRA","Valenciennes"],["FRA","Versailles 78","Versailles"],["UECL","AEK Larnaca"],["UECL","Alashkert FC","Alashkert"],["UECL","Apollon Limassol"],["UECL","BATE Borisov","BATE"],["UECL","Ballkani"],["UECL","Beitar Jerusalem","Beitar"],["UECL","Bohemians"],["UECL","Coleraine"],["UECL","Dila Gori"],["UECL","Dinamo Minsk"],["UECL","Dinamo Tbilisi"],["UECL UCL","Drita Gjilan"],["UECL UEL","Dynamo Kyiv"],["UECL","FC Astana"],["UECL","FC Differdange 03","Differdange 03"],["UECL","FC Levadia Tallinn","Levadia Tallinn"],["UECL","FC Noah"],["UECL","FC Spartak Trnava","Spartak Trnava"],["UECL","FC Vaduz"],["UECL","FK Liepaja"],["UECL UEL","FK Qarabag"],["UECL","FK Sarajevo"],["UECL UCL","FK Sutjeska"],["UECL","Fiorita"],["UECL UCL","Flora"],["UECL","Glentoran"],["UECL","HB Torshavn"],["UECL","HJK Helsinki"],["UECL","Hamrun Spartans","Hamrun"],["UECL","KF Shkëndija"],["UECL UCL UEL","KI Klaksvik"],["UECL UCL UEL","Larne"],["UECL","Linfield"],["UECL","Ludogorets Razgrad","Ludogorets"],["UECL UEL","MSK Zilina"],["UECL UEL","Maccabi Tel-Aviv"],["UECL","NSI Runavik"],["UECL","Neftchi"],["UECL","Nomme Kalju"],["UECL","Partizan Belgrade","FK Partizan"],["UECL UCL","Petrocub"],["UECL","Pyunik"],["UECL","Raków Czestochowa","Raków"],["UECL","Rigas Futbola Skola","RFS"],["UECL","Rijeka"],["UECL","Santa Coloma"],["UECL UCL UEL","Shamrock Rovers","Shamrock"],["UECL","Shelbourne"],["UECL UEL","Sheriff Tiraspol","Sheriff"],["UECL UCL","The New Saints"],["UECL","Tobol Kostanay"],["UECL","Torpedo Kutaisi","Torpedo Kuta"],["UECL UCL","Tre Fiori"],["UECL","Valletta"],["UECL","Valur Reykjavik","V Reykjavik"],["UECL UCL","Vardar"],["UECL","Varteks"],["UECL UCL UEL","Vikingur Reykjavik","Vikingur"],["UECL","Vllaznia Shkoder","V Shkoder"],["UECL UEL","Vojvodina"],["UECL","Víkingur"],["UECL","Zalgiris Vilnius"],["UECL","Zrinjski Mostar","Zrinjski"],["BUL","Arda Kardzhali"],["BUL","Botev Plovdiv"],["BUL","Botev Vratsa"],["BUL","CSKA 1948"],["BUL","CSKA Sofia"],["BUL","Cherno More Varna"],["BUL","Dunav Ruse"],["BUL","Levski Sofia"],["BUL","Lokomotiv Plovdiv"],["BUL","Lokomotiv Sofia"],["BUL","Ludogorets Razgrad"],["BUL","Septemvri Sofia"],["BUL","Slavia Sofia"],["BUL","Spartak Varna"],["CRO","GNK Dinamo Zagreb"],["CRO","HNK Gorica"],["CRO","HNK Hajduk Split"],["CRO","HNK Rijeka"],["CRO","NK Istra 1961"],["CRO","NK Lokomotiva Zagreb"],["CRO","NK Osijek"],["CRO","NK Rudes"],["CRO","NK Varazdin"],["CRO","Slaven Belupo Koprivnica"],["CZE","1.FC Slovacko"],["CZE","AC Sparta Prague"],["CZE","Bohemians Prague 1905"],["CZE","FC Banik Ostrava"],["CZE","FC Hradec Kralove"],["CZE","FC Slovan Liberec"],["CZE","FC Viktoria Plzen"],["CZE","FC Zbrojovka Brno"],["CZE","FC Zlin"],["CZE","FK Jablonec"],["CZE","FK Mlada Boleslav"],["CZE","FK Pardubice"],["CZE","FK Teplice"],["CZE","SK Artis Brno"],["CZE","SK Sigma Olomouc"],["CZE","SK Slavia Prague"],["ISR","Beitar Jerusalem"],["ISR","Hapoel Beer Sheva"],["ISR","Hapoel Haifa"],["ISR","Hapoel Jerusalem"],["ISR","Hapoel Petah Tikva"],["ISR","Hapoel Ramat Gan"],["ISR","Hapoel Tel Aviv"],["ISR","Ihud Bnei Sakhnin"],["ISR","Ironi Kiryat Shmona"],["ISR","Ironi Tiberias"],["ISR","Maccabi Haifa"],["ISR","Maccabi Netanya"],["ISR","Maccabi Petah Tikva"],["ISR","Maccabi Tel Aviv"],["POL","Cracovia"],["POL","GKS Katowice"],["POL","Górnik Zabrze"],["POL","Jagiellonia Bialystok"],["POL","Korona Kielce"],["POL","Lech Poznan"],["POL","Legia Warszawa"],["POL","Motor Lublin"],["POL","Piast Gliwice"],["POL","Pogon Szczecin"],["POL","Radomiak Radom"],["POL","Raków Częstochowa"],["POL","Slask Wroclaw"],["POL","Widzew Lodz"],["POL","Wieczysta Krakow"],["POL","Wisla Kraków"],["POL","Wisla Plock"],["POL","Zaglebie Lubin"],["ROU","ACSC FC Arges"],["ROU","CFR Cluj"],["ROU","Corvinul Hunedoara"],["ROU","FC Botosani"],["ROU","FC Dinamo 1948"],["ROU","FC Rapid 1923"],["ROU","FC Universitatea Cluj"],["ROU","FC Voluntari"],["ROU","FCSB"],["ROU","FCV Farul Constanta"],["ROU","FK Csikszereda Miercurea Ciuc"],["ROU","Petrolul Ploiesti"],["ROU","SC Otelul Galati"],["ROU","Sepsi OSK Sf. Gheorghe"],["ROU","UTA Arad"],["ROU","Universitatea Craiova","Universitatea Craiova 1948 Club Sportiv","CS Universitatea Craiova"],["SRB","FK Cukaricki"],["SRB","FK IMT Belgrad"],["SRB","FK Macva Sabac"],["SRB","FK Mladost Lucani"],["SRB","FK Novi Pazar"],["SRB","FK Partizan Belgrade"],["SRB","FK Radnicki 1923 Kragujevac"],["SRB","FK Radnicki Nis"],["SRB","FK Radnik Surdulica"],["SRB","FK Vojvodina Novi Sad"],["SRB","FK Zeleznicar Pancevo"],["SRB","FK Zemun"],["SRB","OFK Beograd"],["SRB","Red Star Belgrade"],["UKR","Bukovyna Chernivtsi"],["UKR","Chornomorets Odesa"],["UKR","Dynamo Kyiv"],["UKR","Epicentr Kamyanets-Podilskyi"],["UKR","FC Kharkiv"],["UKR","FC Kudrivka"],["UKR","Karpaty Lviv"],["UKR","Kolos Kovalivka"],["UKR","Kryvbas Kryvyi Rig"],["UKR","LNZ Cherkasy"],["UKR","Livyi Bereg Kyiv"],["UKR","NK Veres Rivne"],["UKR","Obolon Kyiv"],["UKR","Polissya Zhytomyr"],["UKR","Shakhtar Donetsk"],["UKR","Zorya Lugansk"]];
 const indices=new Map();
 function registrar(c,k,i){
  if(!k)return;
  const key=c+":"+k;
  if(!indices.has(key))indices.set(key,i);
  else if(indices.get(key)!==i)indices.set(key,-1);
 }
 function claves(n){
  const corto=n.replace(/^(?:FK|NK|SK|KS|CA|EC|ACF|US|U[SD]|BSC|RSC|KRC|KV|FC|AC|AS|SS|SSC|SC|CF|CD|RC|RCD|AFC|VfB|SV|TSG|VfL|FSV|1\.)\s+|\s+(?:FC|CF|AFC|SC|SV|SK|FK|VV|Calcio|SAD|SA|19\d\d|18\d\d)$/gi,"").trim();
  return [...new Set([norm(n),club(n),norm(corto),club(corto)])];
 }
 datos.forEach(([codigos,...nombres],i)=>{
  for(const n of nombres)for(const k of claves(n)){
   for(const c of codigos.split(" "))registrar(c,k,i);
   registrar("",k,i);
  }
 });
 // Nombres de los proveedores. Solo coincidencias completas para evitar confundir clubes.
 const variantes=new Map();
 for(const [i,lista] of [
  [0, "D. Alavés"], // Alavés
  [1, "Athletic Club de Bilbao|Athletic Bilbao FC"], // Athletic Club
  [2, "Club Atlético de Madrid|Atlético de Madrid SAD|Atl Madrid|At Madrid|Atlético Madrid FC"], // Atlético Madrid
  [3, "FC Barcelona|Barça"], // Barcelona
  [4, "Real Club Celta de Vigo|RC Celta de Vigo|RC Celta"], // Celta Vigo
  [5, "RC Deportivo de A Coruña|Deportivo de La Coruña|Deportivo La Coruña|Deportivo Coruña|Dep La Coruña"], // Deportivo
  [7, "Reial Club Deportiu Espanyol de Barcelona|RCD Espanyol de Barcelona|Espanyol Barcelona"], // Espanyol
  [9, "Levante UD|Levante Unión Deportiva"], // Levante
  [11, "Club Atlético Osasuna"], // Osasuna
  [12, "Real Racing Club|Real Racing Club de Santander|Racing de Santander"], // Racing Santander
  [13, "Rayo Vallecano de Madrid"], // Rayo Vallecano
  [14, "Real Betis Balompié|Betis Sevilla"], // Real Betis
  [15, "Real Madrid Club de Fútbol"], // Real Madrid
  [16, "Real Sociedad de Fútbol|Real Sociedad San Sebastián"], // Real Sociedad
  [35, "Real Club Deportivo Mallorca|RCD Mallorca"], // Mallorca
  [38, "Real Sociedad B"], // Real Sociedad II
  [46, "Brighton and Hove Albion|Brighton Hove"], // Brighton & Hove Albion
  [55, "Liverpool FC"], // Liverpool
  [56, "Man City FC"], // Manchester City
  [57, "Man Utd|Manchester Utd|Man United FC"], // Manchester United
  [59, "Nott Forest|Notts Forest|Nottm Forest"], // Nottingham Forest
  [61, "Spurs|Tottenham Hotspur FC"], // Tottenham Hotspur
  [70, "Lincoln"], // Lincoln City
  [73, "Norwich"], // Norwich City
  [91, "Burton"], // Burton Albion
  [101, "Oxford"], // Oxford United
  [102, "Peterboro"], // Peterborough United
  [105, "Sheffield Weds"], // Sheffield Wednesday
  [153, "Associazione Calcio Milan|Milan AC"], // AC Milan
  [155, "Atalanta Bergamasca Calcio|Atalanta BC|Atalanta Bergamo"], // Atalanta
  [158, "Calcio Como 1907|Como 1907"], // Como
  [161, "Genoa CFC|Genoa Cricket and Football Club"], // Genoa
  [162, "FC Internazionale Milano|Internazionale Milano|Inter Milano|Inter de Milán"], // Internazionale
  [163, "Juventus Turin|Juventus Turín"], // Juventus
  [164, "Lazio Roma"], // Lazio
  [166, "AC Monza Brianza"], // Monza
  [167, "Naples"], // Napoli
  [171, "Udinese Calcio"], // Udinese
  [187, "Pisa Sporting Club|Pisa SC"], // Pisa
  [193, "Union Berlin|FC Union Berlin"], // 1. FC Union Berlin
  [194, "Bayer 04 Leverkusen|Bayer 04|Leverkusen"], // Bayer Leverkusen
  [195, "Bayern München|FC Bayern München|Bayern Múnich|Bayern Munchen|Bayern Munich FC"], // Bayern Munich
  [196, "BV Borussia 09 Dortmund|Borussia Dortmund 09|BVB Dortmund|BVB 09"], // Borussia Dortmund
  [197, "Borussia VfL Mönchengladbach|Borussia M Gladbach|Borussia Moenchengladbach|Mönchengladbach|Gladbach"], // Borussia Mönchengladbach
  [198, "Eintracht Frankfurt Fußball"], // Eintracht Frankfurt
  [200, "1 FC Köln|FC Koeln|Köln|Cologne"], // FC Cologne
  [201, "Hamburger Sport Verein"], // Hamburg SV
  [202, "FSV Mainz 05|Mainz 05|1 FSV Mainz 05"], // Mainz
  [203, "RasenBallsport Leipzig|RasenBallsport Leipzig eV|Leipzig"], // RB Leipzig
  [206, "SV 07 Elversberg|SV Elversberg 07"], // SV Elversberg
  [208, "TSG 1899 Hoffenheim|1899 Hoffenheim|TSG Hoffenheim"], // TSG Hoffenheim
  [221, "Karlsruhe"], // Karlsruher SC
  [225, "Braunschweig"], // TSV Eintracht Braunschweig
  [229, "Association Jeunesse Auxerroise|AJ Auxerre"], // AJ Auxerre
  [231, "Angers Sporting Club de l'Ouest|Angers SCO|SCO Angers"], // Angers
  [232, "Stade Brestois 29|Stade Brestois|Brest 29"], // Brest
  [235, "Racing Club de Lens|RC Lens"], // Lens
  [236, "Lille OSC|LOSC Lille|LOSC Lille Métropole|LOSC"], // Lille
  [238, "Olympique Lyon|Olympique Lyonnais"], // Lyon
  [240, "OGC Nice Côte d'Azur|OGC Nice|Olympique Gymnaste Club Nice"], // Nice
  [242, "PSG|Paris Saint-Germain FC|Paris St Germain|Paris Saint Germain"], // Paris Saint-Germain
  [243, "Stade Rennais FC|Rennes FC"], // Stade Rennais
  [244, "RC Strasbourg Alsace|Racing Club de Strasbourg Alsace|Strasbourg Alsace"], // Strasbourg
  [246, "Espérance Sportive Troyes Aube Champagne|ESTAC Troyes"], // Troyes
  [250, "Clermont"], // Clermont Foot
  [251, "Dijon"], // Dijon FCO
  [260, "Rodez"], // Rodez Aveyron
  [263, "Laval"], // Stade Laval
  [265, "Den Haag"], // ADO Den Haag
  [273, "For Sittard"], // Fortuna Sittard
  [276, "Nijmegen|NEC Nijmegen"], // NEC Nijmegen
  [277, "Zwolle"], // PEC Zwolle
  [283, "Academico Viseu"], // Académico de Viseu
  [286, "SL Benfica|Sport Lisboa e Benfica"], // Benfica
  [287, "Sporting Braga|Sporting Clube de Braga"], // Braga
  [299, "Sporting Clube de Portugal|Sporting Lisbon"], // Sporting CP
  [305, "Gent"], // KAA Gent
  [313, "Charleroi"], // Royal Charleroi SC
  [315, "Standard"], // Standard Liege
  [316, "Royale Union Saint-Gilloise|St Gilloise|Union Saint Gilloise|Union SG"], // Union St.-Gilloise
  [317, "Beveren"], // Waasland-Beveren
  [318, "Waregem"], // Zulte-Waregem
  [320, "Amedspor"], // Amed SFK
  [321, "Beşiktaş JK"], // Besiktas
  [322, "Rizespor"], // Caykur Rizespor
  [329, "Goztep"], // Goztepe
  [330, "Buyuksehyr|Başakşehir"], // Istanbul Basaksehir
  [334, "Samsunspor Kulübü"], // Samsunspor
  [335, "Trabzonspor Kulübü"], // Trabzonspor
  [337, "AEK"], // AEK Athens
  [338, "Aris Thessaloniki FC"], // Aris
  [339, "Asteras Tripolis"], // Asteras Tripoli
  [344, "Levadeiakos"], // Levadiakos
  [345, "OFI FC"], // OFI Crete
  [346, "Olympiakos FC|Olympiakos|Olympiacos Piraeus"], // Olympiacos
  [347, "PAOK Thessaloniki FC"], // PAOK
  [350, "NFC Volos"], // Volos NFC
  [367, "Inverness C"], // Inverness Caledonian Thistle
  [371, "Raith Rvs"], // Raith Rovers
  [374, "LASK"], // LASK Linz
  [376, "FC Shakhtar Donetsk|Shakhtar Donetsk"], // Shakhtar Donetsk
  [377, "SK Slavia Praha|Slavia Praha"], // Slavia Prague
  [378, "ŠK Slovan Bratislava"], // Slovan Bratislava
  [382, "Ferencvárosi TC|Ferencváros"], // Ferencvaros
  [384, "SSA Jagiellonia Białystok"], // Jagiellonia Bialystok
  [385, "KKS Lech Poznań"], // Lech Poznan
  [386, "PFK Levski Sofia"], // Levski Sofia
  [390, "FC Salzburg|Salzburg|Red Bull Salzburg"], // RB Salzburg
  [392, "AC Sparta Praha|Sparta Praha"], // Sparta Prague
  [393, "SC União Torreense"], // Torreense
  [395, "Aarhus"], // AGF
  [397, "PFK CSKA Sofia"], // CSKA Sofia
  [398, "KS Egnatia Rrogozhinë"], // Egnatia
  [402, "Nordsjaelland"], // FC Nordsjælland
  [406, "Inter Club d'Escaldes"], // Inter D'Escaldes
  [410, "Kuopion Palloseura|KuPS"], // KuPS Kuopio
  [414, "FK Crvena zvezda Beograd|Crvena Zvezda"], // Red Star Belgrade
  [417, "Univ Craiova|Universitatea Craiova 1948 Club Sportiv"], // Universitatea Craiova
  [433, "Rosenborg BK"], // Rosenborg
  [436, "Tromsø IL"], // Tromso
  [438, "AIK Fotboll"], // AIK
  [439, "Hacken"], // BK Häcken
  [443, "Halmstad"], // Halmstads BK
  [445, "Brommapojkarna"], // IF Brommapojkarna
  [449, "Kalmar"], // Kalmar FF
  [453, "A Lustenau"], // Austria Lustenau
  [454, "FK Austria Wien"], // Austria Vienna
  [456, "SK Rapid|Rapid Wien"], // Rapid Vienna
  [457, "Altach"], // SC Rheindorf Altach
  [458, "Ried"], // SV Josko Ried
  [459, "Hartberg"], // TSV Hartberg
  [460, "Tirol"], // WSG Swarovski Tirol
  [461, "Wolfsberger AC"], // Wolfsberger
  [467, "Lausanne|FC Lausanne-Sport"], // Lausanne Sports
  [472, "SCS CFR 1907 Cluj|CFR Cluj"], // CFR Cluj-Napoca
  [473, "Din Bucuresti"], // Dinamo Bucuresti
  [474, "SC Fotbal Club FCSB SA|FCSB"], // FCSB
  [760, "Zaragoza"], // Real Zaragoza
  [856, "PFK Ludogorets 1945 Razgrad|Ludogorets"], // Ludogorets Razgrad
  [899, "Maccabi Tel Aviv FC"], // Maccabi Tel Aviv
  [906, "KP Legia Warszawa|Legia"], // Legia Warszawa
  [915, "Wisla"], // Wisla Kraków
  [917, "Zaglebie"], // Zaglebie Lubin
  [918, "Arges"], // ACSC FC Arges
  [920, "Corvinul"], // Corvinul Hunedoara
  [924, "U Cluj"], // FC Universitatea Cluj
  [927, "Farul Constanta"], // FCV Farul Constanta
  [928, "Csikszereda M Ciuc"], // FK Csikszereda Miercurea Ciuc
  [929, "Petrolul"], // Petrolul Ploiesti
  [930, "Otelul"], // SC Otelul Galati
  [931, "Sepsi Sf Gheorghe"], // Sepsi OSK Sf. Gheorghe
  [939, "FK Partizan Beograd"], // FK Partizan Belgrade
  [940, "FK Radnički 1923"], // FK Radnicki 1923 Kragujevac
  [950, "FC Dynamo Kyiv|Dynamo Kiev"], // Dynamo Kyiv
 ])for(const nombre of lista.split("|"))variantes.set(norm(nombre),i);
 function buscar(n,c){
  const exacta=variantes.get(norm(n));
  if(exacta!=null){const local=indices.get(c+":"+norm(n));return local>=0?local:exacta}
  const keys=claves(n);
  for(const base of new Set([c,pais(c),""])){
   if(base==null)continue;
   for(const k of keys){
    const i=indices.get(base+":"+k);
    if(i>=0)return i;
   }
  }
  return -1;
 }
 function icono(n,c,visitante=false){
  if(!n)return "";
  const i=buscar(n,c),lado=visitante?"derecha":"izquierda";
  const iniciales=norm(n.replace(/^(FC|AC|SC|CF|CD|AS|FK) /i,"")).slice(0,2).toUpperCase();
  const style=i<0?'data-inicial="'+iniciales+'"':'style="background-position:'+((i%32)*100/31)+'% '+(Math.floor(i/32)*100/31)+'%"';
  return '<i class="escudo29 '+lado+'" aria-hidden="true" '+style+'></i>';
 }
 return {icono,buscar};
}
