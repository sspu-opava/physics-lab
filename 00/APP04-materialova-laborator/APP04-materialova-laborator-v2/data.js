const MATERIALS = [
  {
    "id": "water",
    "name": "Voda (kapalná 20 °C)",
    "sym": "H₂O",
    "rho": 998.2,
    "color": "#38bdf8",
    "phase": "liquid",
    "c": 4184,
    "n": 1.333,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "ice",
    "name": "Led (0 °C)",
    "sym": "H₂O(s)",
    "rho": 917,
    "color": "#7dd3fc",
    "phase": "solid",
    "c": 2090,
    "n": 1.309,
    "condition": "přibližně 0 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "air",
    "name": "Vzduch (20 °C, 101 kPa)",
    "sym": "Air",
    "rho": 1.204,
    "color": "#cbd5e1",
    "phase": "gas",
    "c": 1005,
    "n": 1.00029,
    "condition": "20 °C, přibližně 101 kPa",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách. Tepelná kapacita cₚ při konstantním tlaku."
  },
  {
    "id": "iron",
    "name": "Železo (čisté)",
    "sym": "Fe",
    "rho": 7870,
    "color": "#94a3b8",
    "phase": "solid",
    "c": 450,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "aluminum",
    "name": "Hliník",
    "sym": "Al",
    "rho": 2700,
    "color": "#e2e8f0",
    "phase": "solid",
    "c": 897,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "copper",
    "name": "Měď",
    "sym": "Cu",
    "rho": 8960,
    "color": "#f97316",
    "phase": "solid",
    "c": 385,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "gold",
    "name": "Zlato",
    "sym": "Au",
    "rho": 19300,
    "color": "#fbbf24",
    "phase": "solid",
    "c": 129,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "lead",
    "name": "Olovo",
    "sym": "Pb",
    "rho": 11340,
    "color": "#64748b",
    "phase": "solid",
    "c": 128,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "mercury",
    "name": "Rtuť",
    "sym": "Hg",
    "rho": 13534,
    "color": "#cbd5e1",
    "phase": "liquid",
    "c": 139.5,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "silver",
    "name": "Stříbro",
    "sym": "Ag",
    "rho": 10490,
    "color": "#f1f5f9",
    "phase": "solid",
    "c": 235,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "titanium",
    "name": "Titan",
    "sym": "Ti",
    "rho": 4506,
    "color": "#a5b4fc",
    "phase": "solid",
    "c": 523,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "tungsten",
    "name": "Wolfram",
    "sym": "W",
    "rho": 19250,
    "color": "#818cf8",
    "phase": "solid",
    "c": 132,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "ethanol",
    "name": "Ethanol (líh)",
    "sym": "C₂H₅OH",
    "rho": 789,
    "color": "#2dd4bf",
    "phase": "liquid",
    "c": 2440,
    "n": 1.361,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "petrol",
    "name": "Benzín (orientační směs)",
    "sym": "směs",
    "rho": 740,
    "color": "#fbbf24",
    "phase": "liquid",
    "c": 2220,
    "n": 1.42,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  },
  {
    "id": "olive_oil",
    "name": "Olivový olej",
    "sym": "Olej",
    "rho": 915,
    "color": "#eab308",
    "phase": "liquid",
    "c": 1970,
    "n": 1.467,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  },
  {
    "id": "sulfuric",
    "name": "Kyselina sírová (98 %)",
    "sym": "roztok",
    "rho": 1840,
    "color": "#f43f5e",
    "phase": "liquid",
    "c": 1420,
    "n": 1.426,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  },
  {
    "id": "helium",
    "name": "Helium (20 °C)",
    "sym": "He",
    "rho": 0.166,
    "color": "#c084fc",
    "phase": "gas",
    "c": 5193,
    "n": 1.000035,
    "condition": "20 °C, přibližně 101 kPa",
    "note": "Helium za normálního tlaku netuhne. Tepelná kapacita cₚ při konstantním tlaku."
  },
  {
    "id": "hydrogen",
    "name": "Vodík (20 °C)",
    "sym": "H₂",
    "rho": 0.0838,
    "color": "#38bdf8",
    "phase": "gas",
    "c": 14304,
    "n": 1.000132,
    "condition": "20 °C, přibližně 101 kPa",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách. Tepelná kapacita cₚ při konstantním tlaku."
  },
  {
    "id": "co2",
    "name": "Oxid uhličitý (20 °C)",
    "sym": "CO₂",
    "rho": 1.842,
    "color": "#94a3b8",
    "phase": "gas",
    "c": 844,
    "n": 1.00045,
    "condition": "20 °C, přibližně 101 kPa",
    "note": "Za normálního tlaku suchý led sublimuje; kapalný CO₂ zde není stabilní. Tepelná kapacita cₚ při konstantním tlaku."
  },
  {
    "id": "glass",
    "name": "Sklo (korunové)",
    "sym": "sklo",
    "rho": 2520,
    "color": "#67e8f9",
    "phase": "solid",
    "c": 840,
    "n": 1.52,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  },
  {
    "id": "concrete",
    "name": "Beton (stavební)",
    "sym": "Beton",
    "rho": 2350,
    "color": "#94a3b8",
    "phase": "solid",
    "c": 880,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  },
  {
    "id": "granite",
    "name": "Žula (granit)",
    "sym": "Žula",
    "rho": 2690,
    "color": "#fb7185",
    "phase": "solid",
    "c": 790,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  },
  {
    "id": "oak",
    "name": "Dubové dřevo (suché)",
    "sym": "Dub",
    "rho": 720,
    "color": "#d97706",
    "phase": "solid",
    "c": 2380,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  },
  {
    "id": "polystyrene",
    "name": "Polystyren (pěnový EPS)",
    "sym": "EPS",
    "rho": 28,
    "color": "#f8fafc",
    "phase": "solid",
    "c": 1300,
    "n": null,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  },
  {
    "id": "diamond",
    "name": "Diamant (uhlík)",
    "sym": "C(dia)",
    "rho": 3515,
    "color": "#a5f3fc",
    "phase": "solid",
    "c": 509,
    "n": 2.417,
    "condition": "přibližně 20 °C",
    "note": "Orientační hodnota z původního katalogu; závisí na podmínkách."
  },
  {
    "id": "paraffin",
    "name": "Parafín (vosk)",
    "sym": "směs",
    "rho": 900,
    "color": "#fef08a",
    "phase": "solid",
    "c": 2500,
    "n": 1.44,
    "condition": "přibližně 20 °C",
    "note": "Směs nebo technický materiál; vlastnosti se mění se složením, strukturou a teplotou."
  }
];
const THERMAL = {
  "water": {
    "name": "Voda / led / pára",
    "min": -50,
    "max": 200,
    "cs": [
      2090,
      4184,
      2010
    ],
    "transitions": [
      {
        "t": 0,
        "L": 334000,
        "name": "tání"
      },
      {
        "t": 100,
        "L": 2260000,
        "name": "var"
      }
    ],
    "phases": [
      "led",
      "kapalina",
      "pára"
    ]
  },
  "iron": {
    "name": "Železo (čisté)",
    "min": 0,
    "max": 1700,
    "cs": [
      450,
      820
    ],
    "transitions": [
      {
        "t": 1538,
        "L": 247000,
        "name": "tání"
      }
    ],
    "phases": [
      "pevná fáze",
      "kapalina"
    ]
  },
  "aluminum": {
    "name": "Hliník",
    "min": 0,
    "max": 800,
    "cs": [
      897,
      1170
    ],
    "transitions": [
      {
        "t": 660.3,
        "L": 397000,
        "name": "tání"
      }
    ],
    "phases": [
      "pevná fáze",
      "kapalina"
    ]
  },
  "copper": {
    "name": "Měď",
    "min": 0,
    "max": 1200,
    "cs": [
      385,
      495
    ],
    "transitions": [
      {
        "t": 1084.6,
        "L": 209000,
        "name": "tání"
      }
    ],
    "phases": [
      "pevná fáze",
      "kapalina"
    ]
  },
  "lead": {
    "name": "Olovo",
    "min": 0,
    "max": 400,
    "cs": [
      128,
      147
    ],
    "transitions": [
      {
        "t": 327.5,
        "L": 23000,
        "name": "tání"
      }
    ],
    "phases": [
      "pevná fáze",
      "kapalina"
    ]
  },
  "gold": {
    "name": "Zlato",
    "min": 0,
    "max": 1200,
    "cs": [
      129,
      148
    ],
    "transitions": [
      {
        "t": 1064.2,
        "L": 63000,
        "name": "tání"
      }
    ],
    "phases": [
      "pevná fáze",
      "kapalina"
    ]
  },
  "silver": {
    "name": "Stříbro",
    "min": 0,
    "max": 1100,
    "cs": [
      235,
      283
    ],
    "transitions": [
      {
        "t": 961.8,
        "L": 105000,
        "name": "tání"
      }
    ],
    "phases": [
      "pevná fáze",
      "kapalina"
    ]
  },
  "oak": {
    "name": "Dubové dřevo (suché) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      2380
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "glass": {
    "name": "Sklo (korunové) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      840
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "concrete": {
    "name": "Beton (stavební) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      880
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "granite": {
    "name": "Žula (granit) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      790
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "olive_oil": {
    "name": "Olivový olej – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      1970
    ],
    "transitions": [],
    "phases": [
      "kapalina"
    ]
  },
  "polystyrene": {
    "name": "Polystyren (pěnový EPS) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      1300
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "paraffin": {
    "name": "Parafín (vosk) – bez změny skupenství",
    "min": 15,
    "max": 40,
    "cs": [
      2500
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "petrol": {
    "name": "Benzín (orientační směs) – bez změny skupenství",
    "min": 15,
    "max": 40,
    "cs": [
      2220
    ],
    "transitions": [],
    "phases": [
      "kapalina"
    ]
  },
  "sulfuric": {
    "name": "Kyselina sírová (98 %) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      1420
    ],
    "transitions": [],
    "phases": [
      "kapalina"
    ]
  },
  "diamond": {
    "name": "Diamant (uhlík) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      509
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "titanium": {
    "name": "Titan – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      523
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "tungsten": {
    "name": "Wolfram – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      132
    ],
    "transitions": [],
    "phases": [
      "pevná látka"
    ]
  },
  "mercury": {
    "name": "Rtuť – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      139.5
    ],
    "transitions": [],
    "phases": [
      "kapalina"
    ]
  },
  "ethanol": {
    "name": "Ethanol (líh) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      2440
    ],
    "transitions": [],
    "phases": [
      "kapalina"
    ]
  },
  "air": {
    "name": "Vzduch (20 °C, 101 kPa) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      1005
    ],
    "transitions": [],
    "phases": [
      "plyn"
    ]
  },
  "hydrogen": {
    "name": "Vodík (20 °C) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      14304
    ],
    "transitions": [],
    "phases": [
      "plyn"
    ]
  },
  "helium": {
    "name": "Helium (20 °C) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      5193
    ],
    "transitions": [],
    "phases": [
      "plyn"
    ]
  },
  "co2": {
    "name": "Oxid uhličitý (20 °C) – bez změny skupenství",
    "min": 15,
    "max": 60,
    "cs": [
      844
    ],
    "transitions": [],
    "phases": [
      "plyn"
    ]
  }
};
