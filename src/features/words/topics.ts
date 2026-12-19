import type { LanguageId } from '../languages/types.ts'

/**
 * Vocabulario visual por temas: objetos cotidianos con su emoji como imagen.
 * Los sustantivos llevan el artículo en los idiomas que lo marcan, para aprender el género junto con la palabra.
 * Nivel: 1 básico, 2 intermedio, 3 avanzado.
 */

export type TopicWord = Readonly<{ id: string; emoji: string; level: 1 | 2 | 3; words: Readonly<Record<LanguageId, string>> }>
export type Topic = Readonly<{ id: string; emoji: string; names: Readonly<Record<LanguageId, string>>; words: readonly TopicWord[] }>

// emoji | nivel | español | inglés | alemán | italiano | portugués | francés
const raw: Record<string, { emoji: string; names: string; rows: string }> = {
  fruta: { emoji: '🍎', names: 'Frutas|Fruit|Obst|Frutta|Frutas|Fruits', rows: `
🍎|1|la manzana|apple|der Apfel|la mela|a maçã|la pomme
🍌|1|la banana|banana|die Banane|la banana|a banana|la banane
🍊|1|la naranja|orange|die Orange|l'arancia|a laranja|l'orange
🍋|2|el limón|lemon|die Zitrone|il limone|o limão|le citron
🍐|2|la pera|pear|die Birne|la pera|a pera|la poire
🍇|1|la uva|grape|die Traube|l'uva|a uva|le raisin
🍓|1|la frutilla|strawberry|die Erdbeere|la fragola|o morango|la fraise
🍒|2|la cereza|cherry|die Kirsche|la ciliegia|a cereja|la cerise
🍑|2|el durazno|peach|der Pfirsich|la pesca|o pêssego|la pêche
🍍|2|el ananá|pineapple|die Ananas|l'ananas|o abacaxi|l'ananas
🍉|1|la sandía|watermelon|die Wassermelone|l'anguria|a melancia|la pastèque
🥝|3|el kiwi|kiwi|die Kiwi|il kiwi|o kiwi|le kiwi
🥥|3|el coco|coconut|die Kokosnuss|il cocco|o coco|la noix de coco
🫐|3|el arándano|blueberry|die Heidelbeere|il mirtillo|o mirtilo|la myrtille
🥭|2|el mango|mango|die Mango|il mango|a manga|la mangue
🥑|2|la palta|avocado|die Avocado|l'avocado|o abacate|l'avocat
🍈|2|el melón|melon|die Melone|il melone|o melão|le melon` },
  verdura: { emoji: '🥕', names: 'Verduras|Vegetables|Gemüse|Verdura|Legumes|Légumes', rows: `
🥕|1|la zanahoria|carrot|die Karotte|la carota|a cenoura|la carotte
🍅|1|el tomate|tomato|die Tomate|il pomodoro|o tomate|la tomate
🥔|1|la papa|potato|die Kartoffel|la patata|a batata|la pomme de terre
🧅|2|la cebolla|onion|die Zwiebel|la cipolla|a cebola|l'oignon
🧄|2|el ajo|garlic|der Knoblauch|l'aglio|o alho|l'ail
🥒|2|el pepino|cucumber|die Gurke|il cetriolo|o pepino|le concombre
🌶️|2|el ají|chili pepper|die Chili|il peperoncino|a pimenta|le piment
🫑|2|el morrón|bell pepper|die Paprika|il peperone|o pimentão|le poivron
🥦|2|el brócoli|broccoli|der Brokkoli|i broccoli|o brócolis|le brocoli
🥬|2|la lechuga|lettuce|der Salat|la lattuga|a alface|la laitue
🌽|1|el choclo|corn|der Mais|il mais|o milho|le maïs
🍆|3|la berenjena|aubergine|die Aubergine|la melanzana|a berinjela|l'aubergine
🍄|2|el hongo|mushroom|der Pilz|il fungo|o cogumelo|le champignon
🫘|3|los porotos|beans|die Bohnen|i fagioli|o feijão|les haricots
🫛|3|las arvejas|peas|die Erbsen|i piselli|a ervilha|les petits pois
🫚|3|el jengibre|ginger|der Ingwer|lo zenzero|o gengibre|le gingembre
🎃|2|el zapallo|pumpkin|der Kürbis|la zucca|a abóbora|la citrouille` },
  comida: { emoji: '🍝', names: 'Comida|Food|Essen|Cibo|Comida|Nourriture', rows: `
🍞|1|el pan|bread|das Brot|il pane|o pão|le pain
🧀|1|el queso|cheese|der Käse|il formaggio|o queijo|le fromage
🥚|1|el huevo|egg|das Ei|l'uovo|o ovo|l'œuf
🍝|1|la pasta|pasta|die Nudeln|la pasta|o macarrão|les pâtes
🍕|1|la pizza|pizza|die Pizza|la pizza|a pizza|la pizza
🍚|1|el arroz|rice|der Reis|il riso|o arroz|le riz
🥩|2|la carne|meat|das Fleisch|la carne|a carne|la viande
🍗|2|el pollo|chicken|das Hähnchen|il pollo|o frango|le poulet
🐟|2|el pescado|fish|der Fisch|il pesce|o peixe|le poisson
🧈|2|la manteca|butter|die Butter|il burro|a manteiga|le beurre
🍯|3|la miel|honey|der Honig|il miele|o mel|le miel
🧂|2|la sal|salt|das Salz|il sale|o sal|le sel
🍰|1|la torta|cake|der Kuchen|la torta|o bolo|le gâteau
🍦|1|el helado|ice cream|das Eis|il gelato|o sorvete|la glace
🥪|2|el sándwich|sandwich|das Sandwich|il panino|o sanduíche|le sandwich
🍲|2|la sopa|soup|die Suppe|la zuppa|a sopa|la soupe` },
  bebida: { emoji: '☕', names: 'Bebidas|Drinks|Getränke|Bevande|Bebidas|Boissons', rows: `
💧|1|el agua|water|das Wasser|l'acqua|a água|l'eau
☕|1|el café|coffee|der Kaffee|il caffè|o café|le café
🍵|1|el té|tea|der Tee|il tè|o chá|le thé
🥛|1|la leche|milk|die Milch|il latte|o leite|le lait
🧃|2|el jugo|juice|der Saft|il succo|o suco|le jus
🍷|2|el vino|wine|der Wein|il vino|o vinho|le vin
🍺|2|la cerveza|beer|das Bier|la birra|a cerveja|la bière
🥤|2|la gaseosa|soft drink|die Limonade|la bibita|o refrigerante|le soda
🍾|3|el champán|champagne|der Sekt|lo spumante|o espumante|le champagne
🧉|3|el mate|mate|der Mate|il mate|o chimarrão|le maté` },
  cuerpo: { emoji: '🖐️', names: 'El cuerpo|The body|Der Körper|Il corpo|O corpo|Le corps', rows: `
👁️|1|el ojo|eye|das Auge|l'occhio|o olho|l'œil
👂|1|la oreja|ear|das Ohr|l'orecchio|a orelha|l'oreille
👃|1|la nariz|nose|die Nase|il naso|o nariz|le nez
👄|1|la boca|mouth|der Mund|la bocca|a boca|la bouche
🦷|2|el diente|tooth|der Zahn|il dente|o dente|la dent
👅|2|la lengua|tongue|die Zunge|la lingua|a língua|la langue
🖐️|1|la mano|hand|die Hand|la mano|a mão|la main
☝️|2|el dedo|finger|der Finger|il dito|o dedo|le doigt
💪|2|el brazo|arm|der Arm|il braccio|o braço|le bras
🦵|2|la pierna|leg|das Bein|la gamba|a perna|la jambe
🦶|1|el pie|foot|der Fuß|il piede|o pé|le pied
🫀|3|el corazón|heart|das Herz|il cuore|o coração|le cœur
🧠|3|el cerebro|brain|das Gehirn|il cervello|o cérebro|le cerveau
🫁|3|los pulmones|lungs|die Lunge|i polmoni|os pulmões|les poumons
🦴|3|el hueso|bone|der Knochen|l'osso|o osso|l'os` },
  ropa: { emoji: '👕', names: 'Ropa|Clothes|Kleidung|Vestiti|Roupa|Vêtements', rows: `
👕|1|la remera|T-shirt|das T-Shirt|la maglietta|a camiseta|le tee-shirt
👖|1|el pantalón|trousers|die Hose|i pantaloni|a calça|le pantalon
👗|1|el vestido|dress|das Kleid|il vestito|o vestido|la robe
🧥|2|el abrigo|coat|der Mantel|il cappotto|o casaco|le manteau
👔|2|la camisa|shirt|das Hemd|la camicia|a camisa|la chemise
🩳|2|el short|shorts|die kurze Hose|i pantaloncini|o short|le short
👟|1|las zapatillas|trainers|die Turnschuhe|le scarpe da ginnastica|o tênis|les baskets
👞|2|los zapatos|shoes|die Schuhe|le scarpe|os sapatos|les chaussures
👢|3|las botas|boots|die Stiefel|gli stivali|as botas|les bottes
🧦|2|las medias|socks|die Socken|i calzini|as meias|les chaussettes
🧣|2|la bufanda|scarf|der Schal|la sciarpa|o cachecol|l'écharpe
🧤|2|los guantes|gloves|die Handschuhe|i guanti|as luvas|les gants
🧢|1|la gorra|cap|die Mütze|il cappellino|o boné|la casquette
👜|2|la cartera|handbag|die Handtasche|la borsa|a bolsa|le sac à main
👓|2|los anteojos|glasses|die Brille|gli occhiali|os óculos|les lunettes
💍|3|el anillo|ring|der Ring|l'anello|o anel|la bague` },
  casa: { emoji: '🏠', names: 'La casa|The house|Das Haus|La casa|A casa|La maison', rows: `
🚪|1|la puerta|door|die Tür|la porta|a porta|la porte
🪟|1|la ventana|window|das Fenster|la finestra|a janela|la fenêtre
🛏️|1|la cama|bed|das Bett|il letto|a cama|le lit
🛋️|2|el sillón|sofa|das Sofa|il divano|o sofá|le canapé
🪑|1|la silla|chair|der Stuhl|la sedia|a cadeira|la chaise
🚿|2|la ducha|shower|die Dusche|la doccia|o chuveiro|la douche
🛁|2|la bañera|bathtub|die Badewanne|la vasca|a banheira|la baignoire
🚽|2|el inodoro|toilet|die Toilette|il water|o vaso sanitário|les toilettes
🪞|2|el espejo|mirror|der Spiegel|lo specchio|o espelho|le miroir
💡|2|la lámpara|lamp|die Lampe|la lampada|a lâmpada|la lampe
🔑|1|la llave|key|der Schlüssel|la chiave|a chave|la clé
🧹|3|la escoba|broom|der Besen|la scopa|a vassoura|le balai
🗑️|2|el tacho de basura|bin|der Mülleimer|il cestino|a lixeira|la poubelle
🪴|3|la planta|houseplant|die Zimmerpflanze|la pianta|a planta|la plante
🧺|3|la canasta de ropa|laundry basket|der Wäschekorb|il cesto della biancheria|o cesto de roupa|le panier à linge` },
  cocina: { emoji: '🍳', names: 'La cocina|The kitchen|Die Küche|La cucina|A cozinha|La cuisine', rows: `
🍳|2|la sartén|frying pan|die Pfanne|la padella|a frigideira|la poêle
🥄|1|la cuchara|spoon|der Löffel|il cucchiaio|a colher|la cuillère
🍴|1|el tenedor|fork|die Gabel|la forchetta|o garfo|la fourchette
🔪|1|el cuchillo|knife|das Messer|il coltello|a faca|le couteau
🍽️|1|el plato|plate|der Teller|il piatto|o prato|l'assiette
🥣|2|el bol|bowl|die Schüssel|la ciotola|a tigela|le bol
🥛|2|el vaso|glass|das Glas|il bicchiere|o copo|le verre
☕|2|la taza|cup|die Tasse|la tazza|a xícara|la tasse
🫖|3|la tetera|teapot|die Teekanne|la teiera|o bule|la théière
🗄️|2|la heladera|fridge|der Kühlschrank|il frigorifero|a geladeira|le frigo
🔥|2|el horno|oven|der Ofen|il forno|o forno|le four
🧽|3|la esponja|sponge|der Schwamm|la spugna|a esponja|l'éponge
🥢|3|los palitos|chopsticks|die Stäbchen|le bacchette|os hashis|les baguettes
🫙|3|el frasco|jar|das Glas|il barattolo|o pote|le bocal
🧊|2|el hielo|ice|das Eis|il ghiaccio|o gelo|la glace pilée` },
  animales: { emoji: '🐶', names: 'Animales|Animals|Tiere|Animali|Animais|Animaux', rows: `
🐶|1|el perro|dog|der Hund|il cane|o cachorro|le chien
🐱|1|el gato|cat|die Katze|il gatto|o gato|le chat
🐭|1|el ratón|mouse|die Maus|il topo|o rato|la souris
🐰|1|el conejo|rabbit|das Kaninchen|il coniglio|o coelho|le lapin
🐴|1|el caballo|horse|das Pferd|il cavallo|o cavalo|le cheval
🐮|1|la vaca|cow|die Kuh|la mucca|a vaca|la vache
🐷|1|el cerdo|pig|das Schwein|il maiale|o porco|le cochon
🐑|2|la oveja|sheep|das Schaf|la pecora|a ovelha|le mouton
🐔|2|la gallina|hen|das Huhn|la gallina|a galinha|la poule
🦆|2|el pato|duck|die Ente|l'anatra|o pato|le canard
🐦|1|el pájaro|bird|der Vogel|l'uccello|o pássaro|l'oiseau
🐟|1|el pez|fish|der Fisch|il pesce|o peixe|le poisson rouge
🐍|2|la serpiente|snake|die Schlange|il serpente|a cobra|le serpent
🐢|2|la tortuga|turtle|die Schildkröte|la tartaruga|a tartaruga|la tortue
🦋|2|la mariposa|butterfly|der Schmetterling|la farfalla|a borboleta|le papillon
🐝|2|la abeja|bee|die Biene|l'ape|a abelha|l'abeille
🐜|3|la hormiga|ant|die Ameise|la formica|a formiga|la fourmi
🦁|2|el león|lion|der Löwe|il leone|o leão|le lion
🐘|2|el elefante|elephant|der Elefant|l'elefante|o elefante|l'éléphant
🐒|2|el mono|monkey|der Affe|la scimmia|o macaco|le singe
🐻|2|el oso|bear|der Bär|l'orso|o urso|l'ours
🐺|3|el lobo|wolf|der Wolf|il lupo|o lobo|le loup
🦊|3|el zorro|fox|der Fuchs|la volpe|a raposa|le renard
🐬|3|el delfín|dolphin|der Delfin|il delfino|o golfinho|le dauphin
🦒|2|la jirafa|giraffe|die Giraffe|la giraffa|a girafa|la girafe
🦓|2|la cebra|zebra|das Zebra|la zebra|a zebra|le zèbre
🐊|2|el cocodrilo|crocodile|das Krokodil|il coccodrillo|o crocodilo|le crocodile
🐸|1|la rana|frog|der Frosch|la rana|o sapo|la grenouille
🦘|3|el canguro|kangaroo|das Känguru|il canguro|o canguru|le kangourou
🐪|3|el camello|camel|das Kamel|il cammello|o camelo|le chameau
🦔|3|el erizo|hedgehog|der Igel|il riccio|o ouriço|le hérisson
🐿️|2|la ardilla|squirrel|das Eichhörnchen|lo scoiattolo|o esquilo|l'écureuil
🦇|3|el murciélago|bat|die Fledermaus|il pipistrello|o morcego|la chauve-souris
🐐|2|la cabra|goat|die Ziege|la capra|a cabra|la chèvre` },
  naturaleza: { emoji: '🌳', names: 'Naturaleza y clima|Nature and weather|Natur und Wetter|Natura e tempo|Natureza e clima|Nature et météo', rows: `
☀️|1|el sol|sun|die Sonne|il sole|o sol|le soleil
🌙|1|la luna|moon|der Mond|la luna|a lua|la lune
⭐|1|la estrella|star|der Stern|la stella|a estrela|l'étoile
☁️|1|la nube|cloud|die Wolke|la nuvola|a nuvem|le nuage
🌧️|1|la lluvia|rain|der Regen|la pioggia|a chuva|la pluie
❄️|2|la nieve|snow|der Schnee|la neve|a neve|la neige
⚡|2|el rayo|lightning|der Blitz|il fulmine|o raio|l'éclair
🌈|2|el arcoíris|rainbow|der Regenbogen|l'arcobaleno|o arco-íris|l'arc-en-ciel
🌬️|2|el viento|wind|der Wind|il vento|o vento|le vent
🌳|1|el árbol|tree|der Baum|l'albero|a árvore|l'arbre
🌸|1|la flor|flower|die Blume|il fiore|a flor|la fleur
🍃|2|la hoja|leaf|das Blatt|la foglia|a folha|la feuille
⛰️|2|la montaña|mountain|der Berg|la montagna|a montanha|la montagne
🌊|2|la ola|wave|die Welle|l'onda|a onda|la vague
🏖️|1|la playa|beach|der Strand|la spiaggia|a praia|la plage
🏝️|3|la isla|island|die Insel|l'isola|a ilha|l'île
🌋|3|el volcán|volcano|der Vulkan|il vulcano|o vulcão|le volcan
🏞️|3|el río|river|der Fluss|il fiume|o rio|la rivière
🌫️|2|la niebla|fog|der Nebel|la nebbia|a neblina|le brouillard
🌪️|3|el tornado|tornado|der Tornado|il tornado|o tornado|la tornade
🏜️|3|el desierto|desert|die Wüste|il deserto|o deserto|le désert
🌲|2|el bosque|forest|der Wald|il bosco|a floresta|la forêt` },
  ciudad: { emoji: '🏙️', names: 'La ciudad|The city|Die Stadt|La città|A cidade|La ville', rows: `
🏥|2|el hospital|hospital|das Krankenhaus|l'ospedale|o hospital|l'hôpital
🏫|2|la escuela|school|die Schule|la scuola|a escola|l'école
🏦|2|el banco|bank|die Bank|la banca|o banco|la banque
🏪|1|el negocio|shop|der Laden|il negozio|a loja|le magasin
🛒|2|el supermercado|supermarket|der Supermarkt|il supermercato|o supermercado|le supermarché
🏨|2|el hotel|hotel|das Hotel|l'albergo|o hotel|l'hôtel
⛪|2|la iglesia|church|die Kirche|la chiesa|a igreja|l'église
🏛️|3|el museo|museum|das Museum|il museo|o museu|le musée
🏟️|3|el estadio|stadium|das Stadion|lo stadio|o estádio|le stade
⛲|3|la fuente|fountain|der Brunnen|la fontana|a fonte|la fontaine
🌉|2|el puente|bridge|die Brücke|il ponte|a ponte|le pont
🚦|2|el semáforo|traffic light|die Ampel|il semaforo|o semáforo|le feu rouge
🏤|3|el correo|post office|die Post|l'ufficio postale|os correios|la poste
💊|2|la farmacia|pharmacy|die Apotheke|la farmacia|a farmácia|la pharmacie
☕|1|el bar|café|das Café|il bar|o café|le bistrot` },
  transporte: { emoji: '🚆', names: 'Transporte y viajes|Transport and travel|Verkehr und Reisen|Trasporti e viaggi|Transporte e viagem|Transports et voyages', rows: `
🚗|1|el auto|car|das Auto|la macchina|o carro|la voiture
🚌|1|el colectivo|bus|der Bus|l'autobus|o ônibus|le bus
🚆|1|el tren|train|der Zug|il treno|o trem|le train
✈️|1|el avión|plane|das Flugzeug|l'aereo|o avião|l'avion
🚲|1|la bicicleta|bicycle|das Fahrrad|la bicicletta|a bicicleta|le vélo
🏍️|2|la moto|motorbike|das Motorrad|la moto|a moto|la moto
🚕|2|el taxi|taxi|das Taxi|il taxi|o táxi|le taxi
🚢|2|el barco|ship|das Schiff|la nave|o navio|le bateau
🚇|2|el subte|underground|die U-Bahn|la metro|o metrô|le métro
🛴|3|el monopatín|scooter|der Roller|il monopattino|o patinete|la trottinette
🧳|2|la valija|suitcase|der Koffer|la valigia|a mala|la valise
🎫|2|el boleto|ticket|die Fahrkarte|il biglietto|a passagem|le billet
🗺️|2|el mapa|map|die Landkarte|la mappa|o mapa|la carte
🛂|3|el pasaporte|passport|der Reisepass|il passaporto|o passaporte|le passeport
⛽|3|la estación de servicio|petrol station|die Tankstelle|il distributore|o posto de gasolina|la station-service` },
  trabajo: { emoji: '💼', names: 'Trabajos y oficina|Jobs and office|Berufe und Büro|Lavori e ufficio|Profissões e escritório|Métiers et bureau', rows: `
🧑‍⚕️|1|el médico|doctor|der Arzt|il medico|o médico|le médecin
🧑‍🍳|2|el cocinero|cook|der Koch|il cuoco|o cozinheiro|le cuisinier
🧑‍🏫|1|el profesor|teacher|der Lehrer|l'insegnante|o professor|le professeur
👮|2|el policía|police officer|der Polizist|il poliziotto|o policial|le policier
🧑‍🚒|2|el bombero|firefighter|der Feuerwehrmann|il pompiere|o bombeiro|le pompier
🧑‍🌾|3|el agricultor|farmer|der Bauer|il contadino|o agricultor|l'agriculteur
🧑‍🔧|3|el mecánico|mechanic|der Mechaniker|il meccanico|o mecânico|le mécanicien
🧑‍💻|2|el programador|programmer|der Programmierer|il programmatore|o programador|le programmeur
💻|1|la computadora|computer|der Computer|il computer|o computador|l'ordinateur
📱|1|el celular|mobile phone|das Handy|il cellulare|o celular|le portable
📧|2|el correo electrónico|email|die E-Mail|l'email|o e-mail|l'e-mail
📅|2|el calendario|calendar|der Kalender|il calendario|o calendário|le calendrier
✏️|1|el lápiz|pencil|der Bleistift|la matita|o lápis|le crayon
🖊️|1|la birome|pen|der Kugelschreiber|la penna|a caneta|le stylo
📎|3|el clip|paper clip|die Büroklammer|la graffetta|o clipe|le trombone
✂️|2|la tijera|scissors|die Schere|le forbici|a tesoura|les ciseaux` },
  ocio: { emoji: '⚽', names: 'Deportes y tiempo libre|Sport and free time|Sport und Freizeit|Sport e tempo libero|Esporte e lazer|Sport et loisirs', rows: `
⚽|1|el fútbol|football|der Fußball|il calcio|o futebol|le football
🏀|2|el básquet|basketball|der Basketball|la pallacanestro|o basquete|le basket
🎾|2|el tenis|tennis|das Tennis|il tennis|o tênis|le tennis
🏊|2|la natación|swimming|das Schwimmen|il nuoto|a natação|la natation
🚴|2|el ciclismo|cycling|das Radfahren|il ciclismo|o ciclismo|le cyclisme
🎸|2|la guitarra|guitar|die Gitarre|la chitarra|o violão|la guitare
🎹|3|el piano|piano|das Klavier|il pianoforte|o piano|le piano
🎨|3|la pintura|painting|die Malerei|la pittura|a pintura|la peinture
📚|1|el libro|book|das Buch|il libro|o livro|le livre
🎬|2|la película|film|der Film|il film|o filme|le film
🎮|2|el videojuego|video game|das Videospiel|il videogioco|o videogame|le jeu vidéo
🃏|3|las cartas|playing cards|die Spielkarten|le carte|as cartas|les cartes
♟️|3|el ajedrez|chess|das Schach|gli scacchi|o xadrez|les échecs
🎤|3|el karaoke|karaoke|das Karaoke|il karaoke|o karaokê|le karaoké` },
  colores: { emoji: '🎨', names: 'Colores|Colours|Farben|Colori|Cores|Couleurs', rows: `
🔴|1|rojo|red|rot|rosso|vermelho|rouge
🟠|1|naranja|orange|orange|arancione|laranja|orange
🟡|1|amarillo|yellow|gelb|giallo|amarelo|jaune
🟢|1|verde|green|grün|verde|verde|vert
🔵|1|azul|blue|blau|blu|azul|bleu
🟣|2|violeta|purple|lila|viola|roxo|violet
🟤|2|marrón|brown|braun|marrone|marrom|marron
⚫|1|negro|black|schwarz|nero|preto|noir
⚪|1|blanco|white|weiß|bianco|branco|blanc
🩶|2|gris|grey|grau|grigio|cinza|gris
🩷|2|rosa|pink|rosa|rosa|rosa|rose` },
  familia: { emoji: '👪', names: 'La familia|The family|Die Familie|La famiglia|A família|La famille', rows: `
👩|1|la madre|mother|die Mutter|la madre|a mãe|la mère
👨|1|el padre|father|der Vater|il padre|o pai|le père
👧|1|la hija|daughter|die Tochter|la figlia|a filha|la fille
👦|1|el hijo|son|der Sohn|il figlio|o filho|le fils
👵|1|la abuela|grandmother|die Großmutter|la nonna|a avó|la grand-mère
👴|1|el abuelo|grandfather|der Großvater|il nonno|o avô|le grand-père
👶|1|el bebé|baby|das Baby|il neonato|o bebê|le bébé
👫|2|los hermanos|siblings|die Geschwister|i fratelli|os irmãos|les frères et sœurs
💑|2|la pareja|couple|das Paar|la coppia|o casal|le couple
👰|3|la novia|bride|die Braut|la sposa|a noiva|la mariée
🤵|3|el novio|groom|der Bräutigam|lo sposo|o noivo|le marié
👨‍👩‍👧|1|la familia|family|die Familie|la famiglia|a família|la famille
🧑‍🤝‍🧑|1|los amigos|friends|die Freunde|gli amici|os amigos|les amis
👩‍❤️‍👨|3|los novios|couple in love|das Liebespaar|i fidanzati|os namorados|les amoureux` },
  emociones: { emoji: '😊', names: 'Emociones|Feelings|Gefühle|Emozioni|Emoções|Émotions', rows: `
😊|1|contento|happy|froh|contento|feliz|content
😢|1|triste|sad|traurig|triste|triste|triste
😠|1|enojado|angry|wütend|arrabbiato|bravo|en colère
😨|2|asustado|scared|ängstlich|spaventato|assustado|effrayé
😴|1|cansado|tired|müde|stanco|cansado|fatigué
😲|2|sorprendido|surprised|überrascht|sorpreso|surpreso|surpris
😳|3|avergonzado|embarrassed|verlegen|imbarazzato|envergonhado|gêné
😰|2|nervioso|nervous|nervös|nervoso|nervoso|nerveux
😌|2|tranquilo|calm|ruhig|tranquillo|tranquilo|calme
🤒|2|enfermo|ill|krank|malato|doente|malade
🥰|2|enamorado|in love|verliebt|innamorato|apaixonado|amoureux
😒|3|aburrido|bored|gelangweilt|annoiato|entediado|ennuyé
🤔|3|pensativo|thoughtful|nachdenklich|pensieroso|pensativo|pensif
😂|2|muerto de risa|in stitches|kaputtlachen|morto dal ridere|morrendo de rir|mort de rire
😭|2|llorando|crying|weinend|in lacrime|chorando|en pleurs
🤯|3|alucinado|mind-blown|fassungslos|sbalordito|chocado|bluffé
😋|2|con hambre|hungry|hungrig|affamato|com fome|affamé
🥶|2|con frío|freezing|eiskalt|congelato|congelado|gelé` },
  salud: { emoji: '🩺', names: 'Salud|Health|Gesundheit|Salute|Saúde|Santé', rows: `
🤧|2|el resfrío|cold|die Erkältung|il raffreddore|o resfriado|le rhume
🤕|2|el dolor de cabeza|headache|die Kopfschmerzen|il mal di testa|a dor de cabeça|le mal de tête
🌡️|2|la fiebre|fever|das Fieber|la febbre|a febre|la fièvre
💊|1|la pastilla|pill|die Tablette|la pastiglia|o comprimido|le comprimé
💉|2|la vacuna|vaccine|die Impfung|il vaccino|a vacina|le vaccin
🩹|2|la curita|plaster|das Pflaster|il cerotto|o curativo|le pansement
🩺|1|el médico de guardia|on-call doctor|der Notarzt|la guardia medica|o plantonista|le médecin de garde
🚑|2|la ambulancia|ambulance|der Krankenwagen|l'ambulanza|a ambulância|l'ambulance
🦷|3|el dentista|dentist|der Zahnarzt|il dentista|o dentista|le dentiste
🧴|3|la crema|cream|die Creme|la crema|o creme|la crème
🩼|3|la muleta|crutch|die Krücke|la stampella|a muleta|la béquille
😷|3|el barbijo|face mask|die Maske|la mascherina|a máscara|le masque` },
  compras: { emoji: '🛍️', names: 'Compras|Shopping|Einkaufen|Spesa e negozi|Compras|Shopping', rows: `
🛍️|1|la bolsa|bag|die Tüte|la busta|a sacola|le sac
💶|1|la plata|money|das Geld|i soldi|o dinheiro|l'argent
💳|1|la tarjeta|card|die Karte|la carta|o cartão|la carte bancaire
🧾|2|el ticket|receipt|der Kassenbon|lo scontrino|o recibo|le ticket de caisse
🏷️|2|la etiqueta de precio|price tag|das Preisschild|il cartellino|a etiqueta|l'étiquette
🛒|2|el carrito|trolley|der Einkaufswagen|il carrello|o carrinho|le chariot
🧺|2|la canasta|basket|der Korb|il cestino|a cesta|le panier
⚖️|3|la balanza|scales|die Waage|la bilancia|a balança|la balance
🪙|2|la moneda|coin|die Münze|la moneta|a moeda|la pièce
🏧|3|el cajero automático|cash machine|der Geldautomat|il bancomat|o caixa eletrônico|le distributeur
📦|2|el paquete|parcel|das Paket|il pacco|o pacote|le colis
🎁|1|el regalo|present|das Geschenk|il regalo|o presente|le cadeau` },
  restaurante: { emoji: '🍽️', names: 'En el restaurante|At the restaurant|Im Restaurant|Al ristorante|No restaurante|Au restaurant', rows: `
📋|1|el menú|menu|die Speisekarte|il menù|o cardápio|le menu
🧑‍🍳|2|el mozo|waiter|der Kellner|il cameriere|o garçom|le serveur
🪑|2|la mesa reservada|reserved table|der reservierte Tisch|il tavolo prenotato|a mesa reservada|la table réservée
🥗|1|la ensalada|salad|der Salat|l'insalata|a salada|la salade
🍖|2|el plato principal|main course|das Hauptgericht|il secondo|o prato principal|le plat principal
🍮|2|el postre|dessert|der Nachtisch|il dolce|a sobremesa|le dessert
🧾|1|la cuenta|bill|die Rechnung|il conto|a conta|l'addition
💰|2|la propina|tip|das Trinkgeld|la mancia|a gorjeta|le pourboire
🥖|3|el pan de la casa|bread basket|der Brotkorb|il coperto|o couvert|la corbeille de pain
🍝|2|la entrada|starter|die Vorspeise|l'antipasto|a entrada|l'entrée
🍷|3|la carta de vinos|wine list|die Weinkarte|la carta dei vini|a carta de vinhos|la carte des vins
🧂|3|el aceite y vinagre|oil and vinegar|Öl und Essig|olio e aceto|azeite e vinagre|l'huile et le vinaigre` },
  herramientas: { emoji: '🔧', names: 'Herramientas|Tools|Werkzeuge|Attrezzi|Ferramentas|Outils', rows: `
🔨|1|el martillo|hammer|der Hammer|il martello|o martelo|le marteau
🔧|2|la llave inglesa|spanner|der Schraubenschlüssel|la chiave inglese|a chave inglesa|la clé anglaise
🪛|2|el destornillador|screwdriver|der Schraubenzieher|il cacciavite|a chave de fenda|le tournevis
🪚|2|la sierra|saw|die Säge|la sega|o serrote|la scie
🔩|3|el tornillo|screw|die Schraube|la vite|o parafuso|la vis
📏|2|la regla|ruler|das Lineal|il righello|a régua|la règle
🪜|2|la escalera|ladder|die Leiter|la scala|a escada|l'échelle
🔦|1|la linterna|torch|die Taschenlampe|la torcia|a lanterna|la lampe de poche
🧰|2|la caja de herramientas|toolbox|der Werkzeugkasten|la cassetta degli attrezzi|a caixa de ferramentas|la boîte à outils
🪝|3|el gancho|hook|der Haken|il gancio|o gancho|le crochet
🧲|3|el imán|magnet|der Magnet|la calamita|o ímã|l'aimant
🔋|2|la pila|battery|die Batterie|la pila|a pilha|la pile` },
  escuela: { emoji: '🎒', names: 'La escuela|School|Die Schule|La scuola|A escola|École', rows: `
🎒|1|la mochila|backpack|der Rucksack|lo zaino|a mochila|le sac à dos
📓|1|el cuaderno|notebook|das Heft|il quaderno|o caderno|le cahier
📕|1|el libro de texto|textbook|das Schulbuch|il libro di testo|o livro didático|le manuel
🖍️|2|el crayón|crayon|der Wachsmalstift|il pastello|o giz de cera|le crayon de cire
🧮|3|el ábaco|abacus|der Abakus|l'abaco|o ábaco|le boulier
📐|3|la escuadra|set square|das Geodreieck|la squadra|o esquadro|l'équerre
🧑‍🎓|2|el alumno|pupil|der Schüler|l'alunno|o aluno|l'élève
📝|2|el examen|exam|die Prüfung|l'esame|a prova|l'examen
🏫|1|el aula|classroom|das Klassenzimmer|l'aula|a sala de aula|la salle de classe
🔔|2|el recreo|break|die Pause|la ricreazione|o recreio|la récréation
🌍|2|el globo terráqueo|globe|der Globus|il mappamondo|o globo|le globe terrestre
🖋️|3|la lapicera|fountain pen|der Füller|la stilografica|a caneta-tinteiro|le stylo plume` },
  fiesta: { emoji: '🎉', names: 'Fiestas y celebraciones|Parties and celebrations|Feste und Feiern|Feste e celebrazioni|Festas e comemorações|Fêtes', rows: `
🎂|1|la torta de cumpleaños|birthday cake|die Geburtstagstorte|la torta di compleanno|o bolo de aniversário|le gâteau d'anniversaire
🎈|1|el globo|balloon|der Luftballon|il palloncino|o balão|le ballon
🎁|1|el regalo|present|das Geschenk|il regalo|o presente|le cadeau
🕯️|2|la vela|candle|die Kerze|la candela|a vela|la bougie
🎉|2|la fiesta|party|die Party|la festa|a festa|la fête
🥂|2|el brindis|toast|der Toast|il brindisi|o brinde|le toast
🎆|2|los fuegos artificiales|fireworks|das Feuerwerk|i fuochi d'artificio|os fogos de artifício|le feu d'artifice
🎄|2|el árbol de Navidad|Christmas tree|der Weihnachtsbaum|l'albero di Natale|a árvore de Natal|le sapin de Noël
💃|2|el baile|dance|der Tanz|il ballo|a dança|la danse
💌|3|la invitación|invitation|die Einladung|l'invito|o convite|l'invitation
🎭|3|el carnaval|carnival|der Karneval|il carnevale|o carnaval|le carnaval
💒|3|el casamiento|wedding|die Hochzeit|il matrimonio|o casamento|le mariage` },
  numeros: { emoji: '🔢', names: 'Números|Numbers|Zahlen|Numeri|Números|Nombres', rows: `
0️⃣|1|cero|zero|null|zero|zero|zéro
1️⃣|1|uno|one|eins|uno|um|un
2️⃣|1|dos|two|zwei|due|dois|deux
3️⃣|1|tres|three|drei|tre|três|trois
4️⃣|1|cuatro|four|vier|quattro|quatro|quatre
5️⃣|1|cinco|five|fünf|cinque|cinco|cinq
6️⃣|1|seis|six|sechs|sei|seis|six
7️⃣|1|siete|seven|sieben|sette|sete|sept
8️⃣|1|ocho|eight|acht|otto|oito|huit
9️⃣|1|nueve|nine|neun|nove|nove|neuf
🔟|1|diez|ten|zehn|dieci|dez|dix
💯|2|cien|one hundred|hundert|cento|cem|cent` },
  tiempo: { emoji: '⏰', names: 'El tiempo y el calendario|Time and calendar|Zeit und Kalender|Tempo e calendario|Tempo e calendário|Temps et calendrier', rows: `
⏰|1|el despertador|alarm clock|der Wecker|la sveglia|o despertador|le réveil
⌚|1|el reloj|watch|die Uhr|l'orologio|o relógio|la montre
⏳|3|el reloj de arena|hourglass|die Sanduhr|la clessidra|a ampulheta|le sablier
📆|2|el calendario|calendar|der Kalender|il calendario|o calendário|le calendrier
🌅|1|la mañana|morning|der Morgen|la mattina|a manhã|le matin
🌇|1|la tarde|evening|der Abend|la sera|a tarde|le soir
🌃|1|la noche|night|die Nacht|la notte|a noite|la nuit
🌷|2|la primavera|spring|der Frühling|la primavera|a primavera|le printemps
😎|2|el verano|summer|der Sommer|l'estate|o verão|l'été
🍂|2|el otoño|autumn|der Herbst|l'autunno|o outono|l'automne
⛄|2|el invierno|winter|der Winter|l'inverno|o inverno|l'hiver
🗓️|3|el fin de semana|weekend|das Wochenende|il fine settimana|o fim de semana|le week-end` },
  mar: { emoji: '🌊', names: 'El mar y la playa|Sea and beach|Meer und Strand|Mare e spiaggia|Mar e praia|Mer et plage', rows: `
🐚|2|el caracol de mar|seashell|die Muschel|la conchiglia|a concha|le coquillage
🦀|2|el cangrejo|crab|die Krabbe|il granchio|o caranguejo|le crabe
🐙|2|el pulpo|octopus|der Krake|il polpo|o polvo|la pieuvre
🦈|2|el tiburón|shark|der Hai|lo squalo|o tubarão|le requin
🐳|2|la ballena|whale|der Wal|la balena|a baleia|la baleine
⚓|3|el ancla|anchor|der Anker|l'ancora|a âncora|l'ancre
⛵|2|el velero|sailing boat|das Segelboot|la barca a vela|o veleiro|le voilier
🏄|2|el surf|surfing|das Surfen|il surf|o surfe|le surf
🩱|2|la malla|swimsuit|der Badeanzug|il costume da bagno|o maiô|le maillot de bain
🕶️|1|los anteojos de sol|sunglasses|die Sonnenbrille|gli occhiali da sole|os óculos de sol|les lunettes de soleil
🧴|2|el protector solar|sun cream|die Sonnencreme|la crema solare|o protetor solar|la crème solaire
⛱️|1|la sombrilla|beach umbrella|der Sonnenschirm|l'ombrellone|o guarda-sol|le parasol
🦞|3|la langosta|lobster|der Hummer|l'aragosta|a lagosta|la langouste
🪸|3|el coral|coral|die Koralle|il corallo|o coral|le corail` },
  bichos: { emoji: '🐞', names: 'Insectos y bichos|Insects and bugs|Insekten|Insetti|Insetos|Insectes', rows: `
🐞|2|la vaquita de San Antonio|ladybird|der Marienkäfer|la coccinella|a joaninha|la coccinelle
🦟|1|el mosquito|mosquito|die Mücke|la zanzara|o pernilongo|le moustique
🪰|1|la mosca|fly|die Fliege|la mosca|a mosca|la mouche
🕷️|1|la araña|spider|die Spinne|il ragno|a aranha|l'araignée
🦂|3|el escorpión|scorpion|der Skorpion|lo scorpione|o escorpião|le scorpion
🐌|2|el caracol|snail|die Schnecke|la lumaca|o caracol|l'escargot
🪱|3|la lombriz|worm|der Wurm|il verme|a minhoca|le ver de terre
🦗|3|el grillo|cricket|die Grille|il grillo|o grilo|le grillon
🐛|2|la oruga|caterpillar|die Raupe|il bruco|a lagarta|la chenille
🪳|2|la cucaracha|cockroach|die Kakerlake|lo scarafaggio|a barata|le cafard
🦋|1|la mariposa|butterfly|der Schmetterling|la farfalla|a borboleta|le papillon
🐝|1|la abeja|bee|die Biene|l'ape|a abelha|l'abeille` },
  aves: { emoji: '🦜', names: 'Aves|Birds|Vögel|Uccelli|Aves|Oiseaux', rows: `
🦅|2|el águila|eagle|der Adler|l'aquila|a águia|l'aigle
🦉|2|el búho|owl|die Eule|il gufo|a coruja|le hibou
🦜|2|el loro|parrot|der Papagei|il pappagallo|o papagaio|le perroquet
🐧|1|el pingüino|penguin|der Pinguin|il pinguino|o pinguim|le manchot
🦢|2|el cisne|swan|der Schwan|il cigno|o cisne|le cygne
🦩|3|el flamenco|flamingo|der Flamingo|il fenicottero|o flamingo|le flamant rose
🕊️|1|la paloma|dove|die Taube|la colomba|a pomba|la colombe
🦚|3|el pavo real|peacock|der Pfau|il pavone|o pavão|le paon
🐓|1|el gallo|rooster|der Hahn|il gallo|o galo|le coq
🦃|2|el pavo|turkey|der Truthahn|il tacchino|o peru|la dinde
🐤|1|el pollito|chick|das Küken|il pulcino|o pintinho|le poussin
🪶|3|la pluma|feather|die Feder|la piuma|a pena|la plume` },
  musica: { emoji: '🎵', names: 'Música|Music|Musik|Musica|Música|Musique', rows: `
🥁|2|la batería|drums|das Schlagzeug|la batteria|a bateria|la batterie
🎺|2|la trompeta|trumpet|die Trompete|la tromba|o trompete|la trompette
🎻|2|el violín|violin|die Geige|il violino|o violino|le violon
🎷|2|el saxofón|saxophone|das Saxofon|il sassofono|o saxofone|le saxophone
🪗|3|el acordeón|accordion|das Akkordeon|la fisarmonica|o acordeão|l'accordéon
🎤|1|el micrófono|microphone|das Mikrofon|il microfono|o microfone|le micro
🎧|1|los auriculares|headphones|die Kopfhörer|le cuffie|os fones de ouvido|le casque
🎼|3|la partitura|sheet music|die Noten|lo spartito|a partitura|la partition
📻|2|la radio|radio|das Radio|la radio|o rádio|la radio
🎵|1|la canción|song|das Lied|la canzone|a música|la chanson
🪈|3|la flauta|flute|die Flöte|il flauto|a flauta|la flûte
🎶|2|la melodía|melody|die Melodie|la melodia|a melodia|la mélodie` },
  tecnologia: { emoji: '💻', names: 'Tecnología|Technology|Technik|Tecnologia|Tecnologia|Technologie', rows: `
⌨️|1|el teclado|keyboard|die Tastatur|la tastiera|o teclado|le clavier
🖱️|1|el mouse|mouse|die Maus|il mouse|o mouse|la souris d'ordinateur
🖨️|2|la impresora|printer|der Drucker|la stampante|a impressora|l'imprimante
📷|1|la cámara de fotos|camera|der Fotoapparat|la macchina fotografica|a câmera|l'appareil photo
📺|1|la tele|television|der Fernseher|la televisione|a televisão|la télé
🔌|2|el enchufe|plug|der Stecker|la spina|a tomada|la prise
🔋|2|la batería|battery|der Akku|la batteria|a bateria|la batterie de téléphone
🖥️|2|el monitor|monitor|der Bildschirm|lo schermo|o monitor|l'écran
☎️|2|el teléfono fijo|landline|das Festnetztelefon|il telefono fisso|o telefone fixo|le téléphone fixe
📡|3|la antena|antenna|die Antenne|l'antenna|a antena|l'antenne
💾|3|el disquete|floppy disk|die Diskette|il floppy|o disquete|la disquette
🎮|1|el joystick|controller|der Controller|il joystick|o controle|la manette
🔊|2|el parlante|speaker|der Lautsprecher|la cassa|a caixa de som|l'enceinte
📶|3|el wifi|wifi|das WLAN|il wifi|o wi-fi|le wifi` },
  oficios: { emoji: '👷', names: 'Más profesiones|More jobs|Weitere Berufe|Altri mestieri|Mais profissões|Autres métiers', rows: `
🧑‍✈️|2|el piloto|pilot|der Pilot|il pilota|o piloto|le pilote
🧑‍🎨|2|el pintor|painter|der Maler|il pittore|o pintor|le peintre
🧑‍🔬|2|el científico|scientist|der Wissenschaftler|lo scienziato|o cientista|le scientifique
🧑‍⚖️|3|el juez|judge|der Richter|il giudice|o juiz|le juge
🧑‍🚀|3|el astronauta|astronaut|der Astronaut|l'astronauta|o astronauta|l'astronaute
🕵️|3|el detective|detective|der Detektiv|l'investigatore|o detetive|le détective
🧑‍💼|2|el oficinista|office worker|der Büroangestellte|l'impiegato|o funcionário de escritório|l'employé de bureau
👷|2|el obrero|construction worker|der Bauarbeiter|l'operaio|o pedreiro|l'ouvrier
💇|2|el peluquero|hairdresser|der Friseur|il parrucchiere|o cabeleireiro|le coiffeur
🧑‍🎤|2|el cantante|singer|der Sänger|il cantante|o cantor|le chanteur
🧑‍🍼|3|la niñera|babysitter|der Babysitter|la babysitter|a babá|la baby-sitter
💁|3|la recepcionista|receptionist|die Empfangsdame|la receptionist|a recepcionista|la réceptionniste` },
  lugares: { emoji: '🏰', names: 'Edificios y lugares|Buildings and places|Gebäude und Orte|Edifici e luoghi|Prédios e lugares|Bâtiments et lieux', rows: `
🏢|2|el edificio de oficinas|office building|das Bürogebäude|il palazzo di uffici|o prédio comercial|l'immeuble de bureaux
🏭|2|la fábrica|factory|die Fabrik|la fabbrica|a fábrica|l'usine
🏰|2|el castillo|castle|die Burg|il castello|o castelo|le château
🗼|2|la torre|tower|der Turm|la torre|a torre|la tour
⛺|2|la carpa|tent|das Zelt|la tenda|a barraca|la tente
🏡|1|la casa con jardín|house with a garden|das Haus mit Garten|la casa con giardino|a casa com jardim|la maison avec jardin
🏚️|3|la casa abandonada|abandoned house|das verlassene Haus|la casa abbandonata|a casa abandonada|la maison abandonnée
🕌|3|la mezquita|mosque|die Moschee|la moschea|a mesquita|la mosquée
🗽|3|la estatua|statue|die Statue|la statua|a estátua|la statue
🏘️|2|el barrio|neighbourhood|das Viertel|il quartiere|o bairro|le quartier
🏗️|3|la obra en construcción|building site|die Baustelle|il cantiere|a obra|le chantier
🎡|2|la vuelta al mundo|Ferris wheel|das Riesenrad|la ruota panoramica|a roda-gigante|la grande roue` },
  deportes: { emoji: '🏐', names: 'Más deportes|More sports|Mehr Sportarten|Altri sport|Mais esportes|Autres sports', rows: `
🏐|1|el vóley|volleyball|der Volleyball|la pallavolo|o vôlei|le volley
🏈|3|el fútbol americano|American football|der Football|il football americano|o futebol americano|le football américain
⚾|3|el béisbol|baseball|der Baseball|il baseball|o beisebol|le baseball
🏉|2|el rugby|rugby|das Rugby|il rugby|o rúgbi|le rugby
🏓|2|el ping-pong|table tennis|das Tischtennis|il ping-pong|o pingue-pongue|le ping-pong
🥊|2|el boxeo|boxing|das Boxen|il pugilato|o boxe|la boxe
⛷️|2|el esquí|skiing|das Skifahren|lo sci|o esqui|le ski
🧗|3|la escalada|climbing|das Klettern|l'arrampicata|a escalada|l'escalade
🏇|3|la equitación|horse riding|das Reiten|l'equitazione|a equitação|l'équitation
🤿|3|el buceo|diving|das Tauchen|le immersioni|o mergulho|la plongée
🏋️|2|las pesas|weightlifting|das Gewichtheben|il sollevamento pesi|a musculação|la musculation
🧘|2|el yoga|yoga|das Yoga|lo yoga|a ioga|le yoga
🏃|1|el running|running|das Laufen|la corsa|a corrida|la course à pied
⛳|3|el golf|golf|das Golf|il golf|o golfe|le golf` },
  higiene: { emoji: '🪥', names: 'Higiene y baño|Hygiene and bathroom|Hygiene und Bad|Igiene e bagno|Higiene e banheiro|Hygiène et salle de bain', rows: `
🪥|1|el cepillo de dientes|toothbrush|die Zahnbürste|lo spazzolino|a escova de dentes|la brosse à dents
🧼|1|el jabón|soap|die Seife|il sapone|o sabonete|le savon
🧻|1|el papel higiénico|toilet paper|das Klopapier|la carta igienica|o papel higiênico|le papier toilette
🪒|2|la afeitadora|razor|der Rasierer|il rasoio|o barbeador|le rasoir
🧴|2|el champú|shampoo|das Shampoo|lo shampoo|o xampu|le shampooing
🪮|2|el peine|comb|der Kamm|il pettine|o pente|le peigne
🛁|2|el baño de inmersión|bath|das Bad|il bagno|o banho de banheira|le bain
🧽|2|la esponja de baño|bath sponge|der Badeschwamm|la spugna da bagno|a bucha|le gant de toilette
💈|3|la peluquería|barber's|der Friseursalon|il barbiere|a barbearia|le salon de coiffure
🦷|2|la pasta de dientes|toothpaste|die Zahnpasta|il dentifricio|a pasta de dente|le dentifrice
💅|3|el esmalte de uñas|nail polish|der Nagellack|lo smalto|o esmalte|le vernis à ongles` },
  plantas: { emoji: '🌻', names: 'Plantas y jardín|Plants and garden|Pflanzen und Garten|Piante e giardino|Plantas e jardim|Plantes et jardin', rows: `
🌻|1|el girasol|sunflower|die Sonnenblume|il girasole|o girassol|le tournesol
🌹|1|la rosa|rose|die Rose|la rosa|a rosa|la rose
🌷|2|el tulipán|tulip|die Tulpe|il tulipano|a tulipa|la tulipe
🌵|1|el cactus|cactus|der Kaktus|il cactus|o cacto|le cactus
🌴|2|la palmera|palm tree|die Palme|la palma|a palmeira|le palmier
🌲|2|el pino|pine tree|die Tanne|il pino|o pinheiro|le pin
🌾|3|el trigo|wheat|der Weizen|il grano|o trigo|le blé
🌱|2|el brote|sprout|der Keimling|il germoglio|o broto|la pousse
🍀|2|el trébol|clover|das Kleeblatt|il trifoglio|o trevo|le trèfle
💐|2|el ramo de flores|bouquet|der Blumenstrauß|il mazzo di fiori|o buquê|le bouquet de fleurs
🪻|3|la lavanda|lavender|der Lavendel|la lavanda|a lavanda|la lavande
🍁|3|la hoja de otoño|autumn leaf|das Herbstblatt|la foglia d'autunno|a folha de outono|la feuille morte
🪨|2|la piedra|stone|der Stein|la pietra|a pedra|la pierre` },
  snacks: { emoji: '🍔', names: 'Comida rápida y dulces|Fast food and sweets|Fast Food und Süßes|Cibo veloce e dolci|Lanches e doces|Fast-food et douceurs', rows: `
🍔|1|la hamburguesa|burger|der Hamburger|l'hamburger|o hambúrguer|le hamburger
🌭|1|el pancho|hot dog|der Hotdog|l'hot dog|o cachorro-quente|le hot-dog
🍟|1|las papas fritas|chips|die Pommes|le patatine fritte|a batata frita|les frites
🌮|2|el taco|taco|der Taco|il taco|o taco|le taco
🥐|1|la medialuna|croissant|das Croissant|il cornetto|o croissant|le croissant
🥞|2|los panqueques|pancakes|die Pfannkuchen|le crêpe|as panquecas|les crêpes
🧇|3|el waffle|waffle|die Waffel|il waffle|o waffle|la gaufre
🥓|2|la panceta|bacon|der Speck|la pancetta|o bacon|le bacon
🍫|1|el chocolate|chocolate|die Schokolade|il cioccolato|o chocolate|le chocolat
🍪|1|la galletita|biscuit|der Keks|il biscotto|o biscoito|le biscuit
🍩|2|la dona|doughnut|der Donut|la ciambella|a rosquinha|le beignet
🥜|2|el maní|peanuts|die Erdnüsse|le arachidi|o amendoim|les cacahuètes
🍿|1|el pochoclo|popcorn|das Popcorn|i popcorn|a pipoca|le pop-corn
🥟|2|la empanada|empanada|die Teigtasche|il raviolo fritto|o pastel|l'empanada
🍬|1|el caramelo|sweet|das Bonbon|la caramella|a bala|le bonbon` },
  accesorios: { emoji: '👒', names: 'Accesorios y más ropa|Accessories and more clothes|Accessoires und mehr Kleidung|Accessori e altri vestiti|Acessórios e mais roupas|Accessoires', rows: `
👒|2|el sombrero|hat|der Hut|il cappello|o chapéu|le chapeau
🎩|3|la galera|top hat|der Zylinder|il cilindro|a cartola|le haut-de-forme
👙|2|la bikini|bikini|der Bikini|il bikini|o biquíni|le bikini
🩲|2|el calzoncillo|underpants|die Unterhose|le mutande|a cueca|le slip
🥾|3|los borcegos|hiking boots|die Wanderschuhe|gli scarponi|as botas de trilha|les chaussures de randonnée
👡|2|las sandalias|sandals|die Sandalen|i sandali|as sandálias|les sandales
🩴|1|las ojotas|flip-flops|die Flip-Flops|le infradito|os chinelos|les tongs
👛|3|el monedero|purse|das Portemonnaie|il borsellino|o porta-moedas|le porte-monnaie
💼|2|el maletín|briefcase|die Aktentasche|la valigetta|a pasta|la mallette
👑|2|la corona|crown|die Krone|la corona|a coroa|la couronne
💄|2|el lápiz labial|lipstick|der Lippenstift|il rossetto|o batom|le rouge à lèvres
🧶|3|el ovillo de lana|ball of wool|das Wollknäuel|il gomitolo|o novelo|la pelote de laine
🎀|2|el moño|bow|die Schleife|il fiocco|o laço|le nœud
🥻|3|el sari|sari|der Sari|il sari|o sári|le sari` },
  vehiculos: { emoji: '🚑', names: 'Más vehículos|More vehicles|Mehr Fahrzeuge|Altri veicoli|Mais veículos|Autres véhicules', rows: `
🚑|2|la ambulancia|ambulance|der Krankenwagen|l'ambulanza|a ambulância|l'ambulance
🚒|2|el camión de bomberos|fire engine|das Feuerwehrauto|il camion dei pompieri|o caminhão de bombeiros|le camion de pompiers
🚓|2|el patrullero|police car|das Polizeiauto|la volante|a viatura|la voiture de police
🚚|1|el camión|lorry|der Lastwagen|il camion|o caminhão|le camion
🚜|2|el tractor|tractor|der Traktor|il trattore|o trator|le tracteur
🚁|2|el helicóptero|helicopter|der Hubschrauber|l'elicottero|o helicóptero|l'hélicoptère
🚀|2|el cohete|rocket|die Rakete|il razzo|o foguete|la fusée
🛶|3|la canoa|canoe|das Kanu|la canoa|a canoa|le canoë
🚤|3|la lancha|speedboat|das Motorboot|il motoscafo|a lancha|la vedette
🚠|3|el teleférico|cable car|die Seilbahn|la funivia|o teleférico|le téléphérique
🛵|2|la Vespa|moped|der Motorroller|lo scooter|a lambreta|le scooter
🚐|2|la combi|minibus|der Kleinbus|il pulmino|a van|le minibus
🚂|2|la locomotora|locomotive|die Lokomotive|la locomotiva|a locomotiva|la locomotive
🛞|2|la rueda|wheel|das Rad|la ruota|a roda|la roue
🚧|3|el corte de calle|roadworks|die Straßensperre|i lavori stradali|a obra na pista|les travaux` },
  espacio: { emoji: '🪐', names: 'Espacio y ciencia|Space and science|Weltraum und Wissenschaft|Spazio e scienza|Espaço e ciência|Espace et science', rows: `
🌍|1|la Tierra|Earth|die Erde|la Terra|a Terra|la Terre
🪐|2|el planeta|planet|der Planet|il pianeta|o planeta|la planète
☄️|3|el cometa|comet|der Komet|la cometa|o cometa|la comète
🌌|3|la galaxia|galaxy|die Galaxie|la galassia|a galáxia|la galaxie
🔭|2|el telescopio|telescope|das Teleskop|il telescopio|o telescópio|le télescope
🔬|2|el microscopio|microscope|das Mikroskop|il microscopio|o microscópio|le microscope
🧪|3|el tubo de ensayo|test tube|das Reagenzglas|la provetta|o tubo de ensaio|l'éprouvette
🧬|3|el ADN|DNA|die DNA|il DNA|o DNA|l'ADN
🛰️|3|el satélite|satellite|der Satellit|il satellite|o satélite|le satellite
👽|2|el extraterrestre|alien|der Außerirdische|l'alieno|o alienígena|l'extraterrestre
🌑|2|la luna nueva|new moon|der Neumond|la luna nuova|a lua nova|la nouvelle lune
🌠|2|la estrella fugaz|shooting star|die Sternschnuppe|la stella cadente|a estrela cadente|l'étoile filante` },
  acciones: { emoji: '🏃', names: 'Acciones (verbos)|Actions (verbs)|Tätigkeiten (Verben)|Azioni (verbi)|Ações (verbos)|Actions (verbes)', rows: `
👋|1|saludar|to wave|winken|salutare|acenar|saluer
👏|1|aplaudir|to clap|klatschen|applaudire|aplaudir|applaudir
🏃|1|correr|to run|rennen|correre|correr|courir
🚶|1|caminar|to walk|gehen|camminare|caminhar|marcher
🏊|1|nadar|to swim|schwimmen|nuotare|nadar|nager
💃|1|bailar|to dance|tanzen|ballare|dançar|danser
🎤|1|cantar|to sing|singen|cantare|cantar|chanter
😴|1|dormir|to sleep|schlafen|dormire|dormir|dormir
✍️|1|escribir|to write|schreiben|scrivere|escrever|écrire
📖|1|leer|to read|lesen|leggere|ler|lire
👀|1|mirar|to look|schauen|guardare|olhar|regarder
🗣️|1|hablar|to speak|sprechen|parlare|falar|parler
🍽️|1|comer|to eat|essen|mangiare|comer|manger
🥤|1|tomar|to drink|trinken|bere|beber|boire
🤝|2|dar la mano|to shake hands|die Hand geben|stringere la mano|apertar a mão|serrer la main
🙏|2|rezar|to pray|beten|pregare|rezar|prier
🧹|2|barrer|to sweep|fegen|spazzare|varrer|balayer
🧗|3|trepar|to climb|klettern|arrampicarsi|escalar|grimper
🤗|2|abrazar|to hug|umarmen|abbracciare|abraçar|serrer dans ses bras
😘|2|besar|to kiss|küssen|baciare|beijar|embrasser
🛒|2|hacer las compras|to go shopping|einkaufen|fare la spesa|fazer compras|faire les courses
🧺|3|lavar la ropa|to do the laundry|Wäsche waschen|fare il bucato|lavar roupa|faire la lessive` },
  formas: { emoji: '🔺', names: 'Formas, signos y direcciones|Shapes, signs and directions|Formen, Zeichen und Richtungen|Forme, segni e direzioni|Formas, sinais e direções|Formes, signes et directions', rows: `
🔺|1|el triángulo|triangle|das Dreieck|il triangolo|o triângulo|le triangle
⬛|1|el cuadrado|square|das Quadrat|il quadrato|o quadrado|le carré
⚪|1|el círculo|circle|der Kreis|il cerchio|o círculo|le cercle
🔷|2|el rombo|diamond|die Raute|il rombo|o losango|le losange
❤️|1|el corazón|heart|das Herz|il cuore|o coração|le cœur
➕|1|más|plus|plus|più|mais|plus
➖|1|menos|minus|minus|meno|menos|moins
✖️|2|por|times|mal|per|vezes|fois
➗|2|dividido|divided by|geteilt durch|diviso|dividido por|divisé par
❓|2|la pregunta|question mark|das Fragezeichen|il punto interrogativo|o ponto de interrogação|le point d'interrogation
❗|2|el signo de exclamación|exclamation mark|das Ausrufezeichen|il punto esclamativo|o ponto de exclamação|le point d'exclamation
⬆️|1|arriba|up|oben|su|em cima|en haut
⬇️|1|abajo|down|unten|giù|embaixo|en bas
⬅️|1|a la izquierda|left|links|a sinistra|à esquerda|à gauche
➡️|1|a la derecha|right|rechts|a destra|à direita|à droite
⤴️|2|derecho|straight on|geradeaus|dritto|em frente|tout droit` },
  viaje: { emoji: '🛎️', names: 'Viaje y alojamiento|Travel and accommodation|Reise und Unterkunft|Viaggio e alloggio|Viagem e hospedagem|Voyage et hébergement', rows: `
🛎️|2|la recepción|reception|die Rezeption|la reception|a recepção|la réception
🗝️|2|la llave de la habitación|room key|der Zimmerschlüssel|la chiave della camera|a chave do quarto|la clé de la chambre
🛏️|2|la habitación doble|double room|das Doppelzimmer|la camera doppia|o quarto de casal|la chambre double
🛂|3|el control de pasaportes|passport control|die Passkontrolle|il controllo passaporti|o controle de passaportes|le contrôle des passeports
🎟️|2|la entrada|ticket|die Eintrittskarte|il biglietto d'ingresso|o ingresso|le billet d'entrée
📸|1|la foto|photo|das Foto|la foto|a foto|la photo
🧭|3|la brújula|compass|der Kompass|la bussola|a bússola|la boussole
🏕️|2|el camping|campsite|der Campingplatz|il campeggio|o acampamento|le camping
🚏|2|la parada de colectivo|bus stop|die Bushaltestelle|la fermata dell'autobus|o ponto de ônibus|l'arrêt de bus
🛄|3|el retiro de equipaje|baggage claim|die Gepäckausgabe|il ritiro bagagli|a esteira de bagagem|le retrait des bagages
🛃|3|la aduana|customs|der Zoll|la dogana|a alfândega|la douane
💱|3|el cambio de moneda|currency exchange|der Geldwechsel|il cambio valuta|o câmbio|le bureau de change
🧳|1|el equipaje de mano|hand luggage|das Handgepäck|il bagaglio a mano|a bagagem de mão|le bagage à main
🗺️|2|la guía turística|guidebook|der Reiseführer|la guida turistica|o guia turístico|le guide touristique` },
  objetos: { emoji: '🧸', names: 'Objetos de la casa|Things around the house|Dinge im Haus|Oggetti di casa|Objetos da casa|Objets de la maison', rows: `
🕰️|2|el reloj de pared|wall clock|die Wanduhr|l'orologio da parete|o relógio de parede|l'horloge
🧸|1|el peluche|teddy bear|der Teddybär|l'orsacchiotto|o ursinho de pelúcia|la peluche
🖼️|2|el cuadro|picture|das Bild|il quadro|o quadro|le tableau
🧯|3|el matafuegos|fire extinguisher|der Feuerlöscher|l'estintore|o extintor|l'extincteur
🪤|3|la trampa para ratones|mousetrap|die Mausefalle|la trappola per topi|a ratoeira|la tapette à souris
🧷|3|el alfiler de gancho|safety pin|die Sicherheitsnadel|la spilla da balia|o alfinete de segurança|l'épingle à nourrice
🪡|2|la aguja|needle|die Nadel|l'ago|a agulha|l'aiguille
🧵|2|el hilo|thread|der Faden|il filo|a linha|le fil
📮|2|el buzón|postbox|der Briefkasten|la cassetta delle lettere|a caixa de correio|la boîte aux lettres
🪣|2|el balde|bucket|der Eimer|il secchio|o balde|le seau
🔒|2|el candado|padlock|das Vorhängeschloss|il lucchetto|o cadeado|le cadenas
🛎️|3|el timbre|bell|die Klingel|il campanello|a campainha|la sonnette` },
  bar: { emoji: '🍹', names: 'En el bar|At the bar|In der Bar|Al bar|No bar|Au bar', rows: `
🍹|2|el cóctel|cocktail|der Cocktail|il cocktail|o coquetel|le cocktail
🥃|2|el whisky|whisky|der Whisky|il whisky|o uísque|le whisky
🍸|3|el martini|martini|der Martini|il martini|o martíni|le martini
🧋|3|el bubble tea|bubble tea|der Bubble Tea|il bubble tea|o chá de bolhas|le bubble tea
🍶|3|el sake|sake|der Sake|il sakè|o saquê|le saké
🥂|2|la copa|glass of wine|das Weinglas|il calice|a taça|le verre de vin
🍾|2|la botella|bottle|die Flasche|la bottiglia|a garrafa|la bouteille
🍻|2|la ronda de cervezas|round of beers|die Runde Bier|il giro di birre|a rodada de cerveja|la tournée de bières
🧊|1|con hielo|on the rocks|mit Eis|con ghiaccio|com gelo|avec des glaçons
🍋|2|la rodaja de limón|slice of lemon|die Zitronenscheibe|la fetta di limone|a rodela de limão|la rondelle de citron
🥜|2|la picada|bar snacks|die Knabbereien|gli stuzzichini|os petiscos|l'apéro` },
  salvajes: { emoji: '🐯', names: 'Animales salvajes|Wild animals|Wildtiere|Animali selvatici|Animais selvagens|Animaux sauvages', rows: `
🐯|1|el tigre|tiger|der Tiger|la tigre|o tigre|le tigre
🐼|1|el panda|panda|der Panda|il panda|o panda|le panda
🐨|2|el koala|koala|der Koala|il koala|o coala|le koala
🦏|2|el rinoceronte|rhino|das Nashorn|il rinoceronte|o rinoceronte|le rhinocéros
🦛|2|el hipopótamo|hippo|das Nilpferd|l'ippopotamo|o hipopótamo|l'hippopotame
🦍|2|el gorila|gorilla|der Gorilla|il gorilla|o gorila|le gorille
🐆|3|el leopardo|leopard|der Leopard|il leopardo|o leopardo|le léopard
🦌|2|el ciervo|deer|der Hirsch|il cervo|o cervo|le cerf
🦥|3|el perezoso|sloth|das Faultier|il bradipo|a preguiça|le paresseux
🦦|3|la nutria|otter|der Otter|la lontra|a lontra|la loutre
🦫|3|el castor|beaver|der Biber|il castoro|o castor|le castor
🦙|2|la llama|llama|das Lama|il lama|a lhama|le lama
🦭|2|la foca|seal|die Robbe|la foca|a foca|le phoque
🐻‍❄️|2|el oso polar|polar bear|der Eisbär|l'orso polare|o urso-polar|l'ours polaire
🦨|3|el zorrino|skunk|das Stinktier|la puzzola|o gambá|la mouffette` },
  mundo: { emoji: '🍣', names: 'Comidas del mundo|World food|Essen aus aller Welt|Cucina dal mondo|Comidas do mundo|Cuisine du monde', rows: `
🍣|2|el sushi|sushi|das Sushi|il sushi|o sushi|le sushi
🍜|2|el ramen|ramen|die Ramen|il ramen|o lámen|le ramen
🌯|2|el burrito|burrito|der Burrito|il burrito|o burrito|le burrito
🥙|2|el kebab|kebab|der Döner|il kebab|o kebab|le kebab
🍛|2|el curry|curry|das Curry|il curry|o curry|le curry
🥘|2|la paella|paella|die Paella|la paella|a paella|la paella
🫕|3|la fondue|fondue|das Fondue|la fonduta|o fondue|la fondue
🥟|3|el dumpling|dumpling|die Teigtasche|il raviolo cinese|o guioza|le ravioli chinois
🧆|3|el falafel|falafel|die Falafel|il falafel|o falafel|le falafel
🥯|3|el bagel|bagel|der Bagel|il bagel|o bagel|le bagel
🥨|2|el pretzel|pretzel|die Brezel|il pretzel|o pretzel|le bretzel
🫔|3|el tamal|tamale|die Tamale|il tamale|o tamale|le tamal
🍤|2|los langostinos fritos|fried prawns|die frittierten Garnelen|i gamberi fritti|o camarão frito|les crevettes frites` },
  juguetes: { emoji: '🧩', names: 'Juguetes y juegos|Toys and games|Spielzeug und Spiele|Giocattoli e giochi|Brinquedos e jogos|Jouets et jeux', rows: `
🧩|1|el rompecabezas|jigsaw puzzle|das Puzzle|il puzzle|o quebra-cabeça|le puzzle
🎲|1|el dado|dice|der Würfel|il dado|o dado|le dé
🪁|2|el barrilete|kite|der Drachen|l'aquilone|a pipa|le cerf-volant
🪀|2|el yoyó|yo-yo|das Jo-Jo|lo yo-yo|o ioiô|le yoyo
🪅|2|la piñata|piñata|die Piñata|la pignatta|a piñata|la piñata
🎯|2|el dardo|dart|der Dartpfeil|la freccetta|o dardo|la fléchette
🎳|2|los bolos|bowling|das Bowling|il bowling|o boliche|le bowling
🛝|1|el tobogán|slide|die Rutsche|lo scivolo|o escorregador|le toboggan
🎠|2|la calesita|merry-go-round|das Karussell|la giostra|o carrossel|le manège
🛹|2|la patineta|skateboard|das Skateboard|lo skateboard|o skate|le skateboard
🪆|3|la mamushka|nesting doll|die Matroschka|la matrioska|a matrioska|la poupée russe
🃏|3|el comodín|joker|der Joker|il jolly|o curinga|le joker
🪄|3|la varita mágica|magic wand|der Zauberstab|la bacchetta magica|a varinha mágica|la baguette magique
🪃|3|el bumerán|boomerang|der Bumerang|il boomerang|o bumerangue|le boomerang` },
  dinero: { emoji: '💵', names: 'Dinero y trámites|Money and paperwork|Geld und Behörden|Soldi e pratiche|Dinheiro e burocracia|Argent et paperasse', rows: `
💵|1|el billete|banknote|der Geldschein|la banconota|a nota|le billet de banque
💶|2|el euro|euro|der Euro|l'euro|o euro|l'euro
🧾|2|el recibo|receipt|die Quittung|la ricevuta|o recibo|le reçu
🐷|2|la alcancía|piggy bank|das Sparschwein|il salvadanaio|o cofrinho|la tirelire
✉️|1|el sobre|envelope|der Umschlag|la busta|o envelope|l'enveloppe
✍️|2|la firma|signature|die Unterschrift|la firma|a assinatura|la signature
📝|2|el formulario|form|das Formular|il modulo|o formulário|le formulaire
🪪|2|el documento|ID card|der Ausweis|la carta d'identità|a carteira de identidade|la carte d'identité
💸|3|el gasto|expense|die Ausgabe|la spesa|o gasto|la dépense
📈|3|la suba|rise|der Anstieg|l'aumento|a alta|la hausse
📉|3|la baja|fall|der Rückgang|il calo|a queda|la baisse
📊|3|el gráfico|chart|das Diagramm|il grafico|o gráfico|le graphique
🗳️|3|la urna|ballot box|die Wahlurne|l'urna|a urna|l'urne` },
  paisaje: { emoji: '⛈️', names: 'Clima y paisaje|Weather and landscape|Wetter und Landschaft|Tempo e paesaggio|Clima e paisagem|Météo et paysage', rows: `
☔|1|el paraguas|umbrella|der Regenschirm|l'ombrello|o guarda-chuva|le parapluie
⛈️|1|la tormenta|storm|das Gewitter|il temporale|a tempestade|l'orage
☃️|1|el muñeco de nieve|snowman|der Schneemann|il pupazzo di neve|o boneco de neve|le bonhomme de neige
🔥|1|el fuego|fire|das Feuer|il fuoco|o fogo|le feu
🌍|1|el mundo|world|die Welt|il mondo|o mundo|le monde
🌅|2|el amanecer|sunrise|der Sonnenaufgang|l'alba|o nascer do sol|le lever du soleil
🌇|2|el atardecer|sunset|der Sonnenuntergang|il tramonto|o pôr do sol|le coucher du soleil
🌡️|2|la temperatura|temperature|die Temperatur|la temperatura|a temperatura|la température
🪵|2|la madera|wood|das Holz|il legno|a madeira|le bois
🏞️|2|el lago|lake|der See|il lago|o lago|le lac
🏔️|2|el pico nevado|snowy peak|der schneebedeckte Gipfel|la vetta innevata|o pico nevado|le sommet enneigé
💦|2|las gotas|drops|die Tropfen|le gocce|as gotas|les gouttes
🪺|3|el nido|nest|das Nest|il nido|o ninho|le nid
🌌|3|la Vía Láctea|Milky Way|die Milchstraße|la Via Lattea|a Via Láctea|la Voie lactée` },
  cuerpo2: { emoji: '💪', names: 'Más del cuerpo|More of the body|Mehr vom Körper|Altre parti del corpo|Mais do corpo|Le corps, suite', rows: `
🙂|1|la cara|face|das Gesicht|la faccia|o rosto|le visage
💇|1|el pelo|hair|die Haare|i capelli|o cabelo|les cheveux
👄|1|los labios|lips|die Lippen|le labbra|os lábios|les lèvres
👍|1|el pulgar|thumb|der Daumen|il pollice|o polegar|le pouce
💪|1|el músculo|muscle|der Muskel|il muscolo|o músculo|le muscle
💅|2|la uña|nail|der Fingernagel|l'unghia|a unha|l'ongle
🧔|2|la barba|beard|der Bart|la barba|a barba|la barbe
🩸|2|la sangre|blood|das Blut|il sangue|o sangue|le sang
👣|2|las huellas|footprints|die Fußspuren|le impronte|as pegadas|les empreintes de pas
😓|2|el sudor|sweat|der Schweiß|il sudore|o suor|la sueur
🤧|2|el estornudo|sneeze|das Niesen|lo starnuto|o espirro|l'éternuement
🤲|3|las palmas de las manos|palms|die Handflächen|i palmi|as palmas das mãos|les paumes des mains` },
}

const order: LanguageId[] = ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr']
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
  return text.replace(/^(el|la|los|las|der|die|das|il|lo|i|gli|le|les|o|a|os|as)\s+/iu, '').replace(/^l'/iu, '').trim()
}

/** Palabra sin artículo, para comparar lo que la persona dice o escribe. */
export function bareWord(text: string): string {
  return text.toLocaleLowerCase().replace(/^(el|la|los|las|der|die|das|il|lo|la|l'|i|gli|le|les|o|a|os|as)\s+/u, '').replace(/^l'/u, '').trim()
}
