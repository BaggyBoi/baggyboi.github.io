import { useState } from "react";
import { portfolioData, type SkillStatus } from "../../data/portfolioData";
import { useThemeJar } from "../../context/ThemeJarContext";

const statusLabels: Record<SkillStatus, string> = {
  complete: "Evidence added",
  "in-progress": "In progress",
  "next-up": "Next quest",
};

export default function SkillTree() {
  const { currentTheme } = useThemeJar();
  const isFantasyTheme = currentTheme === "Fantasy";
  const [selectedId, setSelectedId] = useState(portfolioData.skillNodes[0].id);
  const selectedNode =
    portfolioData.skillNodes.find((node) => node.id === selectedId) ??
    portfolioData.skillNodes[0];
  const earnedXp = portfolioData.skillNodes
    .filter((node) => node.status === "complete")
    .reduce((total, node) => total + node.xp, 0);

  return (
    <section className="skill-tree-panel" aria-labelledby="skill-tree-title">
      <div className="skill-tree-heading">
        <div>
          <p className="eyebrow">
            {isFantasyTheme ? "Quest record · rank 01" : "Learning log · level 01"}
          </p>
          <h2 id="skill-tree-title">
            {isFantasyTheme ? "Adventurer's skills" : "The skill tree"}
          </h2>
        </div>
        <p className="xp-total" aria-label={`${earnedXp} experience points`}>
          <span aria-hidden="true">✳</span> {earnedXp} XP
        </p>
      </div>
      <p className="skill-tree-intro">
        {isFantasyTheme
          ? "Select a quest to review its trials, evidence, and experience earned."
          : "Pick a quest to see the evidence, or what still needs to be added."}
      </p>
      <div className="skill-tree-layout">
        <div className="skill-node-list" role="group" aria-label="Skill quests">
          {portfolioData.skillNodes.map((node, index) => (
            <button
              aria-pressed={selectedId === node.id}
              className={`skill-node skill-node-${node.status}${
                selectedId === node.id ? " skill-node-selected" : ""
              }`}
              key={node.id}
              onClick={() => setSelectedId(node.id)}
              type="button"
            >
              <span className="skill-node-number">
                {node.status === "complete" ? "✓" : `0${index + 1}`}
              </span>
              <span className="skill-node-copy">
                <strong>{node.title}</strong>
                <small>{node.category}</small>
              </span>
              <span className="skill-node-xp">{node.xp} XP</span>
            </button>
          ))}
        </div>
        <article className="skill-detail" aria-live="polite">
          <span className={`status-pill status-${selectedNode.status}`}>
            {isFantasyTheme
              ? selectedNode.status === "complete"
                ? "Quest complete"
                : selectedNode.status === "in-progress"
                  ? "In progress"
                  : "Quest available"
              : statusLabels[selectedNode.status]}
          </span>
          <h3>{selectedNode.title}</h3>
          <p>{selectedNode.description}</p>
          <span className="skill-detail-xp">
            {selectedNode.xp > 0
              ? `+${selectedNode.xp} XP`
              : "Ready to unlock"}
          </span>
        </article>
      </div>
    </section>
  );
}
