
"use client";

import { CoursesList } from "@/components/certifications/courses-list";
import { Suspense } from 'react';

function CertificationsPageComponent() {
  return (
    <div className="flex flex-col items-center justify-start w-full">
       <div className="w-full">
        <CoursesList />
      </div>
    </div>
  );
}

export default function CertificationsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <CertificationsPageComponent />
        </Suspense>
    )
}
