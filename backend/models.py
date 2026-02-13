from pydantic import BaseModel
from typing import List, Dict, Optional

class ExpertEvidence(BaseModel):
    expert_id: str
    evidence: Dict[str, List[float]] # e.g. {"EO_1": [0.6, 0.3, 0.1]} supporting different strategies

class StrategicDecisionInput(BaseModel):
    strategic_options: List[str]
    criteria_weights: Dict[str, float]
    expert_scores: List[ExpertEvidence]

class DecisionResult(BaseModel):
    strategy: str
    support: float
    confidence_interval: Optional[List[float]] = None

class AnalysisOutput(BaseModel):
    ranked_strategies: List[DecisionResult]
    conflict_k: float = 0.0
    warnings: List[str] = []

class AhpRequest(BaseModel):
    criteria: List[str]
    comparison_matrix: List[List[float]]

class AhpResponse(BaseModel):
    weights: Dict[str, float]
    consistency_ratio: float
    is_consistent: bool
    warning: Optional[str] = None
