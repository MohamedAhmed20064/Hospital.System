# Smart HMS AI Service

FastAPI microservice providing AI predictions for hospital management.

## Features
- **No-Show Prediction**: Logistic Regression model predicts appointment no-show probability
- **Peak Hour Prediction**: Time-series baseline model predicts busy hours and staffing needs

## Setup

```bash
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Health check + model status |
| POST | /predict/noshow | Predict no-show probability |
| POST | /predict/peaks | Predict peak hours + staffing |

## Models

### No-Show Prediction
- Algorithm: Logistic Regression (scikit-learn)
- Features: weekday, hour, patient history, doctor specialty, lead time
- Trained on synthetic data; retrain with real data for production

### Peak Prediction
- Algorithm: Moving average / seasonal heuristic
- Input: Historical hourly appointment counts
- Output: Expected load per hour + staffing recommendations
