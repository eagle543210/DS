import React, { useState, useEffect } from 'react';
import { calculateAhp } from '../services/api';

const AhpWizard = ({ criteria, onComplete, onCancel }) => {
    const [matrix, setMatrix] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Initialize n x n matrix with 1s
    useEffect(() => {
        const n = criteria.length;
        const initialMatrix = Array(n).fill(0).map(() => Array(n).fill(1));
        setMatrix(initialMatrix);
    }, [criteria]);

    if (matrix.length !== criteria.length) {
        return <div>Loading...</div>;
    }

    const handleComparisonChange = (i, j, value) => {
        const newMatrix = [...matrix];
        const val = parseFloat(value);
        newMatrix[i][j] = val;
        newMatrix[j][i] = 1 / val;
        setMatrix(newMatrix);
    };

    const calculate = async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await calculateAhp({
                criteria: criteria,
                comparison_matrix: matrix
            });

            if (!result.is_consistent) {
                setError(result.warning || "一致性检验未通过 (CR > 0.1)，请调整判断矩阵。");
            } else {
                onComplete(result.weights);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Importance scale options
    const scaleOptions = [
        { value: 9, label: '极端重要 (9)' },
        { value: 7, label: '十分重要 (7)' },
        { value: 5, label: '明显重要 (5)' },
        { value: 3, label: '稍微重要 (3)' },
        { value: 1, label: '同样重要 (1)' },
        { value: 1 / 3, label: '稍微不重要 (1/3)' },
        { value: 1 / 5, label: '明显不重要 (1/5)' },
        { value: 1 / 7, label: '十分不重要 (1/7)' },
        { value: 1 / 9, label: '极端不重要 (1/9)' },
    ];

    return (
        <div className="card" style={{ marginTop: '1rem' }}>
            <h3>AHP 权重设置向导</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                请对指标进行两两比较。
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {criteria.map((c1, i) => (
                    criteria.map((c2, j) => {
                        if (i < j) {
                            return (
                                <div key={`${i}-${j}`} style={{
                                    padding: '10px',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: '6px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                }}>
                                    <span style={{ fontWeight: 'bold', width: '30%' }}>{c1}</span>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ fontSize: '0.9em' }}>相对于 {c2}</span>
                                        <select
                                            value={matrix[i][j]}
                                            onChange={(e) => handleComparisonChange(i, j, e.target.value)}
                                            style={{ maxWidth: '200px' }}
                                        >
                                            {scaleOptions.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            );
                        }
                        return null;
                    })
                ))}
            </div>

            {error && <div style={{ color: 'var(--color-danger)', marginTop: '1rem' }}>{error}</div>}

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                <button onClick={calculate} disabled={loading} style={{ backgroundColor: 'var(--color-accent)', color: 'white' }}>
                    {loading ? '计算中...' : '提交计算'}
                </button>
                <button onClick={onCancel} disabled={loading}>取消</button>
            </div>
        </div>
    );
};

export default AhpWizard;
