export type ThemeName = "pirate" | "child" | "cyberpunk" | "fantasy";

export interface ThemeCopy {
  greeting: string;
  homeHeading: string;
  aboutHeading: string;
  projectsHeading: string;
  homeButton: string;
  projectsButton: string;
}

export interface Project {
  number: string;
  title: string;
  description: string;
  tags: string[];
  image: string;
  imageAlt: string;
  imageClass?: string;
  note?: string;
}

export type SkillStatus = "complete" | "in-progress" | "next-up";

export interface SkillNode {
  id: string;
  title: string;
  category: string;
  status: SkillStatus;
  xp: number;
  description: string;
}

export const leaderboardSchema = {
  table: "fruit_collector_leaderboard",
  columns: [
    { name: "player_id", type: "uuid" },
    { name: "username", type: "text" },
    { name: "score", type: "integer" },
    { name: "achieved_at", type: "timestamptz" },
  ],
  submitFunction: "submit_fruit_collector_score",
} as const;

export const themeCopy: Record<ThemeName, ThemeCopy> = {
  pirate: {
    greeting: "Ahoy, I'm",
    homeHeading: "A small portfolio, charting new waters.",
    aboutHeading: "The story so far",
    projectsHeading: "Things made along the way",
    homeButton: "See the projects",
    projectsButton: "Explore the work",
  },
  child: {
    greeting: "Hi, I'm",
    homeHeading: "A little corner for things I make.",
    aboutHeading: "A bit about me",
    projectsHeading: "Look what I made",
    homeButton: "Come see",
    projectsButton: "Let's look",
  },
  cyberpunk: {
    greeting: "IDENTITY:",
    homeHeading: "Projects from the personal archive.",
    aboutHeading: "Profile // learning log",
    projectsHeading: "Build log // projects",
    homeButton: "Open project log",
    projectsButton: "Access projects",
  },
  fantasy: {
    greeting: "Greetings, I'm",
    homeHeading: "A journal of experiments and builds.",
    aboutHeading: "The adventurer's notes",
    projectsHeading: "Artifacts & inventions",
    homeButton: "View the collection",
    projectsButton: "View collection",
  },
};

export const portfolioData = {
  name: "Your Name",
  role: "SITE 1101 student · curious builder",
  profileImage: "/images/profile.jpg",
  intro:
    "I'm a SITE 1101 student who likes turning a “what if?” into something I can test. This is my notebook for the projects I build, the things that surprise me, and the ideas I want to try next.",
  introNote: "A starting draft — edit it until it sounds like you.",
  githubUrl: "https://github.com/BaggyBoi/baggyboi.github.io",
  about: {
    background:
      "I'm currently studying [your program or area of interest]. Add a few details about where you come from, what brought you to this course, or what you enjoy learning.",
    coursework: [
      {
        title: "SITE 1101",
        detail:
          "Principles of Information Systems — add the topics or skills you've worked on so far.",
      },
    ],
    activities: [
      {
        title: "Add an activity",
        detail:
          "Include a club, volunteer activity, job, or personal interest and what you learned from it.",
      },
    ],
  },
  projects: [
    {
      number: "01",
      title: "Principles of Information Systems",
      description:
        "Add the question you explored, the system or idea you studied, and one specific takeaway from Project 1.",
      tags: ["SITE 1101", "Information systems"],
      image: "/images/project-placeholder.svg",
      imageAlt: "Illustrated placeholder for a project screenshot",
      note: "Replace this card copy and image with your project details.",
    },
    {
      number: "02",
      title: "Hour of Code",
      description:
        "A community coding outreach activity. Add who took part, what you introduced, and a moment or result you remember.",
      tags: ["Outreach", "Coding"],
      image: "/images/project-placeholder.svg",
      imageAlt: "Illustrated placeholder for an Hour of Code photo",
      note: "Add a photo or screenshot from the activity.",
    },
    {
      number: "03",
      title: "Robotics",
      description:
        "A hands-on hardware and robotics engineering project. Describe the build, the part you worked on, and what you would change next time.",
      tags: ["Robotics", "Engineering"],
      image: "/images/project-placeholder.svg",
      imageAlt: "Illustrated placeholder for a robotics project photo",
      note: "Add a photo of your robot or build process.",
    },
    {
      number: "04",
      title: "Fruit Collector",
      description:
        "A Python and Pygame arcade game: move a basket to catch fruit, earn points for different items, and avoid bombs. The project includes a browser-exported build.",
      tags: ["Python", "Pygame", "Pygbag"],
      image: "/images/fruit-collector/bg.png",
      imageAlt: "Pixel-art background from the Fruit Collector game",
      imageClass: "project-image-game",
    },
  ] satisfies Project[],
  skillNodes: [
    {
      id: "fruit-collector",
      title: "Fruit Collector",
      category: "Python · game logic",
      status: "complete",
      xp: 80,
      description:
        "A working game loop with keyboard movement, falling items, score rules, and a browser build. Open the Projects page to try it.",
    },
    {
      id: "systems",
      title: "Systems thinking",
      category: "SITE 1101 · Project 1",
      status: "in-progress",
      xp: 40,
      description:
        "Add a real example of how you mapped a problem, people, information, or technology in your course project.",
    },
    {
      id: "hour-of-code",
      title: "Share the first steps",
      category: "Hour of Code",
      status: "next-up",
      xp: 0,
      description:
        "Add what you did during the coding outreach activity and what you learned from sharing programming with others.",
    },
    {
      id: "robotics",
      title: "Make something move",
      category: "Robotics",
      status: "next-up",
      xp: 0,
      description:
        "Add your robotics build, your role in it, and a photo or short note about one challenge you solved.",
    },
  ] satisfies SkillNode[],
};
