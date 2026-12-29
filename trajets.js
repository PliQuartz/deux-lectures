"use strict";
// Relevés des quatre allers-retours de yaml/RELAIS.md. Voir yaml/relais.py.
const Trajets = [
  {
    "sender": "py",
    "keep": false,
    "source": "\"On\": \"0019\"\ntrue: \"0017\"\ncopies: 1\n",
    "typed": [
      [
        "str",
        "On",
        "str",
        "0019"
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ],
    "sent": "'On': 0019\ntrue: '0017'\ncopies: 1\n",
    "received": [
      [
        "str",
        "On",
        "int",
        19
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ],
    "reply": "\"On\": !!int \"19\"\n!!bool \"true\": \"0017\"\n\"copies\": !!int \"1\"\n",
    "back": [
      [
        "str",
        "On",
        "int",
        19
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ]
  },
  {
    "sender": "py",
    "keep": true,
    "source": "\"On\": \"0019\"\ntrue: \"0017\"\ncopies: 1\n",
    "typed": [
      [
        "str",
        "On",
        "str",
        "0019"
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ],
    "sent": "\"On\": \"0019\"\n!!bool \"true\": \"0017\"\n\"copies\": !!int \"1\"\n",
    "received": [
      [
        "str",
        "On",
        "str",
        "0019"
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ],
    "reply": "\"On\": \"0019\"\n!!bool \"true\": \"0017\"\n\"copies\": !!int \"1\"\n",
    "back": [
      [
        "str",
        "On",
        "str",
        "0019"
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ]
  },
  {
    "sender": "core",
    "keep": false,
    "source": "\"On\": \"0019\"\ntrue: \"0017\"\ncopies: 1\n",
    "typed": [
      [
        "str",
        "On",
        "str",
        "0019"
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ],
    "sent": "On: '0019'\ntrue: '0017'\ncopies: 1\n",
    "received": [
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ],
    "reply": "!!bool \"true\": \"0017\"\n\"copies\": !!int \"1\"\n",
    "back": [
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ]
  },
  {
    "sender": "core",
    "keep": true,
    "source": "\"On\": \"0019\"\ntrue: \"0017\"\ncopies: 1\n",
    "typed": [
      [
        "str",
        "On",
        "str",
        "0019"
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ],
    "sent": "\"On\": \"0019\"\n!!bool \"true\": \"0017\"\n\"copies\": !!int \"1\"\n",
    "received": [
      [
        "str",
        "On",
        "str",
        "0019"
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ],
    "reply": "\"On\": \"0019\"\n!!bool \"true\": \"0017\"\n\"copies\": !!int \"1\"\n",
    "back": [
      [
        "str",
        "On",
        "str",
        "0019"
      ],
      [
        "bool",
        true,
        "str",
        "0017"
      ],
      [
        "str",
        "copies",
        "int",
        1
      ]
    ]
  }
];
if(typeof module!=="undefined"&&module.exports)module.exports=Trajets;
