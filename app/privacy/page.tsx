import { APP_NAME } from "@/lib/constants";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <h1 className="text-4xl font-bold text-foreground">Privacy Policy</h1>
      <p className="text-foreground-secondary mt-6 leading-relaxed">
        The {APP_NAME} privacy policy will be published here before launch.
      </p>
    </div>
  );
}
