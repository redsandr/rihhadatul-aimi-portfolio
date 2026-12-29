// Every fact shown in the game comes from this file. Small talk lives in talk.js.
// Sources: public/cv, the project repositories, the thesis record, and the
// owner’s 2026 portfolio PDF. Keep limits next to the numbers they qualify.

const base = "../";
export const website = "../web/";
export const media = (file) => `${base}media/${file}`;
export const cvFile = (file) => `${base}cv/${file}`;

export const person = {
  name: "Rihhadatul Aimi",
  nick: "Sebas",
  email: "aimirihad@gmail.com",
  github: "https://github.com/redsandr",
  linkedin: "https://www.linkedin.com/in/rihhadatul-aimi/",
  medium: "https://aimirihad.medium.com",
};

export const claims = [
  {
    id: "ledger",
    place: "Ledger desk",
    short: "Books",
    claim: "I can make the books agree.",
    task: "The satay cook’s book and his bank disagree. Find the three entries behind the difference.",
    lead: "At Flowistic I set up the accounting from the chart of accounts upward, then rebuilt four months of history from bank statements and receipts.",
    facts: [
      ["72", "accounts in the chart I set up"],
      ["4", "bank accounts reconciled, in IDR, USD and CNY"],
      [
        "Apr to Jul 2026",
        "rebuilt from statements, receipts and reimbursements",
      ],
    ],
    steps: [
      [
        "Set up",
        "Chart of accounts, general journal, ledgers and trial balance.",
      ],
      ["Rebuild", "Reconstruct old transactions from source documents."],
      ["Reconcile", "Match four accounts and chase what’s missing."],
      ["Report", "Operating expenses, cash flow, cost projections and risks."],
    ],
    more: "I also handled PPh 21, Coretax registration, BPJS coordination and payroll. Before that I was a junior auditor intern at KAP Suryadi dan Rizal, where I verified financial data and wrote up working papers.",
    limit:
      "Client books are private, so there’s no file to open here. The puzzle uses made-up numbers. Ask me about the method, or ask for a reference.",
    links: [
      ["Finance CV (PDF)", cvFile("Rihhadatul_Aimi_Finance_Accounting_CV.pdf")],
    ],
  },
  {
    id: "fskill",
    place: "fskill bench",
    short: "fskill",
    claim: "I turned that work into a tool.",
    task: "An AI agent proposes three corrections. Approve the ones with proof and send the rest back.",
    lead: "fskill is a skill for AI agents like Claude Code, Codex and ChatGPT. It traces a wrong figure in Excel or CSV books to its source rows, tests a correction on a copy, and waits for a person to approve it.",
    facts: [
      ["2.2.1", "latest release, December 2026"],
      ["14", "example workbooks you can try"],
      [
        "5 of 5",
        "corrections tested before being shown, against 0 of 5 for plain chat",
      ],
    ],
    steps: [
      ["Ask", "Point the agent at a ledger and ask in plain words."],
      ["Trace", "It names the file, sheet and row behind each figure."],
      ["Test", "The proposed journal runs on a copy first."],
      ["Approve", "Only a person can apply it to the real ledger."],
    ],
    more: "The part I care about most is refusal. When fskill can’t trace a figure, it says so. The showcase site lets you play through a full review in the browser.",
    limit:
      "The 5 of 5 result comes from a small test I wrote and graded myself: 12 cases, one run each, with Claude Haiku. In that test fskill also used about 23% more tokens and took longer than plain chat.",
    images: [
      [
        "fskill-site.webp",
        "Home page of the fskill showcase, headed Every Number Traceable",
      ],
      [
        "fskill-demo.webp",
        "fskill demo showing the ledger row and bank row that explain a difference",
      ],
    ],
    links: [
      ["Play the fskill demo", "https://fskill-umber.vercel.app"],
      ["Read the code", "https://github.com/redsandr/fskill"],
    ],
  },
  {
    id: "rag",
    place: "Filing archive",
    short: "Filings",
    claim: "I make AI show its source.",
    task: "Three statements came out of a language model. Click the sentence that backs each one, or refuse it.",
    lead: "RAG Variance Explainer answers questions about why a company’s numbers moved, using its own SEC filings. If a quotation isn’t in the filing, the answer isn’t shown.",
    facts: [
      ["10-K, 10-Q", "filings it reads"],
      ["2 searches", "keyword and semantic, merged and then reranked"],
      ["0", "answers shown when the quotes don’t match"],
    ],
    steps: [
      ["Read", "Pull the management discussion out of each filing."],
      ["Search", "Merge keyword and semantic results, then rerank."],
      ["Draft", "A language model writes a structured answer."],
      ["Check", "Every quote must exist in the text, or the app refuses."],
    ],
    more: "It runs locally and works with a local model or a hosted one. The public site walks through one reviewed case about Johnson & Johnson’s sales in Europe.",
    limit:
      "The public site is a fixed walkthrough, not a live model. A quote that exists doesn’t prove the explanation around it is right, so read the filing before you rely on it.",
    images: [
      [
        "rag-case.webp",
        "Reviewed Johnson & Johnson case on the RAG Variance Explainer site",
      ],
    ],
    links: [
      [
        "Open the reviewed case",
        "https://rag-variance-explainer.vercel.app/example",
      ],
      ["Read the code", "https://github.com/redsandr/rag-variance-explainer"],
      ["Case study on my website", `${website}#/case/rag`],
    ],
  },
  {
    id: "cognifi",
    place: "Warung kopi",
    short: "Investors",
    claim: "I can hear a bad trade coming.",
    task: "Four investors are talking over coffee. Name the bias you hear, or let it pass.",
    lead: "CogniFi reads Indonesian retail-investor posts and flags FOMO, loss aversion and confirmation bias. It runs on rules, so each flag can point to the words that caused it.",
    facts: [
      ["94.7%", "accuracy on 150 held-out cases"],
      ["1,193", "real posts, labelled for the dataset"],
      ["1,307", "terms in the lexicon, with 57 context rules"],
    ],
    steps: [
      ["Filter", "Let analytical and educational posts through."],
      ["Context", "Look up the price and score the wording."],
      ["Adjust", "Apply context rules and a confidence threshold."],
      ["Pause", "Show counter-evidence before the trade."],
    ],
    more: "On the same 150 cases, Gemini 3 Flash scored 76.4% zero-shot. It dropped most on posts that mix Indonesian and English. I wrote this up in The Behavioral Layer Gap and published the dataset.",
    limit:
      "The score describes one test set from one project. It says nothing about trading results. The posts in this puzzle were written for the game and aren’t from the dataset.",
    links: [
      ["Read the code", "https://github.com/redsandr/cognifi"],
      ["Case study on my website", `${website}#/case/cognifi`],
      [
        "Open the dataset",
        "https://huggingface.co/datasets/redsandr/cognifi-investor-bias",
      ],
      [
        "Read the paper",
        "https://www.researchgate.net/publication/403038697_The_Behavioral_Layer_Gap_Domain-Specific_Interpretability_Challenges_Scale_in_Low-Resource_Safety-Critical_Classification_Evidence_from_Cognitive_Bias_Detection_in_Indonesian_Retail_Investor_Text",
      ],
    ],
  },
  {
    id: "gallery",
    place: "3D corner",
    short: "3D",
    claim: "I build places that don’t exist.",
    task: "This room starts as wires. Drag the handle until it’s finished.",
    lead: "I built a school horror game in 2014 and I’ve taken 3D seriously since 2018: abandoned rooms, a horror corridor, portraits and small clay-like scenes. In the game they hang in a gallery behind my desk, and you can walk into five of them.",
    facts: [
      ["2014", "first horror game, built in Unity with C#"],
      ["2018", "the year 3D got serious"],
      ["10", "finished pieces shown here"],
      ["2", "environments published on ArtStation"],
    ],
    steps: [
      ["Wireframe", "Structure and scale first."],
      ["Solid", "Check form before any material."],
      ["Render", "Materials, candles, one window."],
      ["Adjust", "Lift the shadows and warm the light."],
    ],
    more: "Abandon Witch Room was built in Blender and finished in Photoshop. Madness Corridor was built in Blender.",
    limit:
      "These are personal pieces, not client commissions. The four stages are the ones I published on ArtStation, and the first two were captured from a slightly different camera.",
    links: [
      [
        "Abandon Witch Room on ArtStation",
        "https://www.artstation.com/artwork/yJG409",
      ],
      [
        "Madness Corridor on ArtStation",
        "https://www.artstation.com/artwork/2qVVEa",
      ],
      ["The 3D section of my website", `${website}#worlds`],
    ],
  },
  {
    id: "sate",
    place: "Sate stall",
    short: "Customers",
    claim: "I’ve had to sell things, too.",
    task: "The kitchen now only does delivery. Fill the menu so it reaches 110 orders without overloading the grill.",
    lead: "At Sate Matang Paknek I led the move from a sit-down restaurant to a delivery-only kitchen. For Aceh Ambil Peran I ran a youth campaign with Paragon Corp.",
    facts: [
      [
        "450,000+",
        "organic reach in one month for Aceh Ambil Peran, 4.5 times the target",
      ],
      ["No. 1", "satay ranking on local delivery apps for Sate Matang Paknek"],
      ["240.6K", "views on one Sate Matang video"],
    ],
    steps: [
      ["Listen", "Research what people in Aceh already care about."],
      ["Shape", "Turn it into a menu, a guideline or a content plan."],
      ["Publish", "Make the videos and visuals."],
      ["Measure", "Read the platform numbers and adjust."],
    ],
    more: "I also planned content for the beauty account @erennnnjuslim, handled partnerships remotely for Aureon Automotive in Germany, and worked on the SigapMPASI landing page for parents starting babies on solid food.",
    limit:
      "These figures come from my own project portfolio, and an outside party hasn’t checked them. The dishes, minutes and order counts in the puzzle are made up.",
    images: [
      [
        "sate-matang.webp",
        "Sate Matang video frame showing skewers on a smoking grill",
      ],
      [
        "aceh-berperan.webp",
        "Cover of the Aceh Berperan project guide for Paragon Corp",
      ],
      [
        "sigap-mpasi.webp",
        "SigapMPASI landing page for parents starting solid food",
      ],
    ],
    links: [
      ["Creative CV (PDF)", cvFile("Rihhadatul_Aimi_Creative_3D_CV.pdf")],
    ],
  },
];

export const claimById = Object.fromEntries(claims.map((c) => [c.id, c]));

// Receipts scattered over the town. Together they make the career history.
export const receipts = [
  {
    id: "flyrank",
    track: "ai",
    short: "FlyRank AI",
    span: [2026.42, 2027],
    when: "Jun 2026 to now",
    title: "Backend AI Engineering Intern",
    org: "FlyRank AI, remote",
    text: "Backend AI work for an organic-growth platform.",
  },
  {
    id: "flowistic",
    track: "books",
    short: "Flowistic",
    span: [2026.42, 2026.83],
    when: "Jun to Oct 2026",
    title: "Finance Specialist",
    org: "Flowistic",
    text: "Built the accounting workflow, reconciled four accounts in three currencies, and supported tax and payroll.",
  },
  {
    id: "degree",
    track: "books",
    short: "Accounting degree",
    span: [2020.58, 2026.42],
    when: "Aug 2020 to May 2026",
    title: "Bachelor of Accounting",
    org: "Universitas Syiah Kuala, Banda Aceh",
    text: "Accounting degree, finished with a thesis on Indonesia’s Coretax system.",
  },
  {
    id: "thesis",
    track: "books",
    short: "Coretax thesis",
    span: [2026.3, 2026.42],
    when: "May 2026",
    title: "Thesis: trust and Coretax",
    org: "Universitas Syiah Kuala",
    text: "Surveyed small businesses in Banda Aceh using the UTAUT 3 model. Effort expectancy and habit were linked to the intention to use Coretax.",
    link: [
      "University record",
      "https://etd.usk.ac.id/search/index.php?p=baca&bacaID=1715387&page=1",
    ],
  },
  {
    id: "beauty",
    track: "people",
    short: "Beauty content",
    span: [2025.08, 2026.08],
    when: "Feb 2025 to Jan 2026",
    title: "Content Manager",
    org: "Freelance, beauty sector",
    text: "Planned content pillars and visual stories for TikTok and Instagram, and tracked how the audience responded.",
  },
  {
    id: "peran",
    track: "people",
    short: "Aceh Ambil Peran",
    span: [2025.42, 2025.83],
    when: "Jun to Oct 2025",
    title: "Lead Content Specialist",
    org: "Aceh Ambil Peran",
    text: "Led cultural research, campaigns and community work with partners.",
  },
  {
    id: "paknek",
    track: "people",
    short: "Sate Matang Paknek",
    span: [2024.67, 2025.83],
    when: "Sep 2024 to Oct 2025",
    title: "Lead",
    org: "Sate Matang Paknek",
    text: "Restructured the digital menu and led the move to a cloud kitchen.",
  },
  {
    id: "aureon",
    track: "people",
    short: "Aureon Automotive",
    span: [2024.08, 2026.0],
    when: "Feb 2024 to Dec 2025",
    title: "Partnership Leader",
    org: "Aureon Automotive, remote",
    text: "Handled outreach and stakeholder communication for a German electric motorcycle startup.",
  },
  {
    id: "audit",
    track: "books",
    short: "Audit internship",
    span: [2024.33, 2024.5],
    when: "May to Jun 2024",
    title: "Junior Auditor Intern",
    org: "KAP Suryadi dan Rizal",
    text: "Verified financial data and documented findings in audit working papers.",
  },
  {
    id: "threed",
    track: "art",
    short: "3D freelance",
    span: [2018.08, 2025.25],
    when: "Feb 2018 to Mar 2025",
    title: "3D Generalist",
    org: "Freelance",
    text: "Modeled and rendered scenes and characters.",
  },
  {
    id: "manifesto",
    track: "art",
    short: "Sebastianisme",
    span: [2025.17, 2025.29],
    when: "Mar 2025",
    title: "Sebastianisme",
    org: "Manifesto, in Indonesian",
    text: "A long piece of philosophy I wrote about thinking without inherited dogma. It’s opinionated.",
    link: ["Read it on GitHub", "https://github.com/redsandr/Sebastianisme"],
  },
];

// Rows of the timeline. Spans are decimal years taken from each entry’s dates.
export const tracks = [
  ["art", "3D and writing"],
  ["books", "Accounting"],
  ["people", "Campaigns and partners"],
  ["ai", "AI"],
];

export const profile = {
  title: "One habit, several trades.",
  lead: "I don’t like taking things on trust. I checked other people’s accounts before I built AI, and the AI I build has to show where its answer came from. This town works the same way.",
  trades: [
    [
      "Books",
      "An accounting degree, an audit internship, and one company’s accounts rebuilt from bank statements.",
    ],
    [
      "AI",
      "fskill, RAG Variance Explainer and CogniFi. Each one points at the row, quote or word behind its answer. I’m now a backend AI engineering intern at FlyRank AI.",
    ],
    [
      "3D",
      "Rooms, portraits and small clay-like scenes since 2018. They hang in a gallery behind my desk.",
    ],
    [
      "People",
      "A satay kitchen, a youth campaign in Aceh, and partnerships for a German electric motorcycle startup. The motorbike parked outside isn’t one of theirs. It’s a two-stroke, and it’s mine.",
    ],
  ],
  manifesto:
    "In March 2025 I published Sebastianisme, a manifesto in Indonesian about thinking without inherited dogma. I put it on IPFS so no single server or authority could take it down. It says it isn’t a dogma either.",
  links: [
    [
      "Read Sebastianisme on GitHub",
      "https://github.com/redsandr/Sebastianisme",
    ],
    ["Read my writing on Medium", "https://aimirihad.medium.com"],
  ],
};

// What Sebas says after each stamp.
export const remarks = {
  ledger:
    "You had three entries to find. The real job had four months of them, in three currencies.",
  fskill:
    "Sending a correction back is part of the job. fskill has to ask a person before it changes anything.",
  rag: "Refusing is allowed. The app does it too when a quote isn’t in the filing.",
  cognifi:
    "Those posts were in Indonesian because the ones I labelled were too. The slang is half the work.",
  gallery:
    "The pictures on my wall are the real renders. The room around them is drawn in code, one pixel at a time.",
  sate: "Once the tables are gone, the menu has to do all the work. That’s the job you just did.",
};

export const witchPasses = [
  ["Wireframe", "witch-room-wireframe.webp"],
  ["Solid", "witch-room-solid.webp"],
  ["Render", "witch-room-render.webp"],
  ["Finished", "witch-room-final.webp"],
];

export const artworks = [
  {
    name: "Abandon Witch Room",
    file: "witch-room-final.webp",
    text: "An abandoned room with a piano, candles and papers all over the floor.",
    slug: "witch-room",
  },
  {
    name: "French Revolution",
    file: "french-revolution.webp",
    text: "A portrait study of a woman in a heavy dark cloak, with hard sunlight across half her face.",
    tall: true,
  },
  {
    name: "Character film",
    file: "character-poster.jpg",
    video: "character.mp4",
    text: "A short film of a character under a single hard light.",
  },
  {
    name: "Madness Corridor",
    file: "madness-corridor.webp",
    text: "A horror corridor with one lamp and one door.",
    slug: "madness-corridor",
  },
  {
    name: "Talion",
    file: "talion.webp",
    text: "An armored figure in silhouette against a burning sky.",
  },
  {
    name: "Bathroom",
    file: "bathroom.webp",
    text: "The boys’ toilets from my first horror game. In 2014 DreadOut was all anyone talked about, so I kept going back to my junior high school to photograph it and study it. I modelled it in Blender, checked the scale in Autodesk and architecture tools, and built the game in Unity with C#. It got finished, and we showed a demo on Facebook. A friend has the files. This render is from June 2017.",
  },
  {
    name: "House",
    file: "house.webp",
    text: "A clay house in a pink forest.",
  },
  {
    name: "Tidy Room",
    file: "tidy-room.webp",
    text: "A small cutaway living room lit by one lamp.",
  },
  {
    name: "Komala",
    file: "komala.webp",
    text: "A sleepy koala and soft clouds.",
  },
  {
    name: "Brokoli",
    file: "brokoli.webp",
    text: "One piece of broccoli, taken seriously.",
  },
];

export const resumes = [
  [
    "AI engineering",
    "Retrieval, NLP and backend work",
    "Rihhadatul_Aimi_AI_Engineering_CV.pdf",
  ],
  [
    "Finance and accounting",
    "Reporting, reconciliation and tax",
    "Rihhadatul_Aimi_Finance_Accounting_CV.pdf",
  ],
  [
    "Creative and 3D",
    "3D, content and campaigns",
    "Rihhadatul_Aimi_Creative_3D_CV.pdf",
  ],
];

export const sebasLines = {
  hello: {
    text: "I’m Sebas, and I’m working late. My CV makes six claims, and you shouldn’t take my word for any of them. You steer. I’ll show you the proof.",
    options: [
      ["who", "Who are you?"],
      ["what", "What do we do here?"],
      ["real", "How much of this is real?"],
      ["hurry", "I only have a minute."],
    ],
  },
  halfway: {
    text: "We’ve started stamping things, good. Missions shows what’s left, and the map shows where I’ve dropped receipts. The motorbike outside my place is faster than walking.",
    options: [
      ["who", "Who are you?"],
      ["real", "How much of this is real?"],
      ["hurry", "I only have a minute."],
    ],
  },
  finished: {
    text: "All six checked. There’s only the letter left, and that one’s mine. If something still looks off, ask me about it directly. My email and CVs are in the red mailbox.",
    options: [
      ["@mail", "Walk to the mailbox"],
      ["who", "Who are you, though?"],
    ],
  },
  who: {
    text: "An accounting graduate from Banda Aceh and a backend AI engineering intern. I made a horror game in 2014 and I’ve done 3D seriously since 2018. It’s easier to follow on a timeline, so I kept a file.",
    options: [
      ["@profile", "Open the file"],
      ["why", "Why all three?"],
    ],
  },
  why: {
    text: "They all come down to checking. An audit asks for the document. My AI tools have to show the row or the quote. In a render, one wrong shadow gives the whole room away.",
    options: [
      ["@profile", "Open the file"],
      ["what", "What do we do here?"],
    ],
  },
  what: {
    text: "Walk around, or open Missions and press Follow: then gold dots on the ground lead the way. Six gold markers are my claims, each with a short puzzle you can solve or skip. Everything else is optional: the notice board has scary jobs, and some people from my games are wandering around.",
    options: [
      ["real", "How much of this is real?"],
      ["hurry", "I only have a minute."],
    ],
  },
  real: {
    text: "The jobs, projects, links and results are real. The numbers inside the puzzles are made up, because client books are private. The neighbours are made up, and so is every ghost. Each spot also says what its evidence doesn’t prove.",
    options: [
      ["what", "What do we do here?"],
      ["hurry", "I only have a minute."],
    ],
  },
  hurry: {
    text: "Then read the website. It’s one page, and it’s quicker than walking me around. My CVs are in the red mailbox if that’s all you need.",
    options: [
      ["@web", "Open the website"],
      ["@mail", "Go to the mailbox"],
      ["what", "Actually, I’ll play."],
    ],
  },
};
