// Owner: Dev C (ג)
// The only place that calculates progress, for both the student and the teacher.
import { SKILL_STATUS, PRACTICE_MIN_SCORE, QUIZ_TYPES } from '../constants.js';

function getStatus(score, targetScore) {
  if (score === null) {
    return SKILL_STATUS.NOT_TESTED;
  } else if (score >= targetScore) {
    return SKILL_STATUS.ACHIEVED;
  } else if (score >= PRACTICE_MIN_SCORE) {
    return SKILL_STATUS.PRACTICE;
  } else {
    return SKILL_STATUS.REINFORCEMENT;
  }
}

export function average(scores) {
  const scoreWithoutNull = scores.filter((score) => {
    return score !== null;
  });

  if (scoreWithoutNull.length === 0) {
    return null;
  }

  return Math.round(
    scoreWithoutNull.reduce((sum, score) => sum + score, 0) / scoreWithoutNull.length,
  );
}

export function studentAverage(results) {
  //keeping only the results of the general tests
  const generalResults = results.filter((result) => result.type === QUIZ_TYPES.GENERAL);

  const resultsScores = generalResults.map((result) => result.score);

  return average(resultsScores);
}

// No answers -> null ("Not tested"), not 0.
// Status: one of SKILL_STATUS in constants.js, where the limits are written too.
// Also: topic score, overall mastery and the recommended skill.
export function calculateProgress(program, results) {
  //the obj where we keep all the results from the skills tests
  let stats = {};

  results.forEach((result) => {
    result.answers.forEach((answer) => {
      const key = String(answer.skillId);

      if (!stats[key]) {
        stats[key] = { correct: 0, total: 0 };
      }

      //we counting the questions number in total
      stats[key].total += 1;

      //if the answer of this question is correct we count it
      if (answer.isCorrect) {
        stats[key].correct += 1;
      }
    });
  });

  //calculating score and status for each skill
  const topics = program.topics.map((topic) => {
    const skills = topic.skills.map((skill) => {
      const s = stats[String(skill._id)];
      const score = s ? Math.round((s.correct / s.total) * 100) : null;
      const status = getStatus(score, program.targetScore);

      return { _id: skill._id, name: skill.name, score, status };
    });

    //calculating the average score of all the skills that has been tested
    const topicScore = average(skills.map((skill) => skill.score));

    //getting the status of the scores according to its score
    const status = getStatus(topicScore, program.targetScore);
    return {
      _id: topic._id,
      name: topic.name,
      text: topic.text,
      pdfUrl: topic.pdfUrl,
      pdfName: topic.pdfName,
      score: topicScore,
      status,
      skills,
    };
  });

  const allSkills = topics.flatMap((topic) => topic.skills);

  //finding the most low scored skill to be recommended to practice later and finding which topic it connected
  const candidates = topics.flatMap((topic) =>
    topic.skills
      .filter((skill) => skill.score !== null && skill.status !== SKILL_STATUS.ACHIEVED)
      .map((skill) => ({ ...skill, topicName: topic.name })),
  );

  const recommendedSkill =
    candidates.length === 0
      ? null
      : candidates.reduce((lowest, skill) => (skill.score < lowest.score ? skill : lowest));

  const totalSkills = allSkills.length;

  const achievedSkills = allSkills.filter((skill) => {
    return skill.status === SKILL_STATUS.ACHIEVED;
  }).length;

  return {
    _id: program._id,
    name: program.name,
    achievedSkills: achievedSkills,
    totalSkills: totalSkills,
    topics,
    recommended: recommendedSkill,
    targetScore: program.targetScore,
  };
}
