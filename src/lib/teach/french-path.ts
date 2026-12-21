import type { CardFace, Lesson, Path, Step } from "./types";

/**
 * French A1, lessons 1 to 10. Written by hand and checked word by word.
 * TODO(Lenny): native check. Have a French speaker skim every lesson once, in particular the example sentences.
 */
interface V { fr: string; en: string; note?: string }
interface Def { id: string; title: string; blurb: string; intro: string; vocab: V[]; phrases: { fr: string; en: string }[]; extra?: Step[] }

/** Deterministic distractors: the next items in the list, wrapping round. */
const around = <T,>(arr: T[], i: number, n: number) => Array.from({ length: n }, (_, k) => arr[(i + 1 + k) % arr.length]);
const rot = <T,>(arr: T[], k: number) => arr.map((_, i) => arr[(i + k) % arr.length]);

function build(d: Def): Lesson {
  const steps: Step[] = [];
  steps.push({ kind: "read", title: d.title, body: d.intro });
  const cards: CardFace[] = d.vocab.map((v) => ({ front: v.fr, back: v.en, say: v.fr, note: v.note }));
  steps.push({ kind: "read", title: "New words", body: "Tap a card to hear it and see the meaning.", cards });
  // recognise: French -> English
  d.vocab.forEach((v, i) => {
    const wrong = around(d.vocab, i, Math.min(2, d.vocab.length - 1)).map((x) => x.en);
    const opts = rot([v.en, ...wrong], i % 3);
    steps.push({ kind: "quiz", q: `What does "${v.fr}" mean?`, options: opts, answer: opts.indexOf(v.en), why: `${v.fr}: ${v.en}.${v.note ? " " + v.note : ""}`, say: v.fr, hints: [`It starts with "${v.en[0]}".`, `It is one of: ${[v.en, ...wrong].sort().join(", ")}.`] });
  });
  // recall: English -> French typed
  d.vocab.slice(0, 4).forEach((v) => {
    steps.push({ kind: "type", q: `Type the French for "${v.en}".`, answers: [v.fr], why: `${v.en}: ${v.fr}.`, say: v.fr, hints: [`It starts with "${v.fr[0]}".`, `It has ${v.fr.length} letters.`] });
  });
  // phrases: build the sentence
  d.phrases.forEach((p) => {
    const tokens = p.fr.split(" ");
    steps.push({ kind: "order", q: `Build the sentence: "${p.en}"`, tokens: rot(tokens, 1), answer: tokens, why: `${p.fr} = ${p.en}`, say: p.fr, hints: [`It starts with "${tokens[0]}".`] });
  });
  if (d.extra) steps.push(...d.extra);
  // final check: listen and type two phrases (dictation)
  d.phrases.slice(0, 2).forEach((p) => steps.push({ kind: "type", q: "Listen and type what you hear.", answers: [p.fr], why: `${p.fr} = ${p.en}`, say: p.fr, check: true }));
  return { id: d.id, title: d.title, blurb: d.blurb, steps };
}

const q = (qq: string, options: string[], answer: number, why: string): Step => ({ kind: "quiz", q: qq, options, answer, why, check: true });

const DEFS: Def[] = [
  { id: "fr-01-greetings", title: "Bonjour !", blurb: "Hello, thank you, goodbye.", intro: "Start with the words you will use every day. French people greet each other all the time, so *bonjour* is never wrong during the day. In the evening, switch to *bonsoir*.",
    vocab: [{ fr: "bonjour", en: "hello, good morning" }, { fr: "bonsoir", en: "good evening" }, { fr: "salut", en: "hi, bye (informal)" }, { fr: "au revoir", en: "goodbye" }, { fr: "merci", en: "thank you" }, { fr: "s'il vous plaît", en: "please" }, { fr: "oui", en: "yes" }, { fr: "non", en: "no" }],
    phrases: [{ fr: "Merci beaucoup", en: "Thank you very much" }, { fr: "Bonjour madame", en: "Hello madam" }] },
  { id: "fr-02-introductions", title: "Je m'appelle…", blurb: "Say who you are.", intro: "To say your name use *je m'appelle* (literally 'I call myself'). To ask someone's name, use *comment vous appelez-vous ?* for someone you don't know and *comment tu t'appelles ?* for a friend. *Tu* is informal, *vous* is polite.",
    vocab: [{ fr: "je m'appelle", en: "my name is" }, { fr: "comment ça va ?", en: "how are you?" }, { fr: "ça va bien", en: "I'm fine" }, { fr: "enchanté", en: "pleased to meet you", note: "A woman may write enchantée; it sounds the same." }, { fr: "et vous ?", en: "and you? (polite)" }, { fr: "et toi ?", en: "and you? (informal)" }],
    phrases: [{ fr: "Je m'appelle Paul", en: "My name is Paul" }, { fr: "Ça va bien merci", en: "I'm fine thank you" }] },
  { id: "fr-03-numbers", title: "Les nombres", blurb: "One to ten.", intro: "Count from one to ten. Listen closely: the final consonant of *six*, *huit* and *dix* is pronounced when you say them alone, but often drops before another word starting with a consonant.",
    vocab: [{ fr: "un", en: "one" }, { fr: "deux", en: "two" }, { fr: "trois", en: "three" }, { fr: "quatre", en: "four" }, { fr: "cinq", en: "five" }, { fr: "six", en: "six" }, { fr: "sept", en: "seven" }, { fr: "huit", en: "eight" }, { fr: "neuf", en: "nine" }, { fr: "dix", en: "ten" }],
    phrases: [{ fr: "J'ai dix ans", en: "I am ten years old" }, { fr: "Deux et trois font cinq", en: "Two and three make five" }] },
  { id: "fr-04-etre", title: "Être : to be", blurb: "I am, you are, we are.", intro: "*Être* is the most important verb. It is irregular, so learn the forms by heart: je suis, tu es, il est, elle est, nous sommes, vous êtes, ils sont, elles sont.",
    vocab: [{ fr: "je suis", en: "I am" }, { fr: "tu es", en: "you are (informal)" }, { fr: "il est", en: "he is" }, { fr: "elle est", en: "she is" }, { fr: "nous sommes", en: "we are" }, { fr: "vous êtes", en: "you are (polite or plural)" }, { fr: "ils sont", en: "they are (masculine or mixed)" }, { fr: "elles sont", en: "they are (all feminine)" }],
    phrases: [{ fr: "Je suis étudiant", en: "I am a student" }, { fr: "Nous sommes amis", en: "We are friends" }],
    extra: [q("Fill the gap: Nous ___ amis.", ["sommes", "êtes", "sont", "suis"], 0, "nous sommes: we are."), q("Fill the gap: Vous ___ en retard.", ["sont", "êtes", "es", "est"], 1, "vous êtes: you are. (en retard = late)")] },
  { id: "fr-05-genders", title: "Le, la, un, une", blurb: "Every noun has a gender.", intro: "Every French noun is masculine or feminine. The word for 'the' is *le* (masculine), *la* (feminine), or *l'* before a vowel. 'A' is *un* (masculine) or *une* (feminine). The gender must be learned with the word, so always learn the article too.",
    vocab: [{ fr: "le livre", en: "the book" }, { fr: "la table", en: "the table" }, { fr: "le café", en: "the coffee" }, { fr: "la maison", en: "the house" }, { fr: "le pain", en: "the bread" }, { fr: "la famille", en: "the family" }, { fr: "l'école", en: "the school (feminine)" }, { fr: "le garçon", en: "the boy" }, { fr: "la fille", en: "the girl" }],
    phrases: [{ fr: "Le café est chaud", en: "The coffee is hot" }, { fr: "La maison est grande", en: "The house is big" }],
    extra: [q("Which is correct?", ["le maison", "la maison", "un maison", "l'maison"], 1, "maison is feminine: la maison."), q("Which is correct?", ["la pain", "le pain", "une pain", "l'pain"], 1, "pain is masculine: le pain."), q("Which is correct?", ["la école", "le école", "l'école", "les école"], 2, "Before a vowel, le and la both become l': l'école (feminine).")] },
  { id: "fr-06-family", title: "La famille", blurb: "Mother, father, siblings.", intro: "Family words come with *mon* (my, masculine), *ma* (my, feminine) and *mes* (my, plural). Before a vowel sound a feminine noun takes *mon* too, for example *mon amie*.",
    vocab: [{ fr: "la mère", en: "the mother" }, { fr: "le père", en: "the father" }, { fr: "le frère", en: "the brother" }, { fr: "la sœur", en: "the sister" }, { fr: "le fils", en: "the son" }, { fr: "la fille", en: "the daughter, the girl" }, { fr: "les parents", en: "the parents" }, { fr: "la grand-mère", en: "the grandmother" }, { fr: "le grand-père", en: "the grandfather" }],
    phrases: [{ fr: "Voici ma mère", en: "Here is my mother" }, { fr: "Mon frère est grand", en: "My brother is tall" }],
    extra: [q("Fill the gap: ___ sœur est petite.", ["Mon", "Ma", "Mes", "Le"], 1, "sœur is feminine, so ma sœur."), q("Fill the gap: ___ parents sont ici.", ["Mon", "Ma", "Mes", "Un"], 2, "parents is plural, so mes parents.")] },
  { id: "fr-07-avoir", title: "Avoir : to have", blurb: "I have, you have, we have.", intro: "*Avoir* is the other essential verb: j'ai, tu as, il a, elle a, nous avons, vous avez, ils ont, elles ont. In French you *have* your age: *j'ai vingt ans*, 'I have twenty years'.",
    vocab: [{ fr: "j'ai", en: "I have" }, { fr: "tu as", en: "you have (informal)" }, { fr: "il a", en: "he has" }, { fr: "elle a", en: "she has" }, { fr: "nous avons", en: "we have" }, { fr: "vous avez", en: "you have (polite or plural)" }, { fr: "ils ont", en: "they have" }],
    phrases: [{ fr: "J'ai un frère", en: "I have a brother" }, { fr: "Elle a vingt ans", en: "She is twenty years old" }],
    extra: [q("Fill the gap: Nous ___ une maison.", ["avons", "avez", "ont", "as"], 0, "nous avons."), q("How do you say 'I am 20'?", ["Je suis vingt ans", "J'ai vingt ans", "Je vingt ans", "Je suis vingt"], 1, "In French you have your age: j'ai vingt ans.")] },
  { id: "fr-08-colours", title: "Les couleurs", blurb: "Red, blue, green.", intro: "Colours are adjectives and usually come after the noun: *une maison blanche*. They change with the gender of the noun: *blanc* becomes *blanche* and *vert* becomes *verte* for feminine nouns. Many (rouge, jaune, rose, orange) stay the same.",
    vocab: [{ fr: "rouge", en: "red" }, { fr: "bleu", en: "blue" }, { fr: "vert", en: "green", note: "Feminine: verte." }, { fr: "jaune", en: "yellow" }, { fr: "noir", en: "black" }, { fr: "blanc", en: "white", note: "Feminine: blanche." }, { fr: "gris", en: "grey" }, { fr: "rose", en: "pink" }],
    phrases: [{ fr: "Le ciel est bleu", en: "The sky is blue" }, { fr: "La maison est blanche", en: "The house is white" }],
    extra: [q("Fill the gap: la table ___", ["blanc", "blanche", "blancs", "blanches"], 1, "table is feminine: la table blanche."), q("Where does the colour usually go?", ["Before the noun", "After the noun"], 1, "After: une voiture rouge, a red car.")] },
  { id: "fr-09-cafe", title: "Au café", blurb: "Order a drink.", intro: "To order politely say *je voudrais* ('I would like') and finish with *s'il vous plaît*. When you want to pay ask for *l'addition*.",
    vocab: [{ fr: "un café", en: "a coffee" }, { fr: "un thé", en: "a tea" }, { fr: "de l'eau", en: "some water" }, { fr: "un croissant", en: "a croissant" }, { fr: "un jus d'orange", en: "an orange juice" }, { fr: "l'addition", en: "the bill" }, { fr: "je voudrais", en: "I would like" }, { fr: "c'est combien ?", en: "how much is it?" }],
    phrases: [{ fr: "Je voudrais un café s'il vous plaît", en: "I would like a coffee please" }, { fr: "L'addition s'il vous plaît", en: "The bill please" }] },
  { id: "fr-10-days", title: "Les jours", blurb: "Monday to Sunday.", intro: "Days of the week are not capitalised in French, and the week starts on Monday. To say 'on Monday' just use the day: *lundi*. Add *le* for 'every Monday': *le lundi*.",
    vocab: [{ fr: "lundi", en: "Monday" }, { fr: "mardi", en: "Tuesday" }, { fr: "mercredi", en: "Wednesday" }, { fr: "jeudi", en: "Thursday" }, { fr: "vendredi", en: "Friday" }, { fr: "samedi", en: "Saturday" }, { fr: "dimanche", en: "Sunday" }, { fr: "aujourd'hui", en: "today" }, { fr: "demain", en: "tomorrow" }],
    phrases: [{ fr: "Aujourd'hui c'est lundi", en: "Today is Monday" }, { fr: "Demain c'est mardi", en: "Tomorrow is Tuesday" }] },
];

export const FRENCH_PATH: Path = { id: "french", name: "French", tagline: "A1: the first ten lessons.", lessons: DEFS.map(build) };
