/* =====================================================================
   CONTENT FILE: this is the only file you need to edit.

   HOW IT WORKS
   - Replace the text between the quotes "like this".
   - Anything that starts with  ✎  is a placeholder. It shows on the site as a
     dashed box so you can spot what is left to fill in. Delete the ✎ and write
     your own words. Use Ctrl+F (or Cmd+F) and search for  ✎  to find the rest.
   - Nothing is compulsory. Leave a field as "" (or [] for lists) and it simply
     will not appear. Delete a whole entry { ... } to remove it. Copy an entry
     (from the { to the matching }, plus its comma) to add another.
   - Keep the quote marks and commas. If the site goes blank, a quote or comma
     is probably missing: look at the line the browser console mentions.
   - Pictures: put the file in the images folder, then write its path, e.g.
     "images/eoin-1.jpg". Files you want people to download (CV, slides)
     go in the files folder, e.g. "files/eoin-slides.pdf".
   - Every project, talk, event and activity shows a dashed "screenshot / photo
     goes here" frame beside its text. The FIRST picture in its images list fills
     that frame; any further pictures appear as a small gallery under the text.
     The About section works the same way through  about.image  below.
   ===================================================================== */

window.SITE = {

  /* ---------- BASICS ---------- */
  first: "Halim",
  last: "Adam",
  role: "Immersive Software Engineering student at the University of Limerick",
  lede: "First-year student who enjoys finding solutions, having a challenge, and eating food.",
  photo: "images/pfp.webp",                         // e.g. "images/photo.jpg"  (leave "" to show the photo frame placeholder)
  photoAlt: "Portrait of Halim Adam",
  linkedin: "https://www.linkedin.com/in/halim-adam-swe",   // required by the assignment
  github: "https://github.com/halimadam",
  email: "halimadam.swe@gmail.com",
  cv: "",                            // e.g. "files/halim-adam-cv.pdf"  (see HOW-TO-EDIT.md about phone numbers)

  /* ---------- ABOUT ME (homepage) ---------- */
  about: {
    title: "About me",
    image: { src: "images/about.png", alt: "Halim Adam shaking hands with Principal Liam O'Mahoney at his graduation ceremony in Mungret Community College." },
    bio: [
      "I'm a first-year Immersive Software Engineering student at the University of Limerick with a strong maths foundation (577 Leaving Cert points, H1 in Applied Maths), building in Java and C.",
      "I'm analytical, disciplined and competitive. I placed in two regional IMTA maths quizzes, scored 93% in a modelling project, and I'm now building a robot for a Robocode competition. I'm a reliable team member who takes ownership of the work.",
      "I want to make an impact wherever I work, and find solutions that actually improve peoples lives."
    ],
    keySkills: ["Java", "Python", "C", "Git and GitHub", "GitHub Actions", "AWS CDK", "Astro"],
    careerInterests: [
      "HealthTech | MedTech",
      "Startups where I can make a real difference"
    ]
  },

  /* ---------- LEARN MORE (values and strengths) ---------- */
  learn: {
    title: "Learn more",
    intro: "As someone who hadn't held much interest in software until starting at ISE, I'm aiming to grow as much as possible, and learn everything I can about software and programming. Coming from a family of doctors and nurses, I have decided to take a different path in life and pursue something I find to be a challenge. I have always had a variety of interests as I grew up, from learning different languages (not programming ones!) to playing all kinds of sport, so becoming a software engineer is just a new chapter in my life.",
    strengths: [
      { name: "Analytical", note: "Snooker modelling project - Applied Mathemetics" },
      { name: "Disciplined", note: "Consistent home workouts and calorie tracking" },
      { name: "Takes ownership", note: "Tines hackathon - homepage for VolunteerHub" }
    ],
    values: [
      {
        name: "Honesty",
        why: "Being honest is what makes us human and allows us to connect with others.",
        how: "I like to be clear on what I can do, and share my ideas on what we can do better.",
        example: "Gave honest feedback to my teammates on a Computer Organisation group project."
      },
      {
        name: "Consistency",
        why: "",
        how: "",
        example: ""
      },
      {
        name: "Curiousity",
        why: "",
        how: "",
        example: ""
      }
    ],
    /* Evidence from your CV that could back up the values above. Edit or delete. */
    evidence: [
      { title: "IMTA regional maths quizzes", text: "Placed 2nd (Junior Cert) and 3rd (Leaving Cert) as part of a school team, and won trophies and badges. It taught me teamwork under time pressure." },
      { title: "Hardware Analysis Tool", text: "A team Java project where I built the memory hierarchy explorer. ✎ What did you learn about working in a team?" }
    ]
  },

  /* ---------- WHAT I KNOW (skills, education, experience) ---------- */
  know: {
    title: "What I know",
    skills: [
      { group: "Programming", items: ["Java", "Python", "C", "TypeScript"] },
      { group: "Tools and cloud", items: ["Git and GitHub", "GitHub Actions", "AWS CDK"] },
      { group: "Web and testing", items: ["Astro", "Vitest"] },
      { group: "Maths", items: ["Applied maths", "Mathematical modelling"] },
      { group: "Spoken languages", items: ["English", "French"] }
    ],
    education: [
      { title: "BSc/MSc Immersive Software Engineering", where: "University of Limerick", when: "Sep 2026 to present", note: "" },
      { title: "Leaving Certificate", where: "Mungret Community College", when: "Sep 2020 to Jun 2026", note: "578 points. Applied Maths H1." }
    ],
    experience: [
      { title: "Engineering placement (LCVP)", where: "Kirby Group Engineering", when: "Feb 2025", note: "One-week placement. Completed a short cybersecurity course set by the team." },
      { title: "Retail placement (Transition Year)", where: "Ryan's Raheen Centra", when: "Jan 2024", note: "One-week placement. Trusted on day one to serve customers at the till, and stocked shelves." }
    ],
    certificates: [
      { title: "LCETB Culinary Certificate", when: "Transition Year" },
      { title: "CPR Certificate", when: "Transition Year" }
    ]
  },

  /* ---------- PROJECTS ---------- */
  projects: {
    title: "Projects",
    intro: "",
    items: [
      {
        title: "Robocode robot",
        status: "In progress",
        date: "2026",
        context: "Class competition",
        summary: "Designing and tuning a robot's movement, targeting and strategy for a league and 1v1 playoffs.",
        tags: ["Java"],
        links: [],                   // e.g. [{ label: "Source code", url: "https://github.com/..." }]
        images: [ { src: "images/project-robocode.webp", alt: "Robocode arena with two robots, Aliens and PahPineapple, each at 100 energy" } ]
      },
      {
        title: "Hardware Analysis Tool",
        status: "",
        date: "Oct 2026",
        context: "Team project, Computer Organisation",
        summary: "A team Java program that reads a Linux machine's CPU, cache, memory, PCI and USB details into a report, with HTML export and an interactive menu.",
        mine: "I built the memory hierarchy explorer: stride and pointer-chase timing tests that measure CPU cache line size and cache sizes, checked against the values the OS reports.",
        tags: ["Java", "Git and GitHub"],
        links: [{ label: "Repository", url: "https://github.com/fionnmowlds07-a11y/CompOrg-project" }],
        images: [ { src: "images/project-hardware-tool.webp", alt: "Hardware Analysis Tool output: stride test results for CPU cache line size" } ]
      },
      {
        title: "Blog with a CI/CD pipeline",
        status: "",
        date: "Sep to Oct 2026",
        context: "CS4421 DevOps",
        summary: "A blog built and deployed through an automated GitHub Actions pipeline, with AWS infrastructure defined as code (CDK) and Vitest tests.",
        tags: ["Astro", "TypeScript", "GitHub Actions", "AWS CDK", "Vitest"],
        links: [{ label: "Repository", url: "https://github.com/halimadam/CS4421-Astro-Blog" }],
        images: [ { src: "images/project-blog.webp", alt: "Homepage of the blog: A little life between the shots" } ]
      },
      {
        title: "Snooker shot modelling",
        status: "",
        date: "Mar 2026",
        context: "Leaving Cert Applied Maths, 93%",
        summary: "Modelled a snooker pot over four iterations using momentum, restitution and friction. Found the optimal impact angle (about 27°) and the minimum cue-ball speed (about 0.94 m/s).",
        tags: ["Applied maths", "Modelling"],
        links: [],
        images: [ { src: "images/project-snooker.webp", alt: "Hand-drawn diagram of the snooker shot model, showing the cushion, the ball and the impact angle" } ]
      }
    ]
  },

  /* ---------- WHAT I LEARNED FROM OTHERS (talks and speakers) ----------
     The assignment asks for at least four. Each has your rough notes plus
     reflection prompts. Fill in the reflection boxes in your own words. */
  talks: {
    title: "What I learned from others",
    intro: "",
    items: [
      {
        title: "Career talk: from final-year project to funded startups",
        speaker: "Eoin O'Brien",
        speakerRole: "Founder of Tracworx and Stokka, ISE advisory board member",
        date: "18 Nov 2026",
        notes: [
          "Founded Tracworx with two others in his final year, and it doubled as his final year project.",
          "They provided software and tracking hardware, originally to help University Hospital Limerick with patient tracking.",
          "When Covid hit they pivoted: the same technology became distance-tracking software in wearable hardware. They received a lot of funding (Verizon, VC and others).",
          "Was later asked to join the ISE advisory board, and founded Stokka, a profitable ERP for inventory tracking and management that also received sizable funding.",
          "Advice on finding connections, capital funding, and being ambitious."
        ],
        keyMessage: "✎ What were the key messages?",
        surprise: "✎ What surprised you?",
        challenged: "✎ What challenged your thinking?",
        career: "✎ How might this influence your career decisions?",
        images: [ { src: "images/talk-eoin-obrien.webp", alt: "Eoin O'Brien presenting Problems, Pivots, Profits to the class" } ],
        slides: "",                  // e.g. "files/eoin-slides.pdf"
        link: ""                     // e.g. a LinkedIn post or the speaker's website
      },
      {
        title: "ISE residency talk",
        speaker: "Third-year ISE students",
        speakerRole: "",
        date: "✎ date",
        notes: [
          "Advice from the third years on residency.",
          "Pfizer internship: a long application process.",
          "Provizio (radar).",
          "They have worked at different companies, and not all of them the same type.",
          "Talk to people to get promoted, and learn to work through both the work and the socialising."
        ],
        keyMessage: "✎ What were the key messages?",
        surprise: "✎ What surprised you?",
        challenged: "✎ What challenged your thinking?",
        career: "✎ How might this influence your career decisions?",
        images: [
          { src: "images/talk-residency-1.webp", alt: "Two third-year ISE students presenting The ISE Journey" },
          { src: "images/talk-residency-2.webp", alt: "The ISE Journey residency talk, seen from the back of the room" }
        ],
        slides: "",
        link: ""
      },
      {
        title: "Research talk",
        speaker: "✎ speaker name",
        speakerRole: "",
        date: "✎ date",
        notes: [
          "The speaker did arts in college, then computer science, then sustainability.",
          "They travelled around the world on Erasmus."
        ],
        keyMessage: "✎ What were the key messages?",
        surprise: "✎ What surprised you?",
        challenged: "✎ What challenged your thinking?",
        career: "✎ How might this influence your career decisions?",
        images: [
          { src: "images/talk-shannonside-1.webp", alt: "Shannonside Capital talk: Sustainable competitive advantage, a Zoopla case study" },
          { src: "images/talk-shannonside-2.webp", alt: "Shannonside Capital group discussion slide on the restaurant business" }
        ],
        slides: "",
        link: ""
      },
      {
        title: "How to do everything right and still fail",
        speaker: "Dr George Dierberger",
        speakerRole: "",
        date: "18 Nov 2026",
        notes: [
          "Surround yourself with people who will support you, not people who will drag you down.",
          "Ask: is it real, can you win, is it worth it?"
        ],
        keyMessage: "✎ What were the key messages?",
        surprise: "✎ What surprised you?",
        challenged: "✎ What challenged your thinking?",
        career: "✎ How might this influence your career decisions?",
        images: [ { src: "images/talk-george-dierberger.webp", alt: "Dr George Dierberger speaking in front of his title slide" } ],
        slides: "",
        link: ""
      },
      {
        title: "Interview skills, tips and tricks",
        speaker: "Sinead English",
        speakerRole: "Founder and CEO of Hilt",
        date: "✎ date",
        notes: [
          "A talk on interview skills, with tips and tricks, from the founder of Hilt."
        ],
        keyMessage: "✎ What were the key messages?",
        surprise: "✎ What surprised you?",
        challenged: "✎ What challenged your thinking?",
        career: "✎ How might this influence your career decisions?",
        images: [ { src: "images/talk-hilt.webp", alt: "Sinead English, founder of Hilt, presenting to the class" } ],
        slides: "",
        link: ""
      }
    ]
  },

  /* ---------- ENGAGING WITH INDUSTRY (Career Connect, networking, employers) ---------- */
  industry: {
    title: "Engaging with industry",
    intro: "✎ Which events or activities are you reflecting on (e.g. Career Connect, a hackathon, an employer visit)?",
    items: [
      {
        title: "Career Connect",
        date: "✎ date",
        expectations: "✎ What did you expect before the event?",
        learned: "✎ What did you learn about employers and residency opportunities?",
        stoodOut: "✎ Which conversations or interactions stood out?",
        actions: "✎ What will you do as a result?",
        images: [],
        link: ""
      }
    ]
  },

  /* ---------- BEYOND THE CLASSROOM (volunteering, societies, community) ---------- */
  beyond: {
    title: "Beyond the classroom",
    intro: "",
    items: [
      {
        title: "Tines x ISE Hackathon",
        role: "Team member, built the homepage for VolunteerHub",
        date: "2 Dec 2026",
        contribution: "✎ What did you contribute?",
        impact: "✎ What was the impact on others?",
        growth: "✎ What was the impact on your own development?",
        skills: [],                  // e.g. ["Teamwork", "Leadership"]
        images: [
          { src: "images/tines-1.webp", alt: "The team presenting their VolunteerHub homepage to the room" },
          { src: "images/tines-2.webp", alt: "Teammates gathered together while planning" },
          { src: "images/tines-3.webp", alt: "Four teammates around a laptop and a whiteboard" },
          { src: "images/tines-4.webp", alt: "The team presenting the project while others watch" },
          { src: "images/tines-5.webp", alt: "Wide shot of the hackathon room" },
          { src: "images/tines-6.webp", alt: "A Tines talk slide, From two founders to a unicorn" }
        ],
        link: ""
      }
    ]
  },

  /* ---------- HOW I DEVELOPED THIS YEAR ---------- */
  year: {
    title: "How I developed this year",
    intro: "✎ A short overview of how you have grown this year.",
    /* The assignment requires evidence of both of these. */
    required: [
      { title: "Library Skills Programme", done: "✎ Completed on (date)", note: "✎ What did you take from it?", images: [] },
      { title: "Assignment Toolkit", done: "✎ Completed on (date)", note: "✎ What did you take from it?", images: [] }
    ],
    /* Each activity follows Situation, Learning, Application, Next step. */
    items: [
      {
        title: "Blog with a CI/CD pipeline (CS4421)",
        situation: "Built and deployed an Astro blog with an automated GitHub Actions pipeline and AWS infrastructure as code.",
        learning: "✎ What did you learn?",
        application: "✎ How have you applied, or how will you apply, it?",
        next: "✎ What development remains?",
        images: []
      },
      {
        title: "Hardware Analysis Tool (Computer Organisation)",
        situation: "Worked in a team to build a Java tool that reports on a Linux machine's hardware, and built the memory hierarchy explorer.",
        learning: "✎ What did you learn?",
        application: "✎ How have you applied, or how will you apply, it?",
        next: "✎ What development remains?",
        images: []
      },
      {
        title: "✎ Workshop, certification or training activity",
        situation: "✎ What was the activity?",
        learning: "✎ What did you learn?",
        application: "✎ How have you applied, or how will you apply, it?",
        next: "✎ What development remains?",
        images: []
      }
    ]
  },

  /* ---------- WHERE AM I GOING NEXT ---------- */
  next: {
    title: "Where I'm going next",
    intro: "✎ How has your professional identity changed this year, and what impression do you want employers to have of you?",
    /* 3 to 5 goals for the next 12 months. */
    goals: [
      { goal: "✎ Goal 1", why: "✎ Why it matters", actions: "✎ What you will do", target: "✎ target date" },
      { goal: "✎ Goal 2", why: "✎ Why it matters", actions: "✎ What you will do", target: "✎ target date" },
      { goal: "✎ Goal 3", why: "✎ Why it matters", actions: "✎ What you will do", target: "✎ target date" }
    ],
    /* 5 to 10 resources (books, podcasts, blogs, newsletters, learning platforms). */
    reading: [
      { title: "✎ Resource 1", by: "✎ author or host", type: "Book", note: "✎ One line on why it helps.", url: "" },
      { title: "✎ Resource 2", by: "", type: "Podcast", note: "✎ One line.", url: "" },
      { title: "✎ Resource 3", by: "", type: "Blog", note: "✎ One line.", url: "" },
      { title: "✎ Resource 4", by: "", type: "Newsletter", note: "✎ One line.", url: "" },
      { title: "✎ Resource 5", by: "", type: "Learning platform", note: "✎ One line.", url: "" }
    ]
  },

  /* ---------- HOBBIES ---------- */
  hobbies: {
    title: "Away from the keyboard",
    intro: "",
    items: [
      { name: "Basketball", note: "", images: [] },
      { name: "Table tennis", note: "", images: [] },
      { name: "Pool", note: "", images: [] },
      { name: "Reading", note: "", images: [] },
      { name: "Anime and manga", note: "", images: [] },
      { name: "Chess", note: "", images: [] }
    ]
  },

  /* ---------- CONTACT ---------- */
  contact: {
    title: "Get in touch",
    text: "The best way to reach me is on LinkedIn."
  }
};
