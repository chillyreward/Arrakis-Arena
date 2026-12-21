import type { CardFace, Lesson, Path, Step } from "./types";

/**
 * Spanish A1, lessons 1 to 10, built with the same lesson engine as French. Spanish from Spain and Latin America share
 * everything here except vosotros, which is noted where it appears.
 * TODO(Lenny): native check. Have a Spanish speaker skim every lesson once, in particular the example sentences.
 */
interface V { es: string; en: string; note?: string }
interface Def { id: string; title: string; blurb: string; intro: string; vocab: V[]; phrases: { es: string; en: string }[]; extra?: Step[] }

/** Deterministic distractors: the next items in the list, wrapping round. */
const around = <T,>(arr: T[], i: number, n: number) => Array.from({ length: n }, (_, k) => arr[(i + 1 + k) % arr.length]);
const rot = <T,>(arr: T[], k: number) => arr.map((_, i) => arr[(i + k) % arr.length]);

function build(d: Def): Lesson {
  const steps: Step[] = [];
  steps.push({ kind: "read", title: d.title, body: d.intro });
  const cards: CardFace[] = d.vocab.map((v) => ({ front: v.es, back: v.en, say: v.es, note: v.note }));
  steps.push({ kind: "read", title: "New words", body: "Tap a card to hear it and see the meaning.", cards });
  // recognise: Spanish -> English
  d.vocab.forEach((v, i) => {
    const wrong = around(d.vocab, i, Math.min(2, d.vocab.length - 1)).map((x) => x.en);
    const opts = rot([v.en, ...wrong], i % 3);
    steps.push({ kind: "quiz", q: `What does "${v.es}" mean?`, options: opts, answer: opts.indexOf(v.en), why: `${v.es}: ${v.en}.${v.note ? " " + v.note : ""}`, say: v.es, hints: [`It starts with "${v.en[0]}".`, `It is one of: ${[v.en, ...wrong].sort().join(", ")}.`] });
  });
  // recall: English -> Spanish typed
  d.vocab.slice(0, 4).forEach((v) => {
    steps.push({ kind: "type", q: `Type the Spanish for "${v.en}".`, answers: [v.es], why: `${v.en}: ${v.es}.`, say: v.es, hints: [`It starts with "${v.es[0]}".`, `It has ${v.es.length} letters.`] });
  });
  // phrases: build the sentence
  d.phrases.forEach((p) => {
    const tokens = p.es.split(" ");
    steps.push({ kind: "order", q: `Build the sentence: "${p.en}"`, tokens: rot(tokens, 1), answer: tokens, why: `${p.es} = ${p.en}`, say: p.es, hints: [`It starts with "${tokens[0]}".`] });
  });
  if (d.extra) steps.push(...d.extra);
  // final check: listen and type two phrases (dictation)
  d.phrases.slice(0, 2).forEach((p) => steps.push({ kind: "type", q: "Listen and type what you hear.", answers: [p.es], why: `${p.es} = ${p.en}`, say: p.es, check: true }));
  return { id: d.id, title: d.title, blurb: d.blurb, steps };
}

const q = (qq: string, options: string[], answer: number, why: string): Step => ({ kind: "quiz", q: qq, options, answer, why, check: true });

const DEFS: Def[] = [
  { id: "es-01-saludos", title: "¡Hola!", blurb: "Hello, thank you, goodbye.", intro: "Spanish greetings change with the time of day: *buenos días* until lunch, *buenas tardes* in the afternoon, *buenas noches* in the evening and at night. *Hola* works at any hour. Spanish puts an upside-down mark at the start of a question or exclamation: *¡Hola!*, *¿Qué tal?*",
    vocab: [{ es: "hola", en: "hello" }, { es: "buenos días", en: "good morning" }, { es: "buenas tardes", en: "good afternoon" }, { es: "buenas noches", en: "good evening, good night" }, { es: "adiós", en: "goodbye" }, { es: "gracias", en: "thank you" }, { es: "por favor", en: "please" }, { es: "sí", en: "yes", note: "With an accent. Without it, si means 'if'." }, { es: "no", en: "no" }],
    phrases: [{ es: "Muchas gracias", en: "Thank you very much" }, { es: "Hasta mañana", en: "See you tomorrow" }] },
  { id: "es-02-presentaciones", title: "Me llamo…", blurb: "Say who you are.", intro: "To give your name say *me llamo* ('I call myself'). Ask a friend *¿cómo te llamas?* and someone you don't know *¿cómo se llama usted?* *Tú* is informal 'you', *usted* is polite.",
    vocab: [{ es: "me llamo", en: "my name is" }, { es: "¿cómo te llamas?", en: "what is your name? (informal)" }, { es: "¿qué tal?", en: "how are you? how's it going?" }, { es: "bien", en: "well, fine" }, { es: "mucho gusto", en: "pleased to meet you" }, { es: "¿y tú?", en: "and you? (informal)" }, { es: "¿y usted?", en: "and you? (polite)" }],
    phrases: [{ es: "Me llamo Lenny", en: "My name is Lenny" }, { es: "Muy bien gracias", en: "Very well thank you" }] },
  { id: "es-03-numeros", title: "Los números", blurb: "One to ten.", intro: "Count to ten. *Uno* becomes *un* before a masculine noun (*un libro*) and *una* before a feminine one (*una mesa*). The letter *z* in *diez* and the *c* in *cinco* sound like 'th' in most of Spain and like 's' in Latin America; both are correct.",
    vocab: [{ es: "uno", en: "one" }, { es: "dos", en: "two" }, { es: "tres", en: "three" }, { es: "cuatro", en: "four" }, { es: "cinco", en: "five" }, { es: "seis", en: "six" }, { es: "siete", en: "seven" }, { es: "ocho", en: "eight" }, { es: "nueve", en: "nine" }, { es: "diez", en: "ten" }],
    phrases: [{ es: "Tengo veinte años", en: "I am twenty years old" }, { es: "Dos y tres son cinco", en: "Two and three are five" }] },
  { id: "es-04-ser", title: "Ser: to be", blurb: "I am, you are, we are.", intro: "Spanish has two verbs for 'to be'. *Ser* is for what something is: identity, origin, job, character. Learn its forms: yo soy, tú eres, él/ella/usted es, nosotros somos, vosotros sois (Spain only), ellos/ellas/ustedes son. Spanish often drops the pronoun: *soy estudiante* is enough.",
    vocab: [{ es: "yo soy", en: "I am" }, { es: "tú eres", en: "you are (informal)" }, { es: "él es", en: "he is" }, { es: "ella es", en: "she is" }, { es: "nosotros somos", en: "we are" }, { es: "ellos son", en: "they are" }, { es: "ustedes son", en: "you all are", note: "In Spain friends use vosotros sois instead." }],
    phrases: [{ es: "Soy de Kenia", en: "I am from Kenya" }, { es: "Somos estudiantes", en: "We are students" }],
    extra: [q("Fill the gap: Nosotros ___ amigos.", ["somos", "son", "eres", "soy"], 0, "nosotros somos: we are."), q("Fill the gap: Ella ___ ingeniera.", ["soy", "eres", "es", "son"], 2, "ella es: she is. (ingeniera = engineer, feminine)")] },
  { id: "es-05-estar", title: "Estar: to be (state, place)", blurb: "Where and how you are.", intro: "*Estar* is the other 'to be'. Use it for where something is and for how someone feels right now: *estoy cansado* (I am tired), *Nairobi está en Kenia*. Forms: yo estoy, tú estás, él/ella está, nosotros estamos, ellos están. A quick test: if it could change by tomorrow, it is usually *estar*.",
    vocab: [{ es: "estoy", en: "I am (state, place)" }, { es: "estás", en: "you are (informal)" }, { es: "está", en: "he, she, it is" }, { es: "estamos", en: "we are" }, { es: "están", en: "they are" }, { es: "cansado", en: "tired", note: "A woman says cansada." }, { es: "contento", en: "happy, glad", note: "Feminine: contenta." }],
    phrases: [{ es: "Estoy en casa", en: "I am at home" }, { es: "Nairobi está en Kenia", en: "Nairobi is in Kenya" }],
    extra: [q("Ser or estar? Yo ___ estudiante.", ["soy", "estoy"], 0, "Being a student is who you are: ser, soy."), q("Ser or estar? Hoy ___ cansado.", ["soy", "estoy"], 1, "Tiredness is a passing state: estar, estoy."), q("Ser or estar? La biblioteca ___ cerca.", ["es", "está"], 1, "Location uses estar: está cerca, it is nearby.")] },
  { id: "es-06-genero", title: "El, la, un, una", blurb: "Every noun has a gender.", intro: "Spanish nouns are masculine or feminine. 'The' is *el* (masculine) or *la* (feminine); 'a' is *un* or *una*. Most nouns ending in *-o* are masculine and most ending in *-a* are feminine, but there are exceptions: *el día* (the day), *la mano* (the hand). Plurals add *-s* or *-es*: *los libros*, *las mesas*.",
    vocab: [{ es: "el libro", en: "the book" }, { es: "la mesa", en: "the table" }, { es: "el agua", en: "the water", note: "Feminine, but takes el because it starts with a stressed a." }, { es: "la casa", en: "the house" }, { es: "el día", en: "the day" }, { es: "la mano", en: "the hand" }, { es: "el chico", en: "the boy" }, { es: "la chica", en: "the girl" }],
    phrases: [{ es: "La casa es grande", en: "The house is big" }, { es: "El libro es nuevo", en: "The book is new" }],
    extra: [q("Which is correct?", ["el casa", "la casa", "un casa", "los casa"], 1, "casa is feminine: la casa."), q("Which is correct?", ["la día", "el día", "una día", "las día"], 1, "día ends in -a but is masculine: el día.")] },
  { id: "es-07-familia", title: "La familia", blurb: "Mother, father, siblings.", intro: "'My' is *mi* for one thing and *mis* for several, whatever the gender: *mi madre*, *mi padre*, *mis hermanos*. *Hermanos* can mean brothers or brothers and sisters together; *padres* means parents.",
    vocab: [{ es: "la madre", en: "the mother" }, { es: "el padre", en: "the father" }, { es: "el hermano", en: "the brother" }, { es: "la hermana", en: "the sister" }, { es: "los padres", en: "the parents" }, { es: "el hijo", en: "the son" }, { es: "la hija", en: "the daughter" }, { es: "la abuela", en: "the grandmother" }, { es: "el abuelo", en: "the grandfather" }],
    phrases: [{ es: "Mi madre es profesora", en: "My mother is a teacher" }, { es: "Tengo dos hermanos", en: "I have two siblings" }],
    extra: [q("Fill the gap: ___ hermanas son altas.", ["Mi", "Mis", "Mía", "Me"], 1, "Plural noun, so mis.")] },
  { id: "es-08-tener", title: "Tener: to have", blurb: "I have, you have, we have.", intro: "*Tener* is irregular: tengo, tienes, tiene, tenemos, tienen. Like French, Spanish *has* its age: *tengo veinte años*. It also makes many feelings: *tengo hambre* (I am hungry, literally 'I have hunger'), *tengo sed* (I am thirsty).",
    vocab: [{ es: "tengo", en: "I have" }, { es: "tienes", en: "you have (informal)" }, { es: "tiene", en: "he, she has" }, { es: "tenemos", en: "we have" }, { es: "tienen", en: "they have" }, { es: "tengo hambre", en: "I am hungry" }, { es: "tengo sed", en: "I am thirsty" }],
    phrases: [{ es: "Tengo un ordenador", en: "I have a computer", }, { es: "Ella tiene veinte años", en: "She is twenty years old" }],
    extra: [q("How do you say 'I am 20'?", ["Soy veinte años", "Estoy veinte años", "Tengo veinte años", "Tengo veinte"], 2, "Age uses tener: tengo veinte años."), q("Fill the gap: Nosotros ___ un examen mañana.", ["tenemos", "tienen", "tengo", "tienes"], 0, "nosotros tenemos.")] },
  { id: "es-09-cafe", title: "En la cafetería", blurb: "Order a drink.", intro: "Order with *quiero* (I want) or the softer *quisiera* (I would like), and end with *por favor*. Ask for the bill with *la cuenta, por favor*. In Latin America *computadora* is used for computer; in Spain *ordenador*.",
    vocab: [{ es: "un café", en: "a coffee" }, { es: "un té", en: "a tea" }, { es: "agua", en: "water" }, { es: "un zumo de naranja", en: "an orange juice", note: "In Latin America: un jugo de naranja." }, { es: "la cuenta", en: "the bill" }, { es: "quiero", en: "I want" }, { es: "quisiera", en: "I would like" }, { es: "¿cuánto cuesta?", en: "how much is it?" }],
    phrases: [{ es: "Quisiera un café por favor", en: "I would like a coffee please" }, { es: "La cuenta por favor", en: "The bill please" }] },
  { id: "es-10-dias", title: "Los días", blurb: "Monday to Sunday.", intro: "Days are not capitalised and the week starts on Monday. 'On Monday' is *el lunes*; 'on Mondays' is *los lunes*. *Hoy* is today, *mañana* is tomorrow (and also 'morning').",
    vocab: [{ es: "lunes", en: "Monday" }, { es: "martes", en: "Tuesday" }, { es: "miércoles", en: "Wednesday" }, { es: "jueves", en: "Thursday" }, { es: "viernes", en: "Friday" }, { es: "sábado", en: "Saturday" }, { es: "domingo", en: "Sunday" }, { es: "hoy", en: "today" }, { es: "mañana", en: "tomorrow" }],
    phrases: [{ es: "Hoy es lunes", en: "Today is Monday" }, { es: "Los jueves voy al gimnasio", en: "On Thursdays I go to the gym" }] },
];

export const SPANISH_PATH: Path = { id: "spanish", name: "Spanish", tagline: "A1: the first ten lessons, Spain and Latin America.", lessons: DEFS.map(build) };
