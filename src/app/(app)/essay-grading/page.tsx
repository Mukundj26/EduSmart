
import { EssayGrader } from "@/components/EssayGrader";

export default function EssayGradingPage() {
  return (
    <div className="flex flex-col items-center justify-start w-full">
       <div className="w-full max-w-6xl">
        <EssayGrader />
      </div>
    </div>
  );
}
