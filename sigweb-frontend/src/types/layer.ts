// Types des couches géographiques
export interface LayerStyle {
  color: string;
  weight: number;
  opacity: number;
  fillColor?: string;
  fillOpacity?: number;
}

export interface LayerMetadata {
  uploadDate: string;
  size: number;
  features: number;
}

export interface Layer {
  id: number;
  name: string;
  type: 'geojson' | 'json' | 'shp' | 'dxf' | 'kml';
  visible: boolean;
  data?: any;
  style: LayerStyle;
  metadata: LayerMetadata;
}
