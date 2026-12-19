import type { LanguageId } from './types.ts'

/**
 * Presente de indicativo para los seis idiomas.
 * Los verbos regulares se conjugan con reglas explícitas por idioma; los irregulares
 * (y los que cambian la raíz) están escritos a mano, celda por celda.
 * Solo se conjugan los verbos listados: un infinitivo desconocido devuelve undefined.
 */

export const personLabels: Readonly<Record<LanguageId, readonly string[]>> = Object.freeze({
  'es-AR': ['yo', 'vos', 'él / ella / usted', 'nosotros / nosotras', 'ellos / ellas / ustedes'],
  en: ['I', 'you', 'he / she / it', 'we', 'they'],
  de: ['ich', 'du', 'er / sie / es', 'wir', 'ihr', 'sie / Sie'],
  it: ['io', 'tu', 'lui / lei', 'noi', 'voi', 'loro'],
  'pt-BR': ['eu', 'você', 'ele / ela', 'nós', 'eles / elas'],
  fr: ['je', 'tu', 'il / elle / on', 'nous', 'vous', 'ils / elles'],
})

/** Pronombres que el jugador puede escribir delante de la forma (se aceptan y se ignoran). */
export const pronounVariants: Readonly<Record<LanguageId, readonly (readonly string[])[]>> = Object.freeze({
  'es-AR': [['yo'], ['vos'], ['él', 'ella', 'usted'], ['nosotros', 'nosotras'], ['ellos', 'ellas', 'ustedes']],
  en: [['i'], ['you'], ['he', 'she', 'it'], ['we'], ['they']],
  de: [['ich'], ['du'], ['er', 'sie', 'es'], ['wir'], ['ihr'], ['sie']],
  it: [['io'], ['tu'], ['lui', 'lei'], ['noi'], ['voi'], ['loro']],
  'pt-BR': [['eu'], ['você', 'voce'], ['ele', 'ela'], ['nós', 'nos'], ['eles', 'elas']],
  fr: [['je', "j'"], ['tu'], ['il', 'elle', 'on'], ['nous'], ['vous'], ['ils', 'elles']],
})

const irregular: Readonly<Record<LanguageId, Readonly<Record<string, readonly string[]>>>> = Object.freeze({
  'es-AR': {
    ser: ['soy', 'sos', 'es', 'somos', 'son'], estar: ['estoy', 'estás', 'está', 'estamos', 'están'], ir: ['voy', 'vas', 'va', 'vamos', 'van'],
    tener: ['tengo', 'tenés', 'tiene', 'tenemos', 'tienen'], hacer: ['hago', 'hacés', 'hace', 'hacemos', 'hacen'], decir: ['digo', 'decís', 'dice', 'decimos', 'dicen'],
    venir: ['vengo', 'venís', 'viene', 'venimos', 'vienen'], poder: ['puedo', 'podés', 'puede', 'podemos', 'pueden'], querer: ['quiero', 'querés', 'quiere', 'queremos', 'quieren'],
    pensar: ['pienso', 'pensás', 'piensa', 'pensamos', 'piensan'], dormir: ['duermo', 'dormís', 'duerme', 'dormimos', 'duermen'], salir: ['salgo', 'salís', 'sale', 'salimos', 'salen'],
    conocer: ['conozco', 'conocés', 'conoce', 'conocemos', 'conocen'], ver: ['veo', 'ves', 've', 'vemos', 'ven'], dar: ['doy', 'das', 'da', 'damos', 'dan'],
    saber: ['sé', 'sabés', 'sabe', 'sabemos', 'saben'], cerrar: ['cierro', 'cerrás', 'cierra', 'cerramos', 'cierran'], empezar: ['empiezo', 'empezás', 'empieza', 'empezamos', 'empiezan'],
    volver: ['vuelvo', 'volvés', 'vuelve', 'volvemos', 'vuelven'], jugar: ['juego', 'jugás', 'juega', 'jugamos', 'juegan'], pedir: ['pido', 'pedís', 'pide', 'pedimos', 'piden'],
    poner: ['pongo', 'ponés', 'pone', 'ponemos', 'ponen'], traer: ['traigo', 'traés', 'trae', 'traemos', 'traen'], oír: ['oigo', 'oís', 'oye', 'oímos', 'oyen'],
  },
  en: {
    be: ['am', 'are', 'is', 'are', 'are'], have: ['have', 'have', 'has', 'have', 'have'], do: ['do', 'do', 'does', 'do', 'do'], go: ['go', 'go', 'goes', 'go', 'go'],
  },
  de: {
    sein: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'], haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], werden: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'],
    können: ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'], wollen: ['will', 'willst', 'will', 'wollen', 'wollt', 'wollen'], müssen: ['muss', 'musst', 'muss', 'müssen', 'müsst', 'müssen'],
    mögen: ['mag', 'magst', 'mag', 'mögen', 'mögt', 'mögen'], wissen: ['weiß', 'weißt', 'weiß', 'wissen', 'wisst', 'wissen'], fahren: ['fahre', 'fährst', 'fährt', 'fahren', 'fahrt', 'fahren'],
    schlafen: ['schlafe', 'schläfst', 'schläft', 'schlafen', 'schlaft', 'schlafen'], essen: ['esse', 'isst', 'isst', 'essen', 'esst', 'essen'], sprechen: ['spreche', 'sprichst', 'spricht', 'sprechen', 'sprecht', 'sprechen'],
    sehen: ['sehe', 'siehst', 'sieht', 'sehen', 'seht', 'sehen'], lesen: ['lese', 'liest', 'liest', 'lesen', 'lest', 'lesen'], nehmen: ['nehme', 'nimmst', 'nimmt', 'nehmen', 'nehmt', 'nehmen'],
    geben: ['gebe', 'gibst', 'gibt', 'geben', 'gebt', 'geben'], helfen: ['helfe', 'hilfst', 'hilft', 'helfen', 'helft', 'helfen'], laufen: ['laufe', 'läufst', 'läuft', 'laufen', 'lauft', 'laufen'],
    treffen: ['treffe', 'triffst', 'trifft', 'treffen', 'trefft', 'treffen'], vergessen: ['vergesse', 'vergisst', 'vergisst', 'vergessen', 'vergesst', 'vergessen'], tragen: ['trage', 'trägst', 'trägt', 'tragen', 'tragt', 'tragen'],
    dürfen: ['darf', 'darfst', 'darf', 'dürfen', 'dürft', 'dürfen'], sollen: ['soll', 'sollst', 'soll', 'sollen', 'sollt', 'sollen'], tun: ['tue', 'tust', 'tut', 'tun', 'tut', 'tun'],
    halten: ['halte', 'hältst', 'hält', 'halten', 'haltet', 'halten'], lassen: ['lasse', 'lässt', 'lässt', 'lassen', 'lasst', 'lassen'], fallen: ['falle', 'fällst', 'fällt', 'fallen', 'fallt', 'fallen'],
    gefallen: ['gefalle', 'gefällst', 'gefällt', 'gefallen', 'gefallt', 'gefallen'], waschen: ['wasche', 'wäschst', 'wäscht', 'waschen', 'wascht', 'waschen'], werfen: ['werfe', 'wirfst', 'wirft', 'werfen', 'werft', 'werfen'],
    sterben: ['sterbe', 'stirbst', 'stirbt', 'sterben', 'sterbt', 'sterben'], empfehlen: ['empfehle', 'empfiehlst', 'empfiehlt', 'empfehlen', 'empfehlt', 'empfehlen'],
  },
  it: {
    essere: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'], avere: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'], andare: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno'],
    fare: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'], dire: ['dico', 'dici', 'dice', 'diciamo', 'dite', 'dicono'], venire: ['vengo', 'vieni', 'viene', 'veniamo', 'venite', 'vengono'],
    potere: ['posso', 'puoi', 'può', 'possiamo', 'potete', 'possono'], volere: ['voglio', 'vuoi', 'vuole', 'vogliamo', 'volete', 'vogliono'], dovere: ['devo', 'devi', 'deve', 'dobbiamo', 'dovete', 'devono'],
    stare: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'], dare: ['do', 'dai', 'dà', 'diamo', 'date', 'danno'], sapere: ['so', 'sai', 'sa', 'sappiamo', 'sapete', 'sanno'],
    uscire: ['esco', 'esci', 'esce', 'usciamo', 'uscite', 'escono'], bere: ['bevo', 'bevi', 'beve', 'beviamo', 'bevete', 'bevono'], tenere: ['tengo', 'tieni', 'tiene', 'teniamo', 'tenete', 'tengono'],
    rimanere: ['rimango', 'rimani', 'rimane', 'rimaniamo', 'rimanete', 'rimangono'],
  },
  'pt-BR': {
    ser: ['sou', 'é', 'é', 'somos', 'são'], estar: ['estou', 'está', 'está', 'estamos', 'estão'], ter: ['tenho', 'tem', 'tem', 'temos', 'têm'], ir: ['vou', 'vai', 'vai', 'vamos', 'vão'],
    fazer: ['faço', 'faz', 'faz', 'fazemos', 'fazem'], dizer: ['digo', 'diz', 'diz', 'dizemos', 'dizem'], poder: ['posso', 'pode', 'pode', 'podemos', 'podem'], querer: ['quero', 'quer', 'quer', 'queremos', 'querem'],
    vir: ['venho', 'vem', 'vem', 'vimos', 'vêm'], ver: ['vejo', 'vê', 'vê', 'vemos', 'veem'], dar: ['dou', 'dá', 'dá', 'damos', 'dão'], saber: ['sei', 'sabe', 'sabe', 'sabemos', 'sabem'],
    sair: ['saio', 'sai', 'sai', 'saímos', 'saem'], dormir: ['durmo', 'dorme', 'dorme', 'dormimos', 'dormem'], pedir: ['peço', 'pede', 'pede', 'pedimos', 'pedem'], ouvir: ['ouço', 'ouve', 'ouve', 'ouvimos', 'ouvem'],
    trazer: ['trago', 'traz', 'traz', 'trazemos', 'trazem'], conhecer: ['conheço', 'conhece', 'conhece', 'conhecemos', 'conhecem'], ler: ['leio', 'lê', 'lê', 'lemos', 'leem'], pôr: ['ponho', 'põe', 'põe', 'pomos', 'põem'],
    perder: ['perco', 'perde', 'perde', 'perdemos', 'perdem'], sentir: ['sinto', 'sente', 'sente', 'sentimos', 'sentem'], preferir: ['prefiro', 'prefere', 'prefere', 'preferimos', 'preferem'],
    conseguir: ['consigo', 'consegue', 'consegue', 'conseguimos', 'conseguem'], servir: ['sirvo', 'serve', 'serve', 'servimos', 'servem'], vestir: ['visto', 'veste', 'veste', 'vestimos', 'vestem'],
    subir: ['subo', 'sobe', 'sobe', 'subimos', 'sobem'], esquecer: ['esqueço', 'esquece', 'esquece', 'esquecemos', 'esquecem'], parecer: ['pareço', 'parece', 'parece', 'parecemos', 'parecem'],
    cair: ['caio', 'cai', 'cai', 'caímos', 'caem'], descobrir: ['descubro', 'descobre', 'descobre', 'descobrimos', 'descobrem'], mentir: ['minto', 'mente', 'mente', 'mentimos', 'mentem'],
  },
  fr: {
    être: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], aller: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
    faire: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], dire: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'], venir: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
    devenir: ['deviens', 'deviens', 'devient', 'devenons', 'devenez', 'deviennent'], revenir: ['reviens', 'reviens', 'revient', 'revenons', 'revenez', 'reviennent'], tenir: ['tiens', 'tiens', 'tient', 'tenons', 'tenez', 'tiennent'],
    pouvoir: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'], vouloir: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'], devoir: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'],
    savoir: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'], prendre: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'], comprendre: ['comprends', 'comprends', 'comprend', 'comprenons', 'comprenez', 'comprennent'],
    apprendre: ['apprends', 'apprends', 'apprend', 'apprenons', 'apprenez', 'apprennent'], mettre: ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'], voir: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'],
    croire: ['crois', 'crois', 'croit', 'croyons', 'croyez', 'croient'], boire: ['bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'], écrire: ['écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'],
    lire: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'], conduire: ['conduis', 'conduis', 'conduit', 'conduisons', 'conduisez', 'conduisent'], dormir: ['dors', 'dors', 'dort', 'dormons', 'dormez', 'dorment'],
    partir: ['pars', 'pars', 'part', 'partons', 'partez', 'partent'], sortir: ['sors', 'sors', 'sort', 'sortons', 'sortez', 'sortent'], sentir: ['sens', 'sens', 'sent', 'sentons', 'sentez', 'sentent'],
    servir: ['sers', 'sers', 'sert', 'servons', 'servez', 'servent'], ouvrir: ['ouvre', 'ouvres', 'ouvre', 'ouvrons', 'ouvrez', 'ouvrent'], offrir: ['offre', 'offres', 'offre', 'offrons', 'offrez', 'offrent'],
    connaître: ['connais', 'connais', 'connaît', 'connaissons', 'connaissez', 'connaissent'], naître: ['nais', 'nais', 'naît', 'naissons', 'naissez', 'naissent'], recevoir: ['reçois', 'reçois', 'reçoit', 'recevons', 'recevez', 'reçoivent'],
    vivre: ['vis', 'vis', 'vit', 'vivons', 'vivez', 'vivent'], suivre: ['suis', 'suis', 'suit', 'suivons', 'suivez', 'suivent'], courir: ['cours', 'cours', 'court', 'courons', 'courez', 'courent'],
    mourir: ['meurs', 'meurs', 'meurt', 'mourons', 'mourez', 'meurent'], rire: ['ris', 'ris', 'rit', 'rions', 'riez', 'rient'], payer: ['paie', 'paies', 'paie', 'payons', 'payez', 'paient'],
    essayer: ['essaie', 'essaies', 'essaie', 'essayons', 'essayez', 'essaient'], envoyer: ['envoie', 'envoies', 'envoie', 'envoyons', 'envoyez', 'envoient'], nettoyer: ['nettoie', 'nettoies', 'nettoie', 'nettoyons', 'nettoyez', 'nettoient'],
    acheter: ['achète', 'achètes', 'achète', 'achetons', 'achetez', 'achètent'], lever: ['lève', 'lèves', 'lève', 'levons', 'levez', 'lèvent'], appeler: ['appelle', 'appelles', 'appelle', 'appelons', 'appelez', 'appellent'],
    jeter: ['jette', 'jettes', 'jette', 'jetons', 'jetez', 'jettent'], préférer: ['préfère', 'préfères', 'préfère', 'préférons', 'préférez', 'préfèrent'], espérer: ['espère', 'espères', 'espère', 'espérons', 'espérez', 'espèrent'],
    répéter: ['répète', 'répètes', 'répète', 'répétons', 'répétez', 'répètent'],
  },
})

const regular: Readonly<Record<LanguageId, readonly string[]>> = Object.freeze({
  'es-AR': ['hablar', 'trabajar', 'cantar', 'bailar', 'estudiar', 'comprar', 'llegar', 'caminar', 'cocinar', 'escuchar', 'mirar', 'ayudar', 'viajar', 'comer', 'beber', 'leer', 'aprender', 'vender', 'correr', 'comprender', 'vivir', 'escribir', 'abrir', 'recibir', 'subir', 'compartir', 'decidir'],
  en: ['work', 'play', 'live', 'study', 'watch', 'finish', 'try', 'cook', 'listen', 'open', 'help', 'walk', 'talk', 'need', 'want', 'like', 'speak', 'read', 'write', 'eat', 'drink', 'sleep', 'buy', 'come', 'take', 'make', 'know', 'think', 'say', 'teach', 'fix', 'carry'],
  de: ['machen', 'lernen', 'spielen', 'kaufen', 'wohnen', 'arbeiten', 'warten', 'finden', 'kochen', 'hören', 'sagen', 'fragen', 'brauchen', 'tanzen', 'reisen', 'lieben', 'besuchen', 'zeigen', 'glauben', 'leben', 'schicken', 'öffnen', 'gehen', 'kommen', 'trinken', 'schreiben', 'bleiben', 'heißen',
    'antworten', 'bezahlen', 'erklären', 'erzählen', 'holen', 'kosten', 'lachen', 'legen', 'malen', 'packen', 'putzen', 'rauchen', 'schmecken', 'stellen', 'suchen', 'studieren', 'telefonieren', 'träumen', 'üben', 'verkaufen', 'versuchen', 'wünschen', 'zahlen', 'zählen', 'baden', 'bauen', 'bestellen', 'danken', 'duschen', 'erleben', 'führen', 'fühlen', 'heiraten', 'hoffen', 'kämpfen', 'mieten', 'planen', 'prüfen', 'reden', 'retten', 'schauen', 'schenken', 'setzen', 'sparen', 'stören', 'teilen', 'verdienen', 'wählen', 'wecken', 'weinen', 'passieren', 'reparieren', 'fotografieren', 'beginnen', 'bitten', 'bringen', 'denken', 'fliegen', 'gewinnen', 'kennen', 'liegen', 'rufen', 'scheinen', 'schließen', 'schwimmen', 'singen', 'sitzen', 'springen', 'stehen', 'steigen', 'verlieren', 'verstehen', 'ziehen', 'bekommen', 'nennen', 'rennen'],
  it: ['parlare', 'lavorare', 'cantare', 'ballare', 'studiare', 'mangiare', 'cercare', 'pagare', 'comprare', 'arrivare', 'ascoltare', 'guardare', 'aiutare', 'viaggiare', 'prendere', 'leggere', 'scrivere', 'vendere', 'vedere', 'correre', 'vivere', 'credere', 'dormire', 'aprire', 'partire', 'sentire', 'finire', 'capire', 'preferire', 'pulire',
    'giocare', 'tornare', 'entrare', 'restare', 'passare', 'abitare', 'chiamare', 'pensare', 'trovare', 'portare', 'lasciare', 'cominciare', 'aspettare', 'ricordare', 'usare', 'provare', 'imparare', 'insegnare', 'cucinare', 'camminare', 'nuotare', 'visitare', 'cambiare', 'preparare', 'raccontare', 'spiegare', 'mandare', 'sperare', 'toccare', 'dimenticare', 'incontrare', 'ordinare', 'cenare', 'lavare', 'chiudere', 'decidere', 'mettere', 'perdere', 'rispondere', 'chiedere', 'vincere', 'spendere', 'ridere', 'scendere', 'conoscere', 'ricevere', 'ripetere', 'offrire', 'seguire', 'servire', 'soffrire', 'costruire', 'spedire', 'suggerire'],
  'pt-BR': ['falar', 'trabalhar', 'cantar', 'dançar', 'estudar', 'comprar', 'chegar', 'andar', 'morar', 'cozinhar', 'escutar', 'olhar', 'ajudar', 'viajar', 'comer', 'beber', 'aprender', 'vender', 'correr', 'viver', 'escrever', 'abrir', 'partir', 'decidir', 'dividir', 'assistir',
    'gostar', 'precisar', 'pensar', 'achar', 'ficar', 'começar', 'terminar', 'acabar', 'voltar', 'entrar', 'levar', 'tomar', 'usar', 'pagar', 'jogar', 'brincar', 'ligar', 'mandar',
    'perguntar', 'esperar', 'encontrar', 'procurar', 'lembrar', 'passar', 'deixar', 'tentar', 'mudar', 'acordar', 'almoçar', 'jantar', 'lavar', 'limpar', 'fechar', 'ganhar', 'gastar',
    'chamar', 'contar', 'mostrar', 'parar', 'tirar', 'tocar', 'trocar', 'entender', 'responder', 'receber', 'bater', 'resolver', 'escolher', 'existir', 'permitir', 'discutir', 'insistir', 'desistir'],
  fr: ['parler', 'travailler', 'chanter', 'danser', 'étudier', 'aimer', 'regarder', 'écouter', 'habiter', 'jouer', 'marcher', 'cuisiner', 'aider', 'visiter', 'voyager', 'manger', 'nager', 'ranger', 'changer', 'commencer',
    'arriver', 'entrer', 'rester', 'rentrer', 'tomber', 'monter', 'passer', 'penser', 'trouver', 'donner', 'porter', 'montrer', 'demander', 'chercher', 'laisser', 'oublier', 'utiliser', 'préparer', 'raconter', 'expliquer',
    'fermer', 'gagner', 'garder', 'dessiner', 'inviter', 'laver', 'quitter', 'rêver', 'retourner', 'téléphoner', 'toucher', 'tourner', 'accepter', 'adorer', 'apporter', 'continuer', 'décider', 'discuter', 'dîner', 'déjeuner',
    'fumer', 'goûter', 'louer', 'pleurer', 'réveiller', 'sauter', 'compter', 'coûter', 'crier', 'remercier', 'emprunter', 'prêter', 'rencontrer',
    'finir', 'choisir', 'réussir', 'grandir', 'grossir', 'maigrir', 'remplir', 'réfléchir', 'obéir', 'rougir', 'vieillir', 'applaudir', 'atterrir', 'bâtir', 'nourrir', 'ralentir', 'guérir', 'agir',
    'vendre', 'attendre', 'entendre', 'répondre', 'perdre', 'descendre', 'rendre', 'défendre', 'mordre', 'tendre'],
})

/** Verbos italianos en -ire que agregan -isc- (finire → finisco). */
export const italianIsc: ReadonlySet<string> = new Set(['finire', 'capire', 'preferire', 'pulire', 'costruire', 'spedire', 'suggerire'])

function spanishRegular(lemma: string): string[] | undefined {
  const ending = lemma.slice(-2), stem = lemma.slice(0, -2)
  if (ending === 'ar') return [stem + 'o', stem + 'ás', stem + 'a', stem + 'amos', stem + 'an']
  if (ending === 'er') return [stem + 'o', stem + 'és', stem + 'e', stem + 'emos', stem + 'en']
  if (ending === 'ir') return [stem + 'o', stem + 'ís', stem + 'e', stem + 'imos', stem + 'en']
  return undefined
}

function englishThird(lemma: string): string {
  if (/[^aeiou]y$/u.test(lemma)) return lemma.slice(0, -1) + 'ies'
  if (/(s|x|z|ch|sh|o)$/u.test(lemma)) return lemma + 'es'
  return lemma + 's'
}

export function germanNeedsE(stem: string): boolean { return /[td]$/u.test(stem) || /[^lrhmn][mn]$/u.test(stem) }

function germanRegular(lemma: string): string[] | undefined {
  if (!lemma.endsWith('en')) return undefined
  const stem = lemma.slice(0, -2)
  const needsE = /[td]$/u.test(stem) || /[^lrhmn][mn]$/u.test(stem)
  const sibilant = /(s|ß|z|x)$/u.test(stem)
  const e = needsE ? 'e' : ''
  return [stem + 'e', stem + e + (sibilant ? 't' : 'st'), stem + e + 't', lemma, stem + e + 't', lemma]
}

function italianRegular(lemma: string): string[] | undefined {
  const ending = lemma.slice(-3)
  const stem = lemma.slice(0, -3)
  if (ending === 'are') {
    // cercare → cerchi; mangiare → mangi (la -i de la raíz no se duplica)
    const hard = /[cg]$/u.test(stem) ? 'h' : ''
    const soft = stem.endsWith('i') ? stem.slice(0, -1) : stem
    return [stem + 'o', soft + hard + 'i', stem + 'a', soft + hard + 'iamo', stem + 'ate', stem + 'ano']
  }
  if (ending === 'ere') return [stem + 'o', stem + 'i', stem + 'e', stem + 'iamo', stem + 'ete', stem + 'ono']
  if (ending === 'ire') {
    if (italianIsc.has(lemma)) {
      return [stem + 'isco', stem + 'isci', stem + 'isce', stem + 'iamo', stem + 'ite', stem + 'iscono']
    }
    return [stem + 'o', stem + 'i', stem + 'e', stem + 'iamo', stem + 'ite', stem + 'ono']
  }
  return undefined
}

function portugueseRegular(lemma: string): string[] | undefined {
  const ending = lemma.slice(-2), stem = lemma.slice(0, -2)
  if (ending === 'ar') return [stem + 'o', stem + 'a', stem + 'a', stem + 'amos', stem + 'am']
  if (ending === 'er') return [stem + 'o', stem + 'e', stem + 'e', stem + 'emos', stem + 'em']
  if (ending === 'ir') return [stem + 'o', stem + 'e', stem + 'e', stem + 'imos', stem + 'em']
  return undefined
}

/** Francés: -er (parler), -ir con -iss- (finir) y -re (vendre). Ajustes: nous mangeons, nous commençons. */
function frenchRegular(lemma: string): string[] | undefined {
  const ending = lemma.slice(-2), stem = lemma.slice(0, -2)
  if (ending === 'er') {
    const nous = stem.endsWith('g') ? stem + 'e' : stem.endsWith('c') ? stem.slice(0, -1) + 'ç' : stem
    return [stem + 'e', stem + 'es', stem + 'e', nous + 'ons', stem + 'ez', stem + 'ent']
  }
  if (ending === 'ir') return [stem + 'is', stem + 'is', stem + 'it', stem + 'issons', stem + 'issez', stem + 'issent']
  if (ending === 're') return [stem + 's', stem + 's', stem, stem + 'ons', stem + 'ez', stem + 'ent']
  return undefined
}

const normalizeLemma = (value: string) => value.trim().normalize('NFC').toLocaleLowerCase().replace(/^(to|zu)\s+/u, '')

/** Devuelve las formas de presente (una por persona de personLabels) o undefined si el verbo no está listado. */
export function conjugatePresent(languageId: LanguageId, lemmaInput: string): readonly string[] | undefined {
  const lemma = normalizeLemma(lemmaInput)
  const fixed = irregular[languageId][lemma]
  if (fixed) return fixed
  if (!regular[languageId].includes(lemma)) return undefined
  switch (languageId) {
    case 'es-AR': return spanishRegular(lemma)
    case 'en': { const third = englishThird(lemma); return [lemma, lemma, third, lemma, lemma] }
    case 'de': return germanRegular(lemma)
    case 'it': return italianRegular(lemma)
    case 'pt-BR': return portugueseRegular(lemma)
    case 'fr': return frenchRegular(lemma)
  }
}

export function availableVerbs(languageId: LanguageId): readonly string[] {
  return [...regular[languageId], ...Object.keys(irregular[languageId])]
}

export function regularVerbs(languageId: LanguageId): readonly string[] { return regular[languageId] }
export function irregularVerbs(languageId: LanguageId): readonly string[] { return Object.keys(irregular[languageId]) }

/** Índice inverso: forma conjugada → verbos y personas en las que aparece. */
export function presentFormIndex(languageId: LanguageId): ReadonlyMap<string, readonly { lemma: string; person: number }[]> {
  const index = new Map<string, { lemma: string; person: number }[]>()
  for (const lemma of availableVerbs(languageId)) {
    conjugatePresent(languageId, lemma)?.forEach((form, person) => {
      const list = index.get(form) ?? []
      list.push({ lemma, person })
      index.set(form, list)
    })
  }
  return index
}
