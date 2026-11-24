import { normalize } from "@/lib/shopify";

/**
 * Reference measurements for the store's size guide.
 * Values are the standard Brazilian men's reference used across the site —
 * adjust them here and the product page, FAQ and any other screen follow.
 */

export interface ClothingSize {
  size: string;
  chestMin: number;
  chestMax: number;
  waistMin: number;
  waistMax: number;
  /** Shoulder to hem, in centimetres. */
  lengthCm: number;
}

export const CLOTHING_SIZES: ClothingSize[] = [
  { size: "P", chestMin: 92, chestMax: 99, waistMin: 76, waistMax: 83, lengthCm: 69 },
  { size: "M", chestMin: 100, chestMax: 107, waistMin: 84, waistMax: 91, lengthCm: 71 },
  { size: "G", chestMin: 108, chestMax: 115, waistMin: 92, waistMax: 99, lengthCm: 73 },
  { size: "GG", chestMin: 116, chestMax: 123, waistMin: 100, waistMax: 107, lengthCm: 75 },
  { size: "XGG", chestMin: 124, chestMax: 131, waistMin: 108, waistMax: 115, lengthCm: 77 },
];

export interface ShoeSize {
  br: string;
  us: string;
  eu: string;
  /** Insole length in centimetres. */
  insoleCm: number;
}

export const SHOE_SIZES: ShoeSize[] = [
  { br: "37", us: "6", eu: "39", insoleCm: 24.0 },
  { br: "38", us: "6,5", eu: "40", insoleCm: 24.7 },
  { br: "39", us: "7", eu: "41", insoleCm: 25.4 },
  { br: "40", us: "7,5", eu: "42", insoleCm: 26.0 },
  { br: "41", us: "8", eu: "43", insoleCm: 26.7 },
  { br: "42", us: "8,5", eu: "44", insoleCm: 27.3 },
  { br: "43", us: "9,5", eu: "45", insoleCm: 28.0 },
  { br: "44", us: "10", eu: "46", insoleCm: 28.6 },
];

/** Option names Shopify stores use for the size of a garment or shoe. */
const SIZE_OPTION_NAMES = ["tamanho", "size", "numero", "número"];

export function isSizeOptionName(name: string): boolean {
  return SIZE_OPTION_NAMES.includes(normalize(name));
}

/** "92–99" for a min/max pair. */
export function rangeLabel(min: number, max: number): string {
  return `${min}\u2013${max}`;
}

export const SIZE_GUIDE_NOTES = [
  "Peito: meça ao redor da parte mais larga do peito, com a fita reta e sem apertar.",
  "Cintura: meça ao redor da parte mais estreita da cintura.",
  "Comprimento: do alto do ombro até a barra da peça.",
  "Calçado: desenhe o pé em uma folha e meça do calcanhar à ponta do dedo maior; compare com a palmilha.",
];
