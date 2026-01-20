import { getDsaSubmissionsWithUserId } from "../queries/dsa_submission";
import { getDsaProblemsWithContestId } from "../queries/dsaProblems";
import { getMcqSubmissions } from "../queries/mcqs";

export const getTotalPoints = async (userId: string, contestId: string) => {
  const mcq_submissions = await getMcqSubmissions(userId);
  const dsa_problems = await getDsaProblemsWithContestId(contestId);
  const dsa_submissions = await getDsaSubmissionsWithUserId(userId);

  let mcqPoints = 0;
  let dsaPoints = 0;

  if (mcq_submissions) {
    mcq_submissions.map((submission) => {
      mcqPoints += submission.pointsEarned;
    });
  }

  if (dsa_submissions && dsa_problems) {
    dsa_problems.map((dsa_problem) => {
      const initialPoints = 0;
      dsaPoints = dsa_submissions.reduce((prev, next) => {
        if (dsa_problem.id === next.problemId) {
          return prev + next.pointsEarned;
        }
      }, initialPoints);
    });
  }

  const totalPoints = mcqPoints + dsaPoints;

  return totalPoints;
};

// Q: How to get the rank
export const getRank = async (userId: string) => {
  return 1;
};
