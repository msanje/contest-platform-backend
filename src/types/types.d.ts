type Status =
  | "accepted"
  | "wrong_answer"
  | "time_limit_exceeded"
  | "runtime_error";

type TestCase =
  | {
      id: string;
      problemId: string;
      input: string;
      expectedOutput: string;
      isHidden: boolean;
    }
  | undefined;

type TestCases = {
  input: string;
  expectedOutput: string;
};

type Problem =
  | {
      id: string;
      contestId: string;
      title: string;
      description: string;
      tags: Record<string, string>;
      points: number;
      timeLimit: number;
      memoryLimit: number;
    }
  | undefined;

type DsaProblem =
  | {
      id: string;
      contestId: string;
      title: string;
      description: string;
      tags: Record<string, string>;
      points: number;
      timeLimit: number;
    }
  | undefined;

type Contest =
  | {
      id: string;
      title: string;
      description: string;
      creatorId: string;
      startTime: string;
      endTime: string;
    }
  | undefined;

type McqQuestion =
  | {
      id: string;
      contestId: string;
      questionText: string;
      options: Record<string, string>;
      correctOptionIndex: number;
      points: number;
    }
  | undefined;

type User = {
  id: string;
  name: string;
  role: string;
};

type Data = {
  userId: string;
  name: string;
  totalPoints: number | null;
  rank: number | null;
};

type Arr = Omit<Data, "rank">;
