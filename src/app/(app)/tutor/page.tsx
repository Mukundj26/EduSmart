import { PersonalizedTutor } from "@/components/tutor/personalized-tutor";

export default function TutorPage() {
  return (
    <div className="flex flex-col items-center justify-start w-full">
       <div className="w-full max-w-6xl">
        <PersonalizedTutor />
      </div>
    </div>
  );
}
