import type {
  AnalysisResult,
  FieldLocation,
  HistoryRecord,
  Season,
  StressClass,
} from './types';

/**
 * MOCK DATA — demonstration only. These values are hand-written placeholders,
 * NOT real AI predictions or real satellite observations. A future FastAPI
 * service will replace them (see lib/api.ts).
 */

export const CROPS = ['Wheat'] as const;

export const FIELDS: FieldLocation[] = [
  {
    id: 'f-001',
    name: 'North Field A',
    crop: 'Wheat',
    variety: 'HD-2967',
    lat: 29.1625,
    lng: 75.7206,
    areaHectares: 4.2,
    sowingDate: '2025-11-12',
  },
  {
    id: 'f-002',
    name: 'North Field B',
    crop: 'Wheat',
    variety: 'DBW-187',
    lat: 29.1512,
    lng: 75.7418,
    areaHectares: 3.1,
    sowingDate: '2025-11-20',
  },
  {
    id: 'f-003',
    name: 'Canal Side Plot',
    crop: 'Wheat',
    variety: 'HD-3086',
    lat: 29.1741,
    lng: 75.7042,
    areaHectares: 2.4,
    sowingDate: '2025-11-05',
  },
  {
    id: 'f-004',
    name: 'South Terrace',
    crop: 'Wheat',
    variety: 'WH-1105',
    lat: 29.1402,
    lng: 75.7337,
    areaHectares: 1.8,
    sowingDate: '2025-11-28',
  },
];

export const SEASONS: { value: Season; label: string; months: string }[] = [
  { value: 'Rabi', label: 'Rabi (Nov–Apr)', months: 'November – April' },
  { value: 'Kharif', label: 'Kharif (Jun–Oct)', months: 'June – October' },
  { value: 'Zaid', label: 'Zaid (Mar–Jun)', months: 'March – June' },
];

export const STRESS_CLASS_COLORS: Record<StressClass, string> = {
  Healthy: '#16a34a',
  'Mild Stress': '#eab308',
  'Moderate Stress': '#f97316',
  'Severe Stress': '#dc2626',
};

export const MOCK_RESULT: AnalysisResult = {
  fieldId: 'f-001',
  fieldName: 'North Field A',
  date: '2026-12-10',
  season: 'Rabi',
  stressClass: 'Mild Stress',
  anomalyScore: 34,
  confidence: 87,
  warnings: [
    'NDVI declined 8% over the last two observation windows.',
    'Soil moisture is below the seasonal median for this field.',
  ],
  metrics: {
    ndvi: 0.58,
    ndwi: 0.31,
    soilMoisturePct: 19.4,
    tempAnomalyC: 1.8,
    rainfallMm: 4.2,
  },
  timeSeries: [
    { label: 'Nov W2', ndvi: 0.42, ndwi: 0.24, soilMoisture: 24, anomaly: 8 },
    { label: 'Nov W4', ndvi: 0.51, ndwi: 0.28, soilMoisture: 23, anomaly: 11 },
    { label: 'Dec W1', ndvi: 0.6, ndwi: 0.33, soilMoisture: 22, anomaly: 15 },
    { label: 'Dec W2', ndvi: 0.63, ndwi: 0.34, soilMoisture: 21, anomaly: 19 },
    { label: 'Dec W3', ndvi: 0.6, ndwi: 0.32, soilMoisture: 20, anomaly: 27 },
    { label: 'Dec W4', ndvi: 0.58, ndwi: 0.31, soilMoisture: 19.4, anomaly: 34 },
  ],
};

export const MOCK_HISTORY: HistoryRecord[] = [
  { id: 'h-01', date: '2026-12-10', season: 'Rabi', stressClass: 'Mild Stress', anomalyScore: 34, confidence: 87, ndvi: 0.58, notes: 'Irrigation recommended within 5 days.' },
  { id: 'h-02', date: '2026-12-03', season: 'Rabi', stressClass: 'Healthy', anomalyScore: 19, confidence: 91, ndvi: 0.6 },
  { id: 'h-03', date: '2026-11-26', season: 'Rabi', stressClass: 'Healthy', anomalyScore: 15, confidence: 90, ndvi: 0.63 },
  { id: 'h-04', date: '2026-11-19', season: 'Rabi', stressClass: 'Healthy', anomalyScore: 11, confidence: 93, ndvi: 0.6 },
  { id: 'h-05', date: '2026-04-18', season: 'Rabi', stressClass: 'Moderate Stress', anomalyScore: 61, confidence: 84, ndvi: 0.44, notes: 'Late-season heat stress detected before harvest.' },
  { id: 'h-06', date: '2026-04-04', season: 'Rabi', stressClass: 'Mild Stress', anomalyScore: 38, confidence: 86, ndvi: 0.52 },
  { id: 'h-07', date: '2026-03-21', season: 'Rabi', stressClass: 'Healthy', anomalyScore: 16, confidence: 92, ndvi: 0.66 },
  { id: 'h-08', date: '2025-10-09', season: 'Kharif', stressClass: 'Severe Stress', anomalyScore: 78, confidence: 81, ndvi: 0.31, notes: 'Field flooded; sensor data unreliable for 6 days.' },
];

export const MOCK_FIELD_HEALTH: {
  fieldId: string;
  stressClass: StressClass;
  anomalyScore: number;
  ndvi: number;
}[] = [
  { fieldId: 'f-001', stressClass: 'Mild Stress', anomalyScore: 34, ndvi: 0.58 },
  { fieldId: 'f-002', stressClass: 'Healthy', anomalyScore: 14, ndvi: 0.64 },
  { fieldId: 'f-003', stressClass: 'Healthy', anomalyScore: 9, ndvi: 0.67 },
  { fieldId: 'f-004', stressClass: 'Moderate Stress', anomalyScore: 55, ndvi: 0.47 },
];
