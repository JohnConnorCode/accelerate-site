import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { publicWorkProjects } from "@/content/work";
import { CaseMedia } from "./CaseMedia";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import "@/components/cc-skin/pages/industries.css";

export function WorkIndex() {
  return (
    <section className="ccs-section" id="cases" aria-label="Case studies">
      <div className="ccs-inner">
        <div className="ccs-work-grid" data-work-tier="all">
          {publicWorkProjects.map((project, index) => (
            <CcReveal
              key={project.slug}
              className={index === 0 ? "ccs-work-card--lead" : undefined}
              delay={(index % 2) * 80}
            >
              <Link
                href={`/work/${project.slug}`}
                className="ccs-card ccs-work-card"
                data-work-card={project.slug}
                aria-label={`View ${project.name} case study`}
              >
                <div className="ccs-work-media">
                  <CaseMedia
                    media={project.cardMedia}
                    priority={index === 0}
                    compact
                    aspect={index === 0 ? "cinematic" : "wide"}
                    frame="edge"
                    reveal={false}
                  />
                  <span className="ccs-tag">
                    {String(index + 1).padStart(2, "0")} · {project.name}
                  </span>
                </div>
                <div className="ccs-work-body">
                  <p className="ccs-label">{project.category}</p>
                  <h3 className="ccs-h3">{project.cardHeadline}</h3>
                  <p>{project.cardDescription}</p>
                  <ul className="ccs-work-tags" aria-label="Capabilities">
                    {project.capabilities.slice(0, 3).map((item) => (
                      <li key={item} className="ccs-tag">
                        {item}
                      </li>
                    ))}
                  </ul>
                  <span className="ccs-work-foot ccs-label">
                    View case study <ArrowRight size={16} aria-hidden />
                  </span>
                </div>
              </Link>
            </CcReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
