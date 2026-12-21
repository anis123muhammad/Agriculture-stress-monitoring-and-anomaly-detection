# Agriculture Stress Monitoring & Anomaly Detection

An AI/ML-based research project focused on monitoring agricultural stress and detecting unusual crop conditions using machine learning, environmental data, and agricultural observations.

## Project Overview

Agricultural crops face various environmental challenges, including water scarcity, temperature fluctuations, and changing weather conditions. This project aims to explore how artificial intelligence and machine learning can help identify crop stress and support agricultural monitoring.

The initial research phase focuses on wheat water-stress monitoring and anomaly detection using datasets relevant to Pakistan.

## Research Objectives

- Identify environmental factors associated with wheat water stress.
- Develop and evaluate machine learning models for crop stress monitoring.
- Detect unusual agricultural and environmental observations.
- Compare traditional machine learning and anomaly detection techniques.
- Evaluate model performance across different geographical locations.
- Establish a foundation for future deep learning and foundation model research.

## Project Scope

### Phase 1 — Traditional ML & Anomaly Detection

- Agricultural and environmental data collection
- Data cleaning and preprocessing
- Exploratory data analysis (EDA)
- Feature engineering
- Machine learning model training
- Anomaly detection
- Model evaluation and comparison
- FastAPI backend integration

### Future Phases

- Deep learning models
- Satellite imagery and remote sensing
- Geospatial analysis
- Agricultural foundation models
- Multi-crop stress monitoring
- Historical and time-series analysis

## Machine Learning Models

| Model | Purpose |
|---|---|
| Logistic Regression | Baseline stress classification |
| Random Forest | Crop stress classification |
| XGBoost | Advanced tabular data classification |
| Isolation Forest | Agricultural anomaly detection |

Classification models will be trained when reliable water-stress labels are available. Unsupervised anomaly detection will be explored where labeled data is unavailable.

## Dataset Requirements

The project will explore publicly available datasets relevant to wheat cultivation in Pakistan.

Potential input features include:

- Temperature
- Rainfall
- Soil moisture
- Humidity
- Vegetation indices
- Crop growth stage
- Geographical location
- Observation date

Potential data sources include:

- Asian Development Bank (ADB)
- NASA POWER
- NASA FLDAS
- Sentinel-2 satellite datasets
- Public agricultural research repositories

Dataset availability, licensing, geographical coverage, and label quality will be verified before use.

## Technologies

- Python
- Pandas
- NumPy
- Scikit-learn
- XGBoost
- Matplotlib
- Seaborn
- Jupyter Notebook
- FastAPI
- PostgreSQL
- Git & GitHub

## Repository Structure

```text
agriculture-stress-monitoring/
│
├── data/
│   ├── raw/
│   ├── processed/
│   └── README.md
│
├── notebooks/
│   ├── 01_data_exploration.ipynb
│   ├── 02_preprocessing.ipynb
│   ├── 03_model_training.ipynb
│   └── 04_anomaly_detection.ipynb
│
├── src/
│   ├── preprocessing/
│   ├── feature_engineering/
│   ├── models/
│   ├── anomaly_detection/
│   └── evaluation/
│
├── experiments/
├── results/
│   ├── figures/
│   ├── metrics/
│   └── reports/
│
├── docs/
│   ├── research_methodology.md
│   ├── dataset_sources.md
│   └── team_roles.md
│
├── tests/
├── requirements.txt
├── .gitignore
└── README.md
```

## Research Workflow

1. Identify and collect relevant datasets.
2. Validate data quality and availability.
3. Clean and preprocess observations.
4. Perform exploratory data analysis.
5. Extract and select relevant features.
6. Train baseline machine learning models.
7. Apply anomaly detection techniques.
8. Evaluate and compare model performance.
9. Integrate selected models with the backend.
10. Document research findings and limitations.

## Evaluation Metrics

Depending on the available labels and model type:

- Accuracy
- Precision
- Recall
- F1-score
- Confusion matrix
- ROC-AUC
- Anomaly scores

Evaluation will consider geographical and temporal separation where appropriate to reduce data leakage and assess generalization.

## Backend Integration

The AI models will be integrated with the project's FastAPI backend through a prediction endpoint.

Backend repository: [Agriculture Stress Backend](https://github.com/SaniaSattar204/agriculture-stress)

## Team Responsibilities

| Role | Responsibility |
|---|---|
| Project Lead | Research planning, coordination and dataset acquisition |
| AI/ML Member | Traditional ML, anomaly detection and model evaluation |
| Backend Developer | API development, database and model integration |
| Frontend Developer | Dashboard and result visualization |
| Research Team | Literature review, documentation and research findings |

## Expected Outcomes

- A documented agricultural dataset pipeline.
- Baseline machine learning models for wheat stress monitoring.
- An anomaly detection framework.
- Comparative model evaluation results.
- A functional AI prediction API.
- Research documentation and findings.

## Research Limitations

Environmental indicators and detected anomalies do not necessarily represent confirmed crop water stress. Reliable ground-truth observations are required to validate stress predictions.

## Project Status

**Phase 1 — In Development**

- [ ] Dataset collection and validation
- [ ] Data preprocessing
- [ ] Exploratory data analysis
- [ ] Feature engineering
- [ ] Baseline model training
- [ ] Anomaly detection
- [ ] Model evaluation
- [ ] AI backend integration
- [ ] Research documentation

## Institution

University of Agriculture, Faisalabad (UAF), Pakistan.

## License

To be determined with the research team's approval.
