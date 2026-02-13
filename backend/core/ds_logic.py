from typing import List, Dict, Tuple, Set
import numpy as np

class Evidence:
    def __init__(self, masses: Dict[str, float]):
        """
        masses: Dict mapping hypothesis (strategy name) to probability mass.
                Key 'theta' is reserved for uncertainty (Theta).
        """
        self.masses = masses
        # Validation: sum should be approx 1.0 (allow small float error)
        total = sum(masses.values())
        if abs(total - 1.0) > 0.001:
            # Auto-normalize or raise error? For robustness, let's normalize.
            self.normalize()
    
    def normalize(self):
        total = sum(self.masses.values())
        if total == 0:
            return # Should not happen if well constructed
        for k in self.masses:
            self.masses[k] /= total
            
    def get(self, key: str) -> float:
        return self.masses.get(key, 0.0)
    
    def keys(self):
        return self.masses.keys()

def calculate_bpa(scores: List[float], strategy_names: List[str], weight: float) -> Evidence:
    """
    根据专家评分和权重计算 BPA。
    
    Args:
        scores: List of scores for each strategy [s1, s2, ... sn]
        strategy_names: List of names corresponding to scores
        weight: Indicator weight (alpha)
        
    Returns:
        Evidence object
    """
    masses = {}
    current_total_mass = 0.0
    
    # Calculate mass for each strategy: m(Q_r) = alpha * S_rij / Normalization_Factor?
    # User formula: m(Q_r / E_iq) = alpha * S_rij
    # m(Theta) = 1 - sum(m(Q_r))
    # Note: If sum(alpha * S_rij) > 1, then we have a problem. 
    # Usually S_rij is 0-1. alpha is weight (0-1).
    # If a strategy has high score, it gets mass.
    # BUT, if multiple strategies have high scores, the sum could exceed 1?
    # Example: Str A=0.9, Str B=0.8. alpha=1.0. Sum=1.7 > 1.
    # Standard DS usually requires mutually exclusive hypotheses.
    # If strategies are mutually exclusive (pick ONE), then scores should ideally sum to <= 1?
    # OR, we treat the scores as independent evidence and we need to normalize them such that sum(m) + m(theta) = 1.
    
    # Implementation decision: Normalize the "support" part so that it fits within alpha?
    # Or maybe the formula implies: m(Q_r) = (S_rij / Sum(S)) * alpha?
    # Let's stick to the user formula strictly first, but add a safety check.
    # User says: m(Q_r) = alpha * S_rij.
    # m(Theta) = 1 - sum(m(Q_r))
    # This implies sum(alpha * S_rij) MUST be <= 1.
    # IF NOT, we must normalize the Q_r parts.
    
    raw_masses = {}
    total_raw = 0.0
    
    for i, score in enumerate(scores):
        if i < len(strategy_names):
            # Applying discount alpha directly
            m = weight * score
            raw_masses[strategy_names[i]] = m
            total_raw += m
            
    if total_raw > 1.0:
        # Normalize to max 1.0 (leaving 0 for theta? or just normalize to exactly 1.0?)
        # If total support > 1, it means evidence is conflicting or too strong.
        # Let's normalize so sum = 1.0 (Theta = 0)
        scale = 1.0 / total_raw
        for k in raw_masses:
            raw_masses[k] *= scale
        masses = raw_masses
        masses['theta'] = 0.0
    else:
        masses = raw_masses
        masses['theta'] = 1.0 - total_raw
        
    return Evidence(masses)

def combine_evidence(ev1: Evidence, ev2: Evidence) -> Tuple[Evidence, float]:
    """
    Dempster's Rule of Combination for two pieces of evidence.
    Returns (NewEvidence, ConflictCoefficient K)
    """
    new_masses = {}
    conflict_k = 0.0
    
    # Keys in ev1: {A, B, ..., theta}
    # Keys in ev2: {A, B, ..., theta}
    # Intersection logic:
    # A x A -> A
    # A x B -> Conflict (Empty Set)
    # A x Theta -> A
    # Theta x A -> A
    # Theta x Theta -> Theta
    
    # We need to iterate over all pairs
    for h1, m1 in ev1.masses.items():
        for h2, m2 in ev2.masses.items():
            product = m1 * m2
            
            if h1 == 'theta':
                intersection = h2
            elif h2 == 'theta':
                intersection = h1
            elif h1 == h2:
                intersection = h1
            else:
                intersection = None # Conflict
                
            if intersection is None:
                conflict_k += product
            else:
                new_masses[intersection] = new_masses.get(intersection, 0.0) + product
                
    # Normalize
    if conflict_k >= 1.0 - 1e-9:
        # Total conflict
        return Evidence({'theta': 1.0}), 1.0
        
    normalization = 1.0 / (1.0 - conflict_k)
    for k in new_masses:
        new_masses[k] *= normalization
        
    return Evidence(new_masses), conflict_k

def fuse_evidences(evidences: List[Evidence]) -> Tuple[Evidence, float]:
    """
    Sequentially fuse a list of evidences.
    """
    if not evidences:
        return Evidence({'theta': 1.0}), 0.0
        
    current_ev = evidences[0]
    max_k = 0.0
    
    for i in range(1, len(evidences)):
        current_ev, k = combine_evidence(current_ev, evidences[i])
        if k > max_k:
            max_k = k
            
    return current_ev, max_k
