import { EssayGrader } from "@/components/grade-essay/essay-grader";

export default function GradeEssayPage() {
  return (
    <div className="flex flex-col items-center justify-start w-full">
       <div className="w-full max-w-6xl">
        <EssayGrader />
      </div>
    </div>
  );
}
