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
  role: "[ISE] Student at the University of Limerick",
  lede: "First-year software engineer who enjoys finding solutions, taking on a challenge, and eating good food.",
  photo: "images/pfp.webp",                         // e.g. "images/photo.jpg"  (leave "" to show the photo frame placeholder)
  photoAlt: "Portrait of Halim Adam",
  linkedin: "https://www.linkedin.com/in/halim-adam-swe",   // required by the assignment
  github: "https://github.com/halimadam",
  email: "halimadam.swe@gmail.com",
  cv: "",                            // e.g. "files/halim-adam-cv.pdf". Setting this adds a "Download my CV" button inside About me
  footerCv: "files/halim-adam-cv.pdf", // the highlighted CV link in the footer

  /* ---------- ABOUT ME (homepage) ---------- */
  about: {
    title: "About me",
    image: { src: "images/about.webp", alt: "Halim Adam shaking hands with Principal Liam O'Mahoney at his graduation ceremony in Mungret Community College." },
    bio: [
      "I'm a first-year Immersive Software Engineering student at the University of Limerick who is always happy to learn new things, and currently building in Java and C.",
      "I'm a very competitive and disciplined student who has placed in two regional IMTA maths quizzes, scored 93% in a modelling project, and is now learning new languages and software. I'm a reliable team member who takes ownership of my work.",
      "I want to make an impact wherever I work, and find solutions that actually improve people's lives."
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
    greeting: "Hey, I'm Halim.",
    intro: "As someone who hadn't held much interest in software until starting at ISE, I'm aiming to grow as much as possible, and learn everything I can about software and programming. Coming from a family of doctors and nurses, I have decided to take a different path in life and pursue something I find to be a challenge. I have always had a variety of interests as I grew up, from learning different languages (not programming ones!) to playing all kinds of sport, so becoming a software engineer is just a new chapter in my life.",
    strengths: [
      { name: "Analytical", note: "Snooker modelling project - Applied Mathematics" },
      { name: "Disciplined", note: "Consistent home workouts and calorie tracking" },
      { name: "Takes ownership", note: "Tines hackathon - homepage for VolunteerHub" }
    ],
    /* One short paragraph per value. */
    values: [
      { name: "Honesty", text: "I believe that being honest is what makes us human and allows us to connect with each other. That's why I like to work on teams where people are open about their own mistakes, and are not afraid to offer advice to others. When working on group projects, I offer my honest advice, and take criticism with respect." },
      { name: "Consistency", text: "\"Success isn't always about greatness. It's about consistency. Consistent hard work leads to success. Greatness will come.\" - Dwayne Johnson. Without consistency, I may not have the raw talent to do something great in the software world, but with it, I can create amazing projects." },
      { name: "Curiosity", text: "Had I not been curious enough, I would not have found myself studying ISE here at UL. With no strong background in software, curiosity is what drives me to learn more about programming and keep pushing towards my goals." }
    ],
    /* Evidence from your CV that could back up the values above. Edit or delete. */
    evidence: [
      { title: "IMTA regional maths quizzes", text: "Placed 2nd (Junior Cert) and 3rd (Leaving Cert) as part of a school team, and won trophies and badges. It taught me teamwork under time pressure." },
      { title: "Hardware Analysis Tool", text: "A team Java project where I built the memory hierarchy explorer. I learned that working in a team requires honesty (and a lot of effort)." }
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
      { group: "Spoken languages", items: ["English", "French", "Arabic"] }
    ],
    education: [
      { title: "BSc/MSc Immersive Software Engineering", where: "University of Limerick", when: "Sep 2026 to present", note: "" },
      { title: "Leaving Certificate", where: "Mungret Community College", when: "Sep 2020 to Jun 2026", note: "577 points. Applied Maths H1." }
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
     The assignment asks for at least four. Each has the key
     messages and your reflection. */
  talks: {
    title: "What I learned from others",
    intro: "",
    items: [
      {
        title: "Eoin O'Brien's Career",
        speaker: "Eoin O'Brien",
        speakerRole: "Founder of Tracworx and Stokka, ISE advisory board member",
        date: "18 Nov 2026",
        message: "Eoin O'Brien founded Tracworx with two others in his final year, and it doubled as his final year project. They provided software and tracking hardware, originally to help University Hospital Limerick with patient tracking. They received a lot of funding via Verizon, VCs, etc, and Eoin later founded Stokka, his second business. Later, he joined the ISE advisory board and became a lecturer.",
        reflection: "This talk was extremely motivating for me. To learn about someone who founded a company during their final year in University - and succeeded in both - truly stood to me. I was even more surprised to learn that he founded another company and became a university lecturer, both at the same time. This is an inspiration for me to found my own startup one day.",
        images: [
          { src: "images/talk-eoin-obrien.webp", alt: "Eoin O'Brien presenting Problems, Pivots, Profits to the class" }
        ],
        slides: "",
        link: ""
      },
      {
        title: "ISE residency talk",
        speaker: "Óran Fleming & Ciaran Lynch",
        speakerRole: "Third-year ISE students",
        date: "Wed 18 Nov 2026",
        message: "Óran Fleming & Ciaran Lynch gave us important advice on how we can succeed in our residencies, and even our future careers. They have worked at different companies, and not all of them the same type. They recommended that we talk to people in order to get promoted, and learn to work through both the job and the socialising aspects.",
        reflection: "The advice we received was very important and I found it interesting that they did not heavily consider money or how the job title would look on a CV, but rather they focused on what valuable experience it would bring to them and how it would help them develop.",
        images: [
          { src: "images/talk-residency-1.webp", alt: "Two third-year ISE students presenting The ISE Journey" },
          { src: "images/talk-residency-2.webp", alt: "The ISE Journey residency talk, seen from the back of the room" }
        ],
        slides: "",
        link: ""
      },
      {
        title: "How to do everything right and still fail",
        speaker: "Dr George Dierberger",
        speakerRole: "",
        date: "18 Nov 2026",
        message: "George Dierberger talked about his time at 3M and his involvement with the Greptile Grip golf glove. Despite the amount of work that went into making it an amazing product, and the massive interest that golfers had in it, it was banned under professional golf regulations.",
        reflection: "This talk made me realise that no matter how hard you try, you can never control every outcome, and you will have to deal with things not going your way. I experienced something similar when working on a group project, and also had to deal with unexpected setbacks. I found this to be a truly eye-opening talk.",
        images: [
          { src: "images/talk-george-dierberger.webp", alt: "Dr George Dierberger speaking in front of his title slide" }
        ],
        slides: "",
        link: ""
      },
      {
        title: "Interview Skills from Hilt",
        speaker: "Sinead English",
        speakerRole: "Founder and CEO of Hilt",
        date: "30 Nov 2026",
        message: "We were advised to always use the STARR method when answering questions during an interview: a way to answer by breaking your story into Situation, Task, Action, Result, and Reflection. We were also given priceless tips and tricks on how to excel during our interviews.",
        reflection: "Sinead English offered us amazing advice and I noticed that there was no secret to doing well in an interview; it was all about being prepared and knowing in what way you are going to respond to questions, and what questions they may even ask.",
        images: [
          { src: "images/talk-hilt.webp", alt: "Sinead English, founder of Hilt, presenting to the class" }
        ],
        slides: "",
        link: ""
      }
    ]
  },

  /* ---------- ENGAGING WITH INDUSTRY (Career Connect, networking, employers) ---------- */
  industry: {
    title: "Engaging with industry",
    intro: "",
    items: [
      {
        title: "Tines x ISE Hackathon",
        role: "Team member, built the homepage for VolunteerHub",
        date: "2 Dec 2026",
        reflection: [
          "This was an amazing event delivered by Eoghan O'Mahony and Conor Callanan, both software engineers at Tines and alumni of ISE. It began with a slideshow on how Tines grew from a startup to a successful unicorn, and later we began developing our websites after being given three different problems to solve. We worked in a group of five and came up with VolunteerHub, a website that brings together volunteers and charities, allowing charities and organisers to post events and roles for volunteers to apply for, bridging the gap between organising and volunteering. We used Tines 3B, their powerful workflow environment that lets you use multiple agents in your workflow.",
          "This hackathon taught me to work more effectively in a team and also showed that even after moving on from ISE, it's important to come back and connect with the people who helped you grow and develop."
        ],
        skills: [],                  // e.g. ["Teamwork", "Leadership"]
        shape: "4 / 3",              // shape of the main picture (width / height)
        images: [
          { src: "images/tines-cinematic.webp", alt: "A dimly lit, cinematic shot of the Tines talk slide, From two founders to a unicorn" },
          { src: "images/tines-1.webp", alt: "The team presenting their VolunteerHub homepage to the room" },
          { src: "images/tines-2.webp", alt: "Teammates gathered together while planning" },
          { src: "images/tines-3.webp", alt: "Four teammates around a laptop and a whiteboard" },
          { src: "images/tines-4.webp", alt: "The team presenting the project while others watch" },
          { src: "images/tines-5.webp", alt: "Wide shot of the hackathon room" }
        ],
        link: ""
      },
      {
        title: "Whopathon",
        role: "John Hill, founder of Whop",
        date: "3 Nov 2026",
        reflection: "John Hill's Whopathon was a great experience that showed us how far AI has come in the world of business. Whop is a platform that allows people to create businesses and sell directly to consumers online, with the aid of AI. After a very short time, we were all able to create our own websites with products ready to sell, and presented our ideas to each other for feedback. I found that creating a business is very accessible in today's world when using tools like Whop.",
        shape: "1280 / 486",
        images: [ { src: "images/whopathon.webp", alt: "The class waving at the Whopathon, with a Whop hoodie held up in front of the camera" } ],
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
        title: "Islamic Relief Volunteer",
        role: "Fundraising Volunteer",
        text: "I worked with Islamic Relief Ireland to help raise funds for orphans growing up in war-torn countries. We hosted a dinner where a lecture was delivered on the importance of taking care of orphans who have no one to care for them, and raised thousands of euros.",
        logo: true,                  // show the picture whole, on white
        images: [ { src: "images/islamic-relief-logo.jpg", alt: "Islamic Relief logo" } ]
      },
      {
        title: "Brazilian Jiu Jitsu Club @ UL",
        text: "I love learning martial arts and have been trying to learn BJJ with the club at UL.",
        logo: true,
        images: [ { src: "images/ul%20bjj.jpeg", alt: "University of Limerick Brazilian Jiu Jitsu club logo" } ]
      }
    ]
  },

  /* ---------- HOW I DEVELOPED THIS YEAR ---------- */
  year: {
    title: "How I developed this year",
    intro: "",
    /* Each activity follows Situation, Learning, Application, Next step. */
    items: [
      {
        title: "Blog with a CI/CD pipeline (DevOps)",
        situation: "Built and deployed an Astro blog with an automated GitHub Actions pipeline and AWS infrastructure as code.",
        learning: "I learned how to deploy static sites and SSR sites using AWS S3 buckets and CloudFormation, as well as unit testing.",
        application: "I used my knowledge of static sites and unit testing to deploy this portfolio website.",
        next: "Improve my DevOps skills by learning DevSecOps, and practising more unit tests and IaC.",
        images: []
      },
      {
        title: "Hardware Analysis Tool (Computer Organisation)",
        situation: "Worked in a team to build a Java tool that reports on a Linux machine's hardware, and built the memory hierarchy explorer.",
        learning: "I learned how different Java class files can interact with each other, and the importance of encapsulation in Java.",
        application: "When I write a Java program in the future, I will make sure to group related methods into their own classes.",
        next: "Continue refining my Java skills and coding logic by writing challenging programs and learning more about the Java Standard Library.",
        images: []
      }

    ]
  },

  /* ---------- WHERE AM I GOING NEXT ---------- */
  next: {
    title: "Where I'm going next",
    intro: "",
    /* 3 to 5 goals for the next 12 months. */
    goals: [
      { goal: "Attend a hackathon", why: "To improve my teamwork skills and my problem-solving ability, as well as get better at working under time pressure.", actions: "Find and attend a hackathon outside of University and meet new people that I can connect with.", target: "May 2027" },
      { goal: "Build a working compiler", why: "This will help me develop my programming skills and tie together my knowledge of computer organisation as well as how languages operate.", actions: "I will build a working compiler that turns a simple math-and-variables language into stack-machine bytecode, then runs it.", target: "Feb 2027" },
      { goal: "Read at least half of the books below", why: "Gaining knowledge is a core aspect of becoming a software engineer, and reading is one of my favourite hobbies anyway!", actions: "Read and reflect on some of the books below, and consider how they can help me grow as a professional.", target: "Dec 2027" }
    ],
    /* 5 to 10 resources. isbn fetches the cover picture from Open Library; or set cover: "images/x.jpg". */
    reading: [
      { title: "The Pragmatic Programmer", by: "David Thomas and Andrew Hunt", isbn: "9780135957059",
        note: "Practical habits for writing flexible, maintainable code and taking responsibility for your craft." },
      { title: "Clean Code", by: "Robert C. Martin", isbn: "9780132350884",
        note: "How to name, structure and refactor code so other people can read it and change it safely." },
      { title: "Code", by: "Charles Petzold", isbn: "9780137909100",
        note: "Builds a computer up from simple switches and signals to show how hardware and software meet." },
      { title: "Crafting Interpreters", by: "Robert Nystrom", isbn: "9780990582939",
        note: "A hands-on guide to building a programming language, from scanning text to running bytecode." },
      { title: "Atomic Habits", by: "James Clear", isbn: "9780735211292",
        note: "How small, repeated changes to your routine add up, and how to make good habits stick." },
      { title: "Deep Work", by: "Cal Newport", isbn: "9781455586691",
        note: "The case for long stretches of focus without distraction, with ways to make room for them." }
    ]
  },

  /* ---------- HOBBIES ---------- */
  hobbies: {
    title: "Away from the keyboard",
    intro: "",
    /* photo: a picture that slides up on hover, e.g. photo: "images/hobby-chess.jpg". Leave "" for the plain teal.
       photoPosition (optional) moves the crop: "50% 0%" shows the top of the picture, "50% 100%" the bottom. */
    items: [
      { name: "Chess", icon: "chess", photo: "images/chess.avif", chessUser: "halimadam",
        note: "I like to play the Ponziani opening as white, and the Caro-Kann as black - but I'm still just a beginner!" },
      { name: "Basketball", icon: "basketball", photo: "images/hobby-basketball.webp", url: "/play",
        note: "I like to play basketball each week, and I'm slowly improving (I think)." },
      { name: "Pool", icon: "pool", photo: "images/hobby-pool.webp",
        note: "Better than all my friends on a good day." },
      { name: "Table tennis", icon: "tableTennis", photo: "images/hobby-table-tennis.webp",
        note: "A sport I enjoyed while growing up, though my skill never grew with me." },
      { name: "Reading", icon: "reading", photo: "images/hobby-reading.webp", photoPosition: "50% 70%",
        note: "Still keeps me up at night to this day. Thank you, Rick Riordan." },
      { name: "Anime and manga", icon: "anime", photo: "images/hobby-anime.webp", photoPosition: "50% 30%",
        note: "Massive fan of Attack on Titan and Vinland Saga." }
    ]
  },

  /* ---------- CONTACT ---------- */
  contact: {
    title: "Get in touch",
    text: "The best way to reach me is on LinkedIn."
  }
};
