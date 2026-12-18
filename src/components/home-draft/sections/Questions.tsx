import { sections } from "@/content/home-draft-sections";
import { QuestionItem } from "./QuestionItem";
import { reveal } from "./reveal";

/** Section 6. Heading on the left, the accordion on the right; each answer eases open and closed. */
export function Questions() {
  const copy = sections.faq;
  return (
    <section className="ls qa" aria-labelledby="qa-title">
      <div className="landing-inner qa-layout">
        <div className="qa-heading">
          <h2 id="qa-title" className="ls-h2" {...reveal()}>
            {copy.title}
          </h2>
        </div>
        <div className="qa-list">
          {copy.items.map((item, index) => (
            <QuestionItem
              key={item.question}
              question={item.question}
              answer={item.answer}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
