// Keep model labels open-ended; the UI must not restrict future model classes.
export type StressClass = string;

export type Season = 'Rabi' | 'Kharif' | 'Zaid';

export interface FieldLocation {
  id: string;
  name: string;
  crop: 'Wheat';
  variety: string;
  lat: number;
  lng: number;
  areaHectares: number;
  sowingDate: string;
}

export interface AnalysisResult {
  fieldId: string;
  fieldName: string;
  date: string;
  season: Season;
  stressClass: StressClass;
  anomalyScore: number; // 0-100, higher = more anomalous
  confidence: number; // 0-100 model confidence
  warnings: string[];
  metrics: {
    ndvi: number;
    ndwi: number;
    soilMoisturePct: number;
    tempAnomalyC: number;
    rainfallMm: number;
  };
  timeSeries: {
    label: string;
    ndvi: number;
    ndwi: number;
    soilMoisture: number;
    anomaly: number;
  }[];
}

export interface HistoryRecord {
  id: string;
  date: string;
  season: Season;
  stressClass: StressClass;
  anomalyScore: number;
  confidence: number;
  ndvi: number;
  notes?: string;
}
