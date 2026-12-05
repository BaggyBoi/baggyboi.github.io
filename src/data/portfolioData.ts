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
  category: "course" | "personal";
  title: string;
  description: string;
  tags: string[];
  image: string;
  imageAlt: string;
  badge?: string;
  repositoryUrl?: string;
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
    greeting: "Ahoy, matey! I'm",
    homeHeading: "Welcome to my private cabin",
    aboutHeading: "The captain's log",
    projectsHeading: "Barrels of treasure",
    homeButton: "Sail to projects",
    projectsButton: "Chart the haul",
  },
  child: {
    greeting: "helo, i'm",
    homeHeading: "welcom to my personl website!1!",
    aboutHeading: "a bit about meee",
    projectsHeading: "look what i made!",
    homeButton: "come see!",
    projectsButton: "looky look!",
  },
  cyberpunk: {
    greeting: "ACCESS GRANTED:",
    homeHeading: "Personal archive // online",
    aboutHeading: "Identity // learning log",
    projectsHeading: "Project scan // build log",
    homeButton: "Open project log",
    projectsButton: "Access projects",
  },
  fantasy: {
    greeting: "Hail, traveler! I'm",
    homeHeading: "Welcome to my guild hall",
    aboutHeading: "Character sheet // field journal",
    projectsHeading: "Quest log // artifacts",
    homeButton: "Open the quest log",
    projectsButton: "Accept this quest",
  },
};

export const portfolioData = {
  name: "Your Name",
  role: "SITE 1101 student · curious builder",
  profileImage: null,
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
      category: "course",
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
      category: "course",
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
      category: "course",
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
      category: "personal",
      title: "Low-Effort Python Game 2",
      description:
        "The original Python and Pygame arcade game: move a basket with the arrow keys to catch fruit, earn points for different items, and avoid bombs. Play the same code in the browser below.",
      tags: ["Python", "Pygame", "Arcade game"],
      image: "/images/low-effort-python-game-2/bg.png",
      imageAlt: "Pixel-art background from Low-Effort Python Game 2",
      badge: "PLAYABLE",
      imageClass: "project-image-game",
    },
    {
      number: "05",
      category: "personal",
      title: "Simple Text-Based Fighter Game",
      description:
        "A goofy Python D20 duel: balance attack and armor, roll to hit, and trade damage with Barug-og Shub. Try the browser version below.",
      tags: ["Python", "D20", "Turn-based combat"],
      image: "/images/project-placeholder.svg",
      imageAlt: "Illustrated placeholder for the simple text-based fighter game",
      badge: "PLAYABLE",
      repositoryUrl: "https://github.com/BaggyBoi/desperate_attempt",
      note: "The browser duel follows the original hit and miss rules.",
    },
  ] satisfies Project[],
  skillNodes: [
    {
      id: "low-effort-python-game-2",
      title: "Low-Effort Python Game 2",
      category: "Python · game logic",
      status: "complete",
      xp: 80,
      description:
        "The original Pygame arcade game, with keyboard movement, falling items, score rules, and its frame-based movement preserved in the browser build. Open the Projects page to play.",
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
