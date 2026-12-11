export interface TeamMember {
  id: string
  name: string
  photo: string
  role: string
  linkedinName?: string
  linkedinUrl?: string
  background?: string
  contribution?: string
  highlights?: string[]
  fullPhoto: string
}

export const team: TeamMember[] = [
  {
    id: "ambrose",
    name: "Ambrose Okwach Odima",
    photo: "team/ambrose_odima_1.jpeg",
    role: "Founder & Executive Lead",
    linkedinName: "Ambrose Okwach Odima",
    linkedinUrl: "https://www.linkedin.com/in/ambrose-okwach-odima-1929602b9",
    background: "Bachelor of Science in Horticulture",
    contribution:
      "I provide strategic leadership and coordinate the organization's programmes and partnerships.",
    highlights: [
      "Teach For Kenya Eagles Den – Best in Climate Education and Action.",
      "UPG Sustainability Leader, Class of 2026.",
      "FXB Global Climate Advocate, 2026",
      "Second runners-up in climate stories challenge at Africa Climate Forum.",
    ],
    fullPhoto: "team/full_photo/ambroseodima_full.jpeg",
  },
  {
    id: "gabriel",
    name: "Gabriel Lumumba",
    photo: "team/gabriel_lumumba_1.jpeg",
    role: "Vice Chair & Partnership Lead",
    linkedinName: "Gabriel Lumumba",
    linkedinUrl: "https://www.linkedin.com/in/gabriel-lumumba-12398218a",
    background: "Bachelor of Education",
    contribution:
      "As Partnerships Lead, I build relationships with potential partners, engage stakeholders, and explore collaborations and funding opportunities that support our work.",
    highlights: [
      "Teaching, school leadership, and community engagement.",
    ],
    fullPhoto: "team/full_photo/gabriellumumba_full.jpeg",
  },
  {
    id: "boletta",
    name: " Boletta Mileno Ngere",
    photo: "team/boletta_mileno_1.jpeg",
    role: "Secretary & Operations Lead",
    linkedinName: "Boletta Mileno Ngere",
    linkedinUrl: "https://www.linkedin.com/in/bolettamileno",
    background: "BA Sociology",
    contribution: "Organizational coordination, administrative management and overseeing day-to-day operations.",
    highlights: [""],
    fullPhoto: "team/full_photo/boletta_full.jpeg",
  },
  {
    id: "hosine",
    name: "Hosine Binge",
    photo: "team/hosine_binge_1.jpeg",
    role: "Communication & Digital Lead",
    linkedinName: "",
    linkedinUrl: "",
    background: "Hospitality Management (Specialization in Food Production) ",
    contribution:
      "Lead digital storytelling, brand communications, and content creation across our platforms.",
    highlights: [
      "Computer proficiency, Hospitality Management and Food Production.",
    ],
    fullPhoto: "team/full_photo/binge_full.jpeg",
  },
  {
    id: "bellamy",
    name: "Bellamy Lubanga",
    photo: "team/bellamy_lubanga_1.jpeg",
    role: "Programs & Impact Lead",
    linkedinName: "",
    linkedinUrl: "",
    background: "Clinical Medicine and Community Health",
    contribution: "I support program development, stakeholder engagement",
    highlights: [
      "Teach For Kenya Fellow, working to advance educational equity and improve learning outcomes.",
      "Youth mentorship and psychosocial support through the Shamiri Fellowship.",
    ],
    fullPhoto: "team/full_photo/bellamy_full.jpeg",
  },
  {
    id: "sherlyne",
    name: "Sherlyne Natasha",
    photo: "team/sherylyne_natasha_1.jpeg",
    role: "Treasurer & Finance Lead",
    linkedinName: "Sherlyne Natasha",
    linkedinUrl: "https://www.linkedin.com/in/sherlyne-n-2a55b8208",
    background: "Bachelor of Education",
    contribution:
      "As Treasurer and Finance Lead, I oversee financial planning, budgeting, record-keeping and accountability to support the organisation's effective use of resources.",
    highlights: [
      "Teach For Kenya Fellow working under-resourced school communities.",
    ],
    fullPhoto: "team/full_photo/sherlyne_full.jpeg",
  },
  {
    id: "allan",
    name: "Allan Abok",
    photo: "team/allan_abok_1.jpeg",
    role: "Tech & Web Development Lead",
    linkedinName: "Allan Abok",
    linkedinUrl: "https://www.linkedin.com/in/allan-abok-28945a330/",
    background: "Bachelor of Science, Computer Science",
    contribution:
      "Designs, builds, and maintains both the client-facing front end and the server-side back end of web applications features.",
    highlights: [""],
    fullPhoto: "team/full_photo/allan_abok_full.jpeg",
  },
]
