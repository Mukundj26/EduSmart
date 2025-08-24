import { CoursesList } from "@/components/certifications/courses-list";

export default function CertificationsPage() {
  return (
    <div className="flex flex-col items-center justify-start w-full">
       <div className="w-full">
        <CoursesList />
      </div>
    </div>
  );
}
