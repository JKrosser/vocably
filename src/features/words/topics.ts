import type { LanguageId } from '../languages/types.ts'

/**
 * Vocabulario visual por temas: objetos cotidianos con su emoji como imagen.
 * Los sustantivos llevan el artículo en los idiomas que lo marcan, para aprender el género junto con la palabra.
 * Nivel: 1 básico, 2 intermedio, 3 avanzado.
 */

export type TopicWord = Readonly<{ id: string; emoji: string; level: 1 | 2 | 3; words: Readonly<Record<LanguageId, string>> }>
export type Topic = Readonly<{ id: string; emoji: string; names: Readonly<Record<LanguageId, string>>; words: readonly TopicWord[] }>

// emoji | nivel | español | inglés | alemán | italiano | portugués
const raw: Record<string, { emoji: string; names: string; rows: string }> = {
  fruta: { emoji: '🍎', names: 'Frutas|Fruit|Obst|Frutta|Frutas', rows: `
🍎|1|la manzana|apple|der Apfel|la mela|a maçã
🍌|1|la banana|banana|die Banane|la banana|a banana
🍊|1|la naranja|orange|die Orange|l'arancia|a laranja
🍋|2|el limón|lemon|die Zitrone|il limone|o limão
🍐|2|la pera|pear|die Birne|la pera|a pera
🍇|1|la uva|grape|die Traube|l'uva|a uva
🍓|1|la frutilla|strawberry|die Erdbeere|la fragola|o morango
🍒|2|la cereza|cherry|die Kirsche|la ciliegia|a cereja
🍑|2|el durazno|peach|der Pfirsich|la pesca|o pêssego
🍍|2|el ananá|pineapple|die Ananas|l'ananas|o abacaxi
🍉|1|la sandía|watermelon|die Wassermelone|l'anguria|a melancia
🥝|3|el kiwi|kiwi|die Kiwi|il kiwi|o kiwi
🥥|3|el coco|coconut|die Kokosnuss|il cocco|o coco
🫐|3|el arándano|blueberry|die Heidelbeere|il mirtillo|o mirtilo
🥭|2|el mango|mango|die Mango|il mango|a manga
🥑|2|la palta|avocado|die Avocado|l'avocado|o abacate
🍈|2|el melón|melon|die Melone|il melone|o melão` },
  verdura: { emoji: '🥕', names: 'Verduras|Vegetables|Gemüse|Verdura|Legumes', rows: `
🥕|1|la zanahoria|carrot|die Karotte|la carota|a cenoura
🍅|1|el tomate|tomato|die Tomate|il pomodoro|o tomate
🥔|1|la papa|potato|die Kartoffel|la patata|a batata
🧅|2|la cebolla|onion|die Zwiebel|la cipolla|a cebola
🧄|2|el ajo|garlic|der Knoblauch|l'aglio|o alho
🥒|2|el pepino|cucumber|die Gurke|il cetriolo|o pepino
🌶️|2|el ají|chili pepper|die Chili|il peperoncino|a pimenta
🫑|2|el morrón|bell pepper|die Paprika|il peperone|o pimentão
🥦|2|el brócoli|broccoli|der Brokkoli|i broccoli|o brócolis
🥬|2|la lechuga|lettuce|der Salat|la lattuga|a alface
🌽|1|el choclo|corn|der Mais|il mais|o milho
🍆|3|la berenjena|aubergine|die Aubergine|la melanzana|a berinjela
🍄|2|el hongo|mushroom|der Pilz|il fungo|o cogumelo
🫘|3|los porotos|beans|die Bohnen|i fagioli|o feijão
🫛|3|las arvejas|peas|die Erbsen|i piselli|a ervilha
🫚|3|el jengibre|ginger|der Ingwer|lo zenzero|o gengibre
🎃|2|el zapallo|pumpkin|der Kürbis|la zucca|a abóbora` },
  comida: { emoji: '🍝', names: 'Comida|Food|Essen|Cibo|Comida', rows: `
🍞|1|el pan|bread|das Brot|il pane|o pão
🧀|1|el queso|cheese|der Käse|il formaggio|o queijo
🥚|1|el huevo|egg|das Ei|l'uovo|o ovo
🍝|1|la pasta|pasta|die Nudeln|la pasta|o macarrão
🍕|1|la pizza|pizza|die Pizza|la pizza|a pizza
🍚|1|el arroz|rice|der Reis|il riso|o arroz
🥩|2|la carne|meat|das Fleisch|la carne|a carne
🍗|2|el pollo|chicken|das Hähnchen|il pollo|o frango
🐟|2|el pescado|fish|der Fisch|il pesce|o peixe
🧈|2|la manteca|butter|die Butter|il burro|a manteiga
🍯|3|la miel|honey|der Honig|il miele|o mel
🧂|2|la sal|salt|das Salz|il sale|o sal
🍰|1|la torta|cake|der Kuchen|la torta|o bolo
🍦|1|el helado|ice cream|das Eis|il gelato|o sorvete
🥪|2|el sándwich|sandwich|das Sandwich|il panino|o sanduíche
🍲|2|la sopa|soup|die Suppe|la zuppa|a sopa` },
  bebida: { emoji: '☕', names: 'Bebidas|Drinks|Getränke|Bevande|Bebidas', rows: `
💧|1|el agua|water|das Wasser|l'acqua|a água
☕|1|el café|coffee|der Kaffee|il caffè|o café
🍵|1|el té|tea|der Tee|il tè|o chá
🥛|1|la leche|milk|die Milch|il latte|o leite
🧃|2|el jugo|juice|der Saft|il succo|o suco
🍷|2|el vino|wine|der Wein|il vino|o vinho
🍺|2|la cerveza|beer|das Bier|la birra|a cerveja
🥤|2|la gaseosa|soft drink|die Limonade|la bibita|o refrigerante
🍾|3|el champán|champagne|der Sekt|lo spumante|o espumante
🧉|3|el mate|mate|der Mate|il mate|o chimarrão` },
  cuerpo: { emoji: '🖐️', names: 'El cuerpo|The body|Der Körper|Il corpo|O corpo', rows: `
👁️|1|el ojo|eye|das Auge|l'occhio|o olho
👂|1|la oreja|ear|das Ohr|l'orecchio|a orelha
👃|1|la nariz|nose|die Nase|il naso|o nariz
👄|1|la boca|mouth|der Mund|la bocca|a boca
🦷|2|el diente|tooth|der Zahn|il dente|o dente
👅|2|la lengua|tongue|die Zunge|la lingua|a língua
🖐️|1|la mano|hand|die Hand|la mano|a mão
☝️|2|el dedo|finger|der Finger|il dito|o dedo
💪|2|el brazo|arm|der Arm|il braccio|o braço
🦵|2|la pierna|leg|das Bein|la gamba|a perna
🦶|1|el pie|foot|der Fuß|il piede|o pé
🫀|3|el corazón|heart|das Herz|il cuore|o coração
🧠|3|el cerebro|brain|das Gehirn|il cervello|o cérebro
🫁|3|los pulmones|lungs|die Lunge|i polmoni|os pulmões
🦴|3|el hueso|bone|der Knochen|l'osso|o osso` },
  ropa: { emoji: '👕', names: 'Ropa|Clothes|Kleidung|Vestiti|Roupa', rows: `
👕|1|la remera|T-shirt|das T-Shirt|la maglietta|a camiseta
👖|1|el pantalón|trousers|die Hose|i pantaloni|a calça
👗|1|el vestido|dress|das Kleid|il vestito|o vestido
🧥|2|el abrigo|coat|der Mantel|il cappotto|o casaco
👔|2|la camisa|shirt|das Hemd|la camicia|a camisa
🩳|2|el short|shorts|die kurze Hose|i pantaloncini|o short
👟|1|las zapatillas|trainers|die Turnschuhe|le scarpe da ginnastica|o tênis
👞|2|los zapatos|shoes|die Schuhe|le scarpe|os sapatos
👢|3|las botas|boots|die Stiefel|gli stivali|as botas
🧦|2|las medias|socks|die Socken|i calzini|as meias
🧣|2|la bufanda|scarf|der Schal|la sciarpa|o cachecol
🧤|2|los guantes|gloves|die Handschuhe|i guanti|as luvas
🧢|1|la gorra|cap|die Mütze|il cappellino|o boné
👜|2|la cartera|handbag|die Handtasche|la borsa|a bolsa
👓|2|los anteojos|glasses|die Brille|gli occhiali|os óculos
💍|3|el anillo|ring|der Ring|l'anello|o anel` },
  casa: { emoji: '🏠', names: 'La casa|The house|Das Haus|La casa|A casa', rows: `
🚪|1|la puerta|door|die Tür|la porta|a porta
🪟|1|la ventana|window|das Fenster|la finestra|a janela
🛏️|1|la cama|bed|das Bett|il letto|a cama
🛋️|2|el sillón|sofa|das Sofa|il divano|o sofá
🪑|1|la silla|chair|der Stuhl|la sedia|a cadeira
🚿|2|la ducha|shower|die Dusche|la doccia|o chuveiro
🛁|2|la bañera|bathtub|die Badewanne|la vasca|a banheira
🚽|2|el inodoro|toilet|die Toilette|il water|o vaso sanitário
🪞|2|el espejo|mirror|der Spiegel|lo specchio|o espelho
💡|2|la lámpara|lamp|die Lampe|la lampada|a lâmpada
🔑|1|la llave|key|der Schlüssel|la chiave|a chave
🧹|3|la escoba|broom|der Besen|la scopa|a vassoura
🗑️|2|el tacho de basura|bin|der Mülleimer|il cestino|a lixeira
🪴|3|la planta|houseplant|die Zimmerpflanze|la pianta|a planta
🧺|3|la canasta de ropa|laundry basket|der Wäschekorb|il cesto della biancheria|o cesto de roupa` },
  cocina: { emoji: '🍳', names: 'La cocina|The kitchen|Die Küche|La cucina|A cozinha', rows: `
🍳|2|la sartén|frying pan|die Pfanne|la padella|a frigideira
🥄|1|la cuchara|spoon|der Löffel|il cucchiaio|a colher
🍴|1|el tenedor|fork|die Gabel|la forchetta|o garfo
🔪|1|el cuchillo|knife|das Messer|il coltello|a faca
🍽️|1|el plato|plate|der Teller|il piatto|o prato
🥣|2|el bol|bowl|die Schüssel|la ciotola|a tigela
🥛|2|el vaso|glass|das Glas|il bicchiere|o copo
☕|2|la taza|cup|die Tasse|la tazza|a xícara
🫖|3|la tetera|teapot|die Teekanne|la teiera|o bule
🗄️|2|la heladera|fridge|der Kühlschrank|il frigorifero|a geladeira
🔥|2|el horno|oven|der Ofen|il forno|o forno
🧽|3|la esponja|sponge|der Schwamm|la spugna|a esponja
🥢|3|los palitos|chopsticks|die Stäbchen|le bacchette|os hashis
🫙|3|el frasco|jar|das Glas|il barattolo|o pote
🧊|2|el hielo|ice|das Eis|il ghiaccio|o gelo` },
  animales: { emoji: '🐶', names: 'Animales|Animals|Tiere|Animali|Animais', rows: `
🐶|1|el perro|dog|der Hund|il cane|o cachorro
🐱|1|el gato|cat|die Katze|il gatto|o gato
🐭|1|el ratón|mouse|die Maus|il topo|o rato
🐰|1|el conejo|rabbit|das Kaninchen|il coniglio|o coelho
🐴|1|el caballo|horse|das Pferd|il cavallo|o cavalo
🐮|1|la vaca|cow|die Kuh|la mucca|a vaca
🐷|1|el cerdo|pig|das Schwein|il maiale|o porco
🐑|2|la oveja|sheep|das Schaf|la pecora|a ovelha
🐔|2|la gallina|hen|das Huhn|la gallina|a galinha
🦆|2|el pato|duck|die Ente|l'anatra|o pato
🐦|1|el pájaro|bird|der Vogel|l'uccello|o pássaro
🐟|1|el pez|fish|der Fisch|il pesce|o peixe
🐍|2|la serpiente|snake|die Schlange|il serpente|a cobra
🐢|2|la tortuga|turtle|die Schildkröte|la tartaruga|a tartaruga
🦋|2|la mariposa|butterfly|der Schmetterling|la farfalla|a borboleta
🐝|2|la abeja|bee|die Biene|l'ape|a abelha
🐜|3|la hormiga|ant|die Ameise|la formica|a formiga
🦁|2|el león|lion|der Löwe|il leone|o leão
🐘|2|el elefante|elephant|der Elefant|l'elefante|o elefante
🐒|2|el mono|monkey|der Affe|la scimmia|o macaco
🐻|2|el oso|bear|der Bär|l'orso|o urso
🐺|3|el lobo|wolf|der Wolf|il lupo|o lobo
🦊|3|el zorro|fox|der Fuchs|la volpe|a raposa
🐬|3|el delfín|dolphin|der Delfin|il delfino|o golfinho
🦒|2|la jirafa|giraffe|die Giraffe|la giraffa|a girafa
🦓|2|la cebra|zebra|das Zebra|la zebra|a zebra
🐊|2|el cocodrilo|crocodile|das Krokodil|il coccodrillo|o crocodilo
🐸|1|la rana|frog|der Frosch|la rana|o sapo
🦘|3|el canguro|kangaroo|das Känguru|il canguro|o canguru
🐪|3|el camello|camel|das Kamel|il cammello|o camelo
🦔|3|el erizo|hedgehog|der Igel|il riccio|o ouriço
🐿️|2|la ardilla|squirrel|das Eichhörnchen|lo scoiattolo|o esquilo
🦇|3|el murciélago|bat|die Fledermaus|il pipistrello|o morcego
🐐|2|la cabra|goat|die Ziege|la capra|a cabra` },
  naturaleza: { emoji: '🌳', names: 'Naturaleza y clima|Nature and weather|Natur und Wetter|Natura e tempo|Natureza e clima', rows: `
☀️|1|el sol|sun|die Sonne|il sole|o sol
🌙|1|la luna|moon|der Mond|la luna|a lua
⭐|1|la estrella|star|der Stern|la stella|a estrela
☁️|1|la nube|cloud|die Wolke|la nuvola|a nuvem
🌧️|1|la lluvia|rain|der Regen|la pioggia|a chuva
❄️|2|la nieve|snow|der Schnee|la neve|a neve
⚡|2|el rayo|lightning|der Blitz|il fulmine|o raio
🌈|2|el arcoíris|rainbow|der Regenbogen|l'arcobaleno|o arco-íris
🌬️|2|el viento|wind|der Wind|il vento|o vento
🌳|1|el árbol|tree|der Baum|l'albero|a árvore
🌸|1|la flor|flower|die Blume|il fiore|a flor
🍃|2|la hoja|leaf|das Blatt|la foglia|a folha
⛰️|2|la montaña|mountain|der Berg|la montagna|a montanha
🌊|2|la ola|wave|die Welle|l'onda|a onda
🏖️|1|la playa|beach|der Strand|la spiaggia|a praia
🏝️|3|la isla|island|die Insel|l'isola|a ilha
🌋|3|el volcán|volcano|der Vulkan|il vulcano|o vulcão
🏞️|3|el río|river|der Fluss|il fiume|o rio
🌫️|2|la niebla|fog|der Nebel|la nebbia|a neblina
🌪️|3|el tornado|tornado|der Tornado|il tornado|o tornado
🏜️|3|el desierto|desert|die Wüste|il deserto|o deserto
🌲|2|el bosque|forest|der Wald|il bosco|a floresta` },
  ciudad: { emoji: '🏙️', names: 'La ciudad|The city|Die Stadt|La città|A cidade', rows: `
🏥|2|el hospital|hospital|das Krankenhaus|l'ospedale|o hospital
🏫|2|la escuela|school|die Schule|la scuola|a escola
🏦|2|el banco|bank|die Bank|la banca|o banco
🏪|1|el negocio|shop|der Laden|il negozio|a loja
🛒|2|el supermercado|supermarket|der Supermarkt|il supermercato|o supermercado
🏨|2|el hotel|hotel|das Hotel|l'albergo|o hotel
⛪|2|la iglesia|church|die Kirche|la chiesa|a igreja
🏛️|3|el museo|museum|das Museum|il museo|o museu
🏟️|3|el estadio|stadium|das Stadion|lo stadio|o estádio
⛲|3|la fuente|fountain|der Brunnen|la fontana|a fonte
🌉|2|el puente|bridge|die Brücke|il ponte|a ponte
🚦|2|el semáforo|traffic light|die Ampel|il semaforo|o semáforo
🏤|3|el correo|post office|die Post|l'ufficio postale|os correios
💊|2|la farmacia|pharmacy|die Apotheke|la farmacia|a farmácia
☕|1|el bar|café|das Café|il bar|o café` },
  transporte: { emoji: '🚆', names: 'Transporte y viajes|Transport and travel|Verkehr und Reisen|Trasporti e viaggi|Transporte e viagem', rows: `
🚗|1|el auto|car|das Auto|la macchina|o carro
🚌|1|el colectivo|bus|der Bus|l'autobus|o ônibus
🚆|1|el tren|train|der Zug|il treno|o trem
✈️|1|el avión|plane|das Flugzeug|l'aereo|o avião
🚲|1|la bicicleta|bicycle|das Fahrrad|la bicicletta|a bicicleta
🏍️|2|la moto|motorbike|das Motorrad|la moto|a moto
🚕|2|el taxi|taxi|das Taxi|il taxi|o táxi
🚢|2|el barco|ship|das Schiff|la nave|o navio
🚇|2|el subte|underground|die U-Bahn|la metro|o metrô
🛴|3|el monopatín|scooter|der Roller|il monopattino|o patinete
🧳|2|la valija|suitcase|der Koffer|la valigia|a mala
🎫|2|el boleto|ticket|die Fahrkarte|il biglietto|a passagem
🗺️|2|el mapa|map|die Landkarte|la mappa|o mapa
🛂|3|el pasaporte|passport|der Reisepass|il passaporto|o passaporte
⛽|3|la estación de servicio|petrol station|die Tankstelle|il distributore|o posto de gasolina` },
  trabajo: { emoji: '💼', names: 'Trabajos y oficina|Jobs and office|Berufe und Büro|Lavori e ufficio|Profissões e escritório', rows: `
🧑‍⚕️|1|el médico|doctor|der Arzt|il medico|o médico
🧑‍🍳|2|el cocinero|cook|der Koch|il cuoco|o cozinheiro
🧑‍🏫|1|el profesor|teacher|der Lehrer|l'insegnante|o professor
👮|2|el policía|police officer|der Polizist|il poliziotto|o policial
🧑‍🚒|2|el bombero|firefighter|der Feuerwehrmann|il pompiere|o bombeiro
🧑‍🌾|3|el agricultor|farmer|der Bauer|il contadino|o agricultor
🧑‍🔧|3|el mecánico|mechanic|der Mechaniker|il meccanico|o mecânico
🧑‍💻|2|el programador|programmer|der Programmierer|il programmatore|o programador
💻|1|la computadora|computer|der Computer|il computer|o computador
📱|1|el celular|mobile phone|das Handy|il cellulare|o celular
📧|2|el correo electrónico|email|die E-Mail|l'email|o e-mail
📅|2|el calendario|calendar|der Kalender|il calendario|o calendário
✏️|1|el lápiz|pencil|der Bleistift|la matita|o lápis
🖊️|1|la birome|pen|der Kugelschreiber|la penna|a caneta
📎|3|el clip|paper clip|die Büroklammer|la graffetta|o clipe
✂️|2|la tijera|scissors|die Schere|le forbici|a tesoura` },
  ocio: { emoji: '⚽', names: 'Deportes y tiempo libre|Sport and free time|Sport und Freizeit|Sport e tempo libero|Esporte e lazer', rows: `
⚽|1|el fútbol|football|der Fußball|il calcio|o futebol
🏀|2|el básquet|basketball|der Basketball|la pallacanestro|o basquete
🎾|2|el tenis|tennis|das Tennis|il tennis|o tênis
🏊|2|la natación|swimming|das Schwimmen|il nuoto|a natação
🚴|2|el ciclismo|cycling|das Radfahren|il ciclismo|o ciclismo
🎸|2|la guitarra|guitar|die Gitarre|la chitarra|o violão
🎹|3|el piano|piano|das Klavier|il pianoforte|o piano
🎨|3|la pintura|painting|die Malerei|la pittura|a pintura
📚|1|el libro|book|das Buch|il libro|o livro
🎬|2|la película|film|der Film|il film|o filme
🎮|2|el videojuego|video game|das Videospiel|il videogioco|o videogame
🃏|3|las cartas|playing cards|die Spielkarten|le carte|as cartas
♟️|3|el ajedrez|chess|das Schach|gli scacchi|o xadrez
🎤|3|el karaoke|karaoke|das Karaoke|il karaoke|o karaokê` },
  colores: { emoji: '🎨', names: 'Colores|Colours|Farben|Colori|Cores', rows: `
🔴|1|rojo|red|rot|rosso|vermelho
🟠|1|naranja|orange|orange|arancione|laranja
🟡|1|amarillo|yellow|gelb|giallo|amarelo
🟢|1|verde|green|grün|verde|verde
🔵|1|azul|blue|blau|blu|azul
🟣|2|violeta|purple|lila|viola|roxo
🟤|2|marrón|brown|braun|marrone|marrom
⚫|1|negro|black|schwarz|nero|preto
⚪|1|blanco|white|weiß|bianco|branco
🩶|2|gris|grey|grau|grigio|cinza
🩷|2|rosa|pink|rosa|rosa|rosa` },
  familia: { emoji: '👪', names: 'La familia|The family|Die Familie|La famiglia|A família', rows: `
👩|1|la madre|mother|die Mutter|la madre|a mãe
👨|1|el padre|father|der Vater|il padre|o pai
👧|1|la hija|daughter|die Tochter|la figlia|a filha
👦|1|el hijo|son|der Sohn|il figlio|o filho
👵|1|la abuela|grandmother|die Großmutter|la nonna|a avó
👴|1|el abuelo|grandfather|der Großvater|il nonno|o avô
👶|1|el bebé|baby|das Baby|il neonato|o bebê
👫|2|los hermanos|siblings|die Geschwister|i fratelli|os irmãos
💑|2|la pareja|couple|das Paar|la coppia|o casal
👰|3|la novia|bride|die Braut|la sposa|a noiva
🤵|3|el novio|groom|der Bräutigam|lo sposo|o noivo
👨‍👩‍👧|1|la familia|family|die Familie|la famiglia|a família
🧑‍🤝‍🧑|1|los amigos|friends|die Freunde|gli amici|os amigos
👩‍❤️‍👨|3|los novios|couple in love|das Liebespaar|i fidanzati|os namorados` },
  emociones: { emoji: '😊', names: 'Emociones|Feelings|Gefühle|Emozioni|Emoções', rows: `
😊|1|contento|happy|froh|contento|feliz
😢|1|triste|sad|traurig|triste|triste
😠|1|enojado|angry|wütend|arrabbiato|bravo
😨|2|asustado|scared|ängstlich|spaventato|assustado
😴|1|cansado|tired|müde|stanco|cansado
😲|2|sorprendido|surprised|überrascht|sorpreso|surpreso
😳|3|avergonzado|embarrassed|verlegen|imbarazzato|envergonhado
😰|2|nervioso|nervous|nervös|nervoso|nervoso
😌|2|tranquilo|calm|ruhig|tranquillo|tranquilo
🤒|2|enfermo|ill|krank|malato|doente
🥰|2|enamorado|in love|verliebt|innamorato|apaixonado
😒|3|aburrido|bored|gelangweilt|annoiato|entediado
🤔|3|pensativo|thoughtful|nachdenklich|pensieroso|pensativo
😂|2|muerto de risa|in stitches|kaputtlachen|morto dal ridere|morrendo de rir
😭|2|llorando|crying|weinend|in lacrime|chorando
🤯|3|alucinado|mind-blown|fassungslos|sbalordito|chocado
😋|2|con hambre|hungry|hungrig|affamato|com fome
🥶|2|con frío|freezing|eiskalt|congelato|congelado` },
  salud: { emoji: '🩺', names: 'Salud|Health|Gesundheit|Salute|Saúde', rows: `
🤧|2|el resfrío|cold|die Erkältung|il raffreddore|o resfriado
🤕|2|el dolor de cabeza|headache|die Kopfschmerzen|il mal di testa|a dor de cabeça
🌡️|2|la fiebre|fever|das Fieber|la febbre|a febre
💊|1|la pastilla|pill|die Tablette|la pastiglia|o comprimido
💉|2|la vacuna|vaccine|die Impfung|il vaccino|a vacina
🩹|2|la curita|plaster|das Pflaster|il cerotto|o curativo
🩺|1|el médico de guardia|on-call doctor|der Notarzt|la guardia medica|o plantonista
🚑|2|la ambulancia|ambulance|der Krankenwagen|l'ambulanza|a ambulância
🦷|3|el dentista|dentist|der Zahnarzt|il dentista|o dentista
🧴|3|la crema|cream|die Creme|la crema|o creme
🩼|3|la muleta|crutch|die Krücke|la stampella|a muleta
😷|3|el barbijo|face mask|die Maske|la mascherina|a máscara` },
  compras: { emoji: '🛍️', names: 'Compras|Shopping|Einkaufen|Spesa e negozi|Compras', rows: `
🛍️|1|la bolsa|bag|die Tüte|la busta|a sacola
💶|1|la plata|money|das Geld|i soldi|o dinheiro
💳|1|la tarjeta|card|die Karte|la carta|o cartão
🧾|2|el ticket|receipt|der Kassenbon|lo scontrino|o recibo
🏷️|2|la etiqueta de precio|price tag|das Preisschild|il cartellino|a etiqueta
🛒|2|el carrito|trolley|der Einkaufswagen|il carrello|o carrinho
🧺|2|la canasta|basket|der Korb|il cestino|a cesta
⚖️|3|la balanza|scales|die Waage|la bilancia|a balança
🪙|2|la moneda|coin|die Münze|la moneta|a moeda
🏧|3|el cajero automático|cash machine|der Geldautomat|il bancomat|o caixa eletrônico
📦|2|el paquete|parcel|das Paket|il pacco|o pacote
🎁|1|el regalo|present|das Geschenk|il regalo|o presente` },
  restaurante: { emoji: '🍽️', names: 'En el restaurante|At the restaurant|Im Restaurant|Al ristorante|No restaurante', rows: `
📋|1|el menú|menu|die Speisekarte|il menù|o cardápio
🧑‍🍳|2|el mozo|waiter|der Kellner|il cameriere|o garçom
🪑|2|la mesa reservada|reserved table|der reservierte Tisch|il tavolo prenotato|a mesa reservada
🥗|1|la ensalada|salad|der Salat|l'insalata|a salada
🍖|2|el plato principal|main course|das Hauptgericht|il secondo|o prato principal
🍮|2|el postre|dessert|der Nachtisch|il dolce|a sobremesa
🧾|1|la cuenta|bill|die Rechnung|il conto|a conta
💰|2|la propina|tip|das Trinkgeld|la mancia|a gorjeta
🥖|3|el pan de la casa|bread basket|der Brotkorb|il coperto|o couvert
🍝|2|la entrada|starter|die Vorspeise|l'antipasto|a entrada
🍷|3|la carta de vinos|wine list|die Weinkarte|la carta dei vini|a carta de vinhos
🧂|3|el aceite y vinagre|oil and vinegar|Öl und Essig|olio e aceto|azeite e vinagre` },
  herramientas: { emoji: '🔧', names: 'Herramientas|Tools|Werkzeuge|Attrezzi|Ferramentas', rows: `
🔨|1|el martillo|hammer|der Hammer|il martello|o martelo
🔧|2|la llave inglesa|spanner|der Schraubenschlüssel|la chiave inglese|a chave inglesa
🪛|2|el destornillador|screwdriver|der Schraubenzieher|il cacciavite|a chave de fenda
🪚|2|la sierra|saw|die Säge|la sega|o serrote
🔩|3|el tornillo|screw|die Schraube|la vite|o parafuso
📏|2|la regla|ruler|das Lineal|il righello|a régua
🪜|2|la escalera|ladder|die Leiter|la scala|a escada
🔦|1|la linterna|torch|die Taschenlampe|la torcia|a lanterna
🧰|2|la caja de herramientas|toolbox|der Werkzeugkasten|la cassetta degli attrezzi|a caixa de ferramentas
🪝|3|el gancho|hook|der Haken|il gancio|o gancho
🧲|3|el imán|magnet|der Magnet|la calamita|o ímã
🔋|2|la pila|battery|die Batterie|la pila|a pilha` },
  escuela: { emoji: '🎒', names: 'La escuela|School|Die Schule|La scuola|A escola', rows: `
🎒|1|la mochila|backpack|der Rucksack|lo zaino|a mochila
📓|1|el cuaderno|notebook|das Heft|il quaderno|o caderno
📕|1|el libro de texto|textbook|das Schulbuch|il libro di testo|o livro didático
🖍️|2|el crayón|crayon|der Wachsmalstift|il pastello|o giz de cera
🧮|3|el ábaco|abacus|der Abakus|l'abaco|o ábaco
📐|3|la escuadra|set square|das Geodreieck|la squadra|o esquadro
🧑‍🎓|2|el alumno|pupil|der Schüler|l'alunno|o aluno
📝|2|el examen|exam|die Prüfung|l'esame|a prova
🏫|1|el aula|classroom|das Klassenzimmer|l'aula|a sala de aula
🔔|2|el recreo|break|die Pause|la ricreazione|o recreio
🌍|2|el globo terráqueo|globe|der Globus|il mappamondo|o globo
🖋️|3|la lapicera|fountain pen|der Füller|la stilografica|a caneta-tinteiro` },
  fiesta: { emoji: '🎉', names: 'Fiestas y celebraciones|Parties and celebrations|Feste und Feiern|Feste e celebrazioni|Festas e comemorações', rows: `
🎂|1|la torta de cumpleaños|birthday cake|die Geburtstagstorte|la torta di compleanno|o bolo de aniversário
🎈|1|el globo|balloon|der Luftballon|il palloncino|o balão
🎁|1|el regalo|present|das Geschenk|il regalo|o presente
🕯️|2|la vela|candle|die Kerze|la candela|a vela
🎉|2|la fiesta|party|die Party|la festa|a festa
🥂|2|el brindis|toast|der Toast|il brindisi|o brinde
🎆|2|los fuegos artificiales|fireworks|das Feuerwerk|i fuochi d'artificio|os fogos de artifício
🎄|2|el árbol de Navidad|Christmas tree|der Weihnachtsbaum|l'albero di Natale|a árvore de Natal
💃|2|el baile|dance|der Tanz|il ballo|a dança
💌|3|la invitación|invitation|die Einladung|l'invito|o convite
🎭|3|el carnaval|carnival|der Karneval|il carnevale|o carnaval
💒|3|el casamiento|wedding|die Hochzeit|il matrimonio|o casamento` },
  numeros: { emoji: '🔢', names: 'Números|Numbers|Zahlen|Numeri|Números', rows: `
0️⃣|1|cero|zero|null|zero|zero
1️⃣|1|uno|one|eins|uno|um
2️⃣|1|dos|two|zwei|due|dois
3️⃣|1|tres|three|drei|tre|três
4️⃣|1|cuatro|four|vier|quattro|quatro
5️⃣|1|cinco|five|fünf|cinque|cinco
6️⃣|1|seis|six|sechs|sei|seis
7️⃣|1|siete|seven|sieben|sette|sete
8️⃣|1|ocho|eight|acht|otto|oito
9️⃣|1|nueve|nine|neun|nove|nove
🔟|1|diez|ten|zehn|dieci|dez
💯|2|cien|one hundred|hundert|cento|cem` },
  tiempo: { emoji: '⏰', names: 'El tiempo y el calendario|Time and calendar|Zeit und Kalender|Tempo e calendario|Tempo e calendário', rows: `
⏰|1|el despertador|alarm clock|der Wecker|la sveglia|o despertador
⌚|1|el reloj|watch|die Uhr|l'orologio|o relógio
⏳|3|el reloj de arena|hourglass|die Sanduhr|la clessidra|a ampulheta
📆|2|el calendario|calendar|der Kalender|il calendario|o calendário
🌅|1|la mañana|morning|der Morgen|la mattina|a manhã
🌇|1|la tarde|evening|der Abend|la sera|a tarde
🌃|1|la noche|night|die Nacht|la notte|a noite
🌷|2|la primavera|spring|der Frühling|la primavera|a primavera
😎|2|el verano|summer|der Sommer|l'estate|o verão
🍂|2|el otoño|autumn|der Herbst|l'autunno|o outono
⛄|2|el invierno|winter|der Winter|l'inverno|o inverno
🗓️|3|el fin de semana|weekend|das Wochenende|il fine settimana|o fim de semana` },
  mar: { emoji: '🌊', names: 'El mar y la playa|Sea and beach|Meer und Strand|Mare e spiaggia|Mar e praia', rows: `
🐚|2|el caracol de mar|seashell|die Muschel|la conchiglia|a concha
🦀|2|el cangrejo|crab|die Krabbe|il granchio|o caranguejo
🐙|2|el pulpo|octopus|der Krake|il polpo|o polvo
🦈|2|el tiburón|shark|der Hai|lo squalo|o tubarão
🐳|2|la ballena|whale|der Wal|la balena|a baleia
⚓|3|el ancla|anchor|der Anker|l'ancora|a âncora
⛵|2|el velero|sailing boat|das Segelboot|la barca a vela|o veleiro
🏄|2|el surf|surfing|das Surfen|il surf|o surfe
🩱|2|la malla|swimsuit|der Badeanzug|il costume da bagno|o maiô
🕶️|1|los anteojos de sol|sunglasses|die Sonnenbrille|gli occhiali da sole|os óculos de sol
🧴|2|el protector solar|sun cream|die Sonnencreme|la crema solare|o protetor solar
⛱️|1|la sombrilla|beach umbrella|der Sonnenschirm|l'ombrellone|o guarda-sol
🦞|3|la langosta|lobster|der Hummer|l'aragosta|a lagosta
🪸|3|el coral|coral|die Koralle|il corallo|o coral` },
  bichos: { emoji: '🐞', names: 'Insectos y bichos|Insects and bugs|Insekten|Insetti|Insetos', rows: `
🐞|2|la vaquita de San Antonio|ladybird|der Marienkäfer|la coccinella|a joaninha
🦟|1|el mosquito|mosquito|die Mücke|la zanzara|o pernilongo
🪰|1|la mosca|fly|die Fliege|la mosca|a mosca
🕷️|1|la araña|spider|die Spinne|il ragno|a aranha
🦂|3|el escorpión|scorpion|der Skorpion|lo scorpione|o escorpião
🐌|2|el caracol|snail|die Schnecke|la lumaca|o caracol
🪱|3|la lombriz|worm|der Wurm|il verme|a minhoca
🦗|3|el grillo|cricket|die Grille|il grillo|o grilo
🐛|2|la oruga|caterpillar|die Raupe|il bruco|a lagarta
🪳|2|la cucaracha|cockroach|die Kakerlake|lo scarafaggio|a barata
🦋|1|la mariposa|butterfly|der Schmetterling|la farfalla|a borboleta
🐝|1|la abeja|bee|die Biene|l'ape|a abelha` },
  aves: { emoji: '🦜', names: 'Aves|Birds|Vögel|Uccelli|Aves', rows: `
🦅|2|el águila|eagle|der Adler|l'aquila|a águia
🦉|2|el búho|owl|die Eule|il gufo|a coruja
🦜|2|el loro|parrot|der Papagei|il pappagallo|o papagaio
🐧|1|el pingüino|penguin|der Pinguin|il pinguino|o pinguim
🦢|2|el cisne|swan|der Schwan|il cigno|o cisne
🦩|3|el flamenco|flamingo|der Flamingo|il fenicottero|o flamingo
🕊️|1|la paloma|dove|die Taube|la colomba|a pomba
🦚|3|el pavo real|peacock|der Pfau|il pavone|o pavão
🐓|1|el gallo|rooster|der Hahn|il gallo|o galo
🦃|2|el pavo|turkey|der Truthahn|il tacchino|o peru
🐤|1|el pollito|chick|das Küken|il pulcino|o pintinho
🪶|3|la pluma|feather|die Feder|la piuma|a pena` },
  musica: { emoji: '🎵', names: 'Música|Music|Musik|Musica|Música', rows: `
🥁|2|la batería|drums|das Schlagzeug|la batteria|a bateria
🎺|2|la trompeta|trumpet|die Trompete|la tromba|o trompete
🎻|2|el violín|violin|die Geige|il violino|o violino
🎷|2|el saxofón|saxophone|das Saxofon|il sassofono|o saxofone
🪗|3|el acordeón|accordion|das Akkordeon|la fisarmonica|o acordeão
🎤|1|el micrófono|microphone|das Mikrofon|il microfono|o microfone
🎧|1|los auriculares|headphones|die Kopfhörer|le cuffie|os fones de ouvido
🎼|3|la partitura|sheet music|die Noten|lo spartito|a partitura
📻|2|la radio|radio|das Radio|la radio|o rádio
🎵|1|la canción|song|das Lied|la canzone|a música
🪈|3|la flauta|flute|die Flöte|il flauto|a flauta
🎶|2|la melodía|melody|die Melodie|la melodia|a melodia` },
  tecnologia: { emoji: '💻', names: 'Tecnología|Technology|Technik|Tecnologia|Tecnologia', rows: `
⌨️|1|el teclado|keyboard|die Tastatur|la tastiera|o teclado
🖱️|1|el mouse|mouse|die Maus|il mouse|o mouse
🖨️|2|la impresora|printer|der Drucker|la stampante|a impressora
📷|1|la cámara de fotos|camera|der Fotoapparat|la macchina fotografica|a câmera
📺|1|la tele|television|der Fernseher|la televisione|a televisão
🔌|2|el enchufe|plug|der Stecker|la spina|a tomada
🔋|2|la batería|battery|der Akku|la batteria|a bateria
🖥️|2|el monitor|monitor|der Bildschirm|lo schermo|o monitor
☎️|2|el teléfono fijo|landline|das Festnetztelefon|il telefono fisso|o telefone fixo
📡|3|la antena|antenna|die Antenne|l'antenna|a antena
💾|3|el disquete|floppy disk|die Diskette|il floppy|o disquete
🎮|1|el joystick|controller|der Controller|il joystick|o controle
🔊|2|el parlante|speaker|der Lautsprecher|la cassa|a caixa de som
📶|3|el wifi|wifi|das WLAN|il wifi|o wi-fi` },
  oficios: { emoji: '👷', names: 'Más profesiones|More jobs|Weitere Berufe|Altri mestieri|Mais profissões', rows: `
🧑‍✈️|2|el piloto|pilot|der Pilot|il pilota|o piloto
🧑‍🎨|2|el pintor|painter|der Maler|il pittore|o pintor
🧑‍🔬|2|el científico|scientist|der Wissenschaftler|lo scienziato|o cientista
🧑‍⚖️|3|el juez|judge|der Richter|il giudice|o juiz
🧑‍🚀|3|el astronauta|astronaut|der Astronaut|l'astronauta|o astronauta
🕵️|3|el detective|detective|der Detektiv|l'investigatore|o detetive
🧑‍💼|2|el oficinista|office worker|der Büroangestellte|l'impiegato|o funcionário de escritório
👷|2|el obrero|construction worker|der Bauarbeiter|l'operaio|o pedreiro
💇|2|el peluquero|hairdresser|der Friseur|il parrucchiere|o cabeleireiro
🧑‍🎤|2|el cantante|singer|der Sänger|il cantante|o cantor
🧑‍🍼|3|la niñera|babysitter|der Babysitter|la babysitter|a babá
💁|3|la recepcionista|receptionist|die Empfangsdame|la receptionist|a recepcionista` },
  lugares: { emoji: '🏰', names: 'Edificios y lugares|Buildings and places|Gebäude und Orte|Edifici e luoghi|Prédios e lugares', rows: `
🏢|2|el edificio de oficinas|office building|das Bürogebäude|il palazzo di uffici|o prédio comercial
🏭|2|la fábrica|factory|die Fabrik|la fabbrica|a fábrica
🏰|2|el castillo|castle|die Burg|il castello|o castelo
🗼|2|la torre|tower|der Turm|la torre|a torre
⛺|2|la carpa|tent|das Zelt|la tenda|a barraca
🏡|1|la casa con jardín|house with a garden|das Haus mit Garten|la casa con giardino|a casa com jardim
🏚️|3|la casa abandonada|abandoned house|das verlassene Haus|la casa abbandonata|a casa abandonada
🕌|3|la mezquita|mosque|die Moschee|la moschea|a mesquita
🗽|3|la estatua|statue|die Statue|la statua|a estátua
🏘️|2|el barrio|neighbourhood|das Viertel|il quartiere|o bairro
🏗️|3|la obra en construcción|building site|die Baustelle|il cantiere|a obra
🎡|2|la vuelta al mundo|Ferris wheel|das Riesenrad|la ruota panoramica|a roda-gigante` },
  deportes: { emoji: '🏐', names: 'Más deportes|More sports|Mehr Sportarten|Altri sport|Mais esportes', rows: `
🏐|1|el vóley|volleyball|der Volleyball|la pallavolo|o vôlei
🏈|3|el fútbol americano|American football|der Football|il football americano|o futebol americano
⚾|3|el béisbol|baseball|der Baseball|il baseball|o beisebol
🏉|2|el rugby|rugby|das Rugby|il rugby|o rúgbi
🏓|2|el ping-pong|table tennis|das Tischtennis|il ping-pong|o pingue-pongue
🥊|2|el boxeo|boxing|das Boxen|il pugilato|o boxe
⛷️|2|el esquí|skiing|das Skifahren|lo sci|o esqui
🧗|3|la escalada|climbing|das Klettern|l'arrampicata|a escalada
🏇|3|la equitación|horse riding|das Reiten|l'equitazione|a equitação
🤿|3|el buceo|diving|das Tauchen|le immersioni|o mergulho
🏋️|2|las pesas|weightlifting|das Gewichtheben|il sollevamento pesi|a musculação
🧘|2|el yoga|yoga|das Yoga|lo yoga|a ioga
🏃|1|el running|running|das Laufen|la corsa|a corrida
⛳|3|el golf|golf|das Golf|il golf|o golfe` },
  higiene: { emoji: '🪥', names: 'Higiene y baño|Hygiene and bathroom|Hygiene und Bad|Igiene e bagno|Higiene e banheiro', rows: `
🪥|1|el cepillo de dientes|toothbrush|die Zahnbürste|lo spazzolino|a escova de dentes
🧼|1|el jabón|soap|die Seife|il sapone|o sabonete
🧻|1|el papel higiénico|toilet paper|das Klopapier|la carta igienica|o papel higiênico
🪒|2|la afeitadora|razor|der Rasierer|il rasoio|o barbeador
🧴|2|el champú|shampoo|das Shampoo|lo shampoo|o xampu
🪮|2|el peine|comb|der Kamm|il pettine|o pente
🛁|2|el baño de inmersión|bath|das Bad|il bagno|o banho de banheira
🧽|2|la esponja de baño|bath sponge|der Badeschwamm|la spugna da bagno|a bucha
💈|3|la peluquería|barber's|der Friseursalon|il barbiere|a barbearia
🦷|2|la pasta de dientes|toothpaste|die Zahnpasta|il dentifricio|a pasta de dente
💅|3|el esmalte de uñas|nail polish|der Nagellack|lo smalto|o esmalte` },
  plantas: { emoji: '🌻', names: 'Plantas y jardín|Plants and garden|Pflanzen und Garten|Piante e giardino|Plantas e jardim', rows: `
🌻|1|el girasol|sunflower|die Sonnenblume|il girasole|o girassol
🌹|1|la rosa|rose|die Rose|la rosa|a rosa
🌷|2|el tulipán|tulip|die Tulpe|il tulipano|a tulipa
🌵|1|el cactus|cactus|der Kaktus|il cactus|o cacto
🌴|2|la palmera|palm tree|die Palme|la palma|a palmeira
🌲|2|el pino|pine tree|die Tanne|il pino|o pinheiro
🌾|3|el trigo|wheat|der Weizen|il grano|o trigo
🌱|2|el brote|sprout|der Keimling|il germoglio|o broto
🍀|2|el trébol|clover|das Kleeblatt|il trifoglio|o trevo
💐|2|el ramo de flores|bouquet|der Blumenstrauß|il mazzo di fiori|o buquê
🪻|3|la lavanda|lavender|der Lavendel|la lavanda|a lavanda
🍁|3|la hoja de otoño|autumn leaf|das Herbstblatt|la foglia d'autunno|a folha de outono
🪨|2|la piedra|stone|der Stein|la pietra|a pedra` },
  snacks: { emoji: '🍔', names: 'Comida rápida y dulces|Fast food and sweets|Fast Food und Süßes|Cibo veloce e dolci|Lanches e doces', rows: `
🍔|1|la hamburguesa|burger|der Hamburger|l'hamburger|o hambúrguer
🌭|1|el pancho|hot dog|der Hotdog|l'hot dog|o cachorro-quente
🍟|1|las papas fritas|chips|die Pommes|le patatine fritte|a batata frita
🌮|2|el taco|taco|der Taco|il taco|o taco
🥐|1|la medialuna|croissant|das Croissant|il cornetto|o croissant
🥞|2|los panqueques|pancakes|die Pfannkuchen|le crêpe|as panquecas
🧇|3|el waffle|waffle|die Waffel|il waffle|o waffle
🥓|2|la panceta|bacon|der Speck|la pancetta|o bacon
🍫|1|el chocolate|chocolate|die Schokolade|il cioccolato|o chocolate
🍪|1|la galletita|biscuit|der Keks|il biscotto|o biscoito
🍩|2|la dona|doughnut|der Donut|la ciambella|a rosquinha
🥜|2|el maní|peanuts|die Erdnüsse|le arachidi|o amendoim
🍿|1|el pochoclo|popcorn|das Popcorn|i popcorn|a pipoca
🥟|2|la empanada|empanada|die Teigtasche|il raviolo fritto|o pastel
🍬|1|el caramelo|sweet|das Bonbon|la caramella|a bala` },
  accesorios: { emoji: '👒', names: 'Accesorios y más ropa|Accessories and more clothes|Accessoires und mehr Kleidung|Accessori e altri vestiti|Acessórios e mais roupas', rows: `
👒|2|el sombrero|hat|der Hut|il cappello|o chapéu
🎩|3|la galera|top hat|der Zylinder|il cilindro|a cartola
👙|2|la bikini|bikini|der Bikini|il bikini|o biquíni
🩲|2|el calzoncillo|underpants|die Unterhose|le mutande|a cueca
🥾|3|los borcegos|hiking boots|die Wanderschuhe|gli scarponi|as botas de trilha
👡|2|las sandalias|sandals|die Sandalen|i sandali|as sandálias
🩴|1|las ojotas|flip-flops|die Flip-Flops|le infradito|os chinelos
👛|3|el monedero|purse|das Portemonnaie|il borsellino|o porta-moedas
💼|2|el maletín|briefcase|die Aktentasche|la valigetta|a pasta
👑|2|la corona|crown|die Krone|la corona|a coroa
💄|2|el lápiz labial|lipstick|der Lippenstift|il rossetto|o batom
🧶|3|el ovillo de lana|ball of wool|das Wollknäuel|il gomitolo|o novelo
🎀|2|el moño|bow|die Schleife|il fiocco|o laço
🥻|3|el sari|sari|der Sari|il sari|o sári` },
  vehiculos: { emoji: '🚑', names: 'Más vehículos|More vehicles|Mehr Fahrzeuge|Altri veicoli|Mais veículos', rows: `
🚑|2|la ambulancia|ambulance|der Krankenwagen|l'ambulanza|a ambulância
🚒|2|el camión de bomberos|fire engine|das Feuerwehrauto|il camion dei pompieri|o caminhão de bombeiros
🚓|2|el patrullero|police car|das Polizeiauto|la volante|a viatura
🚚|1|el camión|lorry|der Lastwagen|il camion|o caminhão
🚜|2|el tractor|tractor|der Traktor|il trattore|o trator
🚁|2|el helicóptero|helicopter|der Hubschrauber|l'elicottero|o helicóptero
🚀|2|el cohete|rocket|die Rakete|il razzo|o foguete
🛶|3|la canoa|canoe|das Kanu|la canoa|a canoa
🚤|3|la lancha|speedboat|das Motorboot|il motoscafo|a lancha
🚠|3|el teleférico|cable car|die Seilbahn|la funivia|o teleférico
🛵|2|la Vespa|moped|der Motorroller|lo scooter|a lambreta
🚐|2|la combi|minibus|der Kleinbus|il pulmino|a van
🚂|2|la locomotora|locomotive|die Lokomotive|la locomotiva|a locomotiva
🛞|2|la rueda|wheel|das Rad|la ruota|a roda
🚧|3|el corte de calle|roadworks|die Straßensperre|i lavori stradali|a obra na pista` },
  espacio: { emoji: '🪐', names: 'Espacio y ciencia|Space and science|Weltraum und Wissenschaft|Spazio e scienza|Espaço e ciência', rows: `
🌍|1|la Tierra|Earth|die Erde|la Terra|a Terra
🪐|2|el planeta|planet|der Planet|il pianeta|o planeta
☄️|3|el cometa|comet|der Komet|la cometa|o cometa
🌌|3|la galaxia|galaxy|die Galaxie|la galassia|a galáxia
🔭|2|el telescopio|telescope|das Teleskop|il telescopio|o telescópio
🔬|2|el microscopio|microscope|das Mikroskop|il microscopio|o microscópio
🧪|3|el tubo de ensayo|test tube|das Reagenzglas|la provetta|o tubo de ensaio
🧬|3|el ADN|DNA|die DNA|il DNA|o DNA
🛰️|3|el satélite|satellite|der Satellit|il satellite|o satélite
👽|2|el extraterrestre|alien|der Außerirdische|l'alieno|o alienígena
🌑|2|la luna nueva|new moon|der Neumond|la luna nuova|a lua nova
🌠|2|la estrella fugaz|shooting star|die Sternschnuppe|la stella cadente|a estrela cadente` },
  acciones: { emoji: '🏃', names: 'Acciones (verbos)|Actions (verbs)|Tätigkeiten (Verben)|Azioni (verbi)|Ações (verbos)', rows: `
👋|1|saludar|to wave|winken|salutare|acenar
👏|1|aplaudir|to clap|klatschen|applaudire|aplaudir
🏃|1|correr|to run|rennen|correre|correr
🚶|1|caminar|to walk|gehen|camminare|caminhar
🏊|1|nadar|to swim|schwimmen|nuotare|nadar
💃|1|bailar|to dance|tanzen|ballare|dançar
🎤|1|cantar|to sing|singen|cantare|cantar
😴|1|dormir|to sleep|schlafen|dormire|dormir
✍️|1|escribir|to write|schreiben|scrivere|escrever
📖|1|leer|to read|lesen|leggere|ler
👀|1|mirar|to look|schauen|guardare|olhar
🗣️|1|hablar|to speak|sprechen|parlare|falar
🍽️|1|comer|to eat|essen|mangiare|comer
🥤|1|tomar|to drink|trinken|bere|beber
🤝|2|dar la mano|to shake hands|die Hand geben|stringere la mano|apertar a mão
🙏|2|rezar|to pray|beten|pregare|rezar
🧹|2|barrer|to sweep|fegen|spazzare|varrer
🧗|3|trepar|to climb|klettern|arrampicarsi|escalar
🤗|2|abrazar|to hug|umarmen|abbracciare|abraçar
😘|2|besar|to kiss|küssen|baciare|beijar
🛒|2|hacer las compras|to go shopping|einkaufen|fare la spesa|fazer compras
🧺|3|lavar la ropa|to do the laundry|Wäsche waschen|fare il bucato|lavar roupa` },
  formas: { emoji: '🔺', names: 'Formas, signos y direcciones|Shapes, signs and directions|Formen, Zeichen und Richtungen|Forme, segni e direzioni|Formas, sinais e direções', rows: `
🔺|1|el triángulo|triangle|das Dreieck|il triangolo|o triângulo
⬛|1|el cuadrado|square|das Quadrat|il quadrato|o quadrado
⚪|1|el círculo|circle|der Kreis|il cerchio|o círculo
🔷|2|el rombo|diamond|die Raute|il rombo|o losango
❤️|1|el corazón|heart|das Herz|il cuore|o coração
➕|1|más|plus|plus|più|mais
➖|1|menos|minus|minus|meno|menos
✖️|2|por|times|mal|per|vezes
➗|2|dividido|divided by|geteilt durch|diviso|dividido por
❓|2|la pregunta|question mark|das Fragezeichen|il punto interrogativo|o ponto de interrogação
❗|2|el signo de exclamación|exclamation mark|das Ausrufezeichen|il punto esclamativo|o ponto de exclamação
⬆️|1|arriba|up|oben|su|em cima
⬇️|1|abajo|down|unten|giù|embaixo
⬅️|1|a la izquierda|left|links|a sinistra|à esquerda
➡️|1|a la derecha|right|rechts|a destra|à direita
⤴️|2|derecho|straight on|geradeaus|dritto|em frente` },
  viaje: { emoji: '🛎️', names: 'Viaje y alojamiento|Travel and accommodation|Reise und Unterkunft|Viaggio e alloggio|Viagem e hospedagem', rows: `
🛎️|2|la recepción|reception|die Rezeption|la reception|a recepção
🗝️|2|la llave de la habitación|room key|der Zimmerschlüssel|la chiave della camera|a chave do quarto
🛏️|2|la habitación doble|double room|das Doppelzimmer|la camera doppia|o quarto de casal
🛂|3|el control de pasaportes|passport control|die Passkontrolle|il controllo passaporti|o controle de passaportes
🎟️|2|la entrada|ticket|die Eintrittskarte|il biglietto d'ingresso|o ingresso
📸|1|la foto|photo|das Foto|la foto|a foto
🧭|3|la brújula|compass|der Kompass|la bussola|a bússola
🏕️|2|el camping|campsite|der Campingplatz|il campeggio|o acampamento
🚏|2|la parada de colectivo|bus stop|die Bushaltestelle|la fermata dell'autobus|o ponto de ônibus
🛄|3|el retiro de equipaje|baggage claim|die Gepäckausgabe|il ritiro bagagli|a esteira de bagagem
🛃|3|la aduana|customs|der Zoll|la dogana|a alfândega
💱|3|el cambio de moneda|currency exchange|der Geldwechsel|il cambio valuta|o câmbio
🧳|1|el equipaje de mano|hand luggage|das Handgepäck|il bagaglio a mano|a bagagem de mão
🗺️|2|la guía turística|guidebook|der Reiseführer|la guida turistica|o guia turístico` },
  objetos: { emoji: '🧸', names: 'Objetos de la casa|Things around the house|Dinge im Haus|Oggetti di casa|Objetos da casa', rows: `
🕰️|2|el reloj de pared|wall clock|die Wanduhr|l'orologio da parete|o relógio de parede
🧸|1|el peluche|teddy bear|der Teddybär|l'orsacchiotto|o ursinho de pelúcia
🖼️|2|el cuadro|picture|das Bild|il quadro|o quadro
🧯|3|el matafuegos|fire extinguisher|der Feuerlöscher|l'estintore|o extintor
🪤|3|la trampa para ratones|mousetrap|die Mausefalle|la trappola per topi|a ratoeira
🧷|3|el alfiler de gancho|safety pin|die Sicherheitsnadel|la spilla da balia|o alfinete de segurança
🪡|2|la aguja|needle|die Nadel|l'ago|a agulha
🧵|2|el hilo|thread|der Faden|il filo|a linha
📮|2|el buzón|postbox|der Briefkasten|la cassetta delle lettere|a caixa de correio
🪣|2|el balde|bucket|der Eimer|il secchio|o balde
🔒|2|el candado|padlock|das Vorhängeschloss|il lucchetto|o cadeado
🛎️|3|el timbre|bell|die Klingel|il campanello|a campainha` },
  bar: { emoji: '🍹', names: 'En el bar|At the bar|In der Bar|Al bar|No bar', rows: `
🍹|2|el cóctel|cocktail|der Cocktail|il cocktail|o coquetel
🥃|2|el whisky|whisky|der Whisky|il whisky|o uísque
🍸|3|el martini|martini|der Martini|il martini|o martíni
🧋|3|el bubble tea|bubble tea|der Bubble Tea|il bubble tea|o chá de bolhas
🍶|3|el sake|sake|der Sake|il sakè|o saquê
🥂|2|la copa|glass of wine|das Weinglas|il calice|a taça
🍾|2|la botella|bottle|die Flasche|la bottiglia|a garrafa
🍻|2|la ronda de cervezas|round of beers|die Runde Bier|il giro di birre|a rodada de cerveja
🧊|1|con hielo|on the rocks|mit Eis|con ghiaccio|com gelo
🍋|2|la rodaja de limón|slice of lemon|die Zitronenscheibe|la fetta di limone|a rodela de limão
🥜|2|la picada|bar snacks|die Knabbereien|gli stuzzichini|os petiscos` },
  salvajes: { emoji: '🐯', names: 'Animales salvajes|Wild animals|Wildtiere|Animali selvatici|Animais selvagens', rows: `
🐯|1|el tigre|tiger|der Tiger|la tigre|o tigre
🐼|1|el panda|panda|der Panda|il panda|o panda
🐨|2|el koala|koala|der Koala|il koala|o coala
🦏|2|el rinoceronte|rhino|das Nashorn|il rinoceronte|o rinoceronte
🦛|2|el hipopótamo|hippo|das Nilpferd|l'ippopotamo|o hipopótamo
🦍|2|el gorila|gorilla|der Gorilla|il gorilla|o gorila
🐆|3|el leopardo|leopard|der Leopard|il leopardo|o leopardo
🦌|2|el ciervo|deer|der Hirsch|il cervo|o cervo
🦥|3|el perezoso|sloth|das Faultier|il bradipo|a preguiça
🦦|3|la nutria|otter|der Otter|la lontra|a lontra
🦫|3|el castor|beaver|der Biber|il castoro|o castor
🦙|2|la llama|llama|das Lama|il lama|a lhama
🦭|2|la foca|seal|die Robbe|la foca|a foca
🐻‍❄️|2|el oso polar|polar bear|der Eisbär|l'orso polare|o urso-polar
🦨|3|el zorrino|skunk|das Stinktier|la puzzola|o gambá` },
  mundo: { emoji: '🍣', names: 'Comidas del mundo|World food|Essen aus aller Welt|Cucina dal mondo|Comidas do mundo', rows: `
🍣|2|el sushi|sushi|das Sushi|il sushi|o sushi
🍜|2|el ramen|ramen|die Ramen|il ramen|o lámen
🌯|2|el burrito|burrito|der Burrito|il burrito|o burrito
🥙|2|el kebab|kebab|der Döner|il kebab|o kebab
🍛|2|el curry|curry|das Curry|il curry|o curry
🥘|2|la paella|paella|die Paella|la paella|a paella
🫕|3|la fondue|fondue|das Fondue|la fonduta|o fondue
🥟|3|el dumpling|dumpling|die Teigtasche|il raviolo cinese|o guioza
🧆|3|el falafel|falafel|die Falafel|il falafel|o falafel
🥯|3|el bagel|bagel|der Bagel|il bagel|o bagel
🥨|2|el pretzel|pretzel|die Brezel|il pretzel|o pretzel
🫔|3|el tamal|tamale|die Tamale|il tamale|o tamale
🍤|2|los langostinos fritos|fried prawns|die frittierten Garnelen|i gamberi fritti|o camarão frito` },
  juguetes: { emoji: '🧩', names: 'Juguetes y juegos|Toys and games|Spielzeug und Spiele|Giocattoli e giochi|Brinquedos e jogos', rows: `
🧩|1|el rompecabezas|jigsaw puzzle|das Puzzle|il puzzle|o quebra-cabeça
🎲|1|el dado|dice|der Würfel|il dado|o dado
🪁|2|el barrilete|kite|der Drachen|l'aquilone|a pipa
🪀|2|el yoyó|yo-yo|das Jo-Jo|lo yo-yo|o ioiô
🪅|2|la piñata|piñata|die Piñata|la pignatta|a piñata
🎯|2|el dardo|dart|der Dartpfeil|la freccetta|o dardo
🎳|2|los bolos|bowling|das Bowling|il bowling|o boliche
🛝|1|el tobogán|slide|die Rutsche|lo scivolo|o escorregador
🎠|2|la calesita|merry-go-round|das Karussell|la giostra|o carrossel
🛹|2|la patineta|skateboard|das Skateboard|lo skateboard|o skate
🪆|3|la mamushka|nesting doll|die Matroschka|la matrioska|a matrioska
🃏|3|el comodín|joker|der Joker|il jolly|o curinga
🪄|3|la varita mágica|magic wand|der Zauberstab|la bacchetta magica|a varinha mágica
🪃|3|el bumerán|boomerang|der Bumerang|il boomerang|o bumerangue` },
  dinero: { emoji: '💵', names: 'Dinero y trámites|Money and paperwork|Geld und Behörden|Soldi e pratiche|Dinheiro e burocracia', rows: `
💵|1|el billete|banknote|der Geldschein|la banconota|a nota
💶|2|el euro|euro|der Euro|l'euro|o euro
🧾|2|el recibo|receipt|die Quittung|la ricevuta|o recibo
🐷|2|la alcancía|piggy bank|das Sparschwein|il salvadanaio|o cofrinho
✉️|1|el sobre|envelope|der Umschlag|la busta|o envelope
✍️|2|la firma|signature|die Unterschrift|la firma|a assinatura
📝|2|el formulario|form|das Formular|il modulo|o formulário
🪪|2|el documento|ID card|der Ausweis|la carta d'identità|a carteira de identidade
💸|3|el gasto|expense|die Ausgabe|la spesa|o gasto
📈|3|la suba|rise|der Anstieg|l'aumento|a alta
📉|3|la baja|fall|der Rückgang|il calo|a queda
📊|3|el gráfico|chart|das Diagramm|il grafico|o gráfico
🗳️|3|la urna|ballot box|die Wahlurne|l'urna|a urna` },
  paisaje: { emoji: '⛈️', names: 'Clima y paisaje|Weather and landscape|Wetter und Landschaft|Tempo e paesaggio|Clima e paisagem', rows: `
☔|1|el paraguas|umbrella|der Regenschirm|l'ombrello|o guarda-chuva
⛈️|1|la tormenta|storm|das Gewitter|il temporale|a tempestade
☃️|1|el muñeco de nieve|snowman|der Schneemann|il pupazzo di neve|o boneco de neve
🔥|1|el fuego|fire|das Feuer|il fuoco|o fogo
🌍|1|el mundo|world|die Welt|il mondo|o mundo
🌅|2|el amanecer|sunrise|der Sonnenaufgang|l'alba|o nascer do sol
🌇|2|el atardecer|sunset|der Sonnenuntergang|il tramonto|o pôr do sol
🌡️|2|la temperatura|temperature|die Temperatur|la temperatura|a temperatura
🪵|2|la madera|wood|das Holz|il legno|a madeira
🏞️|2|el lago|lake|der See|il lago|o lago
🏔️|2|el pico nevado|snowy peak|der schneebedeckte Gipfel|la vetta innevata|o pico nevado
💦|2|las gotas|drops|die Tropfen|le gocce|as gotas
🪺|3|el nido|nest|das Nest|il nido|o ninho
🌌|3|la Vía Láctea|Milky Way|die Milchstraße|la Via Lattea|a Via Láctea` },
  cuerpo2: { emoji: '💪', names: 'Más del cuerpo|More of the body|Mehr vom Körper|Altre parti del corpo|Mais do corpo', rows: `
🙂|1|la cara|face|das Gesicht|la faccia|o rosto
💇|1|el pelo|hair|die Haare|i capelli|o cabelo
👄|1|los labios|lips|die Lippen|le labbra|os lábios
👍|1|el pulgar|thumb|der Daumen|il pollice|o polegar
💪|1|el músculo|muscle|der Muskel|il muscolo|o músculo
💅|2|la uña|nail|der Fingernagel|l'unghia|a unha
🧔|2|la barba|beard|der Bart|la barba|a barba
🩸|2|la sangre|blood|das Blut|il sangue|o sangue
👣|2|las huellas|footprints|die Fußspuren|le impronte|as pegadas
😓|2|el sudor|sweat|der Schweiß|il sudore|o suor
🤧|2|el estornudo|sneeze|das Niesen|lo starnuto|o espirro
🤲|3|las palmas de las manos|palms|die Handflächen|i palmi|as palmas das mãos` },
}

const order: LanguageId[] = ['es-AR', 'en', 'de', 'it', 'pt-BR']
const toRecord = (values: string[]) => Object.freeze(Object.fromEntries(order.map((id, index) => [id, values[index] ?? ''])) as Record<LanguageId, string>)

export const topics: readonly Topic[] = Object.freeze(Object.entries(raw).map(([id, topic]) => Object.freeze({
  id, emoji: topic.emoji, names: toRecord(topic.names.split('|')),
  words: Object.freeze(topic.rows.trim().split('\n').map((line, index) => {
    const [emoji = '', level = '1', ...words] = line.split('|')
    return Object.freeze({ id: `${id}-${index + 1}`, emoji, level: Number(level) as 1 | 2 | 3, words: toRecord(words) })
  })),
})))

/** Palabra sin artículo y con sus mayúsculas, para mostrarla en una tarjeta chica. */
export function withoutArticle(text: string): string {
  return text.replace(/^(el|la|los|las|der|die|das|il|lo|i|gli|le|o|a|os|as)\s+/iu, '').replace(/^l'/iu, '').trim()
}

/** Palabra sin artículo, para comparar lo que la persona dice o escribe. */
export function bareWord(text: string): string {
  return text.toLocaleLowerCase().replace(/^(el|la|los|las|der|die|das|il|lo|la|l'|i|gli|le|o|a|os|as)\s+/u, '').replace(/^l'/u, '').trim()
}
