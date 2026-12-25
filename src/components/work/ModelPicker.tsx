import type { CSSProperties } from "react";

import { showMocks } from "@/lib/mock";
import type { Models } from "@/lib/schema";

function show(value: number | null, unit: string) {
  return value === null ? "Not measured yet" : `${value}${unit}`;
}

/**
 * The models that were tried, their scores, and the one that was picked.
 * Native radio buttons and CSS do the switching, so it adds no client JS.
 */
export function ModelPicker({
  models,
  id,
  labelledBy,
}: {
  models: Models;
  id: string;
  /** The heading above it, which asks the question. */
  labelledBy: string;
}) {
  const options = models.options.filter((o) => showMocks || !o.mock);
  const choice = options.length > 1;

  return (
    <fieldset className="picker" aria-labelledby={labelledBy}>
      {choice ? (
        <div className="picker-options">
          {options.map((option, i) => (
            <label
              key={option.name}
              className="picker-option"
              data-picked={option.picked || undefined}
            >
              <input
                type="radio"
                name={id}
                data-opt={i}
                defaultChecked={option.picked}
              />
              <span className="font-semibold">{option.name}</span>{" "}
              <span className="text-text-muted text-step-n1">{option.by}</span>{" "}
              {option.picked ? <span className="tag">picked</span> : null}
            </label>
          ))}
        </div>
      ) : null}
      {options.map((option, i) => (
        <div
          key={option.name}
          data-panel={choice ? i : undefined}
          className="picker-panel"
        >
          {choice ? null : (
            <p>
              <span className="font-semibold">{option.name}</span>{" "}
              <span className="text-text-muted">{option.by}</span>
            </p>
          )}
          <dl>
            {models.measures.map((measure, j) => {
              const value = option.values[j] ?? null;
              return (
                <div
                  key={measure.label}
                  style={
                    {
                      "--v": `${Math.min(100, ((value ?? 0) / measure.max) * 100)}%`,
                    } as CSSProperties
                  }
                >
                  <dt>
                    {measure.label}{" "}
                    <span className="text-text-muted whitespace-nowrap">
                      ({measure.better} is better)
                    </span>
                  </dt>
                  <dd>{show(value, measure.unit)}</dd>
                </div>
              );
            })}
          </dl>
          <p>{option.note}</p>
          {option.sample ? (
            <audio controls preload="none" src={option.sample}>
              Voice sample from {option.name}
            </audio>
          ) : models.samples && showMocks ? (
            <p className="mockup">Mockup: a voice sample plays here</p>
          ) : null}
        </div>
      ))}
      <p className="text-text-muted text-step-n1">{models.test}</p>
    </fieldset>
  );
}
