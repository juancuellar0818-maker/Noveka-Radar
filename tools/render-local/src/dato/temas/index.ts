// Registro de temas ilustrados. Cada video de datos curiosos dibuja su tema desde cero en su propio
// archivo y se agrega aquí con el mismo id que usa el storyboard en "tema_modulo".
import { ESCENAS as gatosVision } from "./gatos-vision";
import { ESCENAS as hojasVerdes } from "./hojas-verdes";
import { ESCENAS as delfinesSueno } from "./delfines-sueno";
import { ESCENAS as vomitorioRomano } from "./vomitorio-romano";
import { ESCENAS as crispetasPop } from "./crispetas-pop";

export const TEMAS: Record<string, Record<string, any>> = {
  "gatos-vision": gatosVision,
  "hojas-verdes": hojasVerdes,
  "delfines-sueno": delfinesSueno,
  "vomitorio-romano": vomitorioRomano,
  "crispetas-pop": crispetasPop,
};
