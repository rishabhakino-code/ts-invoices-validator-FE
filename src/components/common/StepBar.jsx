const STEPS = [
  { label: "Select Org",    desc: "MSP & Client"    },
  { label: "Upload Excel",  desc: "Extract & Store" },
  { label: "Upload PDF",    desc: "Extract Data"    },
  { label: "Validation",    desc: "Compare & Flag"  },
  { label: "Export Report", desc: "Download Excel"  },
];

export function StepBar({ current }) {
  return (
    <div className="step-bar">
      {STEPS.map((step, i) => {
        const state = i < current ? "done" : i === current ? "active" : "idle";
        return (
          <div key={i} className="step-item">
            <div className={`step-bubble ${state}`}>
              {state === "done" ? (
                <i className="bi bi-check text-white" style={{ fontSize: 14, fontWeight: 900 }} />
              ) : (
                <span className="step-num">{i + 1}</span>
              )}
            </div>
            <div className="step-texts">
              <span className={`step-label ${state === "active" ? "active" : ""}`}>
                {step.label}
              </span>
              <span className="step-desc">{step.desc}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`step-line ${i < current ? "done" : ""}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
