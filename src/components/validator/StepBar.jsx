const STEPS = [
  { label: 'Select Org',    desc: 'MSP & Client'    },
  { label: 'Upload Excel',  desc: 'Extract & Store' },
  { label: 'Upload PDF',    desc: 'Extract Data'    },
  { label: 'Validation',    desc: 'Compare & Flag'  },
  { label: 'Export Report', desc: 'Download Excel'  },
];

export default function StepBar({ current }) {
  return (
    <div className="step-bar">
      {STEPS.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'idle';
        return (
          <div key={i} className="step-item">
            <div className={`step-bubble ${state}`}>
              {state === 'done'
                ? <i className="bi bi-check" style={{ fontSize: '0.9rem' }} />
                : <span>{i + 1}</span>
              }
            </div>
            <div className="step-labels">
              <span className={`step-name ${state}`}>{s.label}</span>
              <span className="step-desc">{s.desc}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`step-connector${state === 'done' ? ' done' : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
