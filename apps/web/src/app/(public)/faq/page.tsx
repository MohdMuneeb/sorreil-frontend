import { PublicAction, PublicPage } from '@/components/public/PublicPage';

const questions = [
  {
    question: 'How do I get a U.S. shipping address?',
    answer:
      'Your Florida warehouse address and Smart Mailbox ID are issued after account registration and email verification are available.',
  },
  {
    question: 'Where can I check my freight estimate?',
    answer: 'Use the shipping calculator to preview sample air and sea freight estimates.',
  },
  {
    question: 'Which shipping method should I choose?',
    answer:
      'Air is suited to smaller or time-sensitive purchases. Sea is an option for heavier or bulkier items.',
  },
  {
    question: 'What information do I need to track a package?',
    answer:
      'Have your carrier tracking number handy. The Track page currently shows a sample timeline.',
  },
];
export const metadata = { title: 'Frequently asked questions | Surreil Logistics' };

export default function Page() {
  return (
    <PublicPage
      title="Frequently asked questions"
      description="Find answers about your mailbox, freight estimates and tracking."
    >
      <section className="max-w-3xl divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6">
        {questions.map(({ question, answer }) => (
          <details key={question} className="py-5">
            <summary className="cursor-pointer font-bold text-navy">{question}</summary>
            <p className="mt-3 text-sm leading-7 text-slate-700">{answer}</p>
          </details>
        ))}
      </section>
      <div className="mt-6">
        <PublicAction href="/contact">Contact support</PublicAction>
      </div>
    </PublicPage>
  );
}
