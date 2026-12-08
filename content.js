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
