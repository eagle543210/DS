import numpy as np
from typing import List, Dict, Tuple

def calculate_ahp_weights(comparison_matrix: List[List[float]]) -> Tuple[List[float], float]:
    """
    使用特征向量法计算 AHP 权重并进行一致性检验。
    
    Args:
        comparison_matrix: n x n 的两两比较矩阵
        
    Returns:
        (weights, consistency_ratio)
    """
    n = len(comparison_matrix)
    if n == 0:
        return [], 0.0
    if n == 1:
        return [1.0], 0.0
    if n == 2: # 2x2 matrix implies perfect consistency usually? No.
        # But RI is 0 for n=1,2 so CR is undefined/0.
        pass
        
    matrix = np.array(comparison_matrix)
    
    # 1. Calculate Eigenvector corresponding to the largest Eigenvalue
    eigvals, eigvecs = np.linalg.eig(matrix)
    
    # Max eigenvalue
    max_eig_val = np.max(eigvals).real
    
    # Corresponding eigenvector
    max_index = np.argmax(eigvals)
    eig_vec = eigvecs[:, max_index].real
    
    # Normalize to sum to 1
    weights = eig_vec / np.sum(eig_vec)
    
    # 2. Consistency Check
    ri_dict = {
        1: 0.0, 2: 0.0, 3: 0.58, 4: 0.90, 5: 1.12, 
        6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45
    }
    
    ci = (max_eig_val - n) / (n - 1)
    ri = ri_dict.get(n, 1.49) # Default for n>9
    
    if ri == 0:
        cr = 0.0
    else:
        cr = ci / ri
        
    return weights.tolist(), float(cr)
