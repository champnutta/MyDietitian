// Nutrition fields from SIGJ Medicine's Enteral Nutrition catalog at the revision below.
export const enteralFormulaSource = {
  "title": "Enteral Nutrition Formulas for Adults",
  "updated": "July 2025",
  "credit": "Clinical Nutrition, Phramongkutklao Hospital",
  "scope": "Commercial enteral formulas shown on source pages 2-16",
  "repository": "sigj-medicine",
  "path": "public/data/enteral-formulas.js",
  "revision": "0cbc550443410943f1d62076ceebb6b4d39444a8"
} as const;

export const enteralFormulas = [
  {
    id: "blendera-mf-p2-1", name: "Blendera-MF", flavor: "Soy based", physicalForm: "powder", sourcePage: 2,
    serving: {"energyKcal": 224, "proteinG": 8.4, "volumeMl": 225, "scoops": 6, "dryGramPerMeasure": 8.3, "packageUnit": null},
    per1000Kcal: {"proteinG": 37.3, "carbsG": 139.5, "fatG": 33.75, "fiberG": 5.04}
  },
  {
    id: "once-complete-p2-2", name: "ONCE Complete", flavor: "Milk", physicalForm: "powder", sourcePage: 2,
    serving: {"energyKcal": 240, "proteinG": 10.7, "volumeMl": 240, "scoops": 7, "dryGramPerMeasure": 8, "packageUnit": null},
    per1000Kcal: {"proteinG": 44.8, "carbsG": 121.3, "fatG": 38.83, "fiberG": 5.98}
  },
  {
    id: "ensure-powder-p2-3", name: "Ensure (powder)", flavor: "Vanilla", physicalForm: "powder", sourcePage: 2,
    serving: {"energyKcal": 230, "proteinG": 8.6, "volumeMl": 230, "scoops": 6, "dryGramPerMeasure": 9, "packageUnit": null},
    per1000Kcal: {"proteinG": 37, "carbsG": 134.2, "fatG": 32.7, "fiberG": 10}
  },
  {
    id: "ensure-liquid-p2-4", name: "Ensure (liquid)", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 2,
    serving: {"energyKcal": 266, "proteinG": 9.3, "volumeMl": 250, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "can"},
    per1000Kcal: {"proteinG": 35, "carbsG": 161.7, "fatG": 24.4, "fiberG": 0}
  },
  {
    id: "ensure-wheat-less-sweet-powder-p3-1", name: "Ensure wheat Less sweet (powder)", flavor: "Vanilla", physicalForm: "powder", sourcePage: 3,
    serving: {"energyKcal": 230, "proteinG": 8.6, "volumeMl": 230, "scoops": 6, "dryGramPerMeasure": 9, "packageUnit": null},
    per1000Kcal: {"proteinG": 37, "carbsG": 133.2, "fatG": 32.5, "fiberG": 10}
  },
  {
    id: "ensure-gold-p3-2", name: "Ensure Gold", flavor: "Vanilla, Wheat, Coffee, Strawberry, Chocolate", physicalForm: "powder", sourcePage: 3,
    serving: {"energyKcal": 262, "proteinG": 10.5, "volumeMl": 230, "scoops": 6, "dryGramPerMeasure": 10.1, "packageUnit": null},
    per1000Kcal: {"proteinG": 40, "carbsG": 130.5, "fatG": 32.4, "fiberG": 9.2}
  },
  {
    id: "ensure-gold-plant-base-p3-3", name: "Ensure Gold Plant base", flavor: "Almond", physicalForm: "powder", sourcePage: 3,
    serving: {"energyKcal": 262, "proteinG": 10.5, "volumeMl": 230, "scoops": 6, "dryGramPerMeasure": 10.1, "packageUnit": null},
    per1000Kcal: {"proteinG": 40, "carbsG": 130.8, "fatG": 32.4, "fiberG": 9.2}
  },
  {
    id: "ensure-gold-advance-pro-p3-4", name: "Ensure Gold Advance Pro", flavor: "Vanilla, Wheat, Coffee, Strawberry, Chocolate", physicalForm: "powder", sourcePage: 3,
    serving: {"energyKcal": 262, "proteinG": 10.5, "volumeMl": 230, "scoops": 6, "dryGramPerMeasure": 10.1, "packageUnit": null},
    per1000Kcal: {"proteinG": 40, "carbsG": 130.1, "fatG": 32.4, "fiberG": 9.7}
  },
  {
    id: "boost-optimum-reduce-sugar-19-p4-1", name: "Boost optimum (Reduce sugar 19%)", flavor: "Vanilla", physicalForm: "powder", sourcePage: 4,
    serving: {"energyKcal": 251, "proteinG": 10.2, "volumeMl": 250, "scoops": 7, "dryGramPerMeasure": 7.8, "packageUnit": null},
    per1000Kcal: {"proteinG": 41.5, "carbsG": 120, "fatG": 39, "fiberG": 11.4}
  },
  {
    id: "boost-fiber-p4-2", name: "Boost fiber", flavor: "Vanilla", physicalForm: "powder", sourcePage: 4,
    serving: {"energyKcal": 260, "proteinG": 10.1, "volumeMl": 250, "scoops": 8, "dryGramPerMeasure": 7.3, "packageUnit": null},
    per1000Kcal: {"proteinG": 38.9, "carbsG": 120.8, "fatG": 36.5, "fiberG": 14.5}
  },
  {
    id: "pan-enteral-p4-3", name: "Pan-enteral", flavor: "Vanilla", physicalForm: "powder", sourcePage: 4,
    serving: {"energyKcal": 204, "proteinG": 6.1, "volumeMl": 200, "scoops": 5, "dryGramPerMeasure": 8.3, "packageUnit": null},
    per1000Kcal: {"proteinG": 30, "carbsG": 106.8, "fatG": 50.3, "fiberG": 0}
  },
  {
    id: "isocal-p5-1", name: "Isocal", flavor: "Vanilla", physicalForm: "powder", sourcePage: 5,
    serving: {"energyKcal": 254, "proteinG": 8.1, "volumeMl": 250, "scoops": 3, "dryGramPerMeasure": 18, "packageUnit": null},
    per1000Kcal: {"proteinG": 32.5, "carbsG": 125.7, "fatG": 41, "fiberG": 0}
  },
  {
    id: "fresubin-2-kcal-drink-p5-2", name: "Fresubin 2 kcal drink", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 5,
    serving: {"energyKcal": 400, "proteinG": 20, "volumeMl": 200, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "bottle"},
    per1000Kcal: {"proteinG": 50, "carbsG": 109, "fatG": 39, "fiberG": 8.8}
  },
  {
    id: "ensure-plus-advance-liquid-p5-3", name: "Ensure Plus Advance (liquid)", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 5,
    serving: {"energyKcal": 330, "proteinG": 20, "volumeMl": 220, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "bottle"},
    per1000Kcal: {"proteinG": 60.6, "carbsG": 112.1, "fatG": 33.3, "fiberG": 5.2}
  },
  {
    id: "jevity-p5-4", name: "Jevity", flavor: "Vanilla", physicalForm: "powder", sourcePage: 5,
    serving: {"energyKcal": 264, "proteinG": 10.2, "volumeMl": 250, "scoops": 6, "dryGramPerMeasure": 10.5, "packageUnit": null},
    per1000Kcal: {"proteinG": 38.6, "carbsG": 148.5, "fatG": 33.3, "fiberG": 17}
  },
  {
    id: "ma-beedee-p6-1", name: "MA-BEEDEE", flavor: "Vanilla, Green tea, Thai tea, Coffee, Chocolate, Strawberry, Pumpkin", physicalForm: "powder", sourcePage: 6,
    serving: {"energyKcal": 300, "proteinG": 13, "volumeMl": 300, "scoops": 3, "dryGramPerMeasure": 22, "packageUnit": null},
    per1000Kcal: {"proteinG": 44.92, "carbsG": 130.7, "fatG": 33, "fiberG": 5.1}
  },
  {
    id: "optifast-p6-2", name: "Optifast", flavor: "Vanilla, Coffee, Chocolate", physicalForm: "powder", sourcePage: 6,
    serving: {"energyKcal": 215, "proteinG": 20, "volumeMl": 200, "scoops": null, "dryGramPerMeasure": 55, "packageUnit": "sachet"},
    per1000Kcal: {"proteinG": 93, "carbsG": 87.4, "fatG": 27.9, "fiberG": 14}
  },
  {
    id: "fresubin-powder-p6-3", name: "Fresubin powder", flavor: "Vanilla", physicalForm: "powder", sourcePage: 6,
    serving: {"energyKcal": 200, "proteinG": 7.4, "volumeMl": 200, "scoops": 3, "dryGramPerMeasure": 15.3, "packageUnit": null},
    per1000Kcal: {"proteinG": 37, "carbsG": 133, "fatG": 33.3, "fiberG": 10}
  },
  {
    id: "once-sarcopenia-p6-4", name: "ONCE Sarcopenia", flavor: "Coffee", physicalForm: "powder", sourcePage: 6,
    serving: {"energyKcal": 300, "proteinG": 17.25, "volumeMl": 250, "scoops": 10, "dryGramPerMeasure": 7.3, "packageUnit": null},
    per1000Kcal: {"proteinG": 56.67, "carbsG": 116.67, "fatG": 40, "fiberG": 5.5}
  },
  {
    id: "glucerna-sr-liquid-bott-p7-1", name: "Glucerna SR (Liquid, bott)", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 7,
    serving: {"energyKcal": 213, "proteinG": 9.7, "volumeMl": 220, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "bottle"},
    per1000Kcal: {"proteinG": 44.8, "carbsG": 89.7, "fatG": 36.3, "fiberG": 9.4}
  },
  {
    id: "glucerna-sr-triple-care-p7-2", name: "Glucerna SR Triple Care", flavor: "Vanilla", physicalForm: "powder", sourcePage: 7,
    serving: {"energyKcal": 226, "proteinG": 10.17, "volumeMl": 237, "scoops": 5, "dryGramPerMeasure": 10.42, "packageUnit": null},
    per1000Kcal: {"proteinG": 45, "carbsG": 95, "fatG": 36.7, "fiberG": 9.45}
  },
  {
    id: "glucerna-plus-p7-3", name: "Glucerna Plus", flavor: "Wheat", physicalForm: "powder", sourcePage: 7,
    serving: {"energyKcal": 180, "proteinG": 8, "volumeMl": 190, "scoops": 4, "dryGramPerMeasure": 10.42, "packageUnit": null},
    per1000Kcal: {"proteinG": 44.4, "carbsG": 133.3, "fatG": 38.9, "fiberG": 16.67}
  },
  {
    id: "once-pro-p8-1", name: "Once Pro", flavor: "Vanilla", physicalForm: "powder", sourcePage: 8,
    serving: {"energyKcal": 204, "proteinG": 10, "volumeMl": 200, "scoops": 6, "dryGramPerMeasure": 8, "packageUnit": null},
    per1000Kcal: {"proteinG": 48.8, "carbsG": 118.5, "fatG": 44.5, "fiberG": 16.3}
  },
  {
    id: "gen-dm-mf-p8-2", name: "Gen-DM MF", flavor: "Vanilla", physicalForm: "powder", sourcePage: 8,
    serving: {"energyKcal": 180, "proteinG": 7.7, "volumeMl": 180, "scoops": 5, "dryGramPerMeasure": 8, "packageUnit": null},
    per1000Kcal: {"proteinG": 42.6, "carbsG": 131.1, "fatG": 33.9, "fiberG": 16.1}
  },
  {
    id: "boost-glucose-control-p8-3", name: "Boost glucose control", flavor: "Vanilla", physicalForm: "powder", sourcePage: 8,
    serving: {"energyKcal": 242, "proteinG": 11.28, "volumeMl": 250, "scoops": 8, "dryGramPerMeasure": 6.9, "packageUnit": null},
    per1000Kcal: {"proteinG": 46.6, "carbsG": 96.2, "fatG": 47.6, "fiberG": 19.3}
  },
  {
    id: "fresubin-dm-drink-p9-1", name: "Fresubin DM Drink", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 9,
    serving: {"energyKcal": 300, "proteinG": 15, "volumeMl": 200, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "bottle"},
    per1000Kcal: {"proteinG": 50, "carbsG": 87.3, "fatG": 46.7, "fiberG": 16}
  },
  {
    id: "d-care-p9-2", name: "D-care", flavor: "Vanilla", physicalForm: "powder", sourcePage: 9,
    serving: {"energyKcal": 200, "proteinG": 10, "volumeMl": 160, "scoops": 2, "dryGramPerMeasure": 22, "packageUnit": null},
    per1000Kcal: {"proteinG": 50, "carbsG": 130, "fatG": 35, "fiberG": 4.34}
  },
  {
    id: "aminoleban-oral-p10-1", name: "Aminoleban oral", flavor: "Orange", physicalForm: "powder", sourcePage: 10,
    serving: {"energyKcal": 210, "proteinG": 13.5, "volumeMl": 200, "scoops": 5, "dryGramPerMeasure": 10, "packageUnit": null},
    per1000Kcal: {"proteinG": 64, "carbsG": 154.3, "fatG": 16.7, "fiberG": 0}
  },
  {
    id: "once-renal-p11-1", name: "Once renal", flavor: "Milk", physicalForm: "powder", sourcePage: 11,
    serving: {"energyKcal": 360, "proteinG": 7.19, "volumeMl": 200, "scoops": 5, "dryGramPerMeasure": 15.2, "packageUnit": null},
    per1000Kcal: {"proteinG": 20, "carbsG": 134.4, "fatG": 44.44, "fiberG": 8.32}
  },
  {
    id: "nepro-lp-liquid-p11-2", name: "Nepro LP (Liquid)", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 11,
    serving: {"energyKcal": 425, "proteinG": 10.6, "volumeMl": 237, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "can"},
    per1000Kcal: {"proteinG": 24.9, "carbsG": 109.2, "fatG": 53.4, "fiberG": 7.1}
  },
  {
    id: "nepro-powder-p12-1", name: "Nepro (Powder)", flavor: "Vanilla toffee", physicalForm: "powder", sourcePage: 12,
    serving: {"energyKcal": 446, "proteinG": 19.23, "volumeMl": 237, "scoops": 10, "dryGramPerMeasure": 8.9, "packageUnit": null},
    per1000Kcal: {"proteinG": 43.1, "carbsG": 97.3, "fatG": 51.1, "fiberG": 10.4}
  },
  {
    id: "nepro-hp-liquid-p12-2", name: "Nepro HP (Liquid)", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 12,
    serving: {"energyKcal": 425, "proteinG": 19.1, "volumeMl": 237, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "can"},
    per1000Kcal: {"proteinG": 44.9, "carbsG": 89.2, "fatG": 53.4, "fiberG": 7.1}
  },
  {
    id: "once-dialyze-p12-3", name: "Once dialyze", flavor: "Vanilla", physicalForm: "powder", sourcePage: 12,
    serving: {"energyKcal": 370, "proteinG": 16.98, "volumeMl": 250, "scoops": 5, "dryGramPerMeasure": 16, "packageUnit": null},
    per1000Kcal: {"proteinG": 45.89, "carbsG": 111.3, "fatG": 44.46, "fiberG": 13.51}
  },
  {
    id: "neo-mune-p13-1", name: "NEO-MUNE", flavor: "Vanilla, Japanese Rice, Melon", physicalForm: "powder", sourcePage: 13,
    serving: {"energyKcal": 254, "proteinG": 15.4, "volumeMl": 250, "scoops": 7, "dryGramPerMeasure": 8.5, "packageUnit": null},
    per1000Kcal: {"proteinG": 61.5, "carbsG": 124.3, "fatG": 28.5, "fiberG": 9.4}
  },
  {
    id: "oral-impact-p13-2", name: "Oral Impact", flavor: "Tropical Fruit", physicalForm: "powder", sourcePage: 13,
    serving: {"energyKcal": 303, "proteinG": 18.1, "volumeMl": null, "scoops": null, "dryGramPerMeasure": 74, "packageUnit": "sachet"},
    per1000Kcal: {"proteinG": 59.9, "carbsG": 112.2, "fatG": 32.9, "fiberG": 7.7}
  },
  {
    id: "prosure-p14-1", name: "Prosure", flavor: "Vanilla", physicalForm: "powder", sourcePage: 14,
    serving: {"energyKcal": 304, "proteinG": 16, "volumeMl": 240, "scoops": 9, "dryGramPerMeasure": 8.3, "packageUnit": null},
    per1000Kcal: {"proteinG": 52.5, "carbsG": 160.1, "fatG": 20.2, "fiberG": 16.3}
  },
  {
    id: "prosure-p14-2", name: "Prosure", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 14,
    serving: {"energyKcal": 280, "proteinG": 14.6, "volumeMl": 220, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "bottle"},
    per1000Kcal: {"proteinG": 52.3, "carbsG": 144.6, "fatG": 20.2, "fiberG": 9.5}
  },
  {
    id: "supportan-p14-3", name: "Supportan", flavor: "Cappuccino", physicalForm: "ready-to-drink", sourcePage: 14,
    serving: {"energyKcal": 300, "proteinG": 20, "volumeMl": 200, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "bottle"},
    per1000Kcal: {"proteinG": 66.7, "carbsG": 77.3, "fatG": 44.7, "fiberG": 13.3}
  },
  {
    id: "souvenaid-p15-1", name: "Souvenaid", flavor: "Vanilla, Strawberry, Cappuccino", physicalForm: "ready-to-drink", sourcePage: 15,
    serving: {"energyKcal": 125, "proteinG": 3.3, "volumeMl": 125, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "bottle"},
    per1000Kcal: {"proteinG": 26.4, "carbsG": 123.2, "fatG": 43.2, "fiberG": 5.6}
  },
  {
    id: "peptamen-hp-p16-1", name: "Peptamen HP", flavor: "Vanilla", physicalForm: "powder", sourcePage: 16,
    serving: {"energyKcal": 250, "proteinG": 12.9, "volumeMl": 250, "scoops": 6, "dryGramPerMeasure": 9.2, "packageUnit": null},
    per1000Kcal: {"proteinG": 51.7, "carbsG": 116, "fatG": 40, "fiberG": 0}
  },
  {
    id: "vital-peptide-p16-2", name: "Vital Peptide", flavor: "Vanilla", physicalForm: "ready-to-drink", sourcePage: 16,
    serving: {"energyKcal": 300, "proteinG": 13.5, "volumeMl": 200, "scoops": null, "dryGramPerMeasure": null, "packageUnit": "bottle"},
    per1000Kcal: {"proteinG": 45, "carbsG": 122.7, "fatG": 36.7, "fiberG": 0}
  }
] as const;
