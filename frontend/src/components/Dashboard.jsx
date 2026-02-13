import React, { useState } from 'react';
import { analyzeStrategy } from '../services/api';
import Results from './Results';
import AhpWizard from './AhpWizard';
import SurveyWizard from './SurveyWizard';

const Dashboard = () => {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    // Initial State based on User Request (Chinese)
    const [formData, setFormData] = useState({
        strategic_options: ["积极扩张", "稳健发展", "保守防御"],
        criteria_weights: {
            "EO_1 政策支持": 0.45,
            "ET_1 市场风险": 0.30
        },
        expert_scores: [
            {
                expert_id: "专家_01",
                evidence: {
                    "EO_1 政策支持": [0.6, 0.3, 0.1],
                    "ET_1 市场风险": [0.2, 0.5, 0.3]
                }
            }
        ]
    });

    const [jsonMode, setJsonMode] = useState(false);
    const [showAhpWizard, setShowAhpWizard] = useState(false);
    const [showSurveyWizard, setShowSurveyWizard] = useState(false);

    const handleAnalyze = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await analyzeStrategy(formData);
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleJsonChange = (e) => {
        try {
            const parsed = JSON.parse(e.target.value);
            setFormData(parsed);
            setError(null);
        } catch (err) {
            // Just ignore parse errors while typing
        }
    };

    const handleAhpComplete = (weights) => {
        setFormData(prev => ({
            ...prev,
            criteria_weights: weights
        }));
        setShowAhpWizard(false);
    };

    const handleSurveyComplete = (evidence) => {
        // Assuming single expert update for now or adding a new one?
        // Let's update the first expert for simplicity in this demo.
        const newExpertScores = [...formData.expert_scores];
        newExpertScores[0] = {
            ...newExpertScores[0],
            evidence: evidence
        };

        setFormData(prev => ({
            ...prev,
            expert_scores: newExpertScores
        }));
        setShowSurveyWizard(false);
    };

    return (
        <div className="container grid">
            <div className="header">
                <h1 className="title-gradient">D-S 战略决策支持系统</h1>
                <p style={{ color: 'var(--color-text-secondary)' }}>
                    多源证据融合与不确定性推理
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Input Section */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h2>决策矩阵</h2>
                        <button onClick={() => setJsonMode(!jsonMode)} style={{ fontSize: '0.8em' }}>
                            {jsonMode ? '切换到表单视图' : '编辑原始 JSON'}
                        </button>
                    </div>

                    {showAhpWizard ? (
                        <AhpWizard
                            criteria={Object.keys(formData.criteria_weights)}
                            onComplete={handleAhpComplete}
                            onCancel={() => setShowAhpWizard(false)}
                        />
                    ) : showSurveyWizard ? (
                        <SurveyWizard
                            strategicOptions={formData.strategic_options}
                            criteria={Object.keys(formData.criteria_weights)}
                            onComplete={handleSurveyComplete}
                            onCancel={() => setShowSurveyWizard(false)}
                        />
                    ) : jsonMode ? (
                        <textarea
                            style={{ width: '100%', height: '400px', fontFamily: 'monospace' }}
                            defaultValue={JSON.stringify(formData, null, 2)}
                            onChange={handleJsonChange}
                        />
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {/* Simplified View for Demo */}
                            <div>
                                <label><strong>战略方案 (Strategic Options)</strong></label>
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                    {formData.strategic_options.map(opt => (
                                        <span key={opt} style={{
                                            padding: '4px 8px',
                                            backgroundColor: 'var(--color-bg-primary)',
                                            borderRadius: '4px',
                                            border: '1px solid var(--color-border)'
                                        }}>{opt}</span>
                                    ))}
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <label><strong>指标权重 (Criteria Weights)</strong></label>
                                    <button onClick={() => setShowAhpWizard(true)} style={{ fontSize: '0.8em', padding: '4px 8px' }}>
                                        AHP 权重向导
                                    </button>
                                </div>
                                <ul style={{ marginTop: '0.5rem', paddingLeft: '1.2rem' }}>
                                    {Object.entries(formData.criteria_weights).map(([k, v]) => (
                                        <li key={k}>{k}: {v.toFixed(4)}</li>
                                    ))}
                                </ul>
                            </div>

                            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <label><strong>专家评分 (Expert Evidence)</strong></label>
                                    <button onClick={() => setShowSurveyWizard(true)} style={{ fontSize: '0.8em', padding: '4px 8px' }}>
                                        专家评分向导
                                    </button>
                                </div>
                                <div style={{ marginTop: '0.5rem' }}>
                                    {formData.expert_scores.map(exp => (
                                        <div key={exp.expert_id} style={{
                                            marginBottom: '0.5rem',
                                            padding: '0.5rem',
                                            border: '1px solid var(--color-border)',
                                            borderRadius: '4px'
                                        }}>
                                            <div>{exp.expert_id}</div>
                                            <small style={{ color: 'var(--color-text-secondary)' }}>
                                                {Object.keys(exp.evidence).length} 个指标已评分
                                            </small>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <p style={{ fontStyle: 'italic', fontSize: '0.9em', color: 'var(--color-text-secondary)' }}>
                                * 点击上方“向导”按钮可进入引导模式修改数据。
                            </p>
                        </div>
                    )}

                    {!showAhpWizard && !showSurveyWizard && (
                        <div style={{ marginTop: '2rem' }}>
                            <button
                                onClick={handleAnalyze}
                                disabled={loading}
                                style={{
                                    width: '100%',
                                    backgroundColor: 'var(--color-accent)',
                                    color: 'white',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? '正在分析...' : '执行分析'}
                            </button>
                        </div>
                    )}

                    {error && <div style={{ color: 'var(--color-danger)', marginTop: '1rem' }}>{error}</div>}
                </div>

                {/* Output Section */}
                <div>
                    {result ? (
                        <Results result={result} />
                    ) : (
                        <div className="card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-secondary)' }}>
                            <p>点击执行分析以查看结果</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
