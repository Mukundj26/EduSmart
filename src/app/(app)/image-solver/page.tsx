import { ImageSolver } from "@/components/image-solver/image-solver";

export default function ImageSolverPage() {
  return (
    <div className="flex flex-col items-center justify-start w-full">
       <div className="w-full max-w-6xl">
        <ImageSolver />
      </div>
    </div>
  );
}
