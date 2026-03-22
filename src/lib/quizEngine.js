import { archetypes } from "../data/archetypes";
import { questions } from "../data/questions";

export const DIMENSIONS = [
  { key: "risk", label: "风险偏好" },
  { key: "execution", label: "执行力" },
  { key: "instinct", label: "商业嗅觉" },
  { key: "resilience", label: "情绪稳定" },
  { key: "leverage", label: "资源杠杆" },
  { key: "ambition", label: "搞钱野心" },
];

const emptyScores = () => ({
  risk: 0,
  execution: 0,
  instinct: 0,
  resilience: 0,
  leverage: 0,
  ambition: 0,
});

export function getMaxDimensionScores() {
  return questions.reduce((acc, question) => {
    DIMENSIONS.forEach(({ key }) => {
      acc[key] += Math.max(...question.options.map((option) => option.impact[key]));
    });
    return acc;
  }, emptyScores());
}

export function getAnsweredCount(answers) {
  return Object.keys(answers).length;
}

export function getOption(questionId, optionKey) {
  const question = questions.find((item) => item.id === questionId);
  return question?.options.find((option) => option.key === optionKey);
}

export function calculateDimensionScores(answers) {
  const rawScores = questions.reduce((acc, question) => {
    const selected = getOption(question.id, answers[question.id]);
    if (!selected) return acc;

    DIMENSIONS.forEach(({ key }) => {
      acc[key] += selected.impact[key];
    });

    return acc;
  }, emptyScores());

  const maxScores = getMaxDimensionScores();
  const normalized = DIMENSIONS.reduce((acc, { key }) => {
    acc[key] = Math.round((rawScores[key] / maxScores[key]) * 100);
    return acc;
  }, {});

  return { rawScores, normalized };
}

function getRiskBalanceBonus(risk) {
  const ideal = 68;
  const deviation = Math.abs(risk - ideal);
  return Math.max(40, 100 - deviation * 1.4);
}

function getCompletionBonus(answerCount) {
  return Math.min(100, 60 + answerCount * 0.8);
}

export function calculatePotentialScore(scores, answerCount) {
  const score =
    scores.execution * 0.22 +
    scores.instinct * 0.18 +
    scores.resilience * 0.14 +
    scores.leverage * 0.18 +
    scores.ambition * 0.18 +
    getRiskBalanceBonus(scores.risk) * 0.1 +
    getCompletionBonus(answerCount) * 0.06;

  return Math.max(35, Math.min(99, Math.round(score)));
}

function getArchetypeDistance(scores, prototype) {
  return Math.sqrt(
    DIMENSIONS.reduce((sum, { key }) => sum + (scores[key] - prototype[key]) ** 2, 0),
  );
}

export function resolveArchetype(scores) {
  return [...archetypes]
    .map((item) => ({
      ...item,
      distance: getArchetypeDistance(scores, item.prototype),
    }))
    .sort((a, b) => a.distance - b.distance)[0];
}

export function buildRadarData(scores) {
  return DIMENSIONS.map(({ key, label }) => ({
    key,
    label,
    value: scores[key],
  }));
}

export function buildWealthReport(answers) {
  const answerCount = getAnsweredCount(answers);
  const { normalized } = calculateDimensionScores(answers);
  const archetype = resolveArchetype(normalized);
  const potentialScore = calculatePotentialScore(normalized, answerCount);

  return {
    archetype,
    potentialScore,
    dimensionScores: normalized,
    radarData: buildRadarData(normalized),
    answeredCount: answerCount,
  };
}
