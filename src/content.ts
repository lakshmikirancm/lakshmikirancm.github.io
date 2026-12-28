// every word on the page that comes in a list lives here

export type Stop = { at: number; reach: number; where: string; title: string; text?: string };
export type Picture = { at: number; mid: number; close?: number; tall: number };
export type Project = { name: string; picture: Picture; alt: string; text: string[]; links?: { href: string; label: string }[] };
export type Job = { when: string; place: string; role: string; text: string };
export type Paper = { title: string; where: string };
export type Tool = { kind: string; list: string };

export const email = 'lakshmikirancm@gmail.com';
export const github = 'https://github.com/lakshmikirancm';
export const linkedin = 'https://www.linkedin.com/in/lakshmikirancm';
export const resume = '/lakshmi-kiran-resume.pdf';

// `at` is how far along the road the card shows, `reach` is how long it stays
export const stops: Stop[] = [
  {
    "at": 1000,
    "reach": 440,
    "where": "PES College of Engineering, Mandya, 2021 to 2025",
    "title": "I ran the Institution's Innovation Council",
    "text": "The IIC had more than 500 student members. I also helped run Hacksprint 4.0 and 5.0, a national hackathon."
  },
  {
    "at": 2230,
    "reach": 440,
    "where": "Zakti Innovation Labs, 2023 to 2024",
    "title": "Turning messy product data into answers",
    "text": "In 18 months I cleaned the data, built models of how people used the product, and made the dashboards the team followed."
  },
  {
    "at": 3330,
    "reach": 400,
    "where": "Indian Institute of Science, 2024 to 2025",
    "title": "Checking theories against real data",
    "text": "I analysed research datasets in Python and wrote up the results with senior researchers."
  },
  {
    "at": 4180,
    "reach": 380,
    "where": "Published in IJIRSET, May 2025",
    "title": "Noticing when someone isn't fine",
    "text": "I trained language models to pick up signs of stress and anxiety in what people write."
  },
  {
    "at": 6050,
    "reach": 600,
    "where": "2025",
    "title": "Then I moved to Dublin for a master's."
  },
  {
    "at": 7900,
    "reach": 560,
    "where": "University College Dublin, 2026",
    "title": "Online exams without a webcam",
    "text": "Six of us built AEGIS with mentors from Microsoft. It notices things like leaving the page or pasting, and a professor decides what they mean. I wrote the sign‑in and five of its six signals."
  },
  {
    "at": 9240,
    "reach": 400,
    "where": "Spatial Navigation",
    "title": "An app that says what's in the way",
    "text": "It helps visually impaired people get around. It looks through the phone's camera and works without a connection."
  },
  {
    "at": 10060,
    "reach": 370,
    "where": "Heart disease risk",
    "title": "A model you can see inside",
    "text": "It estimates risk from things like age and blood pressure. It was right 78% of the time on patients it hadn't seen, and you can check why."
  }
];

export const projects: Project[] = [
  {
    "name": "Spatial Navigation",
    "picture": {
      "at": 9420,
      "mid": 9480,
      "close": 9457,
      "tall": 330
    },
    "alt": "A Dublin street beside a bus stop, with orange boxes naming a person ahead and a bicycle on the right",
    "text": [
      "An app that helps visually impaired people get around. It looks through the phone’s camera, picks out what’s in the way and says which direction it’s in.",
      "My first version sent the pictures to Gemini. This one runs on the phone itself, so the pictures never leave it and it works without a connection."
    ],
    "links": [
      {
        "href": "https://lakshmikirancm.github.io/spatial-navigation/",
        "label": "Try it"
      },
      {
        "href": "https://github.com/lakshmikirancm/spatial-navigation",
        "label": "Code on GitHub"
      }
    ]
  },
  {
    "name": "AEGIS, online exams without a webcam",
    "picture": {
      "at": 7900,
      "mid": 7895,
      "close": 7975,
      "tall": 390
    },
    "alt": "UCD and Microsoft buildings on either side of a big screen, where one student has left the page and pasted text",
    "text": [
      "My master’s team project at UCD, built by six of us with mentors from Microsoft. Instead of filming students, it notes when someone leaves the page, pastes text or types out of rhythm. A professor looks at what happened and decides what it means.",
      "I wrote the sign-in and user roles, and five of the six signals behind the score. I also built the strict, standard and lenient settings, student groups, and the counters that keep the professor’s live view up to date."
    ],
    "links": [
      {
        "href": "https://github.com/COMP47250-team-project/AEGIS",
        "label": "AEGIS on GitHub"
      }
    ]
  },
  {
    "name": "Mental wellness monitoring",
    "picture": {
      "at": 4250,
      "mid": 4317,
      "tall": 350
    },
    "alt": "A billboard reading: I’m fine, I just haven’t slept since Sunday. The words haven’t slept are highlighted.",
    "text": [
      "A prototype that reads what someone writes and scores its sentiment and emotional tone as they go. I fine-tuned BERT and RoBERTa, which read words in context, to pick up signs of stress and anxiety.",
      "The research behind it was published in IJIRSET in May 2025."
    ]
  },
  {
    "name": "Heart disease risk",
    "picture": {
      "at": 10000,
      "mid": 10150,
      "tall": 350
    },
    "alt": "A pharmacy at night with a heartbeat line in the window",
    "text": [
      "A model that estimates risk from things a doctor already measures, such as age, cholesterol and blood pressure. It’s logistic regression, so you can look at each weight and see what pushed the answer up or down.",
      "On patients it hadn’t seen, it was right 78% of the time. It missed about one in four of the people who had heart disease."
    ],
    "links": [
      {
        "href": "https://lakshmikirancm.github.io/heart-disease/",
        "label": "Try it"
      },
      {
        "href": "https://github.com/lakshmikirancm/heart-disease",
        "label": "Code on GitHub"
      }
    ]
  }
];

export const jobs: Job[] = [
  {
    "when": "2025 to 2026",
    "place": "University College Dublin",
    "role": "MSc Computer Science",
    "text": "My team project was AEGIS, built with mentors from Microsoft."
  },
  {
    "when": "Nov 2024 to Jun 2025",
    "place": "Indian Institute of Science",
    "role": "Research intern, Bengaluru",
    "text": "I analysed research datasets in Python and tested theoretical models against real data. I wrote up the methods and results with senior researchers."
  },
  {
    "when": "Jun to Jul 2024",
    "place": "DLithe Consultancy Services",
    "role": "AI and data analytics intern, Bengaluru",
    "text": "I prepared data for client projects, then trained classification and regression models and cross-validated them."
  },
  {
    "when": "Mar 2023 to Aug 2024",
    "place": "Zakti Innovation Labs",
    "role": "Data science intern, Bengaluru",
    "text": "Over 18 months I wrote the Pandas pipelines that cleaned raw product data, built and deployed models of user behaviour, and made the dashboards the team followed."
  },
  {
    "when": "2021 to 2025",
    "place": "PES College of Engineering",
    "role": "BE Computer Science and Engineering, Mandya",
    "text": "I was student president of the Institution’s Innovation Council, which had more than 500 members."
  }
];

export const papers: Paper[] = [
  {
    "title": "Sentiment Analysis in Mental Health: A Comprehensive Review with a Case Study on a Multimodal Mobile App",
    "where": "IJIRSET, vol. 14, issue 5, May 2025"
  },
  {
    "title": "Predicting Child Mental Stress Using AI",
    "where": "Design grant patent, application no. 202341016400A"
  },
  {
    "title": "Friction Stir Welding Benefits Technique Over Other Welding Techniques of Dissimilar Metals",
    "where": "IJRASET, paper 63184"
  }
];

export const tools: Tool[] = [
  {
    "kind": "Mostly",
    "list": "Python and SQL"
  },
  {
    "kind": "Data and models",
    "list": "Pandas, NumPy, Scikit-learn, TensorFlow, PyTorch, OpenCV"
  },
  {
    "kind": "Web",
    "list": "JavaScript, TypeScript, React, Node.js, FastAPI, Flask, Django"
  },
  {
    "kind": "Also",
    "list": "Java, C++, Docker, Git, Google Cloud"
  }
];
