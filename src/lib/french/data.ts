/**
 * Learn French content, A1 to B1.
 * TODO(Lenny): have a French speaker skim these lists once. Spelling and gender were checked by hand, but a native eye is cheap insurance.
 */
export type Level = "A1" | "A2" | "B1";
export type Kind = "n" | "adj" | "adv" | "num" | "x";
export interface Word { id: string; fr: string; en: string; g?: "m" | "f"; kind: Kind; theme: string; level: Level }

// kind:fr|en|gender|theme|level
const RAW = `
x:bonjour|hello|-|greetings|A1
x:bonsoir|good evening|-|greetings|A1
x:salut|hi, bye|-|greetings|A1
x:merci|thank you|-|greetings|A1
x:s'il vous plaît|please|-|greetings|A1
x:au revoir|goodbye|-|greetings|A1
x:oui|yes|-|greetings|A1
x:non|no|-|greetings|A1
x:excusez-moi|excuse me|-|greetings|A1
x:pardon|sorry|-|greetings|A1
n:homme|man|m|people|A1
n:femme|woman|f|people|A1
n:garçon|boy|m|people|A1
n:fille|girl, daughter|f|people|A1
n:enfant|child|m|people|A1
n:ami|friend (male)|m|people|A1
n:amie|friend (female)|f|people|A1
n:père|father|m|people|A1
n:mère|mother|f|people|A1
n:frère|brother|m|people|A1
n:sœur|sister|f|people|A1
n:famille|family|f|people|A1
n:étudiant|student (male)|m|people|A2
n:étudiante|student (female)|f|people|A2
n:professeur|teacher|m|people|A2
n:médecin|doctor|m|people|A2
n:pain|bread|m|food|A1
n:café|coffee|m|food|A1
n:lait|milk|m|food|A1
n:vin|wine|m|food|A1
n:fromage|cheese|m|food|A1
n:eau|water|f|food|A1
n:pomme|apple|f|food|A1
n:banane|banana|f|food|A1
n:salade|salad|f|food|A1
n:soupe|soup|f|food|A1
n:repas|meal|m|food|A2
n:dîner|dinner|m|food|A2
n:petit déjeuner|breakfast|m|food|A2
n:maison|house|f|home|A1
n:chambre|bedroom|f|home|A1
n:cuisine|kitchen|f|home|A1
n:table|table|f|home|A1
n:chaise|chair|f|home|A1
n:fenêtre|window|f|home|A1
n:porte|door|f|home|A1
n:clé|key|f|home|A2
n:livre|book|m|things|A1
n:sac|bag|m|things|A1
n:stylo|pen|m|things|A1
n:cahier|notebook|m|things|A1
n:téléphone|phone|m|things|A1
n:ordinateur|computer|m|things|A1
n:valise|suitcase|f|things|A2
n:cadeau|gift|m|things|A2
n:ville|city|f|places|A1
n:rue|street|f|places|A1
n:école|school|f|places|A1
n:gare|train station|f|places|A1
n:magasin|shop|m|places|A1
n:marché|market|m|places|A1
n:restaurant|restaurant|m|places|A1
n:hôtel|hotel|m|places|A1
n:pays|country|m|places|A1
n:monde|world|m|places|A1
n:banque|bank|f|places|A2
n:pharmacie|pharmacy|f|places|A2
n:boulangerie|bakery|f|places|A2
n:musée|museum|m|places|A2
n:plage|beach|f|nature|A2
n:mer|sea|f|nature|A2
n:montagne|mountain|f|nature|A2
n:arbre|tree|m|nature|A2
n:fleur|flower|f|nature|A2
n:soleil|sun|m|nature|A1
n:lune|moon|f|nature|A2
n:ciel|sky|m|nature|A2
n:pluie|rain|f|nature|A2
n:chat|cat|m|nature|A1
n:chien|dog|m|nature|A1
n:jour|day|m|time|A1
n:matin|morning|m|time|A1
n:soir|evening|m|time|A1
n:nuit|night|f|time|A1
n:semaine|week|f|time|A1
n:heure|hour|f|time|A1
n:année|year|f|time|A1
n:temps|time, weather|m|time|A1
n:train|train|m|travel|A1
n:bus|bus|m|travel|A1
n:voiture|car|f|travel|A1
n:billet|ticket|m|travel|A1
n:voyage|trip|m|travel|A2
n:prix|price|m|travel|A2
n:argent|money|m|travel|A2
n:nom|name|m|abstract|A1
n:travail|work|m|abstract|A1
n:question|question|f|abstract|A1
n:réponse|answer|f|abstract|A1
n:histoire|story, history|f|abstract|A2
n:musique|music|f|abstract|A2
n:langue|language|f|abstract|A2
n:main|hand|f|body|A2
n:tête|head|f|body|A2
n:bras|arm|m|body|A2
n:visage|face|m|body|A2
n:cœur|heart|m|body|A2
n:dos|back|m|body|A2
adj:grand|big, tall|-|describing|A1
adj:petit|small|-|describing|A1
adj:bon|good|-|describing|A1
adj:mauvais|bad|-|describing|A1
adj:beau|beautiful|-|describing|A1
adj:nouveau|new|-|describing|A1
adj:vieux|old|-|describing|A1
adj:jeune|young|-|describing|A1
adj:content|happy, pleased|-|describing|A1
adj:triste|sad|-|describing|A1
adj:fatigué|tired|-|describing|A1
adj:chaud|hot|-|describing|A1
adj:froid|cold|-|describing|A1
adj:facile|easy|-|describing|A1
adj:difficile|difficult|-|describing|A1
adj:rapide|fast|-|describing|A2
adj:lent|slow|-|describing|A2
adj:cher|expensive, dear|-|describing|A2
adj:gentil|kind|-|describing|A2
adj:fort|strong|-|describing|A2
adj:propre|clean|-|describing|A2
adj:sale|dirty|-|describing|A2
adj:ouvert|open|-|describing|A2
adj:fermé|closed|-|describing|A2
adj:libre|free|-|describing|A2
adj:occupé|busy|-|describing|A2
adj:prêt|ready|-|describing|A2
adj:seul|alone|-|describing|A2
adj:dernier|last|-|describing|A2
adj:prochain|next|-|describing|A2
adj:premier|first|-|describing|A2
adj:plein|full|-|describing|A2
adj:vide|empty|-|describing|A2
adj:rouge|red|-|colours|A1
adj:bleu|blue|-|colours|A1
adj:vert|green|-|colours|A1
adj:jaune|yellow|-|colours|A1
adj:noir|black|-|colours|A1
adj:blanc|white|-|colours|A1
num:un|one|-|numbers|A1
num:deux|two|-|numbers|A1
num:trois|three|-|numbers|A1
num:quatre|four|-|numbers|A1
num:cinq|five|-|numbers|A1
num:six|six|-|numbers|A1
num:sept|seven|-|numbers|A1
num:huit|eight|-|numbers|A1
num:neuf|nine|-|numbers|A1
num:dix|ten|-|numbers|A1
num:vingt|twenty|-|numbers|A1
num:cent|one hundred|-|numbers|A2
num:mille|one thousand|-|numbers|A2
x:lundi|Monday|-|days|A1
x:mardi|Tuesday|-|days|A1
x:mercredi|Wednesday|-|days|A1
x:jeudi|Thursday|-|days|A1
x:vendredi|Friday|-|days|A1
x:samedi|Saturday|-|days|A1
x:dimanche|Sunday|-|days|A1
adv:très|very|-|small words|A1
adv:beaucoup|a lot, many|-|small words|A1
adv:peu|little, few|-|small words|A1
adv:toujours|always|-|small words|A1
adv:souvent|often|-|small words|A1
adv:jamais|never|-|small words|A1
adv:maintenant|now|-|small words|A1
adv:aujourd'hui|today|-|small words|A1
adv:demain|tomorrow|-|small words|A1
adv:hier|yesterday|-|small words|A1
adv:ici|here|-|small words|A1
adv:là|there|-|small words|A1
x:avec|with|-|small words|A1
x:sans|without|-|small words|A1
x:pour|for, in order to|-|small words|A1
x:dans|in|-|small words|A1
x:sur|on|-|small words|A1
x:sous|under|-|small words|A1
x:avant|before|-|small words|A1
x:après|after|-|small words|A1
x:mais|but|-|small words|A1
x:et|and|-|small words|A1
x:ou|or|-|small words|A1
x:parce que|because|-|small words|A1
x:quand|when|-|small words|A1
x:où|where|-|small words|A1
x:comment|how|-|small words|A1
x:pourquoi|why|-|small words|A1
x:combien|how much, how many|-|small words|A1
adv:déjà|already|-|small words|A2
adv:encore|still, again|-|small words|A2
adv:bientôt|soon|-|small words|A2
adv:enfin|finally|-|small words|A2
adv:surtout|especially|-|small words|A2
x:quelqu'un|someone|-|small words|A2
x:quelque chose|something|-|small words|A2
n:emploi|job|m|work and society|B1
n:entreprise|company|f|work and society|B1
n:projet|project|m|work and society|B1
n:décision|decision|f|work and society|B1
n:gouvernement|government|m|work and society|B1
n:société|society, company|f|work and society|B1
n:environnement|environment|m|work and society|B1
n:développement|development|m|work and society|B1
n:santé|health|f|work and society|B1
n:liberté|freedom|f|work and society|B1
n:expérience|experience|f|abstract|B1
n:connaissance|knowledge, acquaintance|f|abstract|B1
n:événement|event|m|abstract|B1
n:avenir|future|m|abstract|B1
n:souvenir|memory, souvenir|m|abstract|B1
adv:pourtant|yet, even so|-|connectors|B1
adv:cependant|however|-|connectors|B1
adv:plutôt|rather|-|connectors|B1
adv:davantage|more|-|connectors|B1
adv:d'ailleurs|besides, by the way|-|connectors|B1
adv:tout à coup|suddenly|-|connectors|B1
x:malgré|despite|-|connectors|B1
x:afin de|in order to|-|connectors|B1
x:environ|about, roughly|-|connectors|B1
`;

export const WORDS: Word[] = RAW.trim().split("\n").map((line) => {
  const [kind, rest] = [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1)];
  const [fr, en, g, theme, level] = rest.split("|");
  return { id: fr, fr, en, g: g === "m" || g === "f" ? g : undefined, kind: kind as Kind, theme, level: level as Level };
});

/** Display form: nouns get un/une so the gender is learned with the word. */
export const label = (w: Word) => (w.kind === "n" && w.g ? `${w.g === "m" ? "un" : "une"} ${w.fr}` : w.fr);

const VOWEL = /^[aeiouyàâäéèêëîïôöùûüœh]/i;
/** Nouns where le/la is a clean pick (no elision to l'). */
export const GENDER_WORDS = WORDS.filter((w) => w.kind === "n" && w.g && !VOWEL.test(w.fr));

export interface Sentence { fr: string; en: string; level: Level }
export const SENTENCES: Sentence[] = [
  { fr: "Je voudrais un café, s'il vous plaît.", en: "I would like a coffee, please.", level: "A1" },
  { fr: "Où est la gare ?", en: "Where is the station?", level: "A1" },
  { fr: "Nous habitons dans une grande ville.", en: "We live in a big city.", level: "A1" },
  { fr: "Il fait chaud aujourd'hui.", en: "It is hot today.", level: "A1" },
  { fr: "Elle mange une pomme à la maison.", en: "She eats an apple at home.", level: "A1" },
  { fr: "Je ne comprends pas la question.", en: "I don't understand the question.", level: "A1" },
  { fr: "Combien coûte ce billet ?", en: "How much does this ticket cost?", level: "A1" },
  { fr: "J'ai deux sœurs et un frère.", en: "I have two sisters and a brother.", level: "A1" },
  { fr: "Tu veux boire de l'eau ?", en: "Do you want to drink water?", level: "A1" },
  { fr: "Mon frère travaille dans une banque.", en: "My brother works in a bank.", level: "A2" },
  { fr: "Nous allons au marché demain matin.", en: "We are going to the market tomorrow morning.", level: "A2" },
  { fr: "Elle a visité le musée hier.", en: "She visited the museum yesterday.", level: "A2" },
  { fr: "Ils sont partis après le dîner.", en: "They left after dinner.", level: "A2" },
  { fr: "Je vais apprendre le français chaque jour.", en: "I am going to learn French every day.", level: "A2" },
  { fr: "Pouvez-vous parler plus lentement ?", en: "Can you speak more slowly?", level: "A2" },
  { fr: "Quand j'étais petit, je jouais dehors.", en: "When I was little, I used to play outside.", level: "A2" },
  { fr: "Je pense que c'est une bonne idée.", en: "I think that is a good idea.", level: "A2" },
  { fr: "Si j'avais le temps, je voyagerais plus.", en: "If I had time, I would travel more.", level: "B1" },
  { fr: "Malgré la pluie, nous sommes sortis.", en: "Despite the rain, we went out.", level: "B1" },
  { fr: "Il faut que nous partions avant la nuit.", en: "We have to leave before night.", level: "B1" },
  { fr: "Je ne savais pas qu'il était déjà parti.", en: "I didn't know he had already left.", level: "B1" },
];
