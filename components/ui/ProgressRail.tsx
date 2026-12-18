"use client";

import { useEffect, useRef } from "react";
import { acts } from "@/data/copy";
import { useMeridianStore } from "@/store";

export function ProgressRail() {
  const activeAct = useMeridianStore((state) => state.activeAct);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const apply = (progress: number) => {
      fillRef.current?.style.setProperty("transform", `scaleX(${progress})`);
    };
    apply(useMeridianStore.getState().scrollProgress);
    return useMeridianStore.subscribe((state, previous) => {
      if (state.scrollProgress !== previous.scrollProgress) apply(state.scrollProgress);
    });
  }, []);

  return (
    <>
      <nav className="progress-rail" aria-label="Mission chapters">
        <ol className="progress-rail__list">
          {acts.map((act) => (
            <li key={act.id} className="progress-rail__item" data-active={act.id === activeAct}>
              <a className="progress-rail__title" href={act.href}
                aria-current={act.id === activeAct ? "location" : undefined}>
                {act.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <span className="progress-bar__labels type-meta" aria-hidden="true">
        {acts.map((act) => (
          <span key={act.id} className="progress-bar__label" data-active={act.id === activeAct}>
            {act.label}
          </span>
        ))}
      </span>
      <span className="progress-bar__track" aria-hidden="true">
        <span ref={fillRef} className="progress-bar__fill" />
      </span>
    </>
  );
}
