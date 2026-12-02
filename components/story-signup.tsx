import { EmailSignup } from "@/components/email-signup";
import { siteConfig } from "@/site.config";

export function StorySignup({ kidFriendly }: { kidFriendly: boolean }) {
  const heading = kidFriendly
    ? "Grown-ups: get 5 stories like this every morning"
    : "Get 5 stories like this every morning";

  return (
    <section className="story-signup no-print" aria-labelledby="story-email-heading">
      <div className="story-signup-card">
        <h2 id="story-email-heading">{heading}</h2>
        <p>The {siteConfig.name} Top 5: free, one email a day, no politics. Unsubscribe anytime.</p>
        <EmailSignup interest="daily" variant="inline" id="story-email" />
      </div>
    </section>
  );
}
