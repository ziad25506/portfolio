window.PORTFOLIO = {
  name: "Ziad Bassem Gamil",
  email: "ziad2552006@icloud.com",
  github: "https://github.com/ziad25506",
  linkedin: "https://www.linkedin.com/in/ziad-bassem-578714387",
  projects: [
    {
      title: "LicenseLens",
      category: "Software & Systems",
      label: "Semantic Web · Ontology-based reasoning",
      description:
        "An ontology-based software dependency and license analysis tool. It represents projects, packages, licenses, and dependency relationships using OWL 2, then applies Owlready2 and the HermiT reasoner to infer indirect dependencies and identify projects that trigger license-review rules. A Flask interface presents the results, while SQLite stores analysis reports.",
      tags: [
        "Python",
        "Flask",
        "OWL 2",
        "Owlready2",
        "HermiT",
        "Ontology Engineering",
        "SQLite",
        "JavaScript"
      ],
      image: "assets/licenselens-dashboard.png",
      imageAlt:
        "Actual LicenseLens dashboard showing the license analysis interface, HermiT reasoning engine, and supported licenses.",
      imageCaption: "ACTUAL PROJECT SCREENSHOT · LICENSELENS DASHBOARD",
      actualScreenshot: true,
      featured: true,
      githubUrl: "https://github.com/ziad25506/LicenseLens"
    },
    {
      title: "RescueRoute AI",
      category: "Artificial Intelligence",
      label: "AI search algorithms project",
      description:
        "An interactive ambulance-routing simulation built with Python and A* Search. It calculates minimum-travel-time routes while accounting for traffic and road closures, then selects the lowest-time reachable hospital compatible with the simulated emergency type.",
      tags: [
        "Python",
        "A* Search",
        "Heuristic Search",
        "Tkinter",
        "Pathfinding",
        "Unit Testing"
      ],
      image: "assets/Screenshot (324).png",
      imageAlt: "RescueRoute AI ambulance-routing simulation screenshot.",
      githubUrl: "https://github.com/ziad25506/RescueRoute-AI",
      featured: true,
      actualScreenshot: true
    },
    {
      title: "PumpGuard AIoT",
      category: "Artificial Intelligence",
      label: "Team project · My role: ML development & UI integration",
      description:
        "A smart pump-monitoring and predictive-maintenance system that combines vibration, water-flow, temperature, and current telemetry. I developed the machine-learning model and integrated it into the monitoring UI, connecting model-driven insights with the pump-monitoring workflow.",
      tags: [
        "Python",
        "Machine Learning",
        "Predictive Maintenance",
        "IoT",
        "Streamlit",
        "FastAPI",
        "SQLite",
        "Sensor Data"
      ],
      image: "assets/WhatsApp Image 2026-11-15 at 4.38.10 PM.jpeg",
      imageAlt: "PumpGuard AIoT real-time pump monitoring dashboard.",
      imageCaption: "ACTUAL PROJECT SCREENSHOT · MONITORING DASHBOARD",
      actualScreenshot: true,
      architectureUrl: "assets/WhatsApp Image 2026-11-15 at 4.39.35 PM.jpeg"
    },
    {
      title: "Egyptian Cars AI",
      category: "Machine Learning",
      label: "NTI training project",
      description:
        "A used-car price intelligence platform for the Egyptian market. A Streamlit interface collects vehicle specifications and uses Random Forest Regression to estimate prices.",
      tags: ["Python", "Streamlit", "Random Forest"],
      image: "assets/egyptian-cars.webp",
      imageAlt: "Egyptian Cars AI used-car price prediction interface.",
      actual: true
    },
    {
      title: "Academic Advisor AI",
      category: "Artificial Intelligence",
      label: "University project",
      description:
        "An AI-based academic advising system designed to help students with academic guidance and decision-making. Developed and presented as a team at a university project exhibition.",
      tags: ["Python", "AI Basics", "Teamwork"],
      image: "assets/advisor-concept.png",
      imageAlt: "Academic Advisor AI concept dashboard."
    },
    {
      title: "Deadlock Detection",
      category: "Software & Systems",
      label: "Interactive website",
      description:
        "A website demonstrating operating-system deadlock detection concepts, presented at a university project exhibition.",
      tags: ["HTML", "CSS", "JavaScript"],
      image: "assets/deadlock-concept.webp",
      imageAlt: "Deadlock Detection interactive concept interface."
    },
    {
      title: "ALU, Registers & Memory",
      category: "Software & Systems",
      label: "Hardware project",
      description:
        "Implementation of arithmetic logic, register and memory circuits, connecting digital logic concepts with computer architecture.",
      tags: ["Digital Logic", "Computer Architecture"],
      image: "assets/hardware-concept.png",
      imageAlt: "ALU, registers, and memory hardware project."
    },
    {
      title: "Garage Management",
      category: "Software & Systems",
      label: "Database website",
      description:
        "A database-driven garage management website, built to put relational database concepts into practice.",
      tags: ["SQL", "MySQL"],
      image: "assets/garage-concept.webp",
      imageAlt: "Garage Management website concept interface."
    }
  ]
};
