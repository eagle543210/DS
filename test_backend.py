import requests
import json

data = {
  "strategic_options": ["Positive", "Steady", "Conservative"],
  "criteria_weights": {
    "EO_1": 1.0, 
    "ET_1": 1.0
  },
  "expert_scores": [
    {
      "expert_id": "Exp_01",
      "evidence": {
        "EO_1": [0.9, 0.1, 0.0], 
        "ET_1": [0.1, 0.8, 0.1]
      }
    }
  ]
}

try:
    response = requests.post("http://localhost:8000/analyze", json=data)
    print("Status Code:", response.status_code)
    print("Response JSON:")
    print(json.dumps(response.json(), indent=2))
except Exception as e:
    print("Error:", e)
