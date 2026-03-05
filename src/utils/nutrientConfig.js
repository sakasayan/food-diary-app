export const NUTRIENT_FIELD_MAP = {
  // Витамины
  'vitamins.b1': 'b1',
  'vitamins.b2': 'b2',
  'vitamins.b4': 'b4',
  'vitamins.b5': 'b5',
  'vitamins.b6': 'b6',
  'vitamins.b8': 'b8',
  'vitamins.b9': 'b9',
  'vitamins.b12': 'b12',
  'vitamins.c': 'c',
  'vitamins.d': 'd',
  'vitamins.a': 'a',
  'vitamins.e': 'e',
  'vitamins.h': 'h',
  'vitamins.k2': 'k2',
  'vitamins.pp': 'pp',
  
  // Минералы
  'minerals.ca': 'ca',
  'minerals.mg': 'mg',
  'minerals.na': 'na',
  'minerals.k': 'k',
  'minerals.p': 'p',
  'minerals.cl': 'cl',
  'minerals.s': 's',
  'minerals.fe': 'fe',
  'minerals.zn': 'zn',
  'minerals.i': 'i',
  'minerals.cu': 'cu',
  'minerals.mn': 'mn',
  'minerals.se': 'se',
  'minerals.f': 'f',
  'minerals.mo': 'mo',
  'minerals.co': 'co',
  'minerals.b': 'b',
  'minerals.cr': 'cr',
  
  // Макронутриенты (без sugars)
  'protein': 'protein',
  'fat': 'fat',
  'carbs': 'carbs',
  'fiber': 'fiber',
  'kcal': 'kcal'
};

export const NUTRIENT_UNITS = {
  // Витамины
  'vitamins.b1': 'мг', 'vitamins.b2': 'мг', 'vitamins.b4': 'мг', 'vitamins.b5': 'мг',
  'vitamins.b6': 'мг', 'vitamins.b8': 'мг', 'vitamins.b9': 'мкг', 'vitamins.b12': 'мкг',
  'vitamins.c': 'мг', 'vitamins.d': 'мкг', 'vitamins.a': 'мкг', 'vitamins.e': 'мг',
  'vitamins.h': 'мкг', 'vitamins.k2': 'мкг', 'vitamins.pp': 'мг',
  // Минералы
  'minerals.ca': 'мг', 'minerals.mg': 'мг', 'minerals.na': 'мг', 'minerals.k': 'мг',
  'minerals.p': 'мг', 'minerals.cl': 'мг', 'minerals.s': 'мг', 'minerals.fe': 'мг',
  'minerals.zn': 'мг', 'minerals.i': 'мкг', 'minerals.cu': 'мкг', 'minerals.mn': 'мг',
  'minerals.se': 'мкг', 'minerals.f': 'мкг', 'minerals.mo': 'мкг', 'minerals.co': 'мкг',
  'minerals.b': 'мкг', 'minerals.cr': 'мкг',
  // Макро
  'protein': 'г', 'fat': 'г', 'carbs': 'г', 'fiber': 'г', 'kcal': 'ккал'
};

export const NUTRIENT_DISPLAY_NAMES = {
  b1: 'B₁', b2: 'B₂', b4: 'B₄', b5: 'B₅', b6: 'B₆', b8: 'B₈', b9: 'B₉', b12: 'B₁₂',
  c: 'C', d: 'D', a: 'A', e: 'E', h: 'H', k2: 'K', pp: 'PP',
  ca: 'Ca', mg: 'Mg', na: 'Na', k: 'K', p: 'P', cl: 'Cl', s: 'S',
  fe: 'Fe', zn: 'Zn', i: 'I', cu: 'Cu', mn: 'Mn', se: 'Se', f: 'F',
  mo: 'Mo', co: 'Co', b: 'B', cr: 'Cr',
  protein: 'Белки', fat: 'Жиры', carbs: 'Углеводы', fiber: 'Клетчатка', kcal: 'Калории'
};

export const VITAMIN_KEYS = ['b1', 'b2', 'b4', 'b5', 'b6', 'b8', 'b9', 'b12', 'c', 'd', 'a', 'e', 'h', 'k2', 'pp'];
export const MINERAL_KEYS = ['ca', 'mg', 'na', 'k', 'p', 'cl', 's', 'fe', 'zn', 'i', 'cu', 'mn', 'se', 'f', 'mo', 'co', 'b', 'cr'];
export const MACRO_KEYS = ['protein', 'fat', 'carbs', 'fiber', 'kcal']; // ⭐ Без sugars