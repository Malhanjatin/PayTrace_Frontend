import { ChevronIcon } from "@/components/Icons/Icons";
import { Section } from "../Section/Section";
import styles from "./HelpSection.module.css";

const QUESTIONS = [
  {
    question: "Who can use PayTrace?",
    answer: "Employees of companies that connect their order data. Shoppers do not sign in.",
  },
  {
    question: "I paid for an order. Can you help me?",
    answer: "Please contact the shop you bought from. PayTrace cannot see or change your payment for you.",
  },
  { question: "How do I get an account?", answer: "Ask your company's PayTrace administrator." },
  { question: "I forgot my password.", answer: "Ask your administrator to help you get back in." },
  { question: "Can PayTrace change our database?", answer: "No. It uses an account that can only read." },
  {
    question: "What if something is missing?",
    answer: "The report says what is missing instead of guessing.",
  },
];

/** Common questions. The browser opens and closes each answer, so this needs no script. */
export function HelpSection() {
  return (
    <Section id="help" layout="split" heading="Common questions">
      {QUESTIONS.map(({ question, answer }) => (
        <details key={question} className={styles.question}>
          <summary className={styles.summary}>
            {question}
            <ChevronIcon />
          </summary>
          <p className={styles.answer}>{answer}</p>
        </details>
      ))}
    </Section>
  );
}
