/**
 * ============================================================================
 * LOVISH CHAUDHARY — PORTFOLIO CONTENT CONFIGURATION
 * ============================================================================
 * Edit ANY text, link, internship, project, skill, or education entry below.
 * Save & push to GitHub (or use ?edit=1 in the browser to edit visually and
 * export an updated copy of this file) — your live URL stays the same!
 * ============================================================================
 */

window.PORTFOLIO_DATA = {
  meta: {
    brandName: "Lovish",
    pageTitle: "Lovish Chaudhary — Software & AI Engineer",
    description:
      "Portfolio of Lovish Chaudhary — Final-year ECE student focused on Software Development, AI/ML Engineering (RAG, LangChain), and Systems Programming (C++, Python, Node.js).",
    resumePdfUrl: "./assets/Lovish_Chaudhary_Resume.pdf", // Downloaded by the DOWNLOAD CV button
    avatarUrl: "", // Optional: set to "./assets/avatar.jpg" to display a profile photo in the hero ring
    availabilityText: "Open to SWE & AI Roles (2027 Grad)"
  },

  hero: {
    roleLabel: "Software & AI Engineer",
    greeting: "Hello I'm",
    name: "Lovish Chaudhary",
    bio: "Final-year ECE student moving into software development, with two AI/ML internships and C++/Python projects. Strong in DSA, OOP, DBMS and Computer Networks; embedded-systems background suited to IoT, robotics and systems-level roles.",
    ctaLabel: "Hire me",
    cvButtonLabel: "DOWNLOAD CV",
    socials: [
      {
        name: "GitHub",
        url: "https://github.com/Lovish2004",
        icon: "github"
      },
      {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/lovish-chaudhary-056300216",
        icon: "linkedin"
      },
      {
        name: "Email",
        url: "mailto:clovish2004@gmail.com",
        icon: "mail"
      },
      {
        name: "Phone",
        url: "tel:+917838136701",
        icon: "phone"
      }
    ],
    stats: [
      { value: "2", label: "AI & Robotics Internships" },
      { value: "99.9%", label: "API Availability Delivered" },
      { value: "24", label: "Core Skills & Tools" },
      { value: "2027", label: "B.Tech Grad (MAIT Delhi)" }
    ]
  },

  focusAreas: [
    {
      num: "01",
      title: "Software & Backend Engineering",
      description:
        "Building concurrent systems and RESTful backend services with C++, Node.js, and Express.js, backed by strong fundamentals in DSA, OOP, DBMS, and Computer Networks.",
      targetSection: "#projects"
    },
    {
      num: "02",
      title: "AI & RAG Systems",
      description:
        "Developing production Retrieval-Augmented Generation pipelines using LangChain, the OpenAI SDK, and Chroma vector databases with prompt engineering and latency optimization.",
      targetSection: "#resume"
    },
    {
      num: "03",
      title: "Robotics & Systems Integration",
      description:
        "Scripting multi-sensor hardware calibration, sub-millisecond stream alignment, and bimanual robotic data collection workflows with ROS, Linux, Docker, and Python.",
      targetSection: "#resume"
    },
    {
      num: "04",
      title: "Interactive Web Applications",
      description:
        "Designing responsive, accessible frontend applications with clean HTML5, CSS3, modular JavaScript, HTML5 Canvas visualizations, and persistent client-side state.",
      targetSection: "#projects"
    }
  ],

  resume: {
    experienceIntro:
      "Hands-on engineering experience spanning production RAG pipelines, API reliability, and bimanual robotics data infrastructure.",
    experience: [
      {
        duration: "Jul 2026 – Sep 2026",
        role: "Data Collection Intern",
        company: "Neocambrian AI Industries Pvt. Ltd.",
        tags: ["Robotics", "Python", "Calibration", "ROS"],
        bullets: [
          "Modified the open-source FastUMI data collection framework to support bimanual dual-gripper setups, enabling synchronized dual-hand trajectory logging for robotic manipulation policies.",
          "Integrated and calibrated multi-sensor hardware interfaces for handheld teleoperation; achieved sub-millisecond timestamp alignment between vision and joint-pose streams, measured through ground-truth calibration.",
          "Cut setup calibration time from 10 to 8 minutes by scripting the calibration routine."
        ]
      },
      {
        duration: "Oct 2025 – Dec 2025",
        role: "AI Engineering Intern",
        company: "Svalync.AI",
        tags: ["LangChain", "OpenAI SDK", "Chroma", "RAG"],
        bullets: [
          "Built RAG pipelines with LangChain, the OpenAI SDK and Chroma, letting AI agents answer business-specific queries from internal client documentation.",
          "Resolved critical API bottlenecks and latency issues in client automation pipelines, ensuring 99.9% service availability tracked through automated health checks.",
          "Refined prompt templates and system instructions, improving response accuracy and brand-voice consistency across service-industry clients."
        ]
      }
    ],

    educationIntro:
      "Academic foundation in Electronics & Communication Engineering paired with core Computer Science coursework.",
    education: [
      {
        duration: "Sep 2023 – Aug 2027",
        degree: "B.Tech, Electronics and Communication Engineering",
        institution: "Maharaja Agrasen Institute of Technology, Delhi",
        grade: "CGPA: 7.51 / 10"
      },
      {
        duration: "2022",
        degree: "CBSE Class XII (Senior Secondary)",
        institution: "Bal Bharati Public School, Ghaziabad",
        grade: "86.8%"
      },
      {
        duration: "2020",
        degree: "CBSE Class X (Secondary)",
        institution: "Bal Bharati Public School, Ghaziabad",
        grade: "94.6%"
      }
    ],

    skillsIntro:
      "Technical stack across systems programming, full-stack web backends, AI/ML orchestration, and developer tooling.",
    skillCategories: [
      {
        category: "Languages",
        items: ["C", "C++", "Python", "JavaScript"]
      },
      {
        category: "Web & Backend",
        items: ["HTML", "CSS", "Node.js", "Express.js", "REST APIs"]
      },
      {
        category: "Core CS",
        items: [
          "Data Structures & Algorithms",
          "OOP",
          "DBMS",
          "Computer Networks",
          "Embedded Systems"
        ]
      },
      {
        category: "AI / ML",
        items: ["LangChain", "OpenAI SDK", "RAG", "Chroma"]
      },
      {
        category: "Tools & Platforms",
        items: [
          "Git",
          "GitHub",
          "VS Code",
          "MySQL Workbench",
          "Linux",
          "Docker",
          "ROS"
        ]
      }
    ],

    aboutIntro:
      "Final-year engineering student focused on software development, backend systems, and applied AI roles.",
    aboutInfo: [
      { label: "Name", value: "Lovish Chaudhary" },
      { label: "Location", value: "Delhi, India" },
      { label: "Phone", value: "+91 7838136701" },
      { label: "Email", value: "clovish2004@gmail.com" },
      { label: "Degree", value: "B.Tech ECE (2023–2027)" },
      { label: "Target Roles", value: "SDE / AI Engineer / Systems" },
      { label: "LinkedIn", value: "linkedin.com/in/lovish-chaudhary-056300216" },
      { label: "GitHub", value: "github.com/Lovish2004" }
    ]
  },

  projects: [
    {
      num: "01",
      title: "FocusFlow — Deep Work & Task Workspace",
      category: "Interactive Web Application",
      description:
        "A Bento-style productivity workspace combining an SVG circular Pomodoro timer, a drag-and-drop prioritized task queue, and an HTML5 Canvas 7-day analytics dashboard with zero external dependencies.",
      highlights: [
        "Circular SVG progress timer with Focus, Short Break, and Long Break modes, 4-session cycle dots, Web Audio chime, and keyboard shortcuts (Space / R).",
        "Drag-and-drop task queue with priority tiers, Pomodoro session estimates, active-task timer linking, inline double-click editing, and status filters.",
        "Interactive HTML5 Canvas weekly bar chart with hover tooltips, consecutive-day streak counter, dark/light theme toggle, and localStorage persistence."
      ],
      stack: ["HTML5", "CSS3", "JavaScript", "HTML5 Canvas", "Web Audio API", "localStorage"],
      liveUrl: "./demos/focusflow/index.html",
      liveLabel: "Launch Live Demo",
      githubUrl: "https://github.com/Lovish2004/portfolio/tree/main/demos/focusflow",
      previewType: "focusflow"
    },
    {
      num: "02",
      title: "Redis-Compatible Server in C++",
      category: "Systems & Network Programming",
      description:
        "An in-memory key-value server written from scratch in C++ using a single-threaded, poll()-based event loop to handle concurrent TCP clients over the RESP wire protocol.",
      highlights: [
        "Implemented a single-threaded, non-blocking I/O multiplexing event loop with poll() to manage multiple concurrent client sockets without thread-per-connection overhead.",
        "Built a RESP (REdis Serialization Protocol) parser and response serializer supporting PING, ECHO, SET, GET, DEL, and EXISTS commands."
      ],
      stack: ["C++", "poll() Event Loop", "RESP Protocol", "POSIX Sockets", "Computer Networks"],
      liveUrl: "",
      liveLabel: "",
      githubUrl: "https://github.com/Lovish2004/Project_1-Redis-cpp",
      previewType: "redis"
    }
  ],

  contact: {
    heading: "Let's build something impactful",
    subheading:
      "I am actively looking for Software Development and AI Engineering internships or full-time 2027 graduate opportunities. Reach out directly via email, LinkedIn, or the form below.",
    phone: "+91 7838136701",
    email: "clovish2004@gmail.com",
    address: "Delhi, India",
    linkedin: "https://www.linkedin.com/in/lovish-chaudhary-056300216",
    github: "https://github.com/Lovish2004"
  }
};
