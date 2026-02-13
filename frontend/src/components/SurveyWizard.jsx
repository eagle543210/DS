import React, { useState } from 'react';

const SurveyWizard = ({ strategicOptions, criteria, onComplete, onCancel }) => {
    // Store answers: { [expertId]: { [criteria]: [score_opt1, score_opt2...] } }
    // Simplified for single expert flow: { [criteria]: { [opt]: confidence_value } }

    const [answers, setAnswers] = useState({});

    // Confidence levels mapping
    const confidenceLevels = [
        { value: 0.9, label: '极有信心 (0.9)' },
        { value: 0.7, label: '比较有信心 (0.7)' },
        { value: 0.5, label: '中立 (0.5)' },
        { value: 0.2, label: '信心不足 (0.2)' },
        { value: 0.0, label: '无信心 (0.0)' },
    ];

    const handleConfidenceChange = (crit, opt, value) => {
        setAnswers(prev => ({
            ...prev,
            [crit]: {
                ...prev[crit],
                [opt]: parseFloat(value)
            }
        }));
    };

    const handleSubmit = () => {
        // Transform answers to D-S evidence structure (Auto-normalization logic handled here or backend?)
        // User request: "m(Q_r) = score". 
        // And "D-S algo requires sum=1". 
        // "System automatically allocates remaining to Uncertainty" usually implies m(Theta) = 1 - sum(m(Qi)).
        // BUT if the expert rates multiple options, e.g. A=0.7, B=0.6. Sum > 1.
        // The user prompt says: "If expert picks 0.7 for A, system allocates remaining 0.3 to B and Uncertainty". 
        // This implies a single-choice or mutual-exclusion context per question?
        // User prompt example 2: "Expert confidence in [Strategy A] under [Criteria Policy Support] is 0.7".
        // This defines m(A). 
        // If the expert also rates Strategy B...
        // Let's assume we collect raw scores and the backend (or frontend before sending) handles the construction of Evidence mass function.
        // The current backend `calculate_bpa` does: m(Qi) = weight * score. m(Theta) = 1 - sum.
        // So we just need to pass the raw scores (0.9, 0.7 etc) to the existing structure.

        // Construct the evidence object
        const evidence = {};

        criteria.forEach(crit => {
            const scores = strategicOptions.map(opt => {
                return answers[crit]?.[opt] || 0.0; // Default 0 if not answered?
            });
            evidence[crit] = scores;
        });

        onComplete(evidence);
    };

    return (
        <div className="card" style={{ marginTop: '1rem' }}>
            <h3>专家评分问卷</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                针对每个指标，请评估您对各战略方案的信心程度。
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {criteria.map(crit => (
                    <div key={crit} style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
                        <h4 style={{ marginTop: 0, color: 'var(--color-accent)' }}>指标: {crit}</h4>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            {strategicOptions.map(opt => (
                                <div key={opt} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span>方案: <strong>{opt}</strong></span>
                                    <select
                                        onChange={(e) => handleConfidenceChange(crit, opt, e.target.value)}
                                        value={answers[crit]?.[opt] || ""}
                                    >
                                        <option value="" disabled>请选择信心程度...</option>
                                        {confidenceLevels.map(lvl => (
                                            <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                <button onClick={handleSubmit} style={{ backgroundColor: 'var(--color-accent)', color: 'white' }}>
                    生成评分数据
                </button>
                <button onClick={onCancel}>取消</button>
            </div>
        </div>
    );
};

export default SurveyWizard;
