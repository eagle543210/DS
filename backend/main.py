from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .models import StrategicDecisionInput, DecisionResult, AnalysisOutput, AhpRequest, AhpResponse
from .core.ds_logic import calculate_bpa, fuse_evidences, Evidence
from .core.ahp_logic import calculate_ahp_weights

app = FastAPI(title="D-S Decision Support System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze", response_model=AnalysisOutput)
async def analyze_strategy(data: StrategicDecisionInput):
    """
    Analyze strategic options using D-S Theory based on expert scores and criteria.
    """
    try:
        strategy_names = data.strategic_options
        all_final_evidences = []
        max_conflict = 0.0
        
        # Process each expert
        for expert in data.expert_scores:
            expert_evidences = []
            
            # Step 1: Calculate mass for each evidence (SWOT criteria) for this expert
            for criteria_name, scores in expert.evidence.items():
                if criteria_name in data.criteria_weights:
                    weight = data.criteria_weights[criteria_name]
                    # Check Score Length
                    if len(scores) != len(strategy_names):
                        # Pad or truncate? Or error? Let's error for safety.
                        # Actually just skip or log warning is better, but here we assume validity.
                        continue
                        
                    ev = calculate_bpa(scores, strategy_names, weight)
                    expert_evidences.append(ev)
            
            # Step 2: Combine all criteria for this ONE expert
            if expert_evidences:
                combined_expert_ev, k = fuse_evidences(expert_evidences)
                all_final_evidences.append(combined_expert_ev)
                if k > max_conflict:
                    max_conflict = k
        
        # Step 3: Combine all experts
        final_result, k_final = fuse_evidences(all_final_evidences)
        if k_final > max_conflict:
            max_conflict = k_final
            
        # Format Output
        ranked = []
        for strat in strategy_names:
            support = final_result.get(strat)
            ranked.append(DecisionResult(strategy=strat, support=support))
            
        ranked.sort(key=lambda x: x.support, reverse=True)
        
        warnings = []
        if max_conflict > 0.8:
            warnings.append(f"High Conflict Detected (K={max_conflict:.2f}). Expert opinions or evidence are highly contradictory.")
            
        return AnalysisOutput(
            ranked_strategies=ranked,
            conflict_k=max_conflict,
            warnings=warnings
        )
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/calculate_ahp", response_model=AhpResponse)
def calculate_ahp(data: AhpRequest):
    """
    Calculate weights using AHP based on comparison matrix.
    """
    try:
        weights, cr = calculate_ahp_weights(data.comparison_matrix)
        
        weight_dict = {}
        for i, name in enumerate(data.criteria):
            weight_dict[name] = weights[i]
            
        is_consistent = cr < 0.1
        warning = None
        if not is_consistent:
            warning = f"Consistency Ratio {cr:.4f} > 0.1. Please revise comparisons."
            
        return AhpResponse(
            weights=weight_dict,
            consistency_ratio=cr,
            is_consistent=is_consistent,
            warning=warning
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "ok"}
