import type { LanguageId } from '../languages/types.ts'
import { situationOf, type ExpressionSituation } from './expressionSituations.ts'

/**
 * Expresiones de todos los días: frases hechas, modismos, refranes y slang.
 * Cada una con su significado y su equivalente rioplatense, más un ejemplo traducido.
 */
export type ExpressionKind = 'coloquial' | 'slang' | 'modismo' | 'refrán' | 'flirt'
export type Expression = Readonly<{ id: string; text: string; kind: ExpressionKind; situation: ExpressionSituation; meaning: string; example: string; exampleEs: string; equivalent: string; note?: string }>

// expresión | tipo | significado | ejemplo | traducción del ejemplo | equivalente rioplatense | nota (opcional)
// En 'es-AR' (para quien no habla español) significado, traducción, equivalente y nota van en inglés.
const raw: Partial<Record<LanguageId, string>> = {
  'es-AR': `
Che|coloquial|Hey / mate. The most Argentine word there is: used to get someone's attention.|Che, ¿me pasás la sal?|Hey, can you pass me the salt?|Hey, mate
Boludo|slang|Literally «idiot», but between friends it means «dude».|¿Qué hacés, boludo?|What's up, dude?|Dude|Between friends it's affectionate; to a stranger it's an insult.
¿Todo bien?|coloquial|All good? Used as a greeting and to check on someone.|Hola Juan, ¿todo bien?|Hi Juan, all good?|All good?
¿Qué onda?|coloquial|What's up?|¿Qué onda, chicos? ¿Salimos?|What's up, guys? Are we going out?|What's up?
Dale|coloquial|OK, sure, let's go. Used constantly.|— ¿Vamos al cine? — ¡Dale!|—Shall we go to the movies? —Sure!|OK / Sure
Re|slang|Very, super (goes before an adjective).|La película está re buena.|The movie is super good.|Super
Copado|slang|Cool, nice (thing or person).|Tu amigo es re copado.|Your friend is really cool.|Cool
Mal|slang|Totally, a lot (at the end of a sentence).|Tengo hambre mal.|I'm starving big time.|Big time
Posta|slang|For real, seriously.|¿Posta que te vas a Europa?|Are you seriously going to Europe?|For real
Ni idea|coloquial|No idea.|— ¿A qué hora abre? — Ni idea.|—What time does it open? —No idea.|No idea
Bárbaro|coloquial|Great, excellent.|— Nos vemos a las ocho. — ¡Bárbaro!|—See you at eight. —Great!|Great
Joya|slang|Great, perfect.|— Ya compré las entradas. — ¡Joya!|—I already bought the tickets. —Perfect!|Awesome
De una|slang|Absolutely, right away.|— ¿Pizza esta noche? — ¡De una!|—Pizza tonight? —Definitely!|Totally
Ya fue|slang|Forget it, it doesn't matter anymore.|Perdimos el colectivo… ya fue, vamos caminando.|We missed the bus… whatever, let's walk.|Forget it
Ni en pedo|slang|No way (literally «not even drunk»). Very informal.|¿Trabajar el domingo? Ni en pedo.|Work on Sunday? No way.|No way in hell|Vulgar: avoid it in formal settings.
Quilombo|slang|Mess, chaos.|Hay un quilombo de tráfico en el centro.|There's a huge traffic mess downtown.|Mess
Laburo|slang|Work, job (from Italian «lavoro»).|Mañana tengo mucho laburo.|I've got a lot of work tomorrow.|Job / work
Guita|slang|Money.|No tengo guita para salir.|I have no money to go out.|Cash
Mango|slang|Peso, money (usually in negative).|No tengo un mango.|I don't have a dime.|Not a dime
Pibe / Piba|coloquial|Kid, young guy / girl.|Ese pibe juega muy bien al fútbol.|That kid plays football really well.|Kid
Chabón|slang|Guy, dude (someone you don't know).|Un chabón me preguntó la hora.|Some guy asked me the time.|Some guy
Mina|slang|Woman, girl. Informal.|Conocí a una mina re simpática.|I met a really nice girl.|Girl
Bondi|slang|Bus (also «colectivo»).|Me tomo el bondi a las siete.|I catch the bus at seven.|Bus
Birra|slang|Beer.|¿Vamos a tomar una birra?|Shall we go for a beer?|A beer
Morfar|slang|To eat.|¿Qué morfamos esta noche?|What are we eating tonight?|To grub
Fiaca|coloquial|Laziness, not feeling like doing anything.|Hoy tengo una fiaca tremenda.|Today I feel super lazy.|Can't be bothered
Garpar|slang|To pay (from «pagar» backwards).|¿Quién garpa la cena?|Who's paying for dinner?|To pay up
Chamuyar|slang|To sweet-talk, to make things up to convince someone.|No me chamuyes, decime la verdad.|Don't sweet-talk me, tell me the truth.|To sweet-talk
Afanar|slang|To steal; also «it's a rip-off».|Me afanaron el celular en el subte.|My phone got stolen on the subway.|To steal
Bardo|slang|Trouble, mess, a fight.|Se armó bardo en la cancha.|A fight broke out at the stadium.|Trouble
Cheto|slang|Posh, fancy.|Ese barrio es re cheto.|That neighbourhood is really posh.|Posh
Groso|slang|Great, amazing (person or thing).|Messi es un groso.|Messi is a legend.|A legend
Me pinta|slang|I feel like it.|Me pinta ir a la playa.|I feel like going to the beach.|I feel like it
Estar al pedo|slang|To have nothing to do; also «for nothing».|Estoy al pedo, ¿querés hacer algo?|I'm doing nothing, want to do something?|To be killing time|Vulgar but very common.
Estar podrido|coloquial|To be fed up.|Estoy podrido del frío.|I'm sick of the cold.|To be fed up
Estar en pedo|slang|To be drunk.|Anoche estaba en pedo.|Last night I was wasted.|To be wasted|Vulgar.
Estar hecho mierda|slang|To be exhausted or feel terrible. Vulgar.|Después del viaje estoy hecho mierda.|After the trip I'm wrecked.|To be wrecked|Vulgar.
Estar re loco|coloquial|To be crazy; also «that's amazing!» (está re loco).|¡Ese video está re loco!|That video is insane!|Insane
Ni ahí|slang|Not at all, no way.|— ¿Te gusta el reggaetón? — Ni ahí.|—Do you like reggaeton? —Not at all.|Not at all
Hacerse el boludo|slang|To play dumb.|No te hagas el boludo, sabés lo que pasó.|Don't play dumb, you know what happened.|To play dumb|Vulgar but very common.
Hacerse el vivo|coloquial|To try to be clever, to cut corners.|No te hagas el vivo y hacé la fila.|Don't try to be clever, get in line.|To be a smart-ass
Tirar onda|flirt|To flirt, to show interest.|Creo que me está tirando onda.|I think he's flirting with me.|To flirt
Chape|flirt|A kiss, making out.|Hubo chape en la fiesta.|There was some making out at the party.|Making out
Estar de novio / de novia|flirt|To be in a relationship.|Estoy de novia hace dos años.|I've had a boyfriend for two years.|To be dating
Me gustás|flirt|I like you (romantically). Note the «vos» form.|Te tengo que decir algo: me gustás.|I have to tell you something: I like you.|I like you
Estoy enganchado|flirt|I'm hooked on someone.|Estoy re enganchado con ella.|I'm really into her.|I'm into her
¿Te pinta tomar algo?|flirt|Do you fancy grabbing a drink? The most natural way to ask someone out.|¿Te pinta tomar algo después del laburo?|Fancy a drink after work?|Fancy a drink?
Clavar el visto|slang|To leave someone on read.|Le escribí y me clavó el visto.|I texted him and he left me on read.|To leave on read
Dejar plantado|coloquial|To stand someone up.|Me dejó plantado en el bar.|He stood me up at the bar.|To stand someone up
Media naranja|flirt|Soulmate («other half of the orange»).|Encontré a mi media naranja.|I found my soulmate.|My other half
Cortar|coloquial|To break up; also to hang up the phone.|Cortamos el mes pasado.|We broke up last month.|To break up
Mate|coloquial|The traditional herbal drink shared in a group, passed hand to hand.|¿Querés un mate?|Do you want some mate?|Cup of tea|Say «gracias» only when you don't want any more.
Tomar unos mates|coloquial|To get together and share mate.|Vení a casa a tomar unos mates.|Come over to have some mate.|To have a cuppa
Asado|coloquial|Argentine barbecue, more a social ritual than a meal.|El domingo hay asado en lo de mi viejo.|On Sunday there's a barbecue at my dad's.|Barbecue
Hacer la previa|coloquial|To pre-drink before going out.|Hacemos la previa en casa y después vamos al boliche.|We'll pre-drink at home and then go to the club.|Pre-drinks
Boliche|coloquial|Nightclub.|El boliche abre a las dos de la mañana.|The club opens at 2 a.m.|Club
Mi viejo / mi vieja|coloquial|My dad / my mum (affectionate).|Mi vieja cocina increíble.|My mum cooks amazingly.|My old man / my old lady
Ponerse las pilas|modismo|To get your act together, to put in more effort.|Ponete las pilas que mañana es el examen.|Get your act together, the exam is tomorrow.|To get your act together
Estar en el horno|modismo|To be in big trouble.|Si no llego a horario, estoy en el horno.|If I'm not on time, I'm in big trouble.|To be in hot water
Tomar el pelo|modismo|To pull someone's leg.|Me estás tomando el pelo, ¿no?|You're pulling my leg, right?|To pull someone's leg
Cargar a alguien|coloquial|To tease someone.|Mis amigos me cargan por mi acento.|My friends tease me about my accent.|To tease
Salir un ojo de la cara|modismo|To cost an arm and a leg.|El hotel salió un ojo de la cara.|The hotel cost an arm and a leg.|To cost an arm and a leg
Estar al horno con papas|modismo|To be in very deep trouble.|Perdí el pasaporte: estoy al horno con papas.|I lost my passport: I'm totally screwed.|Up the creek
Hacer la vista gorda|modismo|To turn a blind eye.|El portero hizo la vista gorda y entramos.|The doorman turned a blind eye and we got in.|To turn a blind eye
Tirar la toalla|modismo|To give up.|No tires la toalla, ya casi terminás.|Don't give up, you're almost done.|To throw in the towel
Meter la pata|modismo|To put your foot in it.|Metí la pata y le conté la sorpresa.|I put my foot in it and told her about the surprise.|To put your foot in it
Ser pan comido|modismo|To be a piece of cake.|El examen fue pan comido.|The exam was a piece of cake.|A piece of cake
Ser una papa|coloquial|To be super easy.|Este ejercicio es una papa.|This exercise is dead easy.|Easy peasy
Costar un huevo|slang|To be really expensive or really hard. Vulgar.|Aprender alemán cuesta un huevo.|Learning German is bloody hard.|To be a pain|Vulgar.
Ser un plomo|coloquial|To be boring or annoying.|La reunión fue un plomo.|The meeting was a drag.|A drag
Qué embole|coloquial|How boring!|Otra vez lluvia, ¡qué embole!|Rain again, how boring!|What a drag!
Qué garrón|slang|What a bummer!|Se canceló el vuelo, qué garrón.|The flight got cancelled, what a bummer.|What a bummer!
Qué macana|coloquial|What a shame, what a mess.|Se rompió la heladera, qué macana.|The fridge broke, what a pain.|What a shame
La pucha|coloquial|Darn! (mild, no swearing).|¡La pucha, me olvidé las llaves!|Darn, I forgot my keys!|Darn!
Qué lo parió|slang|Damn! (surprise or anger). Strong.|¡Qué lo parió, qué golazo!|Damn, what a goal!|Damn!|Strong; use with friends only.
Mirá vos|coloquial|Well, look at that! / Who knew!|¿Se casan? Mirá vos.|They're getting married? Well, look at that.|Who knew!
No da|slang|It's not OK, it's not appropriate.|No da llegar tarde a la entrevista.|It's not cool to be late for the interview.|Not cool
Me re cabe|slang|I love it, I'm into it.|Me re cabe esta banda.|I'm really into this band.|I'm into it
Está todo bien|coloquial|It's all fine, no problem.|No te preocupes, está todo bien.|Don't worry, it's all good.|No worries
Ojo|coloquial|Careful! Watch out!|Ojo con la billetera en el subte.|Watch your wallet on the subway.|Watch out!
Tranqui|coloquial|Relax, take it easy.|Tranqui, tenemos tiempo.|Relax, we have time.|Chill
Bancar|slang|To support someone; also to put up with something.|Te banco en todo.|I've got your back.|To have someone's back
Bancame un toque|slang|Wait a sec.|Bancame un toque que busco la campera.|Hang on a sec, I'll get my jacket.|Hang on a sec
Un toque|slang|A little bit, a moment.|Voy un toque al súper.|I'm popping to the supermarket.|A sec
Al toque|slang|Right away.|Te contesto al toque.|I'll reply right away.|Right away
Al pedo|slang|Pointless, for nothing. Vulgar but very common.|Esto que hiciste fue al pedo.|What you did was pointless.|Pointless
Cualquiera|slang|Nonsense, way off (also «cualquier cosa»).|Lo que dijo es cualquiera.|What he said is total nonsense.|Nonsense
Zarpado|slang|Over the top; can be good or bad.|La fiesta estuvo zarpada.|The party was wild.|Wild
Mala onda|coloquial|Bad vibes; also an unfriendly person.|Ese tipo es re mala onda.|That guy is really unfriendly.|Bad vibes
Buena onda|coloquial|Good vibes, friendly.|La gente acá es muy buena onda.|People here are really friendly.|Good vibes
¿Me hacés precio?|coloquial|Can you give me a discount?|Si llevo dos, ¿me hacés precio?|If I take two, can you give me a deal?|Can you do me a deal?
¿Me cobrás?|coloquial|Can I pay? / Can I have the bill?|Disculpá, ¿me cobrás?|Excuse me, can I pay?|Can I get the check?
¿Cuánto sale?|coloquial|How much is it?|¿Cuánto sale el kilo de tomate?|How much is a kilo of tomatoes?|How much is it?
Quedate con el vuelto|coloquial|Keep the change.|Tomá, quedate con el vuelto.|Here you go, keep the change.|Keep the change
Para llevar|coloquial|To take away.|Dos empanadas para llevar.|Two empanadas to go.|To go
¿Dónde queda…?|coloquial|Where is…? (for places).|¿Dónde queda la estación?|Where is the station?|Where's…?
Una cuadra|coloquial|A city block, the usual way to give distances.|Está a tres cuadras.|It's three blocks away.|A block
Feriado|coloquial|Public holiday.|El lunes es feriado.|Monday is a public holiday.|Bank holiday
El finde|coloquial|The weekend.|¿Qué hacés el finde?|What are you doing this weekend?|The weekend
El celu|coloquial|Mobile phone.|Me quedé sin batería en el celu.|My phone ran out of battery.|My phone
La compu|coloquial|Computer.|Dejé la compu en la oficina.|I left my laptop at the office.|Laptop
Hacer fiaca|coloquial|To laze around.|El domingo hacemos fiaca todo el día.|On Sunday we laze around all day.|To laze around
Quedarse dormido|coloquial|To oversleep; also to fall asleep.|Me quedé dormido y llegué tarde.|I overslept and was late.|To oversleep
Ir al grano|modismo|To get to the point.|Vamos al grano: ¿cuánto cuesta?|Let's get to the point: how much is it?|To get to the point
Dar una mano|coloquial|To give someone a hand.|¿Me das una mano con la mudanza?|Can you give me a hand with the move?|To give a hand
No pasa nada|coloquial|It's fine, don't worry.|— Perdón por la demora. — No pasa nada.|—Sorry for the delay. —No worries.|No worries
¡Qué lo pasen lindo!|coloquial|Have a great time!|¡Buen viaje y que lo pasen lindo!|Have a good trip and have a great time!|Have fun!
Buen provecho|coloquial|Enjoy your meal.|Llegó la comida, ¡buen provecho!|The food's here, enjoy!|Enjoy your meal
¡Salud!|coloquial|Cheers! Also «bless you» after a sneeze.|¡Salud por los novios!|Cheers to the bride and groom!|Cheers!
Hacer puente|modismo|To take a long weekend by bridging a holiday.|El jueves es feriado y hacemos puente.|Thursday's a holiday so we're taking Friday off too.|Long weekend
Cada muerte de obispo|modismo|Once in a blue moon.|Mi primo llama cada muerte de obispo.|My cousin calls once in a blue moon.|Once in a blue moon
Estar en las nubes|modismo|To have your head in the clouds.|Hoy estás en las nubes.|You're miles away today.|Head in the clouds
No tener pelos en la lengua|modismo|To speak your mind bluntly.|Mi abuela no tiene pelos en la lengua.|My grandma doesn't mince her words.|Not to mince words
Ser un caradura|coloquial|To be shameless, cheeky.|Pidió plata otra vez, es un caradura.|He asked for money again, he's so cheeky.|Cheeky
Hablar hasta por los codos|modismo|To talk non-stop.|Mi vecina habla hasta por los codos.|My neighbour talks non-stop.|To talk a mile a minute
Estar como sapo de otro pozo|modismo|To feel like a fish out of water.|En esa fiesta estaba como sapo de otro pozo.|At that party I felt like a fish out of water.|Fish out of water
Ser uña y carne|modismo|To be inseparable.|Esas dos son uña y carne.|Those two are inseparable.|Two peas in a pod
Llover a cántaros|modismo|To pour with rain.|Está lloviendo a cántaros.|It's pouring down.|Raining cats and dogs
Más vale tarde que nunca|refrán|Better late than never.|¡Llegaste! Más vale tarde que nunca.|You made it! Better late than never.|Better late than never
Al que madruga, Dios lo ayuda|refrán|The early bird catches the worm.|Salí temprano: al que madruga Dios lo ayuda.|Leave early: the early bird catches the worm.|The early bird catches the worm
Camarón que se duerme se lo lleva la corriente|refrán|If you snooze, you lose.|Comprá las entradas ya: camarón que se duerme…|Buy the tickets now: you snooze, you lose.|You snooze, you lose
En boca cerrada no entran moscas|refrán|Better to keep your mouth shut.|No digas nada: en boca cerrada no entran moscas.|Don't say anything: silence is golden.|Silence is golden
Del dicho al hecho hay mucho trecho|refrán|Easier said than done.|Dice que va a correr una maratón… del dicho al hecho hay mucho trecho.|He says he'll run a marathon… easier said than done.|Easier said than done
No hay mal que por bien no venga|refrán|Every cloud has a silver lining.|Perdí el tren pero conocí a alguien: no hay mal que por bien no venga.|I missed the train but met someone: every cloud has a silver lining.|Every cloud has a silver lining
Mucho ruido y pocas nueces|refrán|All talk and no action.|Tanta promoción y la peli es mala: mucho ruido y pocas nueces.|So much hype and the film is bad: all talk, no action.|Much ado about nothing
Sos lo más|flirt|You're the best.|Gracias por todo, sos lo más.|Thanks for everything, you're the best.|You're the best
Te extraño|flirt|I miss you.|Volvé pronto, te extraño.|Come back soon, I miss you.|I miss you
Te quiero|flirt|I love you (warm; also for friends and family). «Te amo» is stronger.|Buenas noches, te quiero.|Good night, love you.|Love you
Gordo / Gorda|flirt|Honey, babe. Affectionate, not about weight.|Gorda, ¿querés que compre algo?|Babe, do you want me to buy anything?|Babe
¿Me pasás tu número?|flirt|Can I have your number?|Me encantó hablar con vos, ¿me pasás tu número?|I loved talking to you, can I have your number?|Can I get your number?
Ser un chamuyero|flirt|To be a smooth talker.|No le creas, es un chamuyero.|Don't believe him, he's a smooth talker.|Smooth talker`,
  it: `
In bocca al lupo!|modismo|¡Suerte! Se contesta «Crepi!».|In bocca al lupo per l'esame!|¡Suerte con el examen!|¡Mucha suerte!|Nunca se contesta «grazie»: se dice «Crepi (il lupo)!».
Che figata!|slang|¡Qué genial!|Hai i biglietti per il concerto? Che figata!|¿Tenés las entradas para el recital? ¡Qué genial!|¡Qué copado!
Boh|coloquial|No sé, ni idea (con encogida de hombros).|— Dov'è Marco? — Boh.|—¿Dónde está Marco? —Ni idea.|Ni idea
Magari!|coloquial|¡Ojalá!|— Hai vinto alla lotteria? — Magari!|—¿Ganaste la lotería? —¡Ojalá!|¡Ojalá!
Mi raccomando|coloquial|Te lo pido, no te olvides.|Chiamami quando arrivi, mi raccomando!|Llamame cuando llegues, ¡no te olvides!|Te lo pido, eh
Non vedo l'ora|modismo|Tengo muchísimas ganas de que llegue.|Non vedo l'ora di andare al mare.|No veo la hora de ir a la playa.|No veo la hora
Che palle!|slang|¡Qué embole! Es vulgar, pero se usa muchísimo.|Devo lavorare anche domenica, che palle!|Tengo que trabajar también el domingo, ¡qué embole!|¡Qué embole!|Vulgar: evitala en contextos formales.
Dai!|coloquial|¡Dale! / ¡Vamos! / ¡No te creo!, según el tono.|Dai, andiamo che è tardi!|¡Dale, vamos que es tarde!|¡Dale!
Figurati!|coloquial|¡De nada! / ¡Ni lo menciones!|— Grazie mille! — Figurati!|—¡Mil gracias! —¡No es nada!|¡No es nada!
Avere le mani bucate|modismo|Gastar demasiado, no poder ahorrar.|Mio fratello ha le mani bucate.|Mi hermano gasta todo lo que tiene.|Tener un agujero en el bolsillo
Costare un occhio della testa|modismo|Costar carísimo.|Quella macchina costa un occhio della testa.|Ese auto sale un ojo de la cara.|Salir un ojo de la cara
Essere al verde|modismo|No tener plata.|A fine mese sono sempre al verde.|A fin de mes estoy siempre seco.|Estar seco
Prendere in giro|coloquial|Burlarse, tomar el pelo.|Smettila di prendermi in giro!|¡Dejá de cargarme!|Cargar a alguien
Fare la scarpetta|coloquial|Pasar pan por la salsa que quedó en el plato.|Il sugo è buonissimo, faccio la scarpetta.|La salsa está buenísima, voy a mojar el pan.|Hacer barquito
Ci sta|slang|Va, me parece bien; también «tiene sentido».|— Pizza stasera? — Ci sta!|—¿Pizza esta noche? —¡De una!|¡De una!
Non mi va|coloquial|No tengo ganas.|Stasera non mi va di uscire.|Esta noche no tengo ganas de salir.|No me pinta
Meno male|coloquial|Menos mal.|Meno male che hai l'ombrello!|¡Menos mal que tenés paraguas!|Menos mal
Che schifo!|coloquial|¡Qué asco!|Il caffè è freddo, che schifo!|El café está frío, ¡qué asco!|¡Qué asco!
Rompere le scatole|coloquial|Molestar, hinchar.|Non rompere le scatole, sto lavorando!|¡No hinches, que estoy trabajando!|Hinchar
Fare due passi|coloquial|Dar una vuelta corta a pie.|Dopo cena facciamo due passi?|¿Después de cenar damos una vuelta?|Dar una vuelta
Acqua in bocca!|modismo|¡No digas nada! Es un secreto.|È una sorpresa per Giulia: acqua in bocca!|Es una sorpresa para Giulia: ¡punto en boca!|¡Punto en boca!
Essere in gamba|modismo|Ser muy capaz, muy bueno en lo suyo.|La nuova collega è molto in gamba.|La compañera nueva es muy capa.|Ser un capo
Fare le ore piccole|modismo|Quedarse despierto hasta muy tarde.|Ieri sera abbiamo fatto le ore piccole.|Anoche nos quedamos hasta cualquier hora.|Trasnochar
Avere un diavolo per capello|modismo|Estar furioso.|Oggi il capo ha un diavolo per capello.|Hoy el jefe está que echa humo.|Estar que echa humo
Fa niente|coloquial|No importa, no pasa nada.|— Ho perso la penna. — Fa niente.|—Perdí la birome. —No pasa nada.|No pasa nada
Ma dai!|coloquial|¡No te puedo creer!|Si sposano? Ma dai!|¿Se casan? ¡No te puedo creer!|¡No me digas!
Un sacco|coloquial|Un montón.|Mi piace un sacco questa canzone.|Me gusta un montón este tema.|Un montón
Stare con le mani in mano|modismo|No hacer nada, estar de brazos cruzados.|Non stare con le mani in mano, aiutami!|¡No te quedes de brazos cruzados, ayudame!|Estar de brazos cruzados
Chi dorme non piglia pesci|refrán|Quien no se mueve no consigue nada.|Svegliati, chi dorme non piglia pesci!|¡Despertate, que camarón que se duerme se lo lleva la corriente!|Camarón que se duerme se lo lleva la corriente
Tanto vale|coloquial|Ya que estamos, da lo mismo.|Piove: tanto vale restare a casa.|Llueve: ya fue, nos quedamos en casa.|Ya fue
Essere una buona forchetta|modismo|Comer mucho y con ganas.|Mio nonno è una buona forchetta.|Mi abuelo es de buen comer.|Ser de buen diente
Non c'entra niente|coloquial|No tiene nada que ver.|Questo non c'entra niente con il problema.|Esto no tiene nada que ver con el problema.|No tiene nada que ver
Mannaggia!|coloquial|¡Uf, qué macana! Muy del sur de Italia.|Mannaggia, ho perso il treno!|¡La pucha, perdí el tren!|¡La pucha!
Amò|slang|«Amor», trato cariñoso muy de Roma y del sur.|Amò, vieni a mangiare!|¡Amor, vení a comer!|Gordi
Tutto a posto?|coloquial|¿Todo bien?|Ciao Luca, tutto a posto?|Hola Luca, ¿todo bien?|¿Todo bien?
Ci vediamo!|coloquial|¡Nos vemos!|Ci vediamo domani al bar!|¡Nos vemos mañana en el bar!|¡Nos vemos!
Piano piano|coloquial|De a poco, despacito.|Piano piano sto imparando il dialetto.|De a poco estoy aprendiendo el dialecto.|De a poquito
Fare il ponte|modismo|Tomarse el día entre un feriado y el fin de semana.|Giovedì è festa e venerdì facciamo il ponte.|El jueves es feriado y el viernes hacemos puente.|Hacer puente
Allora…|coloquial|Bueno… / Entonces… (para empezar a hablar).|Allora, cosa facciamo stasera?|Bueno, ¿qué hacemos esta noche?|Bueno…
Pazienza|coloquial|Bueno, qué se le va a hacer.|È chiuso? Pazienza, torniamo domani.|¿Está cerrado? Bueno, qué se le va a hacer, volvemos mañana.|Y bueno
Fare una figuraccia|modismo|Quedar muy mal, hacer el ridículo.|Ho sbagliato il nome del capo: che figuraccia!|Le erré al nombre del jefe: ¡qué papelón!|¡Qué papelón!
Non ci posso credere!|coloquial|¡No lo puedo creer!|Hai trovato lavoro? Non ci posso credere!|¿Conseguiste laburo? ¡No lo puedo creer!|¡No te puedo creer!
Ci mancherebbe!|coloquial|¡Faltaba más! / ¡Por favor, no es nada!|— Grazie per il passaggio! — Ci mancherebbe!|—¡Gracias por traerme! —¡Faltaba más!|¡Faltaba más!
Basta così|coloquial|Ya está, es suficiente.|Basta così, grazie, sono pieno.|Ya está, gracias, estoy lleno.|Ya está
Sono cotto|slang|Estoy muerto de cansancio; también «estoy enamoradísimo».|Dopo la partita sono cotto.|Después del partido estoy muerto.|Estoy muerto
Che casino!|slang|¡Qué quilombo!|C'è traffico ovunque, che casino!|Hay tráfico por todos lados, ¡qué quilombo!|¡Qué quilombo!
Fregarsene|slang|Importarle un pito.|Me ne frego di quello che dicono.|Me importa un pito lo que digan.|Importarle un pito
Avere la testa fra le nuvole|modismo|Estar distraído, en las nubes.|Oggi hai proprio la testa fra le nuvole.|Hoy estás re en las nubes.|Estar en Babia
Piove sul bagnato|modismo|Sobre llovido, mojado: a quien ya le va bien (o mal), le toca más.|Ha vinto di nuovo? Piove sempre sul bagnato.|¿Ganó otra vez? Siempre llueve sobre mojado.|Llueve sobre mojado
Tutto fa brodo|modismo|Todo suma.|Sono solo dieci euro, ma tutto fa brodo.|Son solo diez euros, pero todo suma.|Todo suma
Essere pieno come un uovo|modismo|Estar llenísimo después de comer.|Dopo il pranzo della nonna sono pieno come un uovo.|Después del almuerzo de la abuela estoy explotado.|Estar explotado
Dare buca|slang|Dejar plantado a alguien.|Mi ha dato buca all'ultimo minuto.|Me dejó plantado a último momento.|Dejar de garpe
Fare il furbo|coloquial|Hacerse el vivo.|Non fare il furbo, mettiti in fila!|¡No te hagas el vivo, hacé la fila!|Hacerse el vivo
Che ne so?|coloquial|¿Y yo qué sé?|— A che ora arriva? — Che ne so?|—¿A qué hora llega? —¿Y yo qué sé?|¿Y yo qué sé?
Senza dubbio|coloquial|Sin duda.|È senza dubbio la pizza migliore del paese.|Es sin duda la mejor pizza del pueblo.|Sin duda
Alla fine dei conti|coloquial|Al fin y al cabo.|Alla fine dei conti, è andato tutto bene.|Al fin y al cabo, salió todo bien.|Al final de cuentas
Non è un granché|coloquial|No es gran cosa.|Il film non è un granché.|La peli no es gran cosa.|Nada del otro mundo
Costa un botto|slang|Cuesta una fortuna.|Quel telefono costa un botto.|Ese celu sale una fortuna.|Sale una fortuna
Andare a gonfie vele|modismo|Ir viento en popa.|Il nuovo bar va a gonfie vele.|El bar nuevo va viento en popa.|Ir viento en popa
Tra il dire e il fare c'è di mezzo il mare|refrán|Del dicho al hecho hay mucho trecho.|Vuoi aprire un ristorante? Tra il dire e il fare c'è di mezzo il mare.|¿Querés abrir un restaurante? Del dicho al hecho hay mucho trecho.|Del dicho al hecho hay mucho trecho
Chi va piano va sano e va lontano|refrán|Despacio se llega lejos.|Studia ogni giorno un po': chi va piano va sano e va lontano.|Estudiá todos los días un poco: despacio se llega lejos.|Vísteme despacio que estoy apurado
Ogni morte di papa|modismo|Muy de vez en cuando.|Mio cugino chiama ogni morte di papa.|Mi primo llama cada muerte de obispo.|Cada muerte de obispo
Essere fuori di testa|slang|Estar loco.|Guidare così veloce? Sei fuori di testa!|¿Manejar tan rápido? ¡Estás loco!|Estar del tomate
Volentieri!|coloquial|¡Con gusto!|— Vieni a cena da noi? — Volentieri!|—¿Venís a cenar a casa? —¡Con gusto!|¡De una!
Buon appetito!|coloquial|¡Buen provecho!|Il pranzo è pronto, buon appetito!|La comida está lista, ¡buen provecho!|¡Buen provecho!
Sei carinissima|flirt|Sos re linda (dicho con cariño, sin ser pesado).|Stasera sei carinissima.|Esta noche estás re linda.|Estás re linda
Ti va di prendere qualcosa?|flirt|¿Te pinta tomar algo? La forma más natural de invitar.|Ti va di prendere qualcosa dopo il lavoro?|¿Te pinta tomar algo después del laburo?|¿Te pinta tomar algo?
Mi piaci|flirt|Me gustás. Directo pero tierno.|Te lo devo dire: mi piaci.|Te lo tengo que decir: me gustás.|Me gustás
Ho una cotta per te|flirt|Estoy enganchado con vos.|Da settimane ho una cotta per te.|Hace semanas que estoy enganchado con vos.|Estar enganchado
Mi fai impazzire|flirt|Me volvés loco.|Quando sorridi così mi fai impazzire.|Cuando sonreís así me volvés loco.|Me volvés loco
Fare il filo a qualcuno|flirt|Tirarle onda a alguien.|Marco fa il filo alla barista da un mese.|Marco le tira onda a la moza del bar hace un mes.|Tirar onda
Uscire con qualcuno|flirt|Salir con alguien (en plan cita).|Esci con qualcuno in questo periodo?|¿Estás saliendo con alguien?|Salir con alguien
Colpo di fulmine|flirt|Flechazo, amor a primera vista.|Tra noi è stato un colpo di fulmine.|Lo nuestro fue amor a primera vista.|Flechazo
Mi hai rubato il cuore|flirt|Me robaste el corazón (romántico, medio cursi).|Dal primo giorno mi hai rubato il cuore.|Desde el primer día me robaste el corazón.|Me robaste el corazón
Che occhi che hai!|flirt|¡Qué ojos que tenés!|Che occhi che hai, sono verdi?|¡Qué ojos que tenés! ¿Son verdes?|¡Qué ojos!
Posso offrirti un caffè?|flirt|¿Te invito un café? Clásico y elegante.|Posso offrirti un caffè o hai fretta?|¿Te invito un café o estás apurada?|¿Te invito un café?
Mi manchi|flirt|Te extraño.|Sei partita ieri e già mi manchi.|Te fuiste ayer y ya te extraño.|Te extraño
Tesoro|flirt|Tesoro, amor (trato cariñoso).|Tesoro, a che ora ci vediamo?|Amor, ¿a qué hora nos vemos?|Amor
Stare insieme|flirt|Estar de novios.|Stiamo insieme da due anni.|Estamos de novios hace dos años.|Estar de novios
Dare un bacio|flirt|Dar un beso.|Mi dai un bacio prima di andare?|¿Me das un beso antes de irte?|Dar un beso
Fare gli occhi dolci|flirt|Poner ojitos, mirar con cara de enamorado.|Smettila di farmi gli occhi dolci!|¡Dejá de ponerme ojitos!|Poner ojitos
Mollare qualcuno|slang|Cortar con alguien, dejarlo.|L'ha mollata per messaggio!|¡La dejó por mensaje!|Largar a alguien
Che sfiga!|slang|¡Qué mala suerte!|Piove proprio oggi che andiamo al mare? Che sfiga!|¿Justo hoy que vamos a la playa llueve? ¡Qué mala leche!|¡Qué mala leche!
Fare spallucce|modismo|Encogerse de hombros, no darle importancia.|Gli ho detto del problema e ha fatto spallucce.|Le conté el problema y se encogió de hombros.|Hacerse el desentendido
Essere in ritardo cronico|coloquial|Llegar siempre tarde.|Giulia è in ritardo cronico.|Giulia llega siempre tarde.|Ser un impuntual crónico
Ti sta bene|coloquial|Te queda bien (ropa); también «te lo merecés».|Questa giacca ti sta benissimo.|Esta campera te queda bárbara.|Te queda pintado
Che cavolo!|coloquial|¡Qué demonios! Versión suave de una palabrota.|Che cavolo stai facendo?|¿Qué corno estás haciendo?|¿Qué corno…?
Stai tranquillo|coloquial|Quedate tranquilo.|Stai tranquillo, ci penso io.|Quedate tranquilo, yo me encargo.|Tranqui
Non fa per me|coloquial|No es para mí, no es lo mío.|Correre la mattina non fa per me.|Salir a correr a la mañana no es lo mío.|No es lo mío
Ce l'ho fatta!|coloquial|¡Lo logré!|Ho passato l'esame, ce l'ho fatta!|¡Aprobé el examen, lo logré!|¡Lo hice!
Ne vale la pena|coloquial|Vale la pena.|Il viaggio è lungo, ma ne vale la pena.|El viaje es largo, pero vale la pena.|Vale la pena
Mi dispiace|coloquial|Lo siento, me da pena.|Mi dispiace, non posso venire.|Perdón, no puedo ir.|Qué pena
Fammi sapere|coloquial|Avisame.|Fammi sapere se vieni stasera.|Avisame si venís esta noche.|Avisame
Sul serio?|coloquial|¿En serio?|Ti trasferisci a Milano? Sul serio?|¿Te mudás a Milán? ¿En serio?|¿En serio?
Che noia!|coloquial|¡Qué aburrido!|Questa conferenza è lunghissima, che noia!|Esta charla es eterna, ¡qué aburrido!|¡Qué embole!
Mi sa che…|coloquial|Me parece que…|Mi sa che piove più tardi.|Me parece que más tarde llueve.|Me parece que…
Ma va!|coloquial|¡Andá! / ¡No digas pavadas!|— Sono stanco morto. — Ma va, hai dormito dieci ore!|—Estoy muerto. —¡Andá, si dormiste diez horas!|¡Andá!
Ci sono|coloquial|Estoy, me prendo; también «ya entendí».|— Andiamo al cinema? — Ci sono!|—¿Vamos al cine? —¡Me prendo!|Me prendo
Lascia perdere|coloquial|Dejá, olvidate.|Lascia perdere, non è importante.|Dejá, no es importante.|Dejá, ni te gastes
Non ce la faccio più|coloquial|No doy más.|Ho camminato tutto il giorno, non ce la faccio più.|Caminé todo el día, no doy más.|No doy más
Essere stufo|coloquial|Estar harto.|Sono stufo di questo traffico.|Estoy harto de este tránsito.|Estar podrido
Beato te!|coloquial|¡Qué suerte tenés! (con un poco de envidia sana).|Vai alle Maldive? Beato te!|¿Te vas a Maldivas? ¡Qué suerte!|¡Qué afortunado!
Figo|slang|Copado, lindo, genial (persona o cosa).|Il tuo amico è proprio figo.|Tu amigo es re lindo.|Re copado
Gasato|slang|Entusiasmado, manija.|Sono gasatissimo per il concerto!|¡Estoy re manija con el recital!|Estar manija
Sgamare|slang|Descubrir a alguien en algo que escondía.|Mia madre mi ha sgamato a fumare.|Mi vieja me agarró fumando.|Agarrar con las manos en la masa
Spaccare|slang|Romperla, ser buenísimo.|Questa canzone spacca!|¡Este tema la rompe!|Romperla
Essere un pezzo di pane|modismo|Ser buenísima persona.|Mio zio è un pezzo di pane.|Mi tío es un pan de Dios.|Ser un pan de Dios
Avere le farfalle nello stomaco|flirt|Sentir mariposas en la panza.|Quando lo vedo ho le farfalle nello stomaco.|Cuando lo veo siento mariposas en la panza.|Mariposas en la panza
Fare il pieno|coloquial|Llenar el tanque; también «cargarse de algo».|Prima di partire devo fare il pieno.|Antes de salir tengo que llenar el tanque.|Llenar el tanque
Non avere peli sulla lingua|modismo|Decir las cosas sin filtro.|Mia nonna non ha peli sulla lingua.|Mi abuela no tiene pelos en la lengua.|No tener pelos en la lengua
Essere come il prezzemolo|modismo|Estar en todos lados.|Marco è come il prezzemolo, lo trovi a ogni festa.|Marco está en todas, lo encontrás en cada fiesta.|Estar en todas
Rimanerci male|coloquial|Quedar dolido, sentirse mal por algo.|Non mi ha invitato e ci sono rimasto male.|No me invitó y me quedé mal.|Quedar mal
Avere fegato|modismo|Tener agallas.|Ci vuole fegato per lasciare tutto e partire.|Hay que tener agallas para dejar todo e irse.|Tener agallas
Toccare ferro|modismo|Tocar madera para que no pase algo malo.|Finora tutto bene, tocchiamo ferro!|Hasta ahora todo bien, ¡toquemos madera!|Tocar madera
Cadere dalle nuvole|modismo|Sorprenderse de algo que todos sabían.|Quando gli ho detto del matrimonio è caduto dalle nuvole.|Cuando le conté del casamiento no tenía ni idea.|Caerse de la palmera
Prendere un granchio|modismo|Equivocarse feo.|Ho preso un granchio con l'orario del treno.|Le pifié feo con el horario del tren.|Pifiarla
Essere nel pallone|modismo|Estar desbordado, confundido.|Con tutti questi esami sono nel pallone.|Con todos estos exámenes estoy desbordado.|Estar a mil
Fare orecchie da mercante|modismo|Hacerse el sordo.|Gli chiedo i soldi ma fa orecchie da mercante.|Le pido la plata pero se hace el sordo.|Hacerse el sordo
Avere la puzza sotto il naso|modismo|Ser creído, estirado.|Quella ragazza ha la puzza sotto il naso.|Esa chica es re creída.|Ser un agrandado
Fare un salto|coloquial|Pasar un rato por un lugar.|Faccio un salto in farmacia e torno.|Paso un toque por la farmacia y vuelvo.|Pasar un toque
In un batter d'occhio|modismo|En un abrir y cerrar de ojos.|Ha finito la pizza in un batter d'occhio.|Se terminó la pizza en un toque.|En un toque
Buttare la pasta|coloquial|Poner la pasta en el agua hirviendo; la frase de «ya llego».|Arrivo tra dieci minuti, butta la pasta!|Llego en diez minutos, ¡poné los fideos!|Poné el agua
Essere di turno|coloquial|Estar de guardia o tocarle a uno.|Stasera la farmacia di turno è in piazza.|Esta noche la farmacia de turno está en la plaza.|Estar de turno
A buon mercato|coloquial|Barato.|Qui si mangia bene e a buon mercato.|Acá se come bien y barato.|Bien de precio
Fare colazione al bar|coloquial|Desayunar en el bar: cappuccino y cornetto parados en la barra.|Ogni mattina faccio colazione al bar sotto casa.|Todas las mañanas desayuno en el bar de abajo.|Desayunar en el café
Fare l'aperitivo|coloquial|Ir a tomar algo antes de cenar, con picada.|Dopo il lavoro facciamo l'aperitivo?|¿Después del laburo vamos a tomar algo?|Ir a tomar algo
Il conto, per favore|coloquial|La cuenta, por favor.|Scusi, il conto, per favore.|Disculpe, la cuenta, por favor.|¿Me traés la cuenta?
Tutto il mondo è paese|refrán|En todos lados pasa lo mismo.|Anche qui c'è burocrazia: tutto il mondo è paese.|Acá también hay burocracia: en todos lados se cuecen habas.|En todos lados se cuecen habas
Il mattino ha l'oro in bocca|refrán|Al que madruga, Dios lo ayuda.|Studia presto: il mattino ha l'oro in bocca.|Estudiá temprano: al que madruga Dios lo ayuda.|Al que madruga, Dios lo ayuda
Paese che vai, usanza che trovi|refrán|Donde fueres, haz lo que vieres.|Qui si cena alle dieci: paese che vai, usanza che trovi.|Acá se cena a las diez: donde fueres, haz lo que vieres.|Donde fueres, haz lo que vieres
Meglio tardi che mai|refrán|Más vale tarde que nunca.|Sei arrivato! Meglio tardi che mai.|¡Llegaste! Más vale tarde que nunca.|Más vale tarde que nunca
Sei la mia anima gemella|flirt|Sos mi alma gemela.|Ti conosco da un mese ma sento che sei la mia anima gemella.|Te conozco hace un mes pero siento que sos mi alma gemela.|Sos mi media naranja
Mi dai il tuo numero?|flirt|¿Me pasás tu número?|È stato bello parlare con te, mi dai il tuo numero?|Me encantó hablar con vos, ¿me pasás tu número?|¿Me pasás tu número?
Ti penso|flirt|Pienso en vos.|Ti penso sempre prima di dormire.|Siempre pienso en vos antes de dormir.|Pienso en vos
Ci facciamo un giro?|flirt|¿Damos una vuelta? Para invitar sin presión.|È una bella serata, ci facciamo un giro?|Está linda la noche, ¿damos una vuelta?|¿Pegamos una vuelta?`,
  de: `
Na?|coloquial|¿Qué tal? Saludo muy corto entre conocidos.|Na, alles gut?|¿Qué onda, todo bien?|¿Qué onda?
Alles klar|coloquial|Listo, entendido, todo bien.|Alles klar, bis morgen!|¡Listo, hasta mañana!|Listo
Passt schon|coloquial|Está bien, no pasa nada.|— Sorry, ich bin zu spät. — Passt schon.|—Perdón, llegué tarde. —Está bien.|Todo bien
Keine Ahnung|coloquial|Ni idea.|Keine Ahnung, wo meine Schlüssel sind.|Ni idea de dónde están mis llaves.|Ni idea
Krass!|slang|¡Tremendo! Sirve para algo muy bueno o muy malo.|Du bist den Marathon gelaufen? Krass!|¿Corriste la maratón? ¡Tremendo!|¡Zarpado!
Geil|slang|Genial, buenísimo.|Das Konzert war echt geil.|El recital estuvo buenísimo.|Re copado|Muy informal; entre amigos.
Na und?|coloquial|¿Y qué?|Er ist älter als ich. Na und?|Es más grande que yo. ¿Y qué?|¿Y qué tiene?
Ich verstehe nur Bahnhof|modismo|No entiendo nada.|Bei Physik verstehe ich nur Bahnhof.|En física no entiendo nada.|Me suena a chino
Das ist mir Wurst|modismo|Me da lo mismo.|Pizza oder Pasta? Das ist mir Wurst.|¿Pizza o pasta? Me da lo mismo.|Me da igual
Die Daumen drücken|modismo|Desearle suerte a alguien (literalmente, apretar los pulgares).|Ich drücke dir morgen die Daumen!|¡Mañana cruzo los dedos por vos!|Cruzar los dedos
Schwein haben|modismo|Tener mucha suerte.|Da hast du aber Schwein gehabt!|¡Qué suerte que tuviste!|Tener una suerte bárbara
Tomaten auf den Augen haben|modismo|No ver algo que está a la vista.|Hast du Tomaten auf den Augen? Da ist doch das Schild!|¿Estás ciego? ¡Ahí está el cartel!|No ver un elefante adelante
Feierabend!|coloquial|Fin de la jornada de trabajo.|Endlich Feierabend!|¡Por fin terminé de laburar!|Terminar de laburar
Mahlzeit!|coloquial|Saludo del mediodía en el trabajo; también «buen provecho».|Mahlzeit! Gehst du auch in die Kantine?|¡Buen provecho! ¿Vas también al comedor?|Buen provecho
Na klar!|coloquial|¡Obvio!|— Kommst du mit? — Na klar!|—¿Venís? —¡Obvio!|¡Obvio!
Ach so!|coloquial|¡Ah, ahora entiendo!|Ach so, du meinst morgen!|¡Ah, decís mañana!|¡Ahh, ya entendí!
Quatsch!|coloquial|¡Pavadas!|Quatsch, das stimmt doch nicht!|¡Pavadas, eso no es así!|¡Cualquiera!
Bock haben|slang|Tener ganas.|Hast du Bock auf Kino?|¿Te pinta ir al cine?|¿Te pinta?
Fix und fertig sein|coloquial|Estar agotado.|Nach der Arbeit bin ich fix und fertig.|Después del laburo estoy fundido.|Estar fundido
Jemandem auf den Keks gehen|modismo|Molestar, hinchar.|Du gehst mir auf den Keks!|¡Me tenés harto!|Hinchar
Das ist nicht mein Bier|modismo|No es asunto mío.|Wie er das macht, ist nicht mein Bier.|Cómo lo hace él no es asunto mío.|No es mi problema
Alter!|slang|¡Loco! / ¡Boludo! Para mostrar sorpresa o llamar a un amigo.|Alter, hast du das gesehen?|Boludo, ¿viste eso?|¡Boludo!|Muy informal.
Läuft!|slang|¡Va bien! ¡Joya!|— Wie läuft's mit dem neuen Job? — Läuft!|—¿Cómo va el laburo nuevo? —¡Joya!|¡Joya!
Mach's gut!|coloquial|¡Cuidate! (despedida).|Mach's gut, bis bald!|¡Cuidate, nos vemos!|¡Cuidate!
Kein Ding|slang|No hay problema; de nada.|— Danke fürs Helfen! — Kein Ding.|—¡Gracias por ayudar! —No es nada.|No es nada
Die Nase voll haben|modismo|Estar harto.|Ich habe die Nase voll vom Regen.|Estoy podrido de la lluvia.|Estar podrido
Etwas auf die lange Bank schieben|modismo|Postergar algo.|Schieb die Steuererklärung nicht auf die lange Bank!|¡No sigas pateando la declaración de impuestos!|Patear para adelante
Ins Fettnäpfchen treten|modismo|Meter la pata.|Mit der Frage bin ich voll ins Fettnäpfchen getreten.|Con esa pregunta metí re la pata.|Meter la pata
Um die Ecke|coloquial|A la vuelta, muy cerca.|Der Supermarkt ist gleich um die Ecke.|El súper está acá a la vuelta.|A la vuelta
Ich glaub, mein Schwein pfeift!|modismo|¡No lo puedo creer!|Er hat schon wieder gekündigt? Ich glaub, mein Schwein pfeift!|¿Renunció otra vez? ¡No lo puedo creer!|¡No te lo puedo creer!
Hals- und Beinbruch!|modismo|¡Mucha suerte!|Hals- und Beinbruch für die Prüfung!|¡Mucha suerte en el examen!|¡Mucha suerte!
Prost!|coloquial|¡Salud! (brindis).|Prost, auf uns!|¡Salud, por nosotros!|¡Salud!
Lecker|coloquial|Rico (comida).|Das Essen ist echt lecker.|La comida está re rica.|Rico
Ganz schön|coloquial|Bastante.|Es ist heute ganz schön kalt.|Hoy hace bastante frío.|Bastante
Genau!|coloquial|¡Exacto!|— Also treffen wir uns um acht? — Genau!|—¿Entonces nos vemos a las ocho? —¡Exacto!|¡Eso!
Echt?|coloquial|¿En serio?|Echt? Das wusste ich nicht.|¿En serio? No lo sabía.|¿En serio?
Schade!|coloquial|¡Qué lástima!|Du kannst nicht kommen? Schade!|¿No podés venir? ¡Qué lástima!|¡Qué lástima!
Ich bin pleite|coloquial|No tengo plata.|Ich kann nicht mitkommen, ich bin pleite.|No puedo ir, estoy seco.|Estar seco
Auf keinen Fall!|coloquial|¡De ninguna manera!|Bei dem Wetter gehe ich auf keinen Fall raus.|Con este clima no salgo ni loco.|¡Ni loco!
Ich bin dabei!|coloquial|¡Me sumo!|— Wir gehen heute Abend tanzen. — Ich bin dabei!|—Esta noche salimos a bailar. —¡Me sumo!|¡Me prendo!
Mach dir keinen Kopf|coloquial|No te hagas drama, no te preocupes.|Mach dir keinen Kopf, das klappt schon.|No te hagas drama, va a salir bien.|No te hagas drama
Das klappt schon|coloquial|Va a salir bien.|Keine Sorge, das klappt schon.|Tranqui, va a salir bien.|Va a salir bien
Hau rein!|slang|¡Chau, cuidate! (entre amigos).|Hau rein, bis morgen!|¡Chau, hasta mañana!|¡Abrazo!
Ich habe einen Kater|coloquial|Tengo resaca.|Nach der Party habe ich einen Kater.|Después de la fiesta tengo resaca.|Tener resaca
Blaumachen|modismo|Faltar al trabajo o a clase sin estar enfermo.|Heute mache ich blau.|Hoy me rateo del laburo.|Ratearse
Den Nagel auf den Kopf treffen|modismo|Dar en el clavo.|Mit deiner Antwort hast du den Nagel auf den Kopf getroffen.|Con tu respuesta diste en el clavo.|Dar en el clavo
Unter vier Augen|modismo|A solas, en privado.|Können wir unter vier Augen sprechen?|¿Podemos hablar a solas?|A solas
Kein Problem|coloquial|No hay problema.|— Kannst du mich abholen? — Kein Problem.|—¿Me podés pasar a buscar? —No hay drama.|No hay drama
Ich bin satt|coloquial|Estoy lleno (de comida).|Danke, ich bin satt.|Gracias, estoy lleno.|Estoy lleno
Viel Spaß!|coloquial|¡Que te diviertas!|Viel Spaß im Urlaub!|¡Que disfrutes las vacaciones!|¡Que la pases bien!
Gute Besserung!|coloquial|¡Que te mejores!|Du bist krank? Gute Besserung!|¿Estás enfermo? ¡Que te mejores!|¡Que te mejores!
Na ja|coloquial|Bueno… (con dudas o resignación).|Na ja, das Essen war okay.|Bueno… la comida estuvo más o menos.|Y bueno…
Mist!|coloquial|¡Uh, qué macana!|Mist, ich habe den Bus verpasst!|¡Uh, perdí el colectivo!|¡La pucha!
Das ist mir zu blöd|coloquial|Me tiene harto, no lo aguanto más.|Ständig warten? Das ist mir zu blöd.|¿Esperar todo el tiempo? Me tiene harto.|Me tiene podrido
Ich habe keinen Bock|slang|No tengo ganas.|Heute habe ich keinen Bock auf Sport.|Hoy no tengo ganas de hacer deporte.|No me pinta
Etwas ist im Eimer|slang|Algo se rompió o se arruinó.|Mein Handy ist im Eimer.|Se me rompió el celular.|Estar hecho pelota
Wo drückt der Schuh?|modismo|¿Qué te pasa? ¿Cuál es el problema?|Du siehst traurig aus. Wo drückt der Schuh?|Te veo triste. ¿Qué te pasa?|¿Qué te pasa?
Jetzt geht's los!|coloquial|¡Ahora sí, arrancamos!|Alle da? Jetzt geht's los!|¿Están todos? ¡Arrancamos!|¡Arrancamos!
Wie bitte?|coloquial|¿Perdón? ¿Cómo dijiste?|Wie bitte? Ich habe dich nicht verstanden.|¿Perdón? No te entendí.|¿Cómo?
Ohne Witz|slang|En serio, sin joda.|Ohne Witz, das war der beste Tag des Jahres.|En serio, fue el mejor día del año.|Sin joda
Ich drehe durch!|coloquial|¡Me vuelvo loco!|Noch ein Formular? Ich drehe durch!|¿Otro formulario más? ¡Me vuelvo loco!|¡Me voy a volver loco!
Übung macht den Meister|refrán|La práctica hace al maestro.|Sprich jeden Tag Deutsch: Übung macht den Meister.|Hablá alemán todos los días: la práctica hace al maestro.|La práctica hace al maestro
Aller Anfang ist schwer|refrán|Todo comienzo es difícil.|Die ersten Wochen sind hart, aber aller Anfang ist schwer.|Las primeras semanas son duras, pero todo comienzo cuesta.|Todo principio cuesta
Ende gut, alles gut|refrán|Bien está lo que bien termina.|Wir waren spät, aber Ende gut, alles gut.|Llegamos tarde, pero bien está lo que bien termina.|Bien está lo que bien termina
Du bist süß|flirt|Sos re tierno/a, me encantás.|Weißt du was? Du bist echt süß.|¿Sabés qué? Sos re tierna.|Sos re tierno/a
Hast du Lust, was trinken zu gehen?|flirt|¿Te pinta ir a tomar algo?|Hast du Lust, nach der Arbeit was trinken zu gehen?|¿Te pinta ir a tomar algo después del laburo?|¿Te pinta tomar algo?
Ich steh auf dich|flirt|Me gustás (informal).|Ganz ehrlich: Ich steh auf dich.|Te soy sincero: me gustás.|Me gustás
Verknallt sein|flirt|Estar enamorado/enganchado.|Ich glaube, ich bin in dich verknallt.|Creo que estoy enganchado con vos.|Estar enganchado
Schmetterlinge im Bauch haben|flirt|Sentir mariposas en la panza.|Wenn ich dich sehe, habe ich Schmetterlinge im Bauch.|Cuando te veo siento mariposas en la panza.|Mariposas en la panza
Liebe auf den ersten Blick|flirt|Amor a primera vista.|Bei uns war es Liebe auf den ersten Blick.|Lo nuestro fue amor a primera vista.|Flechazo
Mit jemandem flirten|flirt|Coquetear con alguien.|Der Typ an der Bar flirtet die ganze Zeit mit dir.|El chabón de la barra te está tirando onda todo el tiempo.|Tirar onda
Ein Date haben|flirt|Tener una cita.|Ich habe heute Abend ein Date.|Esta noche tengo una cita.|Tener una cita
Ich vermisse dich|flirt|Te extraño.|Du bist erst seit gestern weg und ich vermisse dich schon.|Te fuiste ayer y ya te extraño.|Te extraño
Schatz|flirt|Amor, tesoro (trato cariñoso).|Schatz, wann kommst du nach Hause?|Amor, ¿a qué hora volvés?|Amor
Zusammen sein|flirt|Estar de novios.|Wir sind seit drei Jahren zusammen.|Estamos de novios hace tres años.|Estar de novios
Kann ich deine Nummer haben?|flirt|¿Me pasás tu número?|Das war ein schöner Abend. Kann ich deine Nummer haben?|Estuvo linda la noche. ¿Me pasás tu número?|¿Me pasás tu número?
Du hast ein schönes Lächeln|flirt|Tenés una sonrisa hermosa.|Du hast ein wirklich schönes Lächeln.|Tenés una sonrisa hermosa.|Qué linda sonrisa
Jemanden anmachen|slang|Encarar o tirarle onda a alguien (a veces de forma pesada).|Er hat mich in der Bahn angemacht.|Me encaró en el tren.|Encarar a alguien
Einen Korb bekommen|modismo|Que te rechacen (cuando invitás a alguien).|Ich habe sie eingeladen, aber einen Korb bekommen.|La invité, pero me rebotó.|Que te reboten
Schluss machen|coloquial|Cortar una relación.|Sie hat gestern mit ihm Schluss gemacht.|Ayer ella cortó con él.|Cortar
Sich verlieben|flirt|Enamorarse.|Ich habe mich in Italien verliebt – in das Land und in eine Person.|Me enamoré en Italia: del país y de una persona.|Enamorarse
Das ist der Hammer!|slang|¡Es tremendo! (muy bueno o muy malo).|Die Aussicht hier ist der Hammer!|¡La vista acá es tremenda!|¡Es tremendo!
Ich bin dran|coloquial|Me toca a mí.|Warte, jetzt bin ich dran!|¡Pará, ahora me toca a mí!|Me toca
Abwarten und Tee trinken|refrán|Hay que tener paciencia y esperar.|Die Antwort kommt bestimmt. Abwarten und Tee trinken.|Ya va a llegar la respuesta. Paciencia.|Paciencia y a esperar
Servus!|coloquial|¡Hola! o ¡Chau! En el sur de Alemania y Austria.|Servus, wie geht's?|¡Hola! ¿Cómo andás?|¡Buenas!
Moin!|coloquial|¡Hola! En el norte, a cualquier hora del día.|Moin, alles fit?|¡Buenas! ¿Todo bien?|¡Buenas!
Tschüss!|coloquial|¡Chau!|Tschüss, bis Montag!|¡Chau, hasta el lunes!|¡Chau!
Bis gleich!|coloquial|¡Hasta ahora! / ¡Nos vemos en un rato!|Ich hol nur schnell Brot, bis gleich!|Voy a buscar pan, ¡ya vuelvo!|¡Ahora nos vemos!
Wie geht's?|coloquial|¿Cómo estás?|Hey Lisa, wie geht's?|Hola Lisa, ¿cómo andás?|¿Cómo andás?
Nicht schlecht!|coloquial|¡Nada mal!|Du hast den Kuchen selbst gemacht? Nicht schlecht!|¿Hiciste la torta vos? ¡Nada mal!|¡Nada mal!
Das ist mir egal|coloquial|Me da igual.|Pizza oder Pasta? Das ist mir egal.|¿Pizza o pasta? Me da igual.|Me da lo mismo
Sag bloß!|coloquial|¡No me digas!|Sag bloß, du hast gekündigt!|¡No me digas que renunciaste!|¡No me digas!
Nimm's nicht so schwer|coloquial|No te lo tomes tan a pecho.|Nimm's nicht so schwer, das passiert jedem.|No te lo tomes tan a pecho, le pasa a cualquiera.|No te hagas drama
Ich bin müde|coloquial|Estoy cansado.|Ich bin müde, ich geh ins Bett.|Estoy cansado, me voy a la cama.|Estoy fusilado
Lass uns…|coloquial|Dale, vamos a… (para proponer).|Lass uns heute Abend kochen.|Dale, cocinemos esta noche.|Dale, hagamos…
Auf jeden Fall|coloquial|Sí o sí, sin duda.|Kommst du zur Party? Auf jeden Fall!|¿Venís a la fiesta? ¡Sí o sí!|Sí o sí
Mal sehen|coloquial|Vamos a ver.|Vielleicht fahren wir ans Meer, mal sehen.|Capaz vamos a la playa, vamos a ver.|Vemos
Keine Sorge|coloquial|No te preocupes.|Keine Sorge, ich bringe dich nach Hause.|No te preocupes, te llevo a tu casa.|Tranqui
Das gibt's doch nicht!|coloquial|¡No puede ser!|Schon wieder Stau? Das gibt's doch nicht!|¿Otra vez embotellamiento? ¡No puede ser!|¡No puede ser!
Nervig|coloquial|Molesto, que cansa.|Die Baustelle vor dem Haus ist so nervig.|La obra frente a casa es re molesta.|Un embole
Chillen|slang|Relajarse, no hacer nada.|Am Wochenende will ich nur chillen.|El finde solo quiero estar tirado.|Estar de fiaca
Digga|slang|Che, amigo (muy de jóvenes, sobre todo en Hamburgo).|Digga, was geht?|Che, ¿qué onda?|Che, boludo
Was geht?|slang|¿Qué onda?|Hey, was geht heute Abend?|Che, ¿qué onda esta noche?|¿Qué onda?
Mega|slang|Re, muy (delante de un adjetivo).|Das Konzert war mega gut!|¡El recital estuvo re bueno!|Re
Sich verpeilen|slang|Olvidarse, colgarse.|Sorry, ich hab's total verpeilt.|Perdón, me re colgué.|Colgarse
Abfeiern|slang|Festejar a lo grande; también «bancar a full algo».|Wir haben bis fünf Uhr abgefeiert.|Estuvimos de joda hasta las cinco.|Ir de joda
Kohle|slang|Plata.|Ich hab keine Kohle mehr.|No me queda más guita.|Guita
Zocken|slang|Jugar a la compu o la consola.|Wir haben die ganze Nacht gezockt.|Estuvimos jugando a la Play toda la noche.|Viciar
Ätzend|slang|Horrible, una porquería.|Montagmorgen ist einfach ätzend.|El lunes a la mañana es un asco.|Un asco
Jemandem einen Bären aufbinden|modismo|Hacerle creer a alguien una mentira.|Du willst mir einen Bären aufbinden!|¡Me querés hacer el cuento!|Hacer el cuento
Den Faden verlieren|modismo|Perder el hilo.|Entschuldigung, ich habe den Faden verloren.|Perdón, perdí el hilo.|Perder el hilo
Auf dem Schlauch stehen|modismo|No caer, no entender algo obvio.|Ich stehe gerade auf dem Schlauch, erklär's nochmal.|No caigo, explicámelo de nuevo.|No caer
Das ist ein Katzensprung|modismo|Está a dos pasos.|Der Bahnhof ist nur ein Katzensprung von hier.|La estación está a dos cuadras de acá.|Está a la vuelta
Eine Extrawurst wollen|modismo|Querer un trato especial.|Er will immer eine Extrawurst.|Siempre quiere que lo traten distinto.|Pedir coronita
Ins Gras beißen|modismo|Morir (informal).|Mein alter Laptop hat ins Gras gebissen.|Mi notebook vieja pasó a mejor vida.|Estirar la pata
Jemandem die Daumen halten|modismo|Desearle suerte (como en Austria).|Ich halte dir für morgen die Daumen.|Te deseo suerte para mañana.|Cruzar los dedos
Zwei linke Hände haben|modismo|Ser muy torpe con las manos.|Beim Basteln habe ich zwei linke Hände.|Para las manualidades soy un desastre.|Ser un queso
Kopf hoch!|modismo|¡Arriba ese ánimo!|Kopf hoch, das wird schon wieder.|Arriba ese ánimo, ya se va a arreglar.|¡Arriba!
Alles in Butter|modismo|Todo en orden.|Keine Sorge, alles in Butter.|No te preocupes, todo bajo control.|Todo joya
Die Katze im Sack kaufen|modismo|Comprar algo sin verlo.|Online ein Auto kaufen? Das ist die Katze im Sack.|¿Comprar un auto por internet? Es comprar a ciegas.|Comprar a ciegas
Sich zum Affen machen|modismo|Hacer el ridículo.|Ich mache mich beim Tanzen immer zum Affen.|Cuando bailo siempre hago el ridículo.|Hacer papelón
Es ist mir peinlich|coloquial|Me da vergüenza.|Es ist mir peinlich, aber ich habe deinen Namen vergessen.|Me da vergüenza, pero me olvidé tu nombre.|Qué vergüenza
Gemütlich|coloquial|Cómodo, acogedor, sin apuro.|Das Café ist richtig gemütlich.|El café es re acogedor.|Re cómodo
Stimmt so|coloquial|Quedate con el cambio (al pagar).|Das macht 9,50. — Stimmt so.|Son 9,50. —Así está bien, quedate con el vuelto.|Quedate con el vuelto
Zahlen, bitte!|coloquial|¡La cuenta, por favor!|Entschuldigung, zahlen, bitte!|Disculpe, ¡la cuenta, por favor!|¿Me cobrás?
Zusammen oder getrennt?|coloquial|¿Junto o separado? (lo pregunta el mozo).|Zusammen oder getrennt? — Getrennt, bitte.|¿Junto o separado? —Separado, por favor.|¿Junto o separado?
Wer A sagt, muss auch B sagen|refrán|Si empezás algo, terminalo.|Du hast zugesagt; wer A sagt, muss auch B sagen.|Dijiste que sí: ahora bancátela.|Ahora bancátela
Morgenstund hat Gold im Mund|refrán|Al que madruga, Dios lo ayuda.|Steh früh auf: Morgenstund hat Gold im Mund.|Levantate temprano: al que madruga Dios lo ayuda.|Al que madruga, Dios lo ayuda
Wer zuletzt lacht, lacht am besten|refrán|El que ríe último ríe mejor.|Warte nur: wer zuletzt lacht, lacht am besten.|Esperá nomás: el que ríe último ríe mejor.|El que ríe último ríe mejor
Ich hab dich lieb|flirt|Te quiero (cariño, también entre amigos y familia).|Gute Nacht, ich hab dich lieb.|Buenas noches, te quiero.|Te quiero
Ich liebe dich|flirt|Te amo. Se reserva para la pareja.|Ich liebe dich, seit ich dich kenne.|Te amo desde que te conozco.|Te amo
Darf ich dich einladen?|flirt|¿Te puedo invitar? (y pago yo).|Darf ich dich auf einen Kaffee einladen?|¿Te puedo invitar un café?|¿Te invito algo?
Du gehst mir nicht aus dem Kopf|flirt|No te puedo sacar de la cabeza.|Seit gestern gehst du mir nicht aus dem Kopf.|Desde ayer no te puedo sacar de la cabeza.|No te saco de la cabeza
Toi, toi, toi!|modismo|¡Mucha suerte! Se dice a menudo tocando madera.|Morgen ist deine Prüfung? Toi, toi, toi!|¿Mañana es tu examen? ¡Mucha suerte!|¡Merde!|Sin «danke» como respuesta: trae mala suerte.`,
  'pt-BR': `
Tri|slang|Muy; también «genial». Típico de Rio Grande do Sul.|A festa foi tri legal!|¡La fiesta estuvo re buena!|Re
Bah!|coloquial|¡Uh! / ¡Guau! Muy del sur de Brasil.|Bah, que frio!|¡Uh, qué frío!|¡Uh!
Beleza?|coloquial|¿Todo bien?|E aí, beleza?|¿Qué hacés, todo bien?|¿Todo bien?
Valeu!|coloquial|¡Gracias!|Valeu pela ajuda!|¡Gracias por la ayuda!|¡Gracias, che!
Cara|slang|Chabón; también para llamar a un amigo.|Cara, você não vai acreditar!|Boludo, no lo vas a creer.|Boludo
Que legal!|coloquial|¡Qué copado!|Que legal o teu apartamento!|¡Qué copado tu depto!|¡Qué copado!
Fala sério!|coloquial|¡No me digas! / ¡Dale, en serio!|Fala sério, você ganhou?|¿En serio ganaste?|¡No me digas!
Dar um jeito|modismo|Encontrar la forma de resolver algo.|Fica tranquilo, a gente dá um jeito.|Tranqui, ya vamos a ver cómo lo resolvemos.|Ya vemos cómo
Pagar mico|modismo|Hacer el ridículo.|Paguei o maior mico na reunião.|Quedé como un boludo en la reunión.|Quedar en ridículo
Tô nem aí|coloquial|Me da igual, no me importa.|Ele pode reclamar, tô nem aí.|Que se queje, me da igual.|Me chupa un huevo|El equivalente rioplatense es vulgar.
Barbada|slang|Algo muy fácil. Típico del sur.|A prova foi uma barbada.|El examen fue una papa.|Una papa
Que massa!|slang|¡Qué genial!|Vai ter show amanhã? Que massa!|¿Hay show mañana? ¡Qué copado!|¡Qué copado!
Engolir sapo|modismo|Aguantarse algo sin protestar.|Tive que engolir sapo do chefe.|Tuve que bancarme al jefe sin decir nada.|Tragarse el sapo
Pisar na bola|modismo|Mandarse una macana.|Desculpa, pisei na bola.|Perdón, me mandé una macana.|Mandarse una macana
Mão de vaca|modismo|Tacaño.|Ele é muito mão de vaca, nunca paga nada.|Es re rata, nunca paga nada.|Rata
Tirar uma soneca|coloquial|Dormir una siesta corta.|Depois do almoço vou tirar uma soneca.|Después de almorzar me tiro una siesta.|Tirarse una siesta
Deu ruim|slang|Salió mal.|Esqueci a chave em casa, deu ruim.|Me olvidé la llave en casa, se pudrió todo.|Se pudrió
Falou!|coloquial|¡Listo, chau!|Falou, até amanhã!|¡Listo, hasta mañana!|¡Listo, chau!
Tá ligado?|slang|¿Entendés? / ¿Viste?|Ele é gente boa, tá ligado?|Es buena gente, ¿viste?|¿Viste?
Bom proveito!|coloquial|¡Buen provecho!|Bom proveito, pessoal!|¡Buen provecho, gente!|¡Buen provecho!
Tchê|slang|«Che»: vocativo típico de Rio Grande do Sul.|Bah, tchê, que calor!|¡Uh, che, qué calor!|Che
Capaz!|slang|En el sur: «¡Ni loco!» o «¡Ni ahí!».|— Vai sair com essa chuva? — Capaz!|—¿Vas a salir con esta lluvia? —¡Ni loco!|¡Ni ahí!
Bagual|slang|Muy bueno, buenísimo (Rio Grande do Sul).|O churrasco tava bagual!|¡El asado estaba buenísimo!|Buenísimo
Que saco!|slang|¡Qué embole! (sur de Brasil).|Trabalhar no sábado, que saco!|Laburar el sábado, ¡qué embole!|¡Qué embole!
Sossega!|coloquial|¡Tranqui, calmate!|Sossega, já vai dar certo.|Tranqui, ya va a salir.|¡Tranqui!
Dar certo|coloquial|Salir bien, funcionar.|Deu certo a entrevista?|¿Te fue bien en la entrevista?|Salir bien
Estar duro|coloquial|No tener plata.|Esse mês eu tô duro.|Este mes estoy seco.|Estar seco
Fazer uma vaquinha|modismo|Juntar plata entre varios.|Vamos fazer uma vaquinha pro presente.|Hagamos una vaquita para el regalo.|Hacer una vaquita
Chutar o balde|modismo|Mandar todo al diablo.|Cansei, vou chutar o balde.|Me cansé, mando todo al carajo.|Mandar todo al carajo
Ficar de boa|slang|Estar tranquilo, relajado.|Hoje vou ficar de boa em casa.|Hoy me quedo tranqui en casa.|Estar tranqui
Rolê|slang|Salida, vuelta, plan.|Bora dar um rolê no centro?|¿Vamos a dar una vuelta por el centro?|Una vuelta
Bora!|slang|¡Vamos!|Bora, que o ônibus tá saindo!|¡Vamos, que el bondi está saliendo!|¡Vamos!
Me liga!|coloquial|¡Llamame!|Quando chegar, me liga!|¡Cuando llegues, llamame!|¡Llamame!
Nossa!|coloquial|¡Uau! ¡Uy!|Nossa, que bonito!|¡Uau, qué lindo!|¡Uau!
De boa|slang|Todo bien, sin problema.|— Posso chegar mais tarde? — De boa.|—¿Puedo llegar más tarde? —Todo bien.|Todo bien
Ficar com alguém|flirt|Estar/salir con alguien sin compromiso, besarse.|A gente ficou na festa ontem.|Ayer en la fiesta estuvimos juntos.|Chapar, estar con alguien|En Brasil «ficar» no implica relación formal.
Dar em cima|flirt|Tirarle onda a alguien.|Ele tá dando em cima de você a noite toda.|Te está tirando onda toda la noche.|Tirar onda
Crush|flirt|La persona que te gusta.|Meu crush me mandou mensagem!|¡Me escribió la persona que me gusta!|El que me gusta
Você é muito gata|flirt|Sos re linda (informal).|Você tá muito gata hoje.|Hoy estás re linda.|Estás re linda
Bora sair qualquer dia?|flirt|¿Salimos algún día?|Bora sair qualquer dia desses?|¿Salimos algún día de estos?|¿Salimos un día?
Tô apaixonado|flirt|Estoy enamorado.|Acho que tô apaixonado por ela.|Creo que estoy enamorado de ella.|Estar enamorado
Namorar|flirt|Estar de novios.|A gente namora há dois anos.|Estamos de novios hace dos años.|Estar de novios
Levar um fora|modismo|Que te rechacen.|Chamei ela pra sair e levei um fora.|La invité a salir y me rebotó.|Que te reboten
Saudade de você|flirt|Te extraño.|Tô morrendo de saudade de você.|Te extraño un montón.|Te extraño
Mozão|flirt|Amor (muy cariñoso, informal).|Mozão, vamos jantar fora hoje?|Amor, ¿salimos a cenar hoy?|Gordi
Tudo bem?|coloquial|¿Todo bien? El saludo de todos los días; se contesta igual.|— Oi, tudo bem? — Tudo, e você?|—Hola, ¿todo bien? —Todo bien, ¿y vos?|¿Todo bien?
E aí?|coloquial|¿Qué tal? / ¿Qué onda?|E aí, cara, quanto tempo!|¡Qué hacés, che, tanto tiempo!|¿Qué onda?
Legal|coloquial|Bueno, lindo, copado; sirve para casi todo.|O filme foi muito legal.|La película estuvo muy buena.|Copado
Pois é|coloquial|Y sí… Da la razón, a veces con resignación.|— Tá tudo caro. — Pois é.|—Está todo caro. —Y sí.|Y sí
Sei lá|coloquial|Qué sé yo.|Sei lá, acho que ele não vem.|Qué sé yo, creo que no viene.|Qué sé yo
Imagina!|coloquial|¡De nada! / ¡No es nada!|— Obrigada pela carona. — Imagina!|—Gracias por llevarme. —¡No es nada!|¡No es nada!
Fica à vontade|coloquial|Sentite como en tu casa.|Entra, fica à vontade.|Pasá, sentite como en tu casa.|Sentite cómodo
Com certeza|coloquial|Seguro, por supuesto.|— Você vem amanhã? — Com certeza!|—¿Venís mañana? —¡Seguro!|Seguro
Deixa pra lá|coloquial|Dejalo, no importa.|Não entendeu? Deixa pra lá.|¿No entendiste? Dejalo.|Dejalo ahí
Tô brincando|coloquial|Es broma, te estoy cargando.|Calma, tô brincando!|¡Tranqui, es broma!|Te estoy cargando
Que saudade!|coloquial|¡Cómo extraño eso! / ¡Cuánto te extrañé!|Que saudade da comida da minha mãe!|¡Cómo extraño la comida de mi mamá!|¡Cómo lo extraño!
Mandar bem|slang|Hacerlo muy bien, lucirse.|Você mandou bem na apresentação.|Te luciste en la presentación.|Romperla
Tá bom|coloquial|Está bien, dale.|Tá bom, a gente se vê às oito.|Dale, nos vemos a las ocho.|Dale
Nem a pau|slang|De ninguna manera.|Nem a pau que eu vou trabalhar no domingo.|Ni loco trabajo el domingo.|Ni en pedo|Muy informal.
Estar com a pulga atrás da orelha|modismo|Estar desconfiado.|Fiquei com a pulga atrás da orelha com essa história.|Esa historia me dejó desconfiando.|Tener la mosca detrás de la oreja
Quebrar um galho|modismo|Sacar de un apuro, hacer un favor.|Você pode me quebrar um galho?|¿Me hacés una gauchada?|Hacer una gauchada
Encher o saco|slang|Molestar, hinchar.|Para de encher o saco!|¡Dejá de hinchar!|Hinchar|Algo vulgar.
Ficar de cara|slang|Quedarse helado, muy sorprendido.|Fiquei de cara com o preço.|Me quedé helado con el precio.|Quedarse helado|Se oye mucho en el sur.
Dar uma mãozinha|coloquial|Dar una mano.|Me dá uma mãozinha com as malas?|¿Me das una mano con las valijas?|Dar una mano
Estar a fim|coloquial|Tener ganas de algo.|Tô a fim de comer pizza.|Tengo ganas de comer pizza.|Tener ganas|«Estar a fim de alguém» es que esa persona te gusta.
Custar os olhos da cara|modismo|Costar carísimo.|Esse celular custou os olhos da cara.|Ese celular costó un ojo de la cara.|Costar un ojo de la cara
Matar a saudade|modismo|Volver a ver o a hacer algo que extrañabas.|Vim matar a saudade de vocês.|Vine porque los extrañaba y quería verlos.|Sacarse las ganas de ver a alguien
Dar um tempo|coloquial|Tomarse un tiempo, hacer una pausa.|Vou dar um tempo do trabalho.|Me voy a tomar un tiempo del trabajo.|Tomarse un tiempo
Piá|slang|Chico, pibe.|Esse piá é muito esperto.|Ese pibe es muy vivo.|Pibe|Típico de Paraná y del sur; para una chica, «guria».
Guria|slang|Chica, piba.|A guria chegou cedo.|La piba llegó temprano.|Piba|Del sur de Brasil.
Vina|slang|Salchicha.|Um cachorro-quente com duas vinas, por favor.|Un pancho con dos salchichas, por favor.|Salchicha|Solo en Curitiba y alrededores; en el resto de Brasil, «salsicha».
Dar uma volta|coloquial|Salir a pasear un rato.|Vamos dar uma volta no parque?|¿Damos una vuelta por el parque?|Dar una vuelta
Ficar de olho|coloquial|Vigilar, estar atento.|Fica de olho na minha mochila?|¿Me mirás la mochila?|Echar un ojo
Tá na hora|coloquial|Ya es hora.|Tá na hora de ir embora.|Ya es hora de irse.|Ya es hora
Beijo!|coloquial|¡Beso! Despedida corriente entre amigos, también por mensaje.|Te ligo amanhã. Beijo!|Te llamo mañana. ¡Beso!|¡Beso!
Quem não chora não mama|refrán|Si no pedís, no te dan.|Pede o desconto: quem não chora não mama.|Pedí el descuento: el que no llora no mama.|El que no llora no mama
Devagar se vai ao longe|refrán|Con paciencia se llega lejos.|Estuda um pouco por dia: devagar se vai ao longe.|Estudiá un poco por día: despacio se llega lejos.|Despacio se llega lejos
Água mole em pedra dura, tanto bate até que fura|refrán|La constancia termina ganando.|Continua tentando: água mole em pedra dura, tanto bate até que fura.|Seguí intentando: la constancia termina ganando.|La gota horada la piedra
Cada macaco no seu galho|refrán|Cada uno en lo suyo.|Não se meta: cada macaco no seu galho.|No te metas: cada uno en lo suyo.|Zapatero, a tus zapatos
Você tem namorada?|flirt|¿Tenés novia?|Posso perguntar uma coisa? Você tem namorada?|¿Te puedo preguntar algo? ¿Tenés novia?|¿Tenés novia?|Para preguntar por un novio: «namorado».
Posso te pagar uma bebida?|flirt|¿Te puedo invitar un trago?|Oi! Posso te pagar uma bebida?|¡Hola! ¿Te invito un trago?|¿Te invito un trago?
Me passa seu número?|flirt|¿Me pasás tu número?|Gostei de conversar com você. Me passa seu número?|Me gustó charlar con vos. ¿Me pasás tu número?|¿Me pasás tu número?
Você é um gato|flirt|Sos muy lindo (dicho a un hombre).|Nossa, você é um gato!|¡Uh, sos re lindo!|Sos un bombón
Tô a fim de você|flirt|Me gustás.|Vou ser sincero: tô a fim de você.|Te voy a ser sincero: me gustás.|Me gustás
Quer namorar comigo?|flirt|¿Querés ser mi novia (o novio)?|Faz tempo que eu quero te perguntar: quer namorar comigo?|Hace rato que te quiero preguntar: ¿querés ser mi novia?|¿Querés ser mi novia?
Ficante|flirt|Persona con la que salís sin compromiso.|Ele não é meu namorado, é só um ficante.|No es mi novio, es alguien con quien salgo.|Alguien con quien salís
Dar bola|flirt|Mostrar interés por quien te busca.|Ela não me deu bola.|No me dio bola.|Dar bola
Cadê?|coloquial|¿Dónde está?|Cadê minha chave?|¿Dónde está mi llave?|¿Dónde está?
Tô morto|coloquial|Estoy muerto de cansancio.|Trabalhei doze horas, tô morto.|Laburé doce horas, estoy muerto.|Estoy fusilado
Tanto faz|coloquial|Da igual.|Cinema ou praia? Tanto faz.|¿Cine o playa? Me da igual.|Me da lo mismo
Que pena!|coloquial|¡Qué lástima!|Você não pode vir? Que pena!|¿No podés venir? ¡Qué lástima!|¡Qué lástima!
Tá tranquilo|coloquial|Está todo bien, sin problema.|Pode chegar mais tarde, tá tranquilo.|Podés llegar más tarde, está todo bien.|Todo tranqui
Demorou!|slang|¡De una! (para aceptar un plan).|— Vamos pra praia amanhã? — Demorou!|—¿Vamos a la playa mañana? —¡De una!|¡De una!
Mó|slang|Re, muy (de «maior»). Muy de São Paulo y Río.|Tava mó calor ontem.|Ayer hacía re calor.|Re
Top|slang|Genial.|O show foi top!|¡El show estuvo genial!|Un golazo
Zoar|slang|Cargar a alguien, joder en broma.|Para de me zoar!|¡Dejá de cargarme!|Cargar
Mano|slang|Che, hermano (muy paulista).|Mano, você viu o jogo?|Che, ¿viste el partido?|Che, loco
Parça|slang|Amigo de fierro (de «parceiro»).|Ele é meu parça desde a escola.|Es mi amigo de fierro desde el colegio.|Amigo de fierro
Treta|slang|Bardo, pelea, quilombo.|Rolou uma treta no grupo da família.|Se armó bardo en el grupo de la familia.|Bardo
Rachar a conta|coloquial|Dividir la cuenta.|Vamos rachar a conta?|¿Dividimos la cuenta?|Dividir la cuenta
Ficar puto|slang|Calentarse, enojarse mucho. Vulgar.|Ele ficou puto com o atraso.|Se calentó mal con el retraso.|Calentarse|Vulgar: evitalo en contextos formales.
Vacilar|slang|Mandarse una macana, descuidarse.|Vacilei e esqueci seu aniversário.|Me mandé una macana y me olvidé de tu cumple.|Mandarse una cagada
Sextou!|slang|¡Llegó el viernes! (de «sexta-feira»).|Sextou! Bora tomar uma?|¡Llegó el viernes! ¿Vamos a tomar algo?|¡Viernes, por fin!
Tomar uma|coloquial|Tomar algo (casi siempre una cerveza).|Depois do trabalho vamos tomar uma?|¿Después del laburo vamos a tomar una birra?|Tomar una birra
Fazer corpo mole|modismo|Hacerse el vago, no esforzarse.|Para de fazer corpo mole e me ajuda!|¡Dejá de hacerte el vago y ayudame!|Hacerse el sota
Estar na mesma|modismo|Seguir igual.|Faz um ano e ele tá na mesma.|Pasó un año y sigue igual.|Seguir en la misma
Ir com a cara|modismo|Caerte bien alguien.|Não fui com a cara dele.|No me cayó bien.|Caerte bien
Dar uma de…|modismo|Hacerse el…|Ele deu uma de esperto.|Se hizo el vivo.|Hacerse el…
Entrar pelo cano|modismo|Salir mal parado.|Confiei nele e entrei pelo cano.|Le confié y me salió el tiro por la culata.|Salir el tiro por la culata
Fazer uma tempestade em copo d'água|modismo|Hacer un drama por nada.|Não faz tempestade em copo d'água, é só um arranhão.|No hagas un drama, es solo un rayón.|Ahogarse en un vaso de agua
Pagar o pato|modismo|Pagar los platos rotos.|Eles brigaram e eu paguei o pato.|Ellos se pelearon y yo pagué los platos rotos.|Pagar los platos rotos
Abrir o jogo|modismo|Decir la verdad, blanquear.|Vou abrir o jogo com você.|Te voy a blanquear algo.|Blanquear
Ter um parafuso a menos|modismo|Estar medio loco.|Esse cara tem um parafuso a menos.|A ese le falta un tornillo.|Faltarle un tornillo
Chover no molhado|modismo|Decir algo obvio.|Falar que o trânsito é ruim é chover no molhado.|Decir que el tránsito es malo es llover sobre mojado.|Descubrir la pólvora
Puxar o saco|modismo|Chuparle las medias a alguien.|Ele vive puxando o saco do chefe.|Vive chupándole las medias al jefe.|Chupar las medias
Enfiar o pé na jaca|modismo|Pasarse de rosca (comer, tomar, gastar).|No Carnaval eu enfiei o pé na jaca.|En Carnaval me pasé de rosca.|Pasarse de rosca
Acordar com o pé esquerdo|modismo|Levantarse con el pie izquierdo.|Hoje acordei com o pé esquerdo.|Hoy me levanté con el pie izquierdo.|Levantarse con el pie izquierdo
Dor de cotovelo|modismo|Celos, despecho.|Isso é dor de cotovelo porque ela tá namorando.|Eso es puro despecho porque ella está de novia.|Estar ardido
Fazer as pazes|coloquial|Reconciliarse, amigarse.|Já fizemos as pazes.|Ya nos amigamos.|Amigarse
Que isso!|coloquial|¡Por favor, no es nada! / ¡Qué decís!|— Obrigado pela ajuda! — Que isso!|—¡Gracias por la ayuda! —¡Por favor!|¡No es nada!
Com licença|coloquial|Permiso / Disculpá.|Com licença, posso passar?|Permiso, ¿puedo pasar?|Permiso
Tá de brincadeira!|coloquial|¡Me estás jodiendo!|Acabou a luz de novo? Tá de brincadeira!|¿Se cortó la luz otra vez? ¡Me estás jodiendo!|¡Me estás cargando!
Fico feliz|coloquial|Me alegro.|Fico feliz que você veio!|¡Me alegro de que hayas venido!|Me alegro
A gente se vê|coloquial|Nos vemos.|Tchau, a gente se vê amanhã!|¡Chau, nos vemos mañana!|Nos vemos
Vai dar tudo certo|coloquial|Va a salir todo bien.|Calma, vai dar tudo certo.|Tranqui, va a salir todo bien.|Va a salir todo bien
Pode crer!|slang|¡Totalmente! ¡Ni que lo digas!|— Esse lugar é lindo. — Pode crer!|—Este lugar es hermoso. —¡Totalmente!|¡Posta!
Tô de boa|slang|Estoy tranqui, no necesito nada.|— Quer mais? — Não, tô de boa.|—¿Querés más? —No, estoy bien.|Estoy bien
Me dá um desconto?|coloquial|¿Me hacés un descuento? Clave en ferias y playas.|Levo três, me dá um desconto?|Me llevo tres, ¿me hacés un descuento?|¿Me hacés precio?
Saideira|coloquial|La última (bebida antes de irse).|Bora pedir a saideira?|¿Pedimos la última?|La del estribo
Quem tem boca vai a Roma|refrán|Preguntando se llega a Roma.|Não sabe o caminho? Quem tem boca vai a Roma.|¿No sabés el camino? Preguntando se llega a Roma.|Preguntando se llega a Roma
Em boca fechada não entra mosquito|refrán|En boca cerrada no entran moscas.|Melhor não comentar: em boca fechada não entra mosquito.|Mejor no comentar: en boca cerrada no entran moscas.|En boca cerrada no entran moscas
De grão em grão a galinha enche o papo|refrán|De a poco se llega.|Guarde um pouco por mês: de grão em grão a galinha enche o papo.|Guardá un poco por mes: de a poco se llena la alcancía.|Paso a paso se llega lejos
Você não sai da minha cabeça|flirt|No te puedo sacar de la cabeza.|Desde a festa você não sai da minha cabeça.|Desde la fiesta no te saco de la cabeza.|No te saco de la cabeza
Te amo|flirt|Te amo. En Brasil se dice bastante, también en familia.|Boa noite, te amo.|Buenas noches, te amo.|Te amo
Gamado|flirt|Enamoradísimo, metejoneado.|Ele tá gamado na vizinha.|Está re metejoneado con la vecina.|Metejoneado
Chegar em alguém|flirt|Encarar a alguien para levantar.|Vou chegar nela antes que acabe a festa.|La voy a encarar antes de que termine la fiesta.|Encarar
Tirar onda|slang|Fanfarronear, hacerse el canchero.|Ele chegou de carro novo tirando onda.|Llegó con el auto nuevo haciéndose el canchero.|Hacerse el canchero`,
  en: `
It's a piece of cake|modismo|Es facilísimo.|Don't worry, the test is a piece of cake.|No te preocupes, el examen es una papa.|Es una papa
Break a leg!|modismo|¡Suerte! Sobre todo antes de actuar o presentar algo.|Break a leg tonight!|¡Mucha suerte esta noche!|¡Mucha suerte!
I'm down|slang|Me sumo, me pinta.|Pizza tonight? I'm down.|¿Pizza esta noche? Me prendo.|Me prendo
No worries|coloquial|No hay problema.|— Sorry I'm late. — No worries.|—Perdón por llegar tarde. —Todo bien.|Todo bien
Let's call it a day|modismo|Dejemos acá por hoy.|Let's call it a day and finish tomorrow.|Dejemos acá por hoy y terminamos mañana.|Por hoy ya fue
Spill the tea|slang|Contá el chisme.|Come on, spill the tea!|¡Dale, largá el chisme!|Largá el chisme
It costs an arm and a leg|modismo|Cuesta carísimo.|That flat costs an arm and a leg.|Ese depto sale un ojo de la cara.|Salir un ojo de la cara
To hang out|coloquial|Juntarse, pasar el rato.|We hung out at the park all afternoon.|Estuvimos en el parque toda la tarde.|Juntarse
My bad|slang|Culpa mía.|Oops, my bad!|¡Uy, culpa mía!|¡Mala mía!
Under the weather|modismo|Medio enfermo.|I'm feeling a bit under the weather.|Estoy medio tocado.|Estar medio tocado
To hit the sack|modismo|Irse a dormir.|I'm exhausted, I'm going to hit the sack.|Estoy muerto, me voy a dormir.|Ir a apolillar
To ghost someone|slang|Desaparecer sin dar explicaciones.|He ghosted me after the second date.|Después de la segunda cita desapareció.|Clavar el visto
Once in a blue moon|modismo|Muy de vez en cuando.|I eat fast food once in a blue moon.|Como comida rápida cada muerte de obispo.|Cada muerte de obispo
To be on the same page|modismo|Estar de acuerdo, alineados.|Let's make sure we're on the same page.|Asegurémonos de que estamos en la misma.|Estar en la misma
Cheers!|coloquial|¡Salud! En el Reino Unido, también «gracias».|Cheers, mate!|¡Gracias, amigo!|¡Gracias!
To be broke|coloquial|No tener plata.|I can't go out, I'm broke.|No puedo salir, estoy seco.|Estar seco
Long story short|coloquial|En resumen.|Long story short, we missed the flight.|Resumiendo, perdimos el vuelo.|Resumiendo
To pull someone's leg|modismo|Tomar el pelo.|Relax, I'm just pulling your leg.|Tranqui, te estoy cargando.|Cargar a alguien
To be a pain in the neck|modismo|Ser un plomo.|This printer is a pain in the neck.|Esta impresora es un plomo.|Ser un plomo
Get the ball rolling|modismo|Arrancar con algo.|Let's get the ball rolling on the project.|Arranquemos con el proyecto.|Poner primera
No way!|coloquial|¡No puede ser! / ¡Ni loco!|— She got the job. — No way!|—Consiguió el laburo. —¡No te puedo creer!|¡No te puedo creer!
To chill|slang|Relajarse.|We just chilled at home all weekend.|Estuvimos tranqui en casa todo el finde.|Estar tranqui
Lowkey|slang|Medio en secreto, un poco.|I'm lowkey excited about the trip.|Medio que estoy entusiasmado con el viaje.|Medio que
Better late than never|refrán|Más vale tarde que nunca.|You finally called! Better late than never.|¡Por fin llamaste! Más vale tarde que nunca.|Más vale tarde que nunca
It's not my cup of tea|modismo|No es lo mío.|Jazz is not really my cup of tea.|El jazz no es lo mío.|No es lo mío
To have a crush on someone|flirt|Estar enganchado con alguien.|I think I have a crush on my neighbour.|Creo que estoy enganchado con mi vecino.|Estar enganchado
Are you free this weekend?|flirt|¿Estás libre este finde? (para invitar).|Hey, are you free this weekend?|Che, ¿estás libre este finde?|¿Tenés planes el finde?
To ask someone out|flirt|Invitar a salir a alguien.|He finally asked her out!|¡Por fin la invitó a salir!|Invitar a salir
To hit on someone|flirt|Tirarle onda a alguien.|Was that guy hitting on you?|¿Ese chabón te estaba tirando onda?|Tirar onda
To be into someone|flirt|Gustarte alguien.|I'm really into you.|Me gustás mucho.|Gustarte alguien
To slide into someone's DMs|slang|Escribirle a alguien por privado para levantar.|He slid into my DMs last night.|Anoche me escribió por privado.|Escribir por privado
To get stood up|modismo|Que te dejen plantado.|I got stood up on our first date.|Me dejaron plantado en la primera cita.|Que te dejen plantado
Butterflies in my stomach|flirt|Mariposas en la panza.|I get butterflies in my stomach when I see her.|Siento mariposas en la panza cuando la veo.|Mariposas en la panza
What's up?|coloquial|¿Qué onda? / ¿Qué tal?|Hey man, what's up?|Che, ¿qué onda?|¿Qué onda?
How's it going?|coloquial|¿Cómo va?|Hi Sarah, how's it going?|Hola Sarah, ¿cómo va?|¿Cómo va?
Catch you later|coloquial|Nos vemos.|I gotta run, catch you later!|Me tengo que ir, ¡nos vemos!|Nos vemos
Take care|coloquial|Cuidate.|Bye, take care!|¡Chau, cuidate!|Cuidate
Sounds good|coloquial|Me parece bien, dale.|— Dinner at eight? — Sounds good.|—¿Cenamos a las ocho? —Dale.|Dale
I'm good, thanks|coloquial|Estoy bien, gracias; también «no, gracias» al rechazar algo.|— Want another beer? — I'm good, thanks.|—¿Querés otra cerveza? —No, estoy bien, gracias.|Estoy bien
Fair enough|coloquial|Es razonable, tenés razón.|— I can't come, I'm working. — Fair enough.|—No puedo ir, estoy laburando. —Bueno, entiendo.|Tiene lógica
Whatever|coloquial|Lo que sea, me da igual (a veces con fastidio).|Whatever, do what you want.|Como quieras, hacé lo que quieras.|Lo que sea
I'm starving|coloquial|Me muero de hambre.|Let's eat, I'm starving!|¡Comamos, me muero de hambre!|Estoy muerto de hambre
I'm beat|coloquial|Estoy muerto de cansancio.|I worked all day, I'm beat.|Laburé todo el día, estoy muerto.|Estoy fusilado
Hang on|coloquial|Esperá un segundo.|Hang on, let me grab my keys.|Esperá, agarro las llaves.|Bancá un toque
It's up to you|coloquial|Vos decidís.|Pizza or sushi? It's up to you.|¿Pizza o sushi? Vos decidís.|Como quieras
I'm on my way|coloquial|Estoy en camino.|Sorry, I'm on my way!|¡Perdón, ya estoy yendo!|Ya salgo
Never mind|coloquial|No importa, olvidate.|Never mind, I found it.|No importa, ya lo encontré.|Olvidate
Make yourself at home|coloquial|Ponete cómodo.|Come in, make yourself at home.|Pasá, ponete cómodo.|Estás en tu casa
Can I get the check?|coloquial|¿Me traés la cuenta? En el Reino Unido: «the bill».|Excuse me, can I get the check?|Disculpe, ¿me trae la cuenta?|¿Me traés la cuenta?
For here or to go?|coloquial|¿Para comer acá o para llevar?|— A latte, please. — For here or to go?|—Un latte, por favor. —¿Para tomar acá o para llevar?|¿Para acá o para llevar?
Keep the change|coloquial|Quedate con el cambio.|Here's twenty, keep the change.|Acá tenés veinte, quedate con el vuelto.|Quedate con el vuelto
I'm just looking|coloquial|Solo estoy mirando (en un negocio).|— Can I help you? — I'm just looking, thanks.|—¿Te ayudo? —Solo miro, gracias.|Estoy mirando nomás
That's a rip-off!|coloquial|¡Es un robo!|Ten dollars for a coffee? That's a rip-off!|¿Diez dólares un café? ¡Es un afano!|¡Es un afano!
Awesome!|coloquial|¡Genial!|You got tickets? Awesome!|¿Conseguiste entradas? ¡Genial!|¡Bárbaro!
I'm so done|slang|No doy más, estoy harto.|Three exams this week, I'm so done.|Tres exámenes esta semana, no doy más.|Estoy podrido
No cap|slang|En serio, sin mentir.|That was the best burger ever, no cap.|Fue la mejor hamburguesa de mi vida, posta.|Posta
It slaps|slang|Está buenísimo (música o comida).|This song slaps!|¡Este tema está tremendo!|Está tremendo
Vibe|slang|Onda, ambiente.|This place has a great vibe.|Este lugar tiene muy buena onda.|Onda
Sus|slang|Sospechoso, raro.|He's acting kind of sus.|Está medio raro.|Medio turbio
FOMO|slang|Miedo a perderse algo (fear of missing out).|I'm going because of FOMO.|Voy porque no me quiero perder nada.|No querer perderse nada
To bail|slang|Cancelar a último momento, borrarse.|Sorry, I have to bail tonight.|Perdón, me tengo que borrar esta noche.|Borrarse
Salty|slang|Picado, resentido.|He's still salty about losing.|Sigue picado por haber perdido.|Estar picado
Legit|slang|De verdad, posta; también «muy bueno».|This taco place is legit.|Este lugar de tacos es posta bueno.|Posta
Busted|slang|Atrapado, descubierto.|Busted! I saw you eating my fries.|¡Te agarré! Te vi comiendo mis papas.|¡Te agarré!
To flex|slang|Fanfarronear, mostrar.|He's always flexing his new car.|Siempre está mostrando el auto nuevo.|Hacerse el canchero
Dude|slang|Che, loco, amigo.|Dude, that was crazy!|Che, ¡eso fue una locura!|Che, boludo
To binge-watch|slang|Ver muchos capítulos de corrido.|We binge-watched the whole season.|Nos vimos la temporada entera de un saque.|Maratonear
To be a couch potato|modismo|Ser un vago que vive tirado en el sillón.|On Sundays I'm a total couch potato.|Los domingos soy un vago total.|Estar tirado
Spill the beans|modismo|Contar un secreto.|Come on, spill the beans!|¡Dale, contá!|Largar el rollo
To cost peanuts|modismo|Costar dos pesos.|The bus here costs peanuts.|Acá el colectivo sale dos pesos.|Salir dos mangos
To be over the moon|modismo|Estar feliz de la vida.|She was over the moon about the news.|Estaba chocha con la noticia.|Estar chocho
To beat around the bush|modismo|Andar con vueltas.|Stop beating around the bush and tell me.|Dejá de dar vueltas y decime.|Andar con vueltas
To call it a night|modismo|Dar por terminada la noche.|It's late, let's call it a night.|Es tarde, cortemos acá por hoy.|Cortarla por hoy
To cut corners|modismo|Hacer algo a las apuradas para ahorrar.|They cut corners on the renovation.|Hicieron la reforma de cualquier manera.|Atar con alambre
To hit the road|modismo|Salir, ponerse en marcha.|It's getting late, let's hit the road.|Se hace tarde, arranquemos.|Arrancar
To feel blue|modismo|Estar bajón.|I'm feeling a bit blue today.|Hoy estoy medio bajón.|Estar bajón
To sleep on it|modismo|Pensarlo con la almohada.|I'll sleep on it and tell you tomorrow.|Lo consulto con la almohada y mañana te digo.|Consultarlo con la almohada
To be in hot water|modismo|Estar en problemas.|He's in hot water with his boss.|Está en problemas con el jefe.|Estar en el horno
To let the cat out of the bag|modismo|Contar un secreto sin querer.|Who let the cat out of the bag about the party?|¿Quién mandó al frente lo de la fiesta?|Mandar al frente
To kill two birds with one stone|modismo|Matar dos pájaros de un tiro.|I'll go to the bank and kill two birds with one stone.|Voy al banco y mato dos pájaros de un tiro.|Matar dos pájaros de un tiro
The ball is in your court|modismo|Ahora te toca a vos decidir.|I made my offer, the ball is in your court.|Hice mi oferta, ahora decidís vos.|La pelota está en tu cancha
To bite off more than you can chew|modismo|Abarcar más de lo que podés.|I bit off more than I could chew with three jobs.|Con tres laburos abarqué más de lo que podía.|Quien mucho abarca poco aprieta
To break the ice|modismo|Romper el hielo.|He told a joke to break the ice.|Contó un chiste para romper el hielo.|Romper el hielo
To go Dutch|modismo|Pagar cada uno lo suyo.|Let's go Dutch on dinner.|Paguemos cada uno lo suyo.|Pagar a la romana
To jump on the bandwagon|modismo|Subirse a la moda.|Everyone's jumping on the bandwagon.|Todos se están subiendo a la ola.|Subirse a la ola
To keep an eye on|modismo|Echarle un ojo a algo.|Can you keep an eye on my bag?|¿Me mirás la mochila?|Echar un ojo
To have a blast|modismo|Pasarla bárbaro.|We had a blast at the wedding.|La pasamos bárbaro en el casamiento.|Pasarla bomba
Actions speak louder than words|refrán|Los hechos valen más que las palabras.|Stop promising: actions speak louder than words.|Dejá de prometer: hechos, no palabras.|Hechos, no palabras
Don't judge a book by its cover|refrán|Las apariencias engañan.|The place looks bad, but don't judge a book by its cover.|El lugar no parece gran cosa, pero las apariencias engañan.|Las apariencias engañan
When in Rome, do as the Romans do|refrán|Donde fueres, haz lo que vieres.|They eat dinner at ten here: when in Rome…|Acá cenan a las diez: donde fueres…|Donde fueres, haz lo que vieres
The early bird catches the worm|refrán|Al que madruga, Dios lo ayuda.|Get there at seven: the early bird catches the worm.|Llegá a las siete: al que madruga Dios lo ayuda.|Al que madruga, Dios lo ayuda
Practice makes perfect|refrán|La práctica hace al maestro.|Keep speaking English, practice makes perfect.|Seguí hablando inglés, la práctica hace al maestro.|La práctica hace al maestro
There's no place like home|refrán|Como en casa, en ningún lado.|After three months traveling: there's no place like home.|Después de tres meses de viaje: como en casa, en ningún lado.|Como en casa, en ningún lado
You're cute|flirt|Sos lindo/linda (con onda).|You know you're cute, right?|Sabés que sos re lindo, ¿no?|Sos re lindo
Can I buy you a drink?|flirt|¿Te invito un trago?|Hi, can I buy you a drink?|Hola, ¿te invito un trago?|¿Te invito algo?
To have chemistry|flirt|Tener química.|We have great chemistry.|Tenemos mucha química.|Tener química
To fall for someone|flirt|Enamorarse de alguien.|I think I'm falling for you.|Creo que me estoy enamorando de vos.|Enamorarse
I can't stop thinking about you|flirt|No puedo dejar de pensar en vos.|Since our date, I can't stop thinking about you.|Desde la cita no puedo dejar de pensar en vos.|No te saco de la cabeza
To make a move|flirt|Lanzarse, dar el paso.|He was too shy to make a move.|Era muy tímido para encarar.|Encarar
Situationship|flirt|Algo que no es relación pero tampoco nada.|We're not dating, it's more of a situationship.|No somos novios, es más bien un «algo».|Estar en algo
To text someone back|flirt|Contestarle el mensaje a alguien.|She still hasn't texted me back.|Todavía no me contestó.|Contestar el mensaje
To break up|coloquial|Cortar una relación.|They broke up last month.|Cortaron el mes pasado.|Cortar
Bless you!|coloquial|¡Salud! (cuando alguien estornuda).|— Achoo! — Bless you!|—¡Achís! —¡Salud!|¡Salud!`,
  fr: `
Ça marche !|coloquial|¡Dale! / De acuerdo.|— On se voit à huit heures ? — Ça marche !|—¿Nos vemos a las ocho? —¡Dale!|¡Dale!
Ça roule ?|coloquial|¿Todo bien? / ¿Cómo va?|Salut Paul, ça roule ?|Hola Paul, ¿todo bien?|¿Todo tranqui?
Ça va, et toi ?|coloquial|Bien, ¿y vos? La respuesta más común a «Ça va ?».|— Ça va ? — Ça va, et toi ?|—¿Todo bien? —Bien, ¿y vos?|Bien, ¿y vos?
Pas de souci|coloquial|No hay problema.|— Tu peux m'aider ? — Pas de souci !|—¿Me podés ayudar? —¡No hay drama!|No hay drama
Pas de problème|coloquial|No hay problema.|Tu arrives en retard ? Pas de problème.|¿Llegás tarde? No hay problema.|No pasa nada
C'est pas grave|coloquial|No pasa nada, no es grave.|Tu as cassé le verre ? C'est pas grave.|¿Rompiste el vaso? No pasa nada.|No pasa nada
Bof|coloquial|Más o menos, sin entusiasmo.|— Le film était bien ? — Bof.|—¿Estuvo buena la peli? —Ni fu ni fa.|Ni fu ni fa
Bah oui !|coloquial|¡Y sí! / ¡Obvio!|— Tu viens ce soir ? — Bah oui !|—¿Venís esta noche? —¡Y sí!|¡Obvio!
Du coup|coloquial|Entonces, así que (muletilla).|Il pleuvait, du coup on est restés à la maison.|Llovía, así que nos quedamos en casa.|Así que
En fait|coloquial|En realidad (muletilla muy usada).|En fait, je ne suis pas d'accord.|En realidad, no estoy de acuerdo.|En realidad
Genre|coloquial|Tipo, como (muletilla).|Il était genre super énervé.|Estaba tipo re enojado.|Tipo
Grave|slang|Totalmente, re (para dar fuerza).|— Tu as aimé ? — Grave !|—¿Te gustó? —¡Re!|¡Re!
Trop bien !|coloquial|¡Buenísimo!|On part en vacances demain, trop bien !|Mañana nos vamos de vacaciones, ¡buenísimo!|¡Buenísimo!
Carrément !|coloquial|¡Totalmente! / ¡Obvio que sí!|— On va à la plage ? — Carrément !|—¿Vamos a la playa? —¡De una!|¡De una!
N'importe quoi !|coloquial|¡Cualquiera! / ¡Qué disparate!|Il dit que la Terre est plate ? N'importe quoi !|¿Dice que la Tierra es plana? ¡Cualquiera!|¡Cualquiera!
J'en ai marre|coloquial|Estoy harto.|J'en ai marre de ce bruit !|¡Estoy harto de este ruido!|Estoy podrido
Ça me saoule|slang|Me cansa, me harta.|Ces réunions, ça me saoule.|Estas reuniones me tienen harto.|Me tiene re podrido
C'est nul|coloquial|Es malísimo, no sirve.|Ce jeu est nul.|Este juego es malísimo.|Es un desastre
C'est top !|coloquial|¡Es genial!|Ton idée, c'est top !|Tu idea es genial.|¡Es lo más!
C'est ouf !|slang|¡Es una locura! «Ouf» es «fou» al revés (verlan).|Ce concert était ouf !|¡El recital fue una locura!|¡Una locura!
Chelou|slang|Raro, sospechoso. Verlan de «louche».|Il est un peu chelou, ce type.|Ese tipo es medio raro.|Medio turbio
Relou|slang|Pesado, molesto. Verlan de «lourd».|Arrête, tu es relou !|¡Pará, sos un pesado!|Sos un plomo
Kiffer|slang|Gustar mucho, disfrutar.|Je kiffe trop cette chanson.|Me re copa este tema.|Me copa
Ça me plaît|coloquial|Me gusta.|Ton nouvel appart, ça me plaît beaucoup.|Tu depto nuevo me gusta mucho.|Me encanta
Mec|slang|Chabón, tipo.|C'est un mec sympa.|Es un chabón buena onda.|Chabón
Meuf|slang|Mina, chica. Verlan de «femme».|Sa meuf est super drôle.|Su novia es re graciosa.|Mina
Pote|slang|Amigo, compañero.|Je sors avec mes potes ce soir.|Esta noche salgo con mis amigos.|Amigo
Bouffer|slang|Comer (informal).|On va bouffer où ?|¿Dónde vamos a morfar?|Morfar
Bosser|slang|Trabajar (informal).|Je bosse jusqu'à vingt heures.|Laburo hasta las ocho de la noche.|Laburar
Le boulot|slang|El trabajo (informal).|Je suis encore au boulot.|Todavía estoy en el laburo.|El laburo
Les fringues|slang|La ropa (informal).|J'ai acheté des fringues en solde.|Me compré ropa en liquidación.|La pilcha
La bagnole|slang|El auto (informal).|Ma bagnole est en panne.|Se me rompió el auto.|La nave
Le fric|slang|La plata.|Je n'ai plus de fric.|No tengo más plata.|La guita
Fauché|slang|Sin un peso.|Je suis fauché jusqu'à la fin du mois.|Estoy seco hasta fin de mes.|Estar seco
Crevé|coloquial|Muerto de cansancio.|Après le match, j'étais crevé.|Después del partido estaba muerto.|Estar fundido
Avoir la flemme|slang|Dar fiaca.|J'ai la flemme de faire la vaisselle.|Me da fiaca lavar los platos.|Tener fiaca
Avoir la pêche|modismo|Estar lleno de energía.|Ce matin, j'ai la pêche !|¡Hoy estoy con todas las pilas!|Estar con todas las pilas
Avoir la frite|modismo|Estar con mucha energía.|Après les vacances, j'ai la frite.|Después de las vacaciones estoy a mil.|Estar a mil
Avoir le cafard|modismo|Estar bajoneado, triste.|Le dimanche soir, j'ai souvent le cafard.|Los domingos a la noche me agarra el bajón.|Estar bajoneado
Avoir un coup de foudre|flirt|Enamorarse a primera vista.|J'ai eu un coup de foudre pour elle.|Me enamoré de ella a primera vista.|Flechazo
Craquer pour quelqu'un|flirt|Derretirse por alguien.|Je craque complètement pour lui.|Me muero por él.|Morir por alguien
Avoir un faible pour quelqu'un|flirt|Tener debilidad por alguien.|Elle a un faible pour les artistes.|Tiene debilidad por los artistas.|Tener debilidad
Draguer|flirt|Levantar, chamuyar a alguien.|Il drague toutes les filles du bureau.|Chamuya a todas las chicas de la oficina.|Chamuyar
Un râteau|flirt|Un rechazo amoroso. «Se prendre un râteau»: que te batean.|Je me suis pris un râteau hier soir.|Anoche me batearon.|Me batearon
Poser un lapin|modismo|Dejar plantado a alguien.|Il m'a posé un lapin samedi.|El sábado me dejó plantado.|Dejar de garpe
Sortir avec quelqu'un|flirt|Salir con alguien, estar de novio.|Tu sors avec Julie depuis quand ?|¿Desde cuándo salís con Julie?|Salir con alguien
Un rencard|flirt|Una cita romántica.|J'ai un rencard ce soir !|¡Esta noche tengo una cita!|Una cita
Tu me manques|flirt|Te extraño. Ojo: literalmente «vos me faltás».|Tu me manques depuis ton départ.|Te extraño desde que te fuiste.|Te extraño
Je pense à toi|flirt|Pienso en vos.|Je pense à toi tout le temps.|Pienso en vos todo el tiempo.|Te tengo en la cabeza
Tu es charmant|flirt|Sos encantador.|Tu es vraiment charmant ce soir.|Esta noche estás encantador.|Sos un divino
Tu as de beaux yeux|flirt|Tenés lindos ojos.|Tu sais que tu as de beaux yeux ?|¿Sabías que tenés lindos ojos?|Qué ojos tenés
On se fait un resto ?|flirt|¿Vamos a comer afuera?|Ça te dit, on se fait un resto samedi ?|¿Te va si vamos a comer afuera el sábado?|¿Salimos a cenar?
Ça te dit ?|coloquial|¿Te copa? / ¿Te va?|Un ciné ce soir, ça te dit ?|¿Un cine esta noche, te va?|¿Te copa?
Être amoureux fou|flirt|Estar locamente enamorado.|Il est amoureux fou de sa voisine.|Está loco por su vecina.|Estar perdido por alguien
Faire les yeux doux|flirt|Mirar con ojitos tiernos.|Elle lui fait les yeux doux depuis le début de la soirée.|Le hace ojitos desde que empezó la fiesta.|Hacer ojitos
Un bisou|flirt|Un besito.|Fais-moi un bisou !|¡Dame un beso!|Un besito
Se faire la bise|coloquial|Saludarse con besos en la mejilla.|En France, on se fait la bise entre amis.|En Francia, los amigos se saludan con un beso.|Saludar con un beso
Mon chéri / ma chérie|flirt|Mi amor, querido/a.|Bonne nuit, mon chéri.|Buenas noches, mi amor.|Mi amor
Mon cœur|flirt|Mi corazón, mi amor.|Tu viens, mon cœur ?|¿Venís, mi amor?|Corazón
Être fleur bleue|flirt|Ser muy romántico, sentimental.|Il est très fleur bleue, il adore les films d'amour.|Es re romántico, ama las pelis de amor.|Ser cursi
Faire du pied|flirt|Tocar el pie de alguien bajo la mesa para coquetear.|Il me faisait du pied pendant le dîner.|Me tocaba el pie bajo la mesa durante la cena.|Hacer piecito
Avoir le béguin|flirt|Gustarle alguien, estar metido.|J'ai le béguin pour mon prof de guitare.|Me gusta mi profe de guitarra.|Estar metido
Coûter les yeux de la tête|modismo|Costar un ojo de la cara.|Cette voiture coûte les yeux de la tête.|Ese auto cuesta un ojo de la cara.|Salir un ojo de la cara
Il pleut des cordes|modismo|Llueve a cántaros.|Prends un parapluie, il pleut des cordes.|Llevá paraguas, llueve a cántaros.|Llueve a baldazos
Un froid de canard|modismo|Un frío tremendo.|Il fait un froid de canard ce matin.|Hace un frío de morirse esta mañana.|Un frío polar
Avoir un chat dans la gorge|modismo|Tener carraspera.|Excusez-moi, j'ai un chat dans la gorge.|Perdón, tengo carraspera.|Tener carraspera
Poser une colle|modismo|Hacer una pregunta muy difícil.|Là, tu me poses une colle !|¡Ahí me mataste!|Me mataste
Les doigts dans le nez|modismo|Con los ojos cerrados, muy fácil.|J'ai réussi l'examen les doigts dans le nez.|Aprobé el examen con los ojos cerrados.|Con una mano atrás
Ce n'est pas la mer à boire|modismo|No es para tanto, no es tan difícil.|Allez, ce n'est pas la mer à boire !|¡Dale, no es para tanto!|No es para tanto
Casser les pieds|modismo|Hinchar, molestar.|Tu me casses les pieds avec tes questions.|Me tenés podrido con tus preguntas.|Hinchar
Mettre les pieds dans le plat|modismo|Meter la pata, decir algo inoportuno.|Il a mis les pieds dans le plat devant tout le monde.|Metió la pata delante de todos.|Meter la pata
Avoir la tête dans les nuages|modismo|Estar en las nubes.|Tu as encore la tête dans les nuages !|¡Otra vez estás en las nubes!|Estar en Babia
Tomber dans les pommes|modismo|Desmayarse.|Avec la chaleur, elle est tombée dans les pommes.|Con el calor, se desmayó.|Desmayarse
Raconter des salades|modismo|Contar mentiras, chamuyar.|Arrête de me raconter des salades.|Dejá de chamuyarme.|Chamuyar
Avoir du pain sur la planche|modismo|Tener mucho trabajo por delante.|Cette semaine, j'ai du pain sur la planche.|Esta semana tengo un montón de laburo.|Tener para rato
Être dans la lune|modismo|Estar distraído, en otra.|Pardon, j'étais dans la lune.|Perdón, estaba en otra.|Estar en otra
Faire la grasse matinée|modismo|Quedarse durmiendo hasta tarde.|Dimanche, je fais la grasse matinée.|El domingo me quedo durmiendo hasta tarde.|Dormir hasta cualquier hora
Prendre un pot|coloquial|Tomar algo, ir por un trago.|On prend un pot après le boulot ?|¿Tomamos algo después del laburo?|Tomar algo
L'apéro|coloquial|El aperitivo antes de cenar, muy social.|Venez à la maison pour l'apéro !|¡Vengan a casa a tomar algo antes de cenar!|La picada
Avoir le moral dans les chaussettes|modismo|Tener el ánimo por el piso.|Depuis la rupture, il a le moral dans les chaussettes.|Desde que cortó, tiene el ánimo por el piso.|Estar por el piso
Se prendre la tête|coloquial|Complicarse, darle mil vueltas a algo.|Ne te prends pas la tête, c'est simple.|No te compliques, es fácil.|Hacerse la cabeza
Prendre la tête|slang|Agobiar, hartar a alguien.|Ce bruit me prend la tête.|Este ruido me quema la cabeza.|Quemar la cabeza
Être au taquet|slang|Estar a full, al máximo.|Toute l'équipe est au taquet avant le match.|Todo el equipo está a full antes del partido.|Estar a full
Être à la bourre|slang|Estar llegando tarde.|Dépêche-toi, on est à la bourre !|¡Apurate, que llegamos tarde!|Estar re tarde
C'est la galère|coloquial|Es un lío, un quilombo.|Trouver un appart à Paris, c'est la galère.|Conseguir depto en París es un quilombo.|Un quilombo
Ça caille !|slang|¡Qué frío!|Ferme la fenêtre, ça caille !|¡Cerrá la ventana, que hace un frío bárbaro!|¡Qué frío!
J'hallucine !|coloquial|¡No lo puedo creer!|Il a encore oublié ? J'hallucine !|¿Se olvidó otra vez? ¡No lo puedo creer!|¡No te puedo creer!
Laisse tomber|coloquial|Dejá, olvidate.|Laisse tomber, ce n'est pas important.|Dejá, no es importante.|Dejá nomás
Tant pis|coloquial|Qué se le va a hacer, mala suerte.|Il n'y a plus de place ? Tant pis.|¿No hay más lugar? Y bueno, qué se le va a hacer.|Y bueno
Tant mieux|coloquial|Mejor así.|Tu as trouvé du travail ? Tant mieux !|¿Conseguiste trabajo? ¡Mejor!|¡Mejor!
Vas-y !|coloquial|¡Dale! / ¡Andá!|Vas-y, tu peux le faire !|¡Dale, vos podés!|¡Dale!
Allez !|coloquial|¡Vamos! / ¡Dale! También para despedirse.|Allez, on y va !|¡Dale, vamos!|¡Vamos!
On y va ?|coloquial|¿Vamos?|Tout le monde est prêt ? On y va ?|¿Están todos listos? ¿Vamos?|¿Arrancamos?
Ça dépend|coloquial|Depende.|— Tu viens demain ? — Ça dépend.|—¿Venís mañana? —Depende.|Depende
Je m'en fiche|coloquial|Me da igual, no me importa.|Qu'il soit en retard, je m'en fiche.|Que llegue tarde me da igual.|Me importa un pepino
Ça m'est égal|coloquial|Me da lo mismo.|Pizza ou pâtes, ça m'est égal.|Pizza o pastas, me da lo mismo.|Me da lo mismo
C'est clair|coloquial|Obvio, claramente.|— Il fait chaud ! — C'est clair.|—¡Qué calor! —Obvio.|Obvio
Sans blague !|coloquial|¡No me digas! / ¡En serio!|Tu pars au Japon ? Sans blague !|¿Te vas a Japón? ¡No me digas!|¡No me digas!
T'inquiète|coloquial|Quedate tranquilo.|T'inquiète, je m'en occupe.|Quedate tranqui, yo me encargo.|Tranqui
Pas mal|coloquial|Bastante bien, nada mal.|Ton dessin est pas mal du tout.|Tu dibujo está nada mal.|Nada mal
Bon appétit !|coloquial|¡Buen provecho!|Le dîner est prêt, bon appétit !|La cena está lista, ¡buen provecho!|¡Buen provecho!
À tes souhaits !|coloquial|¡Salud! (cuando alguien estornuda).|— Atchoum ! — À tes souhaits !|—¡Achís! —¡Salud!|¡Salud!
Santé !|coloquial|¡Salud! (al brindar).|Allez, santé à tous !|¡Dale, salud a todos!|¡Salud!
Bonne continuation|coloquial|Que te siga yendo bien.|Merci pour tout et bonne continuation !|Gracias por todo y que te siga yendo bien.|Éxitos
À plus !|coloquial|¡Nos vemos! (también «À plus tard»).|À plus, les amis !|¡Nos vemos, chicos!|¡Nos vemos!
À tout à l'heure|coloquial|Hasta luego (el mismo día).|Je file, à tout à l'heure !|Me voy, ¡hasta luego!|Hasta ahora
Bonne chance !|coloquial|¡Suerte!|Bonne chance pour ton entretien !|¡Suerte en tu entrevista!|¡Mucha suerte!
Merde !|coloquial|¡Mucha mierda! Se dice para desear suerte a actores y estudiantes.|Tu passes ton examen demain ? Merde !|¿Mañana rendís? ¡Mucha suerte!|¡Mucha mierda!|No se contesta «merci»: trae mala suerte.
Oh là là !|coloquial|¡Uy! / ¡Madre mía! Sorpresa o preocupación.|Oh là là, quel désordre !|¡Uy, qué desorden!|¡Uy, Dios!
Mince !|coloquial|¡Uh! / ¡Pucha! Versión suave de «merde».|Mince, j'ai oublié mes clés !|¡Pucha, me olvidé las llaves!|¡Pucha!
Zut !|coloquial|¡Uf! / ¡Rayos! Muy suave.|Zut, le bus est parti !|¡Uf, se fue el colectivo!|¡Uh, qué macana!
Ça vaut le coup|coloquial|Vale la pena.|Ce musée, ça vaut le coup.|Ese museo vale la pena.|Vale la pena
Il y a du monde|coloquial|Hay mucha gente.|Il y a du monde au marché ce matin.|Hay mucha gente en el mercado esta mañana.|Está lleno
Avoir le seum|slang|Estar re caliente, frustrado.|J'ai le seum, on a perdu en finale.|Estoy re caliente, perdimos la final.|Estar caliente
Wesh|slang|¡Eh! / ¿Qué onda? Saludo de jóvenes.|Wesh, ça va ou quoi ?|Eh, ¿qué onda, todo bien?|¿Qué onda?
Ouf !|coloquial|¡Uf! Alivio.|Ouf, on a eu le train !|¡Uf, llegamos al tren!|¡Uf!
La vache !|coloquial|¡Uau! / ¡Mirá vos! Asombro.|La vache, c'est cher !|¡Uau, qué caro!|¡A la pelota!
C'est le pied !|modismo|¡Es lo más! / ¡Qué placer!|Une semaine à la plage, c'est le pied !|Una semana en la playa, ¡es lo más!|¡Es lo más!
Être aux anges|modismo|Estar feliz de la vida.|Depuis qu'elle a eu son bébé, elle est aux anges.|Desde que tuvo al bebé, está feliz de la vida.|Estar chocho
Avoir le cœur sur la main|modismo|Ser muy generoso.|Ma grand-mère a le cœur sur la main.|Mi abuela es un pan de Dios.|Ser un pan de Dios
Coup de main|coloquial|Una mano, una ayuda.|Tu peux me donner un coup de main ?|¿Me das una mano?|Dar una mano
Être bête comme ses pieds|modismo|Ser muy tonto.|Il est bête comme ses pieds, ce chien.|Ese perro es más tonto que una puerta.|Más tonto que una puerta
Être têtu comme une mule|modismo|Ser terco como una mula.|Mon frère est têtu comme une mule.|Mi hermano es terco como una mula.|Cabeza dura
Revenons à nos moutons|modismo|Volvamos a lo nuestro, al tema.|Bon, revenons à nos moutons.|Bueno, volvamos al tema.|Volviendo a lo nuestro
Il ne faut pas pousser mémé dans les orties|modismo|No hay que exagerar, no te pases.|Dix euros le café ? Faut pas pousser mémé dans les orties !|¿Diez euros el café? ¡No te zarpes!|No te zarpes
Faire la tête|coloquial|Estar enojado sin hablar, poner trompa.|Pourquoi tu fais la tête ?|¿Por qué tenés trompa?|Poner trompa
Être de bonne humeur|coloquial|Estar de buen humor.|Aujourd'hui, le patron est de bonne humeur.|Hoy el jefe está de buen humor.|Estar de buenas
Avoir les boules|slang|Estar nervioso o bajoneado.|J'ai les boules avant l'examen.|Estoy re nervioso antes del examen.|Estar con los nervios de punta
Se casser|slang|Irse, rajarse.|Bon, je me casse, salut !|Bueno, me rajo, ¡chau!|Rajarse
Pas question !|coloquial|¡Ni hablar!|Sortir sous cette pluie ? Pas question !|¿Salir con esta lluvia? ¡Ni hablar!|¡Ni loco!
Petit à petit, l'oiseau fait son nid|refrán|Poco a poco se llega lejos.|Tu apprends le français ? Petit à petit, l'oiseau fait son nid.|¿Aprendés francés? Paso a paso se llega.|De a poco se llega lejos
Qui vivra verra|refrán|El tiempo dirá.|Est-ce qu'il va changer ? Qui vivra verra.|¿Va a cambiar? El tiempo dirá.|El tiempo dirá
L'habit ne fait pas le moine|refrán|Las apariencias engañan.|Il a l'air sérieux, mais l'habit ne fait pas le moine.|Parece serio, pero las apariencias engañan.|Aunque la mona se vista de seda…
Qui se ressemble s'assemble|refrán|Dios los cría y ellos se juntan.|Ils sont tous les deux bavards : qui se ressemble s'assemble.|Los dos son charlatanes: Dios los cría y ellos se juntan.|Dios los cría y ellos se juntan
Après la pluie, le beau temps|refrán|Después de la tormenta llega la calma.|Courage, après la pluie, le beau temps.|Ánimo, después de la tormenta viene la calma.|No hay mal que dure cien años
Mieux vaut tard que jamais|refrán|Más vale tarde que nunca.|Tu m'as enfin rappelé ! Mieux vaut tard que jamais.|¡Por fin me llamaste! Más vale tarde que nunca.|Más vale tarde que nunca
Quand le chat n'est pas là, les souris dansent|refrán|Cuando el jefe no está, todos hacen lo que quieren.|Le prof est sorti et tout le monde crie : quand le chat n'est pas là, les souris dansent.|El profe salió y todos gritan: cuando no está el jefe, se arma la fiesta.|Cuando el gato no está, los ratones bailan
Il ne faut pas vendre la peau de l'ours avant de l'avoir tué|refrán|No hay que cantar victoria antes de tiempo.|On n'a pas encore gagné : il ne faut pas vendre la peau de l'ours avant de l'avoir tué.|Todavía no ganamos: no cantes victoria antes de tiempo.|No vendas la piel del oso antes de cazarlo
L'appétit vient en mangeant|refrán|Las ganas aparecen al empezar.|Je ne voulais pas courir, mais l'appétit vient en mangeant.|No quería correr, pero las ganas vienen solas al arrancar.|Todo es empezar
Chacun son goût|refrán|Sobre gustos no hay nada escrito.|Tu aimes l'ananas sur la pizza ? Chacun son goût.|¿Te gusta el ananá en la pizza? Sobre gustos no hay nada escrito.|Sobre gustos no hay nada escrito`,
}

export const expressionKinds: readonly ExpressionKind[] = ['coloquial', 'slang', 'modismo', 'refrán', 'flirt']

export function expressionsFor(languageId: LanguageId): readonly Expression[] {
  const source = raw[languageId]
  if (!source) return []
  return source.trim().split('\n').map((line, index) => {
    const [text = '', kind = 'coloquial', meaning = '', example = '', exampleEs = '', equivalent = '', note] = line.split('|')
    return Object.freeze({ id: `x-${languageId}-${index + 1}`, text, kind: kind as ExpressionKind, situation: situationOf(languageId, index + 1, kind), meaning, example, exampleEs, equivalent, ...(note ? { note } : {}) })
  })
}
