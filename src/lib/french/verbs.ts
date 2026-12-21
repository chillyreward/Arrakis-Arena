import type { Level } from "./data";

export type Tense = "présent" | "passé composé" | "futur simple" | "imparfait";
export const TENSES: Tense[] = ["présent", "passé composé", "futur simple", "imparfait"];
export const PRONOUNS = ["je", "tu", "il / elle", "nous", "vous", "ils / elles"] as const;

export interface Verb {
  inf: string; en: string; level: Level;
  pres: string[]; pp: string; aux: "avoir" | "être"; fut: string; imp: string;
  /** stem for nous and vous in the imparfait, when it differs (manger: mangeais, mangions) */
  impPl?: string;
}

const VOW = /^[aeiouyàâäéèêëîïôöùûüœh]/i;
const FUT_END = ["ai", "as", "a", "ons", "ez", "ont"];
const IMP_END = ["ais", "ais", "ait", "ions", "iez", "aient"];

function regular(inf: string, en: string, level: Level, aux: "avoir" | "être" = "avoir"): Verb {
  if (inf.endsWith("er")) {
    const s = inf.slice(0, -2);
    const nous = s.endsWith("g") ? s + "eons" : s + "ons";
    const soft = s.endsWith("g");
    return { inf, en, level, pres: [s + "e", s + "es", s + "e", nous, s + "ez", s + "ent"], pp: s + "é", aux, fut: inf, imp: soft ? s + "e" : s, impPl: soft ? s : undefined };
  }
  if (inf.endsWith("ir")) {
    const s = inf.slice(0, -2);
    return { inf, en, level, pres: [s + "is", s + "is", s + "it", s + "issons", s + "issez", s + "issent"], pp: s + "i", aux, fut: inf, imp: s + "iss" };
  }
  const s = inf.slice(0, -2); // -re
  return { inf, en, level, pres: [s + "s", s + "s", s, s + "ons", s + "ez", s + "ent"], pp: s + "u", aux, fut: s + "r", imp: s };
}

const irr = (inf: string, en: string, level: Level, pres: string, pp: string, aux: "avoir" | "être", fut: string, imp: string): Verb => ({
  inf, en, level, pres: pres.split(","), pp, aux, fut, imp,
});

export const VERBS: Verb[] = [
  irr("être", "to be", "A1", "suis,es,est,sommes,êtes,sont", "été", "avoir", "ser", "ét"),
  irr("avoir", "to have", "A1", "ai,as,a,avons,avez,ont", "eu", "avoir", "aur", "av"),
  irr("aller", "to go", "A1", "vais,vas,va,allons,allez,vont", "allé", "être", "ir", "all"),
  irr("faire", "to do, to make", "A1", "fais,fais,fait,faisons,faites,font", "fait", "avoir", "fer", "fais"),
  regular("parler", "to speak", "A1"),
  regular("aimer", "to like, to love", "A1"),
  regular("habiter", "to live (reside)", "A1"),
  regular("manger", "to eat", "A1"),
  regular("travailler", "to work", "A1"),
  regular("regarder", "to watch, to look at", "A1"),
  regular("écouter", "to listen to", "A1"),
  irr("pouvoir", "to be able to, can", "A2", "peux,peux,peut,pouvons,pouvez,peuvent", "pu", "avoir", "pourr", "pouv"),
  irr("vouloir", "to want", "A2", "veux,veux,veut,voulons,voulez,veulent", "voulu", "avoir", "voudr", "voul"),
  irr("savoir", "to know (a fact, a skill)", "A2", "sais,sais,sait,savons,savez,savent", "su", "avoir", "saur", "sav"),
  irr("venir", "to come", "A2", "viens,viens,vient,venons,venez,viennent", "venu", "être", "viendr", "ven"),
  irr("prendre", "to take", "A2", "prends,prends,prend,prenons,prenez,prennent", "pris", "avoir", "prendr", "pren"),
  irr("voir", "to see", "A2", "vois,vois,voit,voyons,voyez,voient", "vu", "avoir", "verr", "voy"),
  irr("dire", "to say", "A2", "dis,dis,dit,disons,dites,disent", "dit", "avoir", "dir", "dis"),
  irr("mettre", "to put", "A2", "mets,mets,met,mettons,mettez,mettent", "mis", "avoir", "mettr", "mett"),
  irr("partir", "to leave", "A2", "pars,pars,part,partons,partez,partent", "parti", "être", "partir", "part"),
  irr("sortir", "to go out", "A2", "sors,sors,sort,sortons,sortez,sortent", "sorti", "être", "sortir", "sort"),
  regular("finir", "to finish", "A2"),
  regular("choisir", "to choose", "A2"),
  regular("vendre", "to sell", "A2"),
  regular("attendre", "to wait for", "A2"),
  irr("devoir", "to have to, must", "B1", "dois,dois,doit,devons,devez,doivent", "dû", "avoir", "devr", "dev"),
  irr("lire", "to read", "B1", "lis,lis,lit,lisons,lisez,lisent", "lu", "avoir", "lir", "lis"),
  irr("écrire", "to write", "B1", "écris,écris,écrit,écrivons,écrivez,écrivent", "écrit", "avoir", "écrir", "écriv"),
  irr("boire", "to drink", "B1", "bois,bois,boit,buvons,buvez,boivent", "bu", "avoir", "boir", "buv"),
  irr("comprendre", "to understand", "B1", "comprends,comprends,comprend,comprenons,comprenez,comprennent", "compris", "avoir", "comprendr", "compren"),
  irr("connaître", "to know (a person, a place)", "B1", "connais,connais,connaît,connaissons,connaissez,connaissent", "connu", "avoir", "connaîtr", "connaiss"),
  irr("devenir", "to become", "B1", "deviens,deviens,devient,devenons,devenez,deviennent", "devenu", "être", "deviendr", "deven"),
];

const AUX_PRES: Record<"avoir" | "être", string[]> = {
  avoir: ["ai", "as", "a", "avons", "avez", "ont"],
  être: ["suis", "es", "est", "sommes", "êtes", "sont"],
};

/** Every accepted answer for one cell (verb form only, no pronoun). */
export function answers(v: Verb, tense: Tense, p: number): string[] {
  if (tense === "présent") return [v.pres[p]];
  if (tense === "futur simple") return [v.fut + FUT_END[p]];
  if (tense === "imparfait") return [((p === 3 || p === 4) && v.impPl ? v.impPl : v.imp) + IMP_END[p]];
  const aux = AUX_PRES[v.aux][p];
  if (v.aux === "avoir") return [`${aux} ${v.pp}`];
  const sing = [v.pp, v.pp + "e"], plur = [v.pp + "s", v.pp + "es"];
  const forms = p < 3 ? sing : p === 3 || p === 5 ? plur : [...sing, ...plur];
  return forms.map((f) => `${aux} ${f}`);
}

/** The pronoun as it is written before this form: j' before a vowel. */
export function pronoun(v: Verb, tense: Tense, p: number): string {
  if (p !== 0) return PRONOUNS[p];
  return VOW.test(answers(v, tense, 0)[0]) ? "j'" : "je";
}

export const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
export const strip = (s: string) => norm(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");

export type Verdict = "right" | "accent" | "wrong";
export function check(given: string, accepted: string[]): Verdict {
  const g = norm(given);
  if (accepted.some((a) => norm(a) === g)) return "right";
  if (accepted.some((a) => strip(a) === strip(given))) return "accent";
  return "wrong";
}
