window.PORTFOLIO = {
  name: "Ziad Bassem Gamil",
  email: "ziad2552006@icloud.com",
  github: "https://github.com/ziad25506",
  linkedin: "https://www.linkedin.com/in/ziad-bassem-578714387",
  portfolio: "https://ziad25506.github.io/portfolio/",
  education: {
    degree: "Bachelor of Computer Science",
    institution: "Innovation University",
    period: "2024–2028"
  },
  skills: [
    {
      group: "Programming",
      note: "Core programming and problem-solving",
      items: ["Python", "C++", "SQL", "MATLAB"]
    },
    {
      group: "Web Development",
      note: "Building responsive, interactive web experiences",
      items: ["HTML5", "CSS3", "JavaScript", "Web Application Development", "Responsive Web Design"]
    },
    {
      group: "AI & Machine Learning",
      note: "Applied concepts across academic and team projects",
      items: ["Machine Learning Fundamentals", "Random Forest", "A* Search", "Predictive Maintenance", "Ontology-Based Reasoning"]
    },
    {
      group: "Tools & Technologies",
      note: "Development, databases, and engineering tools",
      items: ["Git & GitHub", "Linux", "VS Code", "MySQL", "SQLite", "Flask", "Streamlit", "Arduino", "Cisco Packet Tracer", "Owlready2", "HermiT"]
    }
  ],
  certificates: [
    {
      title: "Machine Learning Level 1",
      issuer: "National Telecommunication Institute (NTI)",
      highlight: true
    },
    { title: "CCNA: Introduction to Networks", issuer: "Cisco" },
    { title: "Introduction to Databases", issuer: "Oracle" },
    { title: "Operating System Fundamentals", issuer: "Red Hat" },
    { title: "Python for R Users", issuer: "DataCamp" },
    { title: "Introduction to Network Security", issuer: "MaharaTech" }
  ],
  projects: [
    {
      title: "LicenseLens",
      category: "Software & Systems",
      label: "Semantic Web · Ontology-based reasoning",
      description: "An ontology-based software dependency and license analysis tool. It represents projects, packages, licenses, and dependency relationships using OWL 2, then applies Owlready2 and the HermiT reasoner to infer indirect dependencies and identify projects that trigger license-review rules. A Flask interface presents the results, while SQLite stores analysis reports.",
      role: "Designed and implemented the ontology-driven analysis workflow and connected the reasoning engine to a Flask interface.",
      tags: ["Python", "Flask", "OWL 2", "Owlready2", "HermiT", "Ontology Engineering", "SQLite", "JavaScript"],
      image: "assets/licenselens-dashboard.webp",
      imageAlt: "LicenseLens license analysis dashboard with HermiT reasoning status and supported licenses.",
      imageCaption: "LICENSELENS · DASHBOARD",
      githubUrl: "https://github.com/ziad25506/LicenseLens",
      featured: true
    },
    {
      title: "ResQ AI",
      category: "Artificial Intelligence",
      label: "Hackathon team project · Arabic emergency response",
      description: "An Arabic-first emergency operations room for Greater Cairo. A report written in Egyptian dialect becomes a structured incident, five agents check the danger and the ambulances, fire engines, rescue teams and hospital beds around it, and a supervisor approves the plan before anything moves. Built as a working simulation, not a mockup.",
      details: [
        "In the first minutes of a large incident, someone has to decide which report to take first, which unit goes where, and why. That decision is usually made under pressure with scattered information, over phone calls and paper. ResQ AI puts those first minutes into one place as a simulated operations room for Greater Cairo.",
        "A report arrives as free text in Egyptian Arabic: في حريقة كبيرة في مصنع في مدينة نصر وفيه ناس محاصرة جوه والدخان مالي المكان. The intake stage pulls out the incident type, the location, the injured and the trapped, and marks the phrases in the caller's own words behind every field. Gemini does that reading when a key is configured, with a local Arabic parser as the fallback, and what the report does not say stays empty and is asked about instead of being filled in with a guess.",
        "A risk score then ranks the incident into a priority level and shows the reasons behind the number. The resource stage inventories what is actually free at that moment, ambulances, fire engines, rescue teams, patrols and simulated hospital beds, and the plan matches each incident with the nearest available unit of the right kind.",
        "Two reports of the same fire are common, so the room flags a likely match and says why it thinks so, and the supervisor merges the reports or marks them as separate incidents. Before approving, they can also run a what-if: add support, take a hospital offline, and see which incidents change.",
        "Nothing is dispatched automatically. The plan stops at a supervisor decision and waits for a human to approve the version on screen, and everything that happened is written to a run log so the session can be reviewed afterwards.",
        "The server is Python with FastAPI, the front end is plain JavaScript with a Leaflet map of Cairo, and the five agents run on LangGraph with a sequential fallback when it is not installed. Route playback follows the real streets, A* over a bundled OpenStreetMap road network with assumed speeds rather than live traffic. The demo is a training simulation with 60 units across 15 staging districts and 10 hospitals of 50 beds each, all synthetic, and the screen says so."
      ],
      role: "Team project for the AI Summit 2026 hackathon. I helped build the agent pipeline and the user interface, and I put together the demo walkthrough and recorded the demo video.",
      tags: ["Python", "FastAPI", "Arabic NLP", "Gemini", "LangGraph", "A* Search", "OpenStreetMap", "Leaflet", "JavaScript", "Human-in-the-loop", "Vercel"],
      image: "assets/resq-ai-v1-2-operations-room.webp",
      imageAlt: "ResQ AI Greater Cairo operations room in Arabic, showing active reports, critical cases, available hospital beds and units, a priority-ordered report queue and a Cairo response map.",
      imageCaption: "RESQ AI · GREATER CAIRO OPERATIONS ROOM",
      liveUrl: "https://resq-ai-v1-2.vercel.app/",
      githubUrl: "https://github.com/ziad25506/ResQ-AI-V1.2",
      featured: false
    },
    {
      title: "NoorKids",
      category: "Software & Systems",
      label: "Full-stack web application · Islamic learning for children",
      description: "A gamified Islamic-learning web app for children aged 5 to 12. Short lessons with vocalised Arabic text lead into quizzes graded on the server, and XP, levels, streaks and badges carry the child through five learning paths. Children, parents and admins each get their own view.",
      details: [
        "NoorKids teaches the basics of the deen to children between five and twelve, shaped as a game rather than a textbook. Every lesson follows the same cycle: the Arabic text vocalised and explained, an interactive card, a five-question quiz, then XP and a badge, with the parent able to follow the same progress from their own view.",
        "The curriculum is five paths: Quran and recitation, salah, Ramadan and Eid, prophets and stories, and character. Twenty lessons hold a hundred multiple-choice questions, and each lesson carries the vocalised Arabic text, a transliteration, an English explanation and a challenge prompt. The paths and the progress inside each one are visible at a glance on the child's dashboard.",
        "Quizzes are graded on the server. The client sends the answers, the API compares them with the stored correct answers, works out the score, the pass mark and the XP, and writes the level and the progress back to the database. The browser only displays what the server decided, so a score or an XP total cannot be set from the page.",
        "The recitation coach is the part built for a child reading aloud. It picks short surahs, plays any word or the whole surah through the browser's Arabic speech synthesis, and listens through the Web Speech API. The verse and the recognised speech are normalised first, tashkeel, alef and hamza forms, ta marbuta, then compared word by word. Matched words are coloured, the child gets a one to three star rating and thirty XP, and a mode without a microphone still walks them through the words.",
        "NoorBot answers questions inside the curriculum and only there. It goes through Gemini or OpenAI when a key is configured and falls back to a built-in set of written answers when one is not, so the demo never shows a dead assistant. Three roles sit over all of this: a child, a parent who adds a child and follows their progress, and an admin who manages paths, lessons and quizzes, with a guard in front of every protected route.",
        "The front end is Next.js with the App Router, React and TypeScript, Tailwind for the design system and Framer Motion for the transitions, with the API routes in the same project for auth, paths, lessons, quizzes, child, parent, admin and NoorBot. The data sits in PostgreSQL on Supabase, reached through parameterised queries with node-postgres, and the deployed build runs on Vercel.",
        "The repository also carries a complete second backend: a Laravel 11 / PHP 8.2 REST API with Sanctum tokens, Eloquent models, migrations, seeders, a feature and unit test suite and a Dockerfile. It is the server-side half of the coursework and ships with the source; the deployed application is the Next.js one.",
        "The demo runs on seeded accounts for a child, a parent and an admin, so a visitor can switch between the three roles and walk the whole flow without registering."
      ],
      role: "I built the application.",
      tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Supabase", "PostgreSQL", "Laravel", "PHP", "REST API", "Vercel"],
      image: "assets/8-noorkids-dashboard.webp",
      imageAlt: "NoorKids child dashboard showing the child's day streak and XP, the recitation coach card and the five learning paths.",
      imageCaption: "NOORKIDS · CHILD DASHBOARD",
      githubUrl: "https://github.com/ziad25506/noorkids",
      liveUrl: "https://noorkids-sable.vercel.app/",
      featured: false
    },
    {
      title: "RescueRoute AI",
      category: "Artificial Intelligence",
      label: "AI search algorithms project",
      description: "An interactive ambulance-routing simulation built with Python and A* Search. It calculates minimum-travel-time routes while accounting for traffic and road closures, then selects the lowest-time reachable hospital compatible with the simulated emergency type.",
      role: "Implemented the routing and search logic for the emergency-response simulation.",
      tags: ["Python", "A* Search", "Heuristic Search", "Tkinter", "Pathfinding", "Unit Testing"],
      image: "assets/rescue-route-ai.webp",
      imageAlt: "RescueRoute AI ambulance-routing simulation showing road closures, traffic costs, ambulance and hospital nodes.",
      imageCaption: "RESCUEROUTE AI · ROUTING SIMULATION",
      githubUrl: "https://github.com/ziad25506/RescueRoute-AI",
      featured: false
    },
    {
      title: "PumpGuard AIoT",
      category: "Artificial Intelligence",
      label: "Team project · ML development & UI integration",
      description: "A smart pump-monitoring and predictive-maintenance system that combines vibration, water-flow, temperature, and current telemetry. I developed the machine-learning model and integrated it into the monitoring UI, connecting model-driven insights with the pump-monitoring workflow.",
      role: "Machine-learning model development and integration with the monitoring interface.",
      tags: ["Python", "Machine Learning", "Predictive Maintenance", "IoT", "Streamlit", "FastAPI", "SQLite", "Sensor Data"],
      image: "assets/pumpguard-dashboard.webp",
      imageAlt: "PumpGuard AIoT smart pump intelligence dashboard with vibration trend, node details and alerts.",
      imageCaption: "PUMPGUARD AIoT · MONITORING DASHBOARD",
      architectureUrl: "assets/pumpguard-system-overview.webp",
      architectureAlt: "PumpGuard AIoT system overview showing pump sensors, data acquisition, controller, dashboard and estimated bill of materials."
    },
    {
      title: "Egyptian Cars AI",
      category: "Machine Learning",
      label: "NTI training project",
      description: "A used-car price intelligence platform for the Egyptian market. A Streamlit interface collects vehicle specifications and uses Random Forest Regression to estimate prices.",
      role: "Developed as a practical machine-learning training project.",
      tags: ["Python", "Streamlit", "Random Forest", "Regression", "Machine Learning"],
      image: "assets/egyptian-cars.webp",
      imageAlt: "Egyptian Cars AI used-car price prediction interface with vehicle configuration inputs.",
      imageCaption: "EGYPTIAN CARS AI · APPLICATION SCREEN"
    },
    {
      title: "Academic Advisor AI",
      category: "Artificial Intelligence",
      label: "University team project",
      description: "An AI-based academic advising system designed to help students with academic guidance and decision-making. Developed and presented as a team at a university project exhibition.",
      role: "Collaborated on the team project and its exhibition presentation.",
      tags: ["Python", "Artificial Intelligence", "Academic Advising", "Teamwork"],
      image: "assets/academic-advisor.webp",
      imageAlt: "Academic Advisor AI concept dashboard showing course recommendations, semester planning and an AI advisor chat.",
      imageCaption: "ACADEMIC ADVISOR AI · PROJECT VISUAL"
    },
    {
      title: "Deadlock Detection",
      category: "Software & Systems",
      label: "Interactive website · University project",
      description: "An interactive website demonstrating operating-system deadlock detection concepts. It visualizes processes, resources, allocation and request relationships, then presents the detected circular wait.",
      role: "Built the web-based visualization and interactive project interface.",
      tags: ["HTML", "CSS", "JavaScript", "Operating Systems", "Deadlock Detection"],
      image: "assets/deadlock-detection.webp",
      imageAlt: "Deadlock Detection interactive interface with a resource allocation graph, allocation table and circular-wait result.",
      imageCaption: "DEADLOCK DETECTION · INTERACTIVE VISUALIZATION"
    },
    {
      title: "ALU, Registers & Memory",
      category: "Software & Systems",
      label: "Digital logic & hardware project",
      description: "Implementation of arithmetic logic, register and memory circuits, connecting digital logic concepts with computer architecture through a physical circuit demonstration.",
      role: "Worked on a hardware-focused project connecting logic operations, registers and memory.",
      tags: ["Digital Logic", "Computer Architecture", "ALU", "Registers", "Memory"],
      image: "assets/alu-registers-memory.webp",
      imageAlt: "ALU, registers and memory hardware demonstration assembled with logic ICs, switches, LEDs and wiring.",
      imageCaption: "ALU · REGISTERS · MEMORY"
    },
    {
      title: "Garage Management",
      category: "Software & Systems",
      label: "Database website · University project",
      description: "A database-driven garage management website designed to organize vehicles, customers, service jobs and appointments, putting relational database concepts into practice.",
      role: "Developed as a database-focused university project.",
      tags: ["SQL", "MySQL", "Database Design", "Web Application"],
      image: "assets/garage-management.webp",
      imageAlt: "Garage Management website dashboard showing vehicles in service, customers, jobs and upcoming appointments.",
      imageCaption: "GARAGE MANAGEMENT · PROJECT VISUAL"
    }
  ]
};
