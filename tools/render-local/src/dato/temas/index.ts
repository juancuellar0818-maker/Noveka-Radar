// Registro de temas ilustrados. Cada video de datos curiosos dibuja su tema desde cero en su propio
// archivo y se agrega aquí con el mismo id que usa el storyboard en "tema_modulo".
import { ESCENAS as gatosVision } from "./gatos-vision";
import { ESCENAS as hojasVerdes } from "./hojas-verdes";

export const TEMAS: Record<string, Record<string, any>> = {
  "gatos-vision": gatosVision,
  "hojas-verdes": hojasVerdes,
};
