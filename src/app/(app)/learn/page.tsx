import { QuestionArea } from "@/components/learn/question-area";

export default function LearnPage() {
  return (
    <div className="flex flex-col items-center justify-start w-full">
      <div className="w-full max-w-4xl">
        <QuestionArea />
      </div>
    </div>
  );
}
