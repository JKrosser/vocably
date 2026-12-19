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
🦴|3|el hueso|bone|der Knochen|l'osso|o osso|l'os
🗣️|1|la cabeza|head|der Kopf|la testa|a cabeça|la tête
🧍|1|el cuerpo|body|der Körper|il corpo|o corpo|le corps
🦒|3|el cuello|neck|der Hals|il collo|o pescoço|le cou
🤚|3|la piel|skin|die Haut|la pelle|a pele|la peau
👕|3|el pecho|chest|die Brust|il petto|o peito|la poitrine
🤷|2|el hombro|shoulder|die Schulter|la spalla|o ombro|l'épaule
🤦|3|la frente|forehead|die Stirn|la fronte|a testa|le front
🎙️|2|la voz|voice|die Stimme|la voce|a voz|la voix` },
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
🥶|2|con frío|freezing|eiskalt|congelato|congelado|gelé
😱|1|el miedo|fear|die Angst|la paura|o medo|la peur
🥳|2|la diversión|fun|der Spaß|il divertimento|a diversão|le plaisir
💓|2|el sentimiento|feeling|das Gefühl|la sensazione|o sentimento|le sentiment
🤤|2|las ganas|desire|die Lust|la voglia|a vontade|l'envie
🤬|2|el odio|hatred|der Hass|l'odio|o ódio|la haine
😡|2|la rabia|anger|die Wut|la rabbia|a raiva|la colère
🫣|3|la vergüenza|shame|die Scham|la vergogna|a vergonha|la honte
🤢|2|el asco|disgust|der Ekel|lo schifo|o nojo|le dégoût
😀|2|alegrarse|be glad|sich freuen|rallegrarsi|alegrar-se|se réjouir
🦚|2|orgulloso|proud|stolz|orgoglioso|orgulhoso|fier
😟|3|molesto|upset|verärgert|turbato|chateado|contrarié
😧|3|preocupado|worried|besorgt|preoccupato|preocupado|inquiet
🥺|3|la piedad|pity|das Mitleid|la pietà|a piedade|la pitié
🥴|3|borracho|drunk|betrunken|ubriaco|bêbado|ivre
🍋|3|ácido|sour|sauer|acido|azedo|acide
☺️|1|con gusto|gladly|gern|volentieri|com prazer|volontiers` },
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
💯|2|cien|one hundred|hundert|cento|cem|cent
🔢|2|mil|thousand|tausend|mille|mil|mille
💰|2|el millón|million|die Million|il milione|o milhão|le million
½|2|medio|half|halb|mezzo|meio|demi` },
  tiempo: { emoji: '⏰', names: 'El tiempo y el calendario|Time and calendar|Zeit und Kalender|Tempo e calendario|Tempo e calendário|Temps et calendrier', rows: `
⏰|1|el despertador|alarm clock|der Wecker|la sveglia|o despertador|le réveil
⌚|1|el reloj|watch|die Uhr|l'orologio|o relógio|la montre
📆|2|el calendario|calendar|der Kalender|il calendario|o calendário|le calendrier
🌅|1|la mañana|morning|der Morgen|la mattina|a manhã|le matin
🌇|1|la tarde|evening|der Abend|la sera|a tarde|le soir
🌃|1|la noche|night|die Nacht|la notte|a noite|la nuit
🌷|2|la primavera|spring|der Frühling|la primavera|a primavera|le printemps
😎|2|el verano|summer|der Sommer|l'estate|o verão|l'été
🍂|2|el otoño|autumn|der Herbst|l'autunno|o outono|l'automne
⛄|2|el invierno|winter|der Winter|l'inverno|o inverno|l'hiver
🗓️|3|el fin de semana|weekend|das Wochenende|il fine settimana|o fim de semana|le week-end
⏲️|1|el tiempo|time|die Zeit|il tempo|o tempo|le temps
☀️|1|el día|day|der Tag|il giorno|o dia|le jour
📅|1|el año|year|das Jahr|l'anno|o ano|l'année
🈷️|1|el mes|month|der Monat|il mese|o mês|le mois
7️⃣|1|la semana|week|die Woche|la settimana|a semana|la semaine
🕐|1|la hora|hour|die Stunde|l'ora|a hora|l'heure
⏱️|1|el minuto|minute|die Minute|il minuto|o minuto|la minute
⌛|1|el momento|moment|der Moment|il momento|o momento|le moment
👇|1|hoy|today|heute|oggi|hoje|aujourd'hui
🌙|1|esta noche|tonight|heute Abend|stasera|hoje à noite|ce soir
🌌|2|anoche|last night|gestern Abend|ieri sera|ontem à noite|hier soir
⏪|2|ayer|yesterday|gestern|ieri|ontem|hier
⏩|1|pronto|soon|bald|presto|logo|bientôt
🐢|3|atrasado|late|verspätet|in ritardo|atrasado|en retard
🌄|3|esta mañana|this morning|heute Morgen|stamattina|hoje de manhã|ce matin
🕰️|2|en aquel entonces|back then|damals|allora|naquela época|à l'époque
🌦️|3|la temporada|season|die Jahreszeit|la stagione|a estação|la saison
🏺|3|la época|era|die Epoche|l'epoca|a época|l'époque
⏮️|1|el pasado|past|die Vergangenheit|il passato|o passado|le passé
🔮|2|el futuro|future|die Zukunft|il futuro|o futuro|l'avenir
🎂|2|el cumpleaños|birthday|der Geburtstag|il compleanno|o aniversário|l'anniversaire
🎄|2|la Navidad|christmas|das Weihnachten|il Natale|o Natal|le Noël
🐌|2|el retraso|delay|die Verspätung|il ritardo|o atraso|le retard` },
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
🎡|2|la vuelta al mundo|Ferris wheel|das Riesenrad|la ruota panoramica|a roda-gigante|la grande roue
🏠|1|la casa|house|das Haus|la casa|a casa|la maison
📍|1|el lugar|place|der Ort|il posto|o lugar|l'endroit
🏙️|1|la ciudad|city|die Stadt|la città|a cidade|la ville
🛖|3|el pueblo|village|das Dorf|il villaggio|a aldeia|le village
🖨️|2|la oficina|office|das Büro|l'ufficio|o escritório|le bureau
🏛️|2|la sala|room|der Saal|la sala|a sala|la salle
🗺️|2|el país|country|das Land|il paese|o país|le pays
🎓|2|la universidad|college|die Universität|l'università|a faculdade|la fac
🏫|3|el secundario|high school|das Gymnasium|il liceo|o ensino médio|le lycée
🎯|2|el centro|center|das Zentrum|il centro|o centro|le centre
🏬|2|el departamento|apartment|die Wohnung|l'appartamento|o apartamento|l'appartement
🧪|3|el laboratorio|laboratory|das Labor|il laboratorio|o laboratório|le laboratoire
🌾|2|el campo|field|das Feld|il campo|o campo|le champ
🟫|3|el terreno|ground|das Gelände|il terreno|o terreno|le terrain
🪩|2|el club|club|der Club|il club|o clube|le club
🛒|2|el mercado|market|der Markt|il mercato|o mercado|le marché
🌊|3|el mar|sea|das Meer|il mare|o mar|la mer
🌳|2|el parque|park|der Park|il parco|o parque|le parc
🪜|2|el piso|floor|der Boden|il pavimento|o chão|le sol
🧱|2|la pared|wall|die Wand|il muro|a parede|le mur
🔝|3|el techo|roof|das Dach|il tetto|o telhado|le toit
🍳|3|la cocina|kitchen|die Küche|la cucina|a cozinha|la cuisine
💨|1|el aire|air|die Luft|l'aria|o ar|l'air
☁️|2|el cielo|sky|der Himmel|il cielo|o céu|le ciel
🔥|1|el infierno|hell|die Hölle|l'inferno|o inferno|l'enfer
😈|1|el diablo|devil|der Teufel|il diavolo|o diabo|le diable
👹|2|el demonio|demon|der Dämon|il demonio|o demônio|le démon
👼|3|el ángel|angel|der Engel|l'angelo|o anjo|l'ange
👻|3|el fantasma|ghost|das Gespenst|il fantasma|o fantasma|le fantôme
🍽️|3|el restaurante|restaurant|das Restaurant|il ristorante|o restaurante|le restaurant` },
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
  saludos: { emoji: '👋', names: 'Saludos y cortesía|Greetings and courtesy|Grüße und Höflichkeit|Saluti e cortesia|Saudações e cortesia|Salutations et politesse', rows: `
👋|1|hola|hello|hallo|ciao|olá|bonjour
🫡|1|adiós|goodbye|auf Wiedersehen|arrivederci|adeus|au revoir
🙏|1|gracias|thanks|danke|grazie|obrigado|merci
🥺|1|por favor|please|bitte|per favore|por favor|s'il te plaît
😔|1|perdón|sorry|Entschuldigung|scusa|desculpa|désolé
🤗|2|bienvenido|welcome|willkommen|benvenuto|bem-vindo|bienvenue
🌙|3|buenas noches|good night|gute Nacht|buonanotte|boa noite|bonne nuit
🥂|2|salud|cheers|prost|salute|saúde|santé
🎉|2|felicitaciones|congratulation|der Glückwunsch|congratulazioni|parabéns|félicitations
🙇|1|disculpar|excuse|entschuldigen|scusare|desculpar|excuser
🤝|3|encantado|nice to meet you|freut mich|piacere|prazer|enchanté
✅|1|sí|yes|ja|sì|sim|oui
❌|1|no|no|nein|no|não|non
👌|1|de acuerdo|okay|okay|va bene|tudo bem|d'accord
👏|3|¡bravo!|well done!|bravo!|bravo!|parabéns!|bravo !
🆘|3|¡socorro!|help!|Hilfe!|aiuto!|socorro!|au secours !
💂|3|¡sí, señor!|yes, sir|jawohl|sissignore|sim, senhor|oui, chef` },
  mente: { emoji: '🧠', names: 'Pensar y decir (verbos)|Thinking and saying (verbs)|Denken und sagen (Verben)|Pensare e dire (verbi)|Pensar e dizer (verbos)|Penser et dire (verbes)', rows: `
🧠|1|saber|know|wissen|sapere|saber|savoir
🤔|1|pensar|think|denken|pensare|pensar|penser
🙏|1|creer|believe|glauben|credere|acreditar|croire
🗣️|1|decir|say|sagen|dire|dizer|dire
💬|1|contar|tell|erzählen|raccontare|contar|raconter
❓|1|significar|mean|bedeuten|significare|significar|signifier
💡|1|entender|understand|verstehen|capire|entender|comprendre
📝|1|recordar|remember|sich erinnern|ricordare|lembrar|se souvenir
🫥|1|olvidar|forget|vergessen|dimenticare|esquecer|oublier
🙋|1|preguntar|ask|fragen|chiedere|perguntar|demander
↩️|2|la respuesta|answer|die Antwort|la risposta|a resposta|la réponse
🧑‍🏫|2|explicar|explain|erklären|spiegare|explicar|expliquer
🎲|1|adivinar|guess|raten|indovinare|adivinhar|deviner
🤞|1|esperar|hope|hoffen|sperare|esperar|espérer
🌠|2|desear|wish|wünschen|desiderare|desejar|souhaiter
⚖️|2|decidir|decide|entscheiden|decidere|decidir|décider
📚|1|aprender|learn|lernen|imparare|aprender|apprendre
💭|2|imaginar|imagine|sich vorstellen|immaginare|imaginar|imaginer
🤷|2|suponer|suppose|annehmen|supporre|supor|supposer
😮|2|darse cuenta|realize|merken|rendersi conto|perceber|se rendre compte
🤥|1|mentir|lie|lügen|mentire|mentir|mentir
🫱|2|prometer|promise|versprechen|promettere|prometer|promettre
✋|2|jurar|swear|schwören|giurare|jurar|jurer
🧐|2|preguntarse|wonder|sich fragen|chiedersi|perguntar-se|se demander
🤨|2|la duda|doubt|der Zweifel|il dubbio|a dúvida|le doute
👀|2|notar|notice|bemerken|notare|notar|remarquer
🔍|2|descubrir|discover|entdecken|scoprire|descobrir|découvrir
👍|2|preferir|prefer|bevorzugen|preferire|preferir|préférer
🫂|2|confiar|trust|vertrauen|fidarsi|confiar|faire confiance
📞|1|llamar|call|anrufen|chiamare|ligar|appeler
👁️|2|reconocer|recognize|erkennen|riconoscere|reconhecer|reconnaître
👋|2|conocer|get to know|kennenlernen|conoscere|conhecer|faire connaissance
📣|2|convencer|convince|überzeugen|convincere|convencer|convaincre
👩‍🏫|2|enseñar|teach|unterrichten|insegnare|ensinar|enseigner
🙅|2|equivocarse|be wrong|sich irren|sbagliarsi|enganar-se|se tromper
🤓|2|considerar|consider|bedenken|considerare|considerar|considérer
🙈|2|ignorar|ignore|ignorieren|ignorare|ignorar|ignorer
✔️|1|ser cierto|be right|stimmen|essere vero|ser verdade|être vrai
🔔|2|sonar|sound|klingen|suonare|soar|sonner` },
  movimiento: { emoji: '🚶', names: 'Ir y venir (verbos)|Coming and going (verbs)|Kommen und gehen (Verben)|Andare e venire (verbi)|Ir e vir (verbos)|Aller et venir (verbes)', rows: `
🚶|1|venir|come|kommen|venire|vir|venir
🚪|1|irse|leave|verlassen|andarsene|sair|partir
🏁|1|llegar|arrive|ankommen|arrivare|chegar|arriver
🔙|1|volver|return|zurückkehren|tornare|voltar|revenir
🧍|1|quedarse|stay|bleiben|restare|ficar|rester
🚶‍➡️|1|entrar|enter|eintreten|entrare|entrar|entrer
👣|1|seguir|follow|folgen|seguire|seguir|suivre
🚗|1|manejar|drive|fahren|guidare|dirigir|conduire
↔️|1|mover|move|bewegen|muovere|mover|bouger
🪑|1|sentarse|sit|sitzen|sedersi|sentar|s'asseoir
🧍‍♂️|1|estar de pie|stand|stehen|stare in piedi|ficar de pé|être debout
🔄|1|girar|turn|drehen|girare|virar|tourner
⬆️|2|subir|go up|hinaufgehen|salire|subir|monter
⬇️|2|bajar|go down|hinuntergehen|scendere|descer|descendre
⏩|2|apurarse|hurry|sich beeilen|sbrigarsi|apressar-se|se dépêcher
✈️|2|viajar|travel|reisen|viaggiare|viajar|voyager
✖️|3|cruzar|cross|überqueren|attraversare|atravessar|traverser
➡️|2|acercarse|come closer|sich nähern|avvicinarsi|aproximar-se|s'approcher
👉|3|venir acá|come here|herkommen|venire qui|vir aqui|venir ici
🏃‍♀️|3|huir|run away|weglaufen|fuggire|fugir|s'enfuir
🏠|1|volver a casa|go home|heimgehen|rientrare|voltar para casa|rentrer
🛌|3|acostarse|go to bed|ins Bett gehen|andare a letto|deitar-se|se coucher
⏰|2|despertarse|wake|aufwachen|svegliarsi|acordar|se réveiller
💨|1|desaparecer|disappear|verschwinden|scomparire|desaparecer|disparaître
✨|2|aparecer|appear|erscheinen|apparire|aparecer|apparaître
🦘|2|saltar|jump|springen|saltare|pular|sauter` },
  verbos: { emoji: '✋', names: 'Verbos más usados|Most used verbs|Häufigste Verben|Verbi più usati|Verbos mais usados|Verbes les plus utilisés', rows: `
✋|1|tener|have|haben|avere|ter|avoir
🛠️|1|hacer|do|tun|fare|fazer|faire
📥|1|conseguir|get|bekommen|ottenere|conseguir|obtenir
🎁|1|dar|give|geben|dare|dar|donner
📍|1|poner|put|stellen|mettere|pôr|mettre
🧺|1|traer|bring|bringen|portare|trazer|apporter
🧰|1|usar|use|benutzen|usare|usar|utiliser
🔍|1|encontrar|find|finden|trovare|encontrar|trouver
😞|1|perder|lose|verlieren|perdere|perder|perdre
👀|1|ver|see|sehen|vedere|ver|voir
👂|1|oír|hear|hören|sentire|ouvir|entendre
🙏|1|querer|want|wollen|volere|querer|vouloir
❗|1|necesitar|need|brauchen|avere bisogno|precisar|avoir besoin
👍|1|como|like|wie|come|como|comme
❤️|1|el amor|love|die Liebe|l'amore|o amor|l'amour
😠|2|odiar|hate|hassen|odiare|odiar|détester
🆘|1|ayudar|help|helfen|aiutare|ajudar|aider
💪|1|intentar|try|versuchen|provare|tentar|essayer
▶️|1|empezar|start|anfangen|iniziare|começar|commencer
🏁|1|terminar|finish|beenden|finire|terminar|finir
🛑|1|parar|stop|anhalten|fermare|parar|arrêter
🔓|1|abrir|open|öffnen|aprire|abrir|ouvrir
🔒|1|cerrar|close|schließen|chiudere|fechar|fermer
🔄|1|cambiar|change|ändern|cambiare|mudar|changer
💳|1|pagar|pay|bezahlen|pagare|pagar|payer
🛒|1|comprar|buy|kaufen|comprare|comprar|acheter
🏷️|2|vender|sell|verkaufen|vendere|vender|vendre
💼|1|trabajar|work|arbeiten|lavorare|trabalhar|travailler
🎮|1|jugar|play|spielen|giocare|jogar|jouer
🏡|1|vivir|live|leben|vivere|viver|vivre
🪦|1|morir|die|sterben|morire|morrer|mourir
🔪|1|matar|kill|töten|uccidere|matar|tuer
👉|1|mostrar|show|zeigen|mostrare|mostrar|montrer
🎧|1|escuchar|listen|zuhören|ascoltare|escutar|écouter
👊|1|golpear|hit|schlagen|colpire|bater|frapper
🤕|2|doler|hurt|wehtun|far male|machucar|faire mal
🦹|2|robar|steal|stehlen|rubare|roubar|voler
🫸|1|tirar|pull|ziehen|tirare|puxar|tirer
🛟|1|salvar|save|retten|salvare|salvar|sauver
🧤|2|atrapar|catch|fangen|prendere|pegar|attraper
📤|1|enviar|send|schicken|mandare|enviar|envoyer
😂|1|reírse|laugh|lachen|ridere|rir|rire
😢|2|llorar|cry|weinen|piangere|chorar|pleurer
😱|2|gritar|scream|schreien|urlare|gritar|crier
💍|1|casarse|marry|heiraten|sposare|casar|épouser
✂️|2|cortar|cut|schneiden|tagliare|cortar|couper
☝️|2|elegir|pick|auswählen|scegliere|escolher|choisir
☑️|1|revisar|check|prüfen|controllare|verificar|vérifier
🥊|1|pelear|fight|kämpfen|combattere|lutar|se battre
🔫|2|matar a tiros|shoot dead|erschießen|uccidere a colpi di pistola|matar a tiros|abattre
⬇️|2|dejar caer|drop|fallen lassen|lasciar cadere|deixar cair|laisser tomber
👻|2|asustar|scare|erschrecken|spaventare|assustar|effrayer
🙈|2|esconder|hide|verstecken|nascondere|esconder|cacher
🪝|2|colgar|hang|hängen|appendere|pendurar|accrocher
🪵|2|pegar|stick|kleben|attaccare|grudar|coller
⏭️|1|continuar|continue|fortsetzen|continuare|continuar|continuer
🛡️|2|cubrir|cover|bedecken|coprire|cobrir|couvrir
🫴|2|ofrecer|offer|anbieten|offrire|oferecer|offrir
🌱|2|crecer|grow|wachsen|crescere|crescer|grandir
➕|2|unirse|join|beitreten|unirsi|juntar-se|rejoindre
😋|2|disfrutar|enjoy|genießen|godersi|aproveitar|profiter
🗝️|2|cerrar con llave|lock|abschließen|chiudere a chiave|trancar|fermer à clé` },
  verbos2: { emoji: '🛠️', names: 'Más verbos útiles|More useful verbs|Weitere nützliche Verben|Altri verbi utili|Mais verbos úteis|Autres verbes utiles', rows: `
✔️|2|marcar|mark|markieren|segnare|marcar|marquer
👐|2|empujar|push|drücken|spingere|empurrar|pousser
👃|2|el olor|smell|der Geruch|l'odore|o cheiro|l'odeur
🎯|2|alcanzar|reach|erreichen|raggiungere|alcançar|atteindre
🔥|2|quemar|burn|brennen|bruciare|queimar|brûler
🏛️|2|visitar|visit|besuchen|visitare|visitar|visiter
🦵|2|patear|kick|treten|calciare|chutar|donner un coup de pied
✨|2|crear|create|erschaffen|creare|criar|créer
🧑‍🍳|2|preparar|prepare|vorbereiten|preparare|preparar|préparer
⬆️|2|levantar|raise|heben|alzare|levantar|lever
😤|2|molestar|bother|stören|disturbare|incomodar|déranger
🎨|3|pintar|paint|malen|dipingere|pintar|peindre
🔧|2|arreglar|fix|reparieren|aggiustare|consertar|réparer
💸|3|deber|owe|schulden|dovere|dever|devoir
🎀|3|la corbata|tie|die Krawatte|la cravatta|a gravata|la cravate
🫗|3|llenar|fill|füllen|riempire|encher|remplir
🙏|3|rogar|beg|betteln|implorare|implorar|supplier
🗳️|3|votar|vote|wählen|votare|votar|voter
✏️|3|dibujar|draw|zeichnen|disegnare|desenhar|dessiner
❌|3|fallar|fail|scheitern|fallire|falhar|échouer
🎒|3|empacar|pack|packen|fare le valigie|fazer as malas|faire ses bagages
📬|2|recibir|receive|erhalten|ricevere|receber|recevoir
💲|2|costar|cost|kosten|costare|custar|coûter
🔓|3|liberar|release|freilassen|liberare|libertar|libérer
🚬|3|el humo|smoke|der Rauch|il fumo|a fumaça|la fumée
🍼|3|alimentar|feed|füttern|nutrire|alimentar|nourrir
🏝️|3|sobrevivir|survive|überleben|sopravvivere|sobreviver|survivre
🧼|3|lavar|wash|waschen|lavare|lavar|laver
⛏️|3|cavar|dig|graben|scavare|cavar|creuser
🤝|3|contratar|hire|einstellen|assumere|contratar|embaucher
📄|3|copiar|copy|kopieren|copiare|copiar|copier
🔁|2|recuperar|recover|zurückbekommen|recuperare|recuperar|récupérer
↪️|2|evitar|avoid|vermeiden|evitare|evitar|éviter
🫂|3|reunir|gather|versammeln|riunire|reunir|réunir
📦|2|entregar|deliver|übergeben|consegnare|entregar|livrer
🍽️|3|cenar|have dinner|zu Abend essen|cenare|jantar|dîner
👶|2|nacer|be born|geboren werden|nascere|nascer|naître
🕵️|3|investigar|investigate|ermitteln|indagare|investigar|enquêter
📝|3|el registro|record|das Register|il registro|o registro|le registre
💁|2|prestar|lend|leihen|prestare|emprestar|prêter
🥳|2|festejar|celebrate|feiern|festeggiare|comemorar|fêter
🏳️|3|rendirse|give up|aufgeben|arrendersi|desistir|abandonner
🧩|2|resolver|solve|lösen|risolvere|resolver|résoudre
🛡️|3|proteger|protect|beschützen|proteggere|proteger|protéger
🔌|3|conectar|connect|verbinden|collegare|conectar|relier
📋|3|organizar|organize|organisieren|organizzare|organizar|organiser
💰|3|ganar|earn|verdienen|guadagnare|ganhar|gagner
🗑️|3|borrar|delete|löschen|cancellare|apagar|effacer
🧹|2|ordenar|tidy|aufräumen|sistemare|arrumar|ranger
🫳|3|soltar|let go|loslassen|mollare|largar|lâcher
☝️|3|amenazar|threaten|drohen|minacciare|ameaçar|menacer
🧨|3|explotar|explode|explodieren|esplodere|explodir|exploser
🦋|3|transformar|transform|verwandeln|trasformare|transformar|transformer
🚫|2|impedir|prevent|verhindern|impedire|impedir|empêcher
👁️|3|vigilar|watch over|überwachen|sorvegliare|vigiar|surveiller
🏧|3|retirar|withdraw|zurückziehen|ritirare|retirar|retirer
🙋|3|proponer|propose|vorschlagen|proporre|propor|proposer
📢|2|exigir|demand|verlangen|esigere|exigir|exiger
🙅|2|rechazar|refuse|ablehnen|rifiutare|recusar|refuser
😔|2|lamentar|regret|bedauern|dispiacersi|lamentar|regretter` },
  personas: { emoji: '🧑', names: 'Personas|People|Menschen|Persone|Pessoas|Personnes', rows: `
👨|1|el hombre|man|der Mann|l'uomo|o homem|l'homme
👩|1|la mujer|woman|die Frau|la donna|a mulher|la femme
👥|1|la gente|people|die Leute|la gente|as pessoas|les gens
🧔|1|el tipo|guy|der Typ|il tipo|o cara|le type
🧑‍🤝‍🧑|1|el amigo|friend|der Freund|l'amico|o amigo|l'ami
👦|1|el chico|boy|der Junge|il ragazzo|o menino|le garçon
🧒|1|el niño|kid|das Kind|il bambino|a criança|l'enfant
🧑|1|la persona|person|die Person|la persona|a pessoa|la personne
🙂|1|alguien|someone|jemand|qualcuno|alguém|quelqu'un
🎩|1|señor|sir|mein Herr|signore|senhor|monsieur
👒|1|la señora|lady|die Dame|la signora|a senhora|la dame
👔|1|el jefe|boss|der Chef|il capo|o chefe|le patron
👧|2|la niña|girl|das Mädchen|la bambina|a menina|la fillette
👱|3|el muchacho|young man|der junge Mann|il giovanotto|o moço|le jeune homme
🤝|2|el compañero|partner|der Partner|il partner|o parceiro|le partenaire
😈|2|el enemigo|enemy|der Feind|il nemico|o inimigo|l'ennemi
🛎️|2|el invitado|guest|der Gast|l'ospite|o convidado|l'invité
🪪|3|el miembro|member|das Mitglied|il membro|o membro|le membre
🔑|3|el dueño|owner|der Besitzer|il proprietario|o dono|le propriétaire
🦸|3|el héroe|hero|der Held|l'eroe|o herói|le héros
🩹|2|la víctima|victim|das Opfer|la vittima|a vítima|la victime
⛪|3|el cura|priest|der Priester|il prete|o padre|le prêtre
🧑‍🎓|3|el estudiante|student|der Student|lo studente|o estudante|l'étudiant
🧾|2|el cliente|client|der Kunde|il cliente|o cliente|le client
💕|2|querida|darling|Liebling|tesoro|querida|chérie
💌|1|querido|dear|lieb|caro|querido|cher
👬|1|el hermano|brother|der Bruder|il fratello|o irmão|le frère
👸|3|la reina|queen|die Königin|la regina|a rainha|la reine` },
  justicia: { emoji: '🚓', names: 'Policía y justicia|Police and justice|Polizei und Justiz|Polizia e giustizia|Polícia e justiça|Police et justice', rows: `
🕵️|2|el inspector|inspector|der Inspektor|l'ispettore|o inspetor|l'inspecteur
👮|1|el oficial|officer|der Offizier|l'agente|o oficial|l'officier
👨‍✈️|2|el capitán|captain|der Kapitän|il capitano|o capitão|le capitaine
🗡️|1|el arma|weapon|die Waffe|l'arma|a arma|l'arme
💥|2|el disparo|shot|der Schuss|lo sparo|o tiro|le coup de feu
🚨|2|el crimen|crime|das Verbrechen|il crimine|o crime|le crime
⛓️|2|la cárcel|prison|das Gefängnis|la prigione|a prisão|la prison
🏛️|2|el tribunal|court|das Gericht|il tribunale|o tribunal|le tribunal
👨‍⚖️|3|el juicio|trial|der Prozess|il processo|o julgamento|le procès
📜|2|la ley|law|das Gesetz|la legge|a lei|la loi
👁️|2|el testigo|witness|der Zeuge|il testimone|a testemunha|le témoin
🧐|2|sospechar|suspect|verdächtigen|sospettare|suspeitar|soupçonner
🔎|2|la investigación|investigation|die Untersuchung|l'indagine|a investigação|l'enquête
💰|3|el ladrón|thief|der Dieb|il ladro|o ladrão|le voleur
🩸|2|el asesino|killer|der Mörder|l'assassino|o assassino|le tueur
⚰️|2|el cadáver|corpse|die Leiche|il cadavere|o cadáver|le cadavre
🔫|3|la pistola|pistol|die Pistole|la pistola|a pistola|le pistolet
🧾|3|la evidencia|evidence|der Beweis|la prova|a evidência|la preuve
☝️|3|la acusación|accusation|die Anklage|l'accusa|a acusação|l'accusation
🤨|3|la sospecha|suspicion|der Verdacht|il sospetto|a suspeita|le soupçon
🪖|3|el sargento|sergeant|der Feldwebel|il sergente|o sargento|le sergent
⭐|3|el coronel|colonel|der Oberst|il colonnello|o coronel|le colonel
🫡|3|el comandante|commander|der Kommandant|il comandante|o comandante|le commandant
🚩|2|el ejército|army|die Armee|l'esercito|o exército|l'armée
💣|3|la bomba|bomb|die Bombe|la bomba|a bomba|la bombe
🏹|3|la batalla|battle|die Schlacht|la battaglia|a batalha|la bataille
🛡️|3|la defensa|defense|die Verteidigung|la difesa|a defesa|la défense` },
  adjetivos: { emoji: '✨', names: '¿Cómo es? (adjetivos)|What is it like? (adjectives)|Wie ist es? (Adjektive)|Com’è? (aggettivi)|Como é? (adjetivos)|C’est comment ? (adjectifs)', rows: `
👍|1|bueno|good|gut|buono|bom|bon
👎|1|malo|bad|schlecht|cattivo|mau|mauvais
🐘|1|grande|big|groß|grande|grande|grand
🐜|2|pequeño|small|klein|piccolo|pequeno|petit
🆕|1|nuevo|new|neu|nuovo|novo|nouveau
👴|1|viejo|old|alt|vecchio|velho|vieux
🧒|1|joven|young|jung|giovane|jovem|jeune
🌸|1|hermoso|beautiful|schön|bello|bonito|beau
💐|1|bastante|pretty|ziemlich|abbastanza|bastante|assez
🌷|2|hermosísimo|very beautiful|wunderschön|bellissimo|lindíssimo|magnifique
👹|2|feo|ugly|hässlich|brutto|feio|laid
🍰|2|fácil|easy|leicht|facile|fácil|facile
🪨|1|difícil|hard|schwer|difficile|difícil|difficile
⚡|1|rápido|fast|schnell|veloce|rápido|rapide
🐢|2|lento|slow|langsam|lento|lento|lent
🔥|2|caliente|hot|heiß|caldo|quente|chaud
💪|1|fuerte|strong|stark|forte|forte|fort
🥀|3|débil|weak|schwach|debole|fraco|faible
💰|2|rico|rich|reich|ricco|rico|riche
💀|1|muerto|dead|tot|morto|morto|mort
🌱|1|vivo|alive|lebendig|vivo|vivo|vivant
✅|1|real|real|echt|vero|real|vrai
❌|3|falso|false|falsch|falso|falso|faux
🏁|1|listo|ready|bereit|pronto|pronto|prêt
🕊️|2|libre|free|frei|libero|livre|libre
📅|2|ocupado|busy|beschäftigt|occupato|ocupado|occupé
🤪|1|loco|crazy|verrückt|pazzo|louco|fou
🙃|2|estúpido|stupid|dumm|stupido|estúpido|stupide
😂|2|gracioso|funny|lustig|divertente|engraçado|drôle
👽|2|raro|weird|komisch|strano|esquisito|bizarre
😖|2|terrible|terrible|schrecklich|terribile|terrível|terrible
🟢|1|simple|simple|einfach|semplice|simples|simple
🫗|1|lleno|full|voll|pieno|cheio|plein
🫙|3|vacío|empty|leer|vuoto|vazio|vide
🧽|2|sucio|dirty|schmutzig|sporco|sujo|sale
🧼|2|limpio|clean|sauber|pulito|limpo|propre
🌑|2|oscuro|dark|dunkel|buio|escuro|sombre
🕳️|2|profundo|deep|tief|profondo|profundo|profond
⬇️|1|bajo|low|niedrig|basso|baixo|bas
⬆️|1|alto|high|hoch|alto|alto|haut
📏|1|largo|long|lang|lungo|longo|long
✂️|1|corto|short|kurz|corto|curto|court
🐋|3|enorme|huge|riesig|enorme|enorme|énorme
👌|2|perfecto|perfect|perfekt|perfetto|perfeito|parfait
🤞|2|posible|possible|möglich|possibile|possível|possible
🚫|2|imposible|impossible|unmöglich|impossibile|impossível|impossible
⭐|2|especial|special|besonders|speciale|especial|spécial
☠️|2|peligroso|dangerous|gefährlich|pericoloso|perigoso|dangereux
😊|2|simpático|nice|nett|simpatico|simpático|sympa
😌|3|agradable|pleasant|angenehm|piacevole|agradável|agréable
🤩|1|estupendo|great|toll|stupendo|ótimo|super
🤯|2|increíble|amazing|erstaunlich|incredibile|incrível|incroyable
🎆|3|fantástico|fantastic|fantastisch|fantastico|fantástico|fantastique
🌈|2|maravilloso|wonderful|wunderbar|meraviglioso|maravilhoso|merveilleux
🥰|3|encantador|lovely|reizend|delizioso|adorável|charmant
🥹|3|lindo|cute|süß|carino|fofo|mignon
💎|2|precioso|precious|kostbar|prezioso|precioso|précieux
🧠|2|inteligente|smart|klug|intelligente|inteligente|intelligent
🦉|3|sabio|wise|weise|saggio|sábio|sage
💡|3|brillante|brilliant|brillant|brillante|brilhante|brillant
🤡|3|ridículo|ridiculous|lächerlich|ridicolo|ridículo|ridicule
🏅|3|excelente|excellent|ausgezeichnet|eccellente|excelente|excellent
👼|3|inocente|innocent|unschuldig|innocente|inocente|innocent
😬|3|culpable|guilty|schuldig|colpevole|culpado|coupable
🦾|3|poderoso|powerful|mächtig|potente|poderoso|puissant
💔|3|roto|broken|kaputt|rotto|quebrado|cassé
🐺|3|salvaje|wild|wild|selvaggio|selvagem|sauvage
🍃|3|fresco|fresh|frisch|fresco|fresco|frais
🌍|3|extraño|foreign|fremd|estraneo|estranho|étranger` },
  ideas: { emoji: '💡', names: 'Ideas y cosas|Ideas and things|Ideen und Dinge|Idee e cose|Ideias e coisas|Idées et choses', rows: `
📦|1|la cosa|thing|das Ding|la cosa|a coisa|la chose
🕯️|1|la verdad|truth|die Wahrheit|la verità|a verdade|la vérité
💡|1|la idea|idea|die Idee|l'idea|a ideia|l'idée
🧩|1|el problema|problem|das Problem|il problema|o problema|le problème
🤔|1|la razón|reason|der Grund|la ragione|a razão|la raison
🎲|1|la oportunidad|chance|die Chance|la possibilità|a chance|la chance
📌|1|el hecho|fact|die Tatsache|il fatto|o fato|le fait
🛤️|1|el camino|way|der Weg|la strada|o caminho|le chemin
🏷️|1|el nombre|name|der Name|il nome|o nome|le nom
🔤|1|la palabra|word|das Wort|la parola|a palavra|le mot
🗺️|1|el plan|plan|der Plan|il piano|o plano|le plan
❌|2|el error|mistake|der Fehler|l'errore|o erro|l'erreur
🤫|2|el secreto|secret|das Geheimnis|il segreto|o segredo|le secret
⚡|2|el poder|power|die Macht|il potere|o poder|le pouvoir
🧠|1|la memoria|memory|die Erinnerung|il ricordo|a memória|le souvenir
📁|2|el asunto|matter|die Angelegenheit|la faccenda|o assunto|l'affaire
🧳|2|las cosas|stuff|das Zeug|la roba|as coisas|les trucs
🗒️|2|el tema|topic|das Thema|il tema|o tema|le sujet
❓|3|la cuestión|question|die Frage|la questione|a questão|la question
🔀|2|la elección|choice|die Wahl|la scelta|a escolha|le choix
🚪|3|la ocasión|opportunity|die Gelegenheit|l'occasione|a oportunidade|l'occasion
🧭|3|el destino|destiny|das Schicksal|il destino|o destino|le destin
🥅|3|el objetivo|goal|das Ziel|l'obiettivo|o objetivo|l'objectif
🏹|2|la intención|intention|die Absicht|l'intenzione|a intenção|l'intention
🦁|3|el valor|value|der Wert|il valore|o valor|la valeur
🗽|3|la libertad|freedom|die Freiheit|la libertà|a liberdade|la liberté
🎉|3|la alegría|joy|die Freude|la gioia|a alegria|la joie
💗|3|la bondad|goodness|die Güte|la bontà|a bondade|la bonté
🌍|2|la realidad|reality|die Wirklichkeit|la realtà|a realidade|la réalité
💬|2|el pensamiento|thought|der Gedanke|il pensiero|o pensamento|la pensée
🧪|3|el ejemplo|example|das Beispiel|l'esempio|o exemplo|l'exemple
🪞|2|el aspecto|appearance|das Aussehen|l'aspetto|o aspecto|l'aspect
🖼️|2|la impresión|impression|der Eindruck|l'impressione|a impressão|l'impression
🌄|2|la vista|view|die Aussicht|la vista|a vista|la vue
🔚|1|el final|end|das Ende|la fine|o fim|la fin
🌱|2|el principio|beginning|der Anfang|l'inizio|o começo|le début
🏆|3|el resultado|result|das Ergebnis|il risultato|o resultado|le résultat
✨|2|el efecto|effect|die Wirkung|l'effetto|o efeito|l'effet
📋|2|el informe|report|der Bericht|il rapporto|o relatório|le rapport
🗂️|2|el expediente|file|die Akte|il fascicolo|o arquivo|le dossier
📢|3|la declaración|statement|die Aussage|la dichiarazione|o depoimento|la déposition
🏃|2|el movimiento|movement|die Bewegung|il movimento|o movimento|le mouvement
🏥|3|la operación|operation|die Operation|l'operazione|a operação|l'opération
📚|3|la lección|lesson|die Lektion|la lezione|a lição|la leçon
📝|3|la tarea|task|die Aufgabe|il compito|a tarefa|la tâche
🎤|3|el discurso|speech|die Rede|il discorso|o discurso|le discours
🔗|3|la conexión|connection|die Verbindung|il collegamento|a conexão|la connexion
👁️|3|la visión|vision|die Vision|la visione|a visão|la vision
🙄|3|la tontería|nonsense|der Unsinn|la sciocchezza|a bobagem|la bêtise
🌀|3|la locura|madness|der Wahnsinn|la follia|a loucura|la folie
⚠️|3|el peligro|danger|die Gefahr|il pericolo|o perigo|le danger
🏅|3|el mérito|merit|der Verdienst|il merito|o mérito|le mérite
📶|3|el nivel|level|das Niveau|il livello|o nível|le niveau
🌡️|2|el grado|degree|der Grad|il grado|o grau|le degré
🔝|3|máximo|maximum|maximal|massimo|máximo|maximum
📐|3|el tamaño|size|die Größe|la taglia|o tamanho|la taille
📃|3|el término|term|der Begriff|il termine|o termo|le terme` },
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
