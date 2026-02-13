import React from 'react';

const Results = ({ result }) => {
    if (!result) return null;

    const { ranked_strategies, conflict_k, warnings } = result;

    return (
        <div className="card result-card">
            <h2 style={{ marginTop: 0 }}>分析结果</h2>

            {warnings && warnings.length > 0 && (
                <div style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    border: '1px solid var(--color-danger)',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '1.5rem'
                }}>
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#fca5a5' }}>警告</h4>
                    {warnings.map((w, i) => <div key={i}>{w}</div>)}
                </div>
            )}

            <div style={{ marginBottom: '1.5rem' }}>
                <h3>冲突系数 (K): <span style={{
                    color: conflict_k > 0.7 ? 'var(--color-danger)' : 'var(--color-success)'
                }}>{conflict_k.toFixed(4)}</span></h3>
            </div>

            <div className="strategy-list">
                {ranked_strategies.map((item, index) => (
                    <div key={item.strategy} style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                            <span>{index + 1}. <strong>{item.strategy}</strong></span>
                            <span>{(item.support * 100).toFixed(2)}%</span>
                        </div>
                        <div style={{
                            height: '12px',
                            width: '100%',
                            backgroundColor: 'var(--color-bg-primary)',
                            borderRadius: '6px',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                height: '100%',
                                width: `${item.support * 100}%`,
                                backgroundColor: index === 0 ? 'var(--color-success)' : 'var(--color-accent)',
                                transition: 'width 1s ease-in-out'
                            }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Results;
