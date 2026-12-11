import project1Image from "../../project images/project1.png";
import project2Image from "../../project images/project2.png";
import project3Image from "../../project images/project3.png";

export type ThemeName = "pirate" | "child" | "cyberpunk" | "fantasy" | "phosphor";

export interface ThemeCopy {
  greeting: string;
  homeHeading: string;
  aboutHeading: string;
  projectsHeading: string;
  homeButton: string;
  projectsButton: string;
  giftMessage: string;
}

export interface Project {
  number: string;
  category: "course" | "personal";
  title: string;
  description: string;
  tags: string[];
  image: string;
  imageAlt: string;
  videoUrl?: string;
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
    aboutHeading: "The captain's journal",
    projectsHeading: "Barrels of imagination",
    homeButton: "Sail to projects",
    projectsButton: "Chart the map",
    giftMessage: "\u{1F381} A gift is waiting for anyone who scores 500 or more in the game.",
  },
  child: {
    greeting: "helo, i'm",
    homeHeading: "welcom to my website!1!",
    aboutHeading: "a bit about meee",
    projectsHeading: "look what i imagined!",
    homeButton: "come see!",
    projectsButton: "looky look!",
    giftMessage: "\u{1F381} there's a gift waiting if you score 500 or more in the game!",
  },
  cyberpunk: {
    greeting: "ACCESS GRANTED:",
    homeHeading: "Personal archive // online",
    aboutHeading: "Identity // learning log",
    projectsHeading: "Project scan // build log",
    homeButton: "Open project log",
    projectsButton: "Access projects",
    giftMessage: "\u{1F381} GIFT PENDING // SCORE 500 OR MORE IN THE GAME.",
  },
  fantasy: {
    greeting: "Hail, traveler! I'm",
    homeHeading: "Welcome to my guild hall",
    aboutHeading: "Character sheet // field journal",
    projectsHeading: "Quest log // artifacts",
    homeButton: "Open the quest log",
    projectsButton: "Accept this quest",
    giftMessage: "\u{1F381} A gift awaits any adventurer who scores 500 or more in the game.",
  },
  phosphor: {
    greeting: "SYSTEM ONLINE // HUMBAT",
    homeHeading: "ACCESS GRANTED. WELCOME, HUMBAT_",
    aboutHeading: "cat about.txt",
    projectsHeading: "ls -l // project archive",
    homeButton: "[ RUN projects.exe ]",
    projectsButton: "[ OPEN archive ]",
    giftMessage: "\u{1F381} REWARD PENDING // SCORE 500 OR MORE IN THE GAME.",
  },
};

export const portfolioData = {
  name: "Humbat",
  role: "SITE 1101 student - forced to vibe code",
  profileImage: "/images/profile.png",
  intro:
    "I'm a SITE 1101 student. Before this website, I strongly despised vibe coded slop. Now, I can understand the reasoning behind this assigment. The future is only for those who embrace it, and I don't want to be stuck in the past.",
  introNote: "I used to learn front end web dev in 2022-2024, now the manual side of web dev is completely dead.",
  githubUrl: "https://github.com/BaggyBoi/baggyboi.github.io",
  about: {
    background:
      "I'm currently studying Computer Engineering, but only because I didn't score enough for CS. My true passion in this field is only for game development, which I have only recently started to learn. I hope to work for a triple-A game company one day.",
    coursework: [
      {
        title: "SITE 1101 - Principles of Information Systems",
        detail:
          "This course is only the beginning of upcoming devastatingly hard courses in the field of CE.",
      },
    ],
    activities: [
      {
        title: "Additional activity",
        detail:
          "This semester I've only joined the D&D club, but I hope to partake in more activities and even hackathons in the next semester.",
      },
    ],
  },
  projects: [
    {
      number: "01",
      category: "course",
      title: "Project 1 - Logic Gates",
      description: "We were assigned to build AND, OR, and NOT gates using transistors on a breadboard.",
      tags: ["Electornics", "Logic gates", "Transistors"],
      image: project1Image,
      imageAlt: "Breadboard transistor circuit and 9-volt battery",
      videoUrl: "https://www.youtube.com/watch?v=lIS4Zo6frZo",
    },
    {
      number: "02",
      category: "course",
      title: "Project 2 - Hour of Code",
      description: "We taught a coding lesson to a group of students. We used Scratch-like program to teach the students how to make a simple game.",
      tags: ["Teaching?", "Coding"],
      image: project2Image,
      imageAlt: "Students presenting to a classroom",
      videoUrl: "https://www.youtube.com/watch?v=ZX2LbqUZ51Y",
    },
    {
      number: "03",
      category: "course",
      title: "Project 3 - Line Follower",
      description: "My favorite project of the semester, we built a line-following robot using an EV3 lego robot that I dreamed of playing with when I was 12 years old. The robot was able to follow a taped barely functional path on the floor.",
      tags: ["Robotics", "Engineering"," LEGO EV3!"],
      image: project3Image,
      imageAlt: "Small robot on a taped course",
      videoUrl: "https://www.youtube.com/watch?v=hjRbzqf18sA",
    },
    {
      number: "04",
      category: "personal",
      title: "Low-Effort Python Game",
      description:
        "I built this game in 4 hours, including reading the documentation for the pygame library. I love random useless projects like these that only happen in bursts of boredom and motivation. Original code of the game was used and is PLAYABLE BELOW.",
      tags: ["Python", "Pygame library", "Arcade game"],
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
        "Same story as the pygame game. Except I built this this semester to learn how to use classes in Python. I think I managed to do it fine.",
      tags: ["Python", "D20 dice", "Turn-based combat"],
      image: "/images/project-placeholder.svg",
      imageAlt: "Illustrated placeholder for the simple text-based fighter game",
      badge: "PLAYABLE",
      repositoryUrl: "https://github.com/BaggyBoi/desperate_attempt",
      note: "The browser duel follows the original hit and miss rules of D&D.",
    },
  ] satisfies Project[],
  skillNodes: [
    {
      id: "low-effort-python-game",
      title: "Low-Effort Python Game",
      category: "Python - game logic",
      status: "complete",
      xp: 80,
      description:
        "The original Pygame arcade game, with keyboard movement, falling items, score rules, and its frame-based janky movement preserved in the browser build. Open the Projects page to play.",
    },
    {
      id: "systems",
      title: "Building stuff",
      category: "SITE 1101 - Project 1",
      status: "in-progress",
      xp: 40,
      description:
        "We just used the website TINKERCAD to simulate the logic gates, then copied it when we were in the lab. Pretty easy, nonetheless. I do not particularly enjoy electronics, but we still got 11 points out of 10 :)",
    },
    {
      id: "hour-of-code",
      title: "Teaching stuff",
      category: "SITE 1101 - Hour of Code",
      status: "next-up",
      xp: 0,
      description:
        "This project was a total failure. We were supposed to teach those in need, but instead we selected one of the richest schools in the city. Also we forgot to print out the certificates :p. Will probably get less than 5/10 on this one, will update once the results are out.  ",
    },
    {
      id: "robotics",
      title: "Coding... and stuff",
      category: "Robotics",
      status: "next-up",
      xp: 0,
      description:
        "I love legos especially the electronic ones. Although there were a lot of problems like most of the EV3 robots provided were barely functional, we were able to complete the path and the bonus task in just 2 lab hours instead of the assigned 3. Predicted grade for this one is 8+/10.",
    },
  ] satisfies SkillNode[],
};
