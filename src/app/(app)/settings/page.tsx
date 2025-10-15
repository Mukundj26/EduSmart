
import { ProfileSettings } from "@/components/settings/profile-settings";

export default function SettingsPage() {
  return (
    <div className="flex flex-col items-center justify-start w-full">
       <div className="w-full max-w-4xl">
        <ProfileSettings />
      </div>
    </div>
  );
}
