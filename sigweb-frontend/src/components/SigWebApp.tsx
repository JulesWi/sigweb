import React, { useState, useRef, useEffect } from 'react';
import {
  Map,
  Upload,
  Download,
  Eye,
  EyeOff,
  Layers,
  Save,
  LogOut,
  Menu,
  X,
  Palette,
  Settings,
  Database,
  MapPin,
  Grid,
  FileText,
  Search,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { authService } from '@services/authService';
import { layerService } from '@services/layerService';
import { User, Layer } from '@types/index';

export default function SigWebApp() {
  const [user, setUser] = useState<User | null>(null);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<Layer | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'layers' | 'symbology'>('layers');
  const [baseMap, setBaseMap] = useState('satellite');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Initialiser avec l'utilisateur sauvegardé
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser && authService.isAuthenticated()) {
      setUser(currentUser);
      loadLayers();
    }
  }, []);

  // Initialiser la carte Leaflet et gérer le basemap
  useEffect(() => {
    let map: any = (window as any)._sigweb_map;
    let currentLayer: any = (window as any)._sigweb_tileLayer;

    async function initMap() {
      // injecter CSS si nécessaire
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      const L = await import('leaflet');

      if (!map && mapRef.current) {
        const container: any = mapRef.current;
        if (container._leaflet_id) {
          map = (window as any)._sigweb_map || null;
        } else {
          map = L.map(container).setView([6.4541, 2.6168], 12);
          (window as any)._sigweb_map = map;
        }
      }

      if (!map) return;

      // helper to set tile layer
      function setTile(name: string) {
        if (currentLayer) {
          try { map.removeLayer(currentLayer); } catch (e) {}
        }
        let url = '';
        let attribution = '';
        switch (name) {
          case 'satellite':
            url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
            attribution = 'Tiles &copy; Esri';
            break;
          case 'map':
            url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
            attribution = '&copy; OpenStreetMap contributors';
            break;
          case 'hybrid':
            url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
            attribution = '&copy; OpenStreetMap contributors';
            break;
          case 'terrain':
            url = 'https://stamen-tiles.a.ssl.fastly.net/terrain/{z}/{x}/{y}.jpg';
            attribution = 'Map tiles by Stamen Design';
            break;
          default:
            url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
            attribution = '&copy; OpenStreetMap contributors';
        }

        currentLayer = L.tileLayer(url, { attribution });
        currentLayer.addTo(map);
        (window as any)._sigweb_tileLayer = currentLayer;
      }

      setTile(baseMap);
    }

    initMap().catch((e) => console.error('Erreur initialisation carte:', e));

    // cleanup
    return () => {
      // no-op cleanup
    };
  }, [baseMap]);

  // Render layers separately - only when layers change
  useEffect(() => {
    let map: any = (window as any)._sigweb_map;
    if (!map) return;

    const renderLayers = async () => {
      try {
        const L = await import('leaflet');
        
        // Clear existing layer markers
        const existingLayers: any[] = (window as any)._sigweb_layers || [];
        existingLayers.forEach(layer => {
          try { map.removeLayer(layer); } catch (e) {}
        });
        (window as any)._sigweb_layers = [];

        let hasValidGeometries = false;

        // Add visible layers from state
        console.log('Rendering', layers.length, 'layers');
        layers.forEach((layer, idx) => {
          if (!layer.visible || !layer.data) {
            console.log(`Layer ${idx}: skipped (visible=${layer.visible}, data=${!!layer.data})`);
            return;
          }
          try {
            console.log(`Rendering layer ${idx}:`, layer.name);
            const geoJsonData = typeof layer.data === 'string' ? JSON.parse(layer.data) : layer.data;
            const featureCount = geoJsonData?.features?.length || 0;
            console.log(`  Features in GeoJSON: ${featureCount}`);
            
            if (featureCount === 0) {
              console.warn(`  ⚠️ No features in layer ${layer.name}`);
            }

            const s = layer.style || {};
            const geoJsonLayer = L.geoJSON(geoJsonData, {
              style: {
                color: s.color || '#3388ff',
                weight: s.weight || 2,
                opacity: s.opacity ?? 0.8,
                fillColor: s.fillColor || s.color || '#3388ff',
                fillOpacity: s.fillOpacity ?? 0.2
              },
              pointToLayer: (feature, latlng) => {
                return L.circleMarker(latlng, {
                  radius: 5,
                  fillColor: s.color || '#3388ff',
                  color: s.color || '#3388ff',
                  weight: s.weight || 2,
                  opacity: s.opacity ?? 0.8,
                  fillOpacity: s.fillOpacity ?? 0.2
                });
              },
              onEachFeature: (feature, featureLayer) => {
                if (feature.properties) {
                  featureLayer.bindPopup(JSON.stringify(feature.properties));
                }
              }
            });
            geoJsonLayer.addTo(map);
            existingLayers.push(geoJsonLayer);
            hasValidGeometries = hasValidGeometries || featureCount > 0;
            console.log(`✓ Layer ${layer.name} rendered`);
          } catch (e) {
            console.error(`Erreur rendu couche ${layer.name}:`, e);
          }
        });
        (window as any)._sigweb_layers = existingLayers;
        console.log('Rendering complete:', existingLayers.length, 'layers on map');

        // Auto-fit bounds if we have valid geometries
        if (hasValidGeometries && existingLayers.length > 0) {
          try {
            const group = L.featureGroup(existingLayers);
            const bounds = group.getBounds();
            if (bounds.isValid()) {
              console.log('Fitting bounds to data:', bounds);
              map.fitBounds(bounds, { padding: [50, 50] });
            } else {
              console.warn('Bounds invalid, keeping default view');
            }
          } catch (e) {
            console.error('Error fitting bounds:', e);
          }
        }
      } catch (e) {
        console.error('Erreur renderLayers:', e);
      }
    };

    renderLayers();
  }, [layers]);

  // Normaliser les couches avec valeurs par défaut
  const normalizeLayer = (layer: Layer): Layer => {
    return {
      ...layer,
      visible: layer.visible ?? true,
      style: {
        color: layer.style?.color || '#3388ff',
        weight: layer.style?.weight || 2,
        opacity: layer.style?.opacity ?? 0.8,
        fillColor: layer.style?.fillColor || layer.style?.color || '#3388ff',
        fillOpacity: layer.style?.fillOpacity ?? 0.2
      },
      metadata: {
        uploadDate: layer.metadata?.uploadDate || new Date().toISOString(),
        size: layer.metadata?.size || 0,
        features: layer.metadata?.features || 0
      }
    };
  };

  // Charger les couches
  const loadLayers = async () => {
    try {
      const fetchedLayers = await layerService.getLayers();
      const normalized = fetchedLayers.map(normalizeLayer);
      setLayers(normalized);
    } catch (err: any) {
      console.error('Erreur lors du chargement des couches:', err);
    }
  };

  // Afficher un message temporaire
  const showMessage = (message: string, type: 'error' | 'success' = 'success') => {
    if (type === 'error') {
      setError(message);
      setTimeout(() => setError(null), 5000);
    } else {
      setSuccess(message);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  // Fonction de connexion
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await authService.login({
        username: loginData.username,
        password: loginData.password,
      });

      if (result.success) {
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
        setLoginData({ username: '', password: '' });
        loadLayers();
        showMessage('Connexion réussie !');
      } else {
        showMessage(result.error || 'Erreur de connexion', 'error');
      }
    } catch (err: any) {
      showMessage(
        err.error || 'Erreur lors de la connexion au serveur',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // Fonction de déconnexion
  const handleLogout = async () => {
    try {
      await authService.logout();
      setUser(null);
      setLayers([]);
      setSelectedLayer(null);
      showMessage('Déconnexion réussie');
    } catch (err) {
      showMessage('Erreur lors de la déconnexion', 'error');
    }
  };

  // Importer des fichiers
  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const uploadedLayers = [];
      for (const file of files) {
        const fileType = file.name.split('.').pop()?.toLowerCase();

        if (['geojson', 'json', 'shp', 'dxf', 'kml', 'csv', 'gpkg'].includes(fileType || '')) {
          try {
            console.log('Uploading file:', file.name);
            const newLayer = await layerService.uploadLayer(file);
            const normalized = normalizeLayer(newLayer);
            uploadedLayers.push(normalized);
            console.log('✓ File uploaded:', file.name);
          } catch (err: any) {
            console.error('Upload error:', err);
            showMessage(
              `Erreur lors de l'import de "${file.name}": ${err.message}`,
              'error'
            );
          }
        } else {
          showMessage(
            `Format de fichier non supporté: ${fileType}`,
            'error'
          );
        }
      }
      
      if (uploadedLayers.length > 0) {
        console.log('Adding', uploadedLayers.length, 'layers to state');
        setLayers((prev) => [...prev, ...uploadedLayers]);
        showMessage(`${uploadedLayers.length} fichier(s) importé(s) avec succès !`);
      }
    } catch (err: any) {
      console.error('Import error:', err);
      showMessage('Erreur lors de l\'importation de fichiers', 'error');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Importer depuis la base de données
  const handleDbImport = async () => {
    setLoading(true);
    setError(null);

    try {
      const dbLayers = await layerService.importFromDatabase();
      setLayers((prev) => [...prev, ...dbLayers]);
      showMessage(
        `${dbLayers.length} couche(s) importée(s) depuis la base de données`
      );
    } catch (err: any) {
      showMessage(
        err.message || 'Erreur lors de l\'importation depuis la base de données',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // Exporter vers la base de données
  const handleDbExport = async () => {
    if (layers.length === 0) {
      showMessage('Aucune couche à exporter', 'error');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await layerService.exportToDatabase(layers);
      showMessage('Couches exportées avec succès vers la base de données');
    } catch (err: any) {
      showMessage(
        err.message || 'Erreur lors de l\'exportation vers la base de données',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // Sauvegarder les modifications
  const handleSave = async () => {
    setLoading(true);
    setError(null);

    try {
      await layerService.saveLayers(layers);
      showMessage('Modifications sauvegardées avec succès');
    } catch (err: any) {
      showMessage(
        err.message || 'Erreur lors de la sauvegarde',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // Basculer la visibilité d'une couche
  const toggleLayerVisibility = async (layerId: number) => {
    try {
      const layer = layers.find((l) => l.id === layerId);
      if (layer) {
        await layerService.updateLayerVisibility(layerId, !layer.visible);
        setLayers((prev) =>
          prev.map((l) =>
            l.id === layerId ? { ...l, visible: !l.visible } : l
          )
        );
      }
    } catch (err: any) {
      showMessage('Erreur lors de la mise à jour de la visibilité', 'error');
    }
  };

  // Supprimer une couche
  const deleteLayer = async (layerId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette couche ?')) return;

    try {
      await layerService.deleteLayer(layerId);
      setLayers((prev) => prev.filter((layer) => layer.id !== layerId));
      if (selectedLayer?.id === layerId) setSelectedLayer(null);
      showMessage('Couche supprimée avec succès');
    } catch (err: any) {
      showMessage('Erreur lors de la suppression de la couche', 'error');
    }
  };

  // Modifier le style d'une couche
  const updateLayerStyle = async (layerId: number, styleUpdates: any) => {
    try {
      await layerService.updateLayerStyle(layerId, styleUpdates);
      setLayers((prev) =>
        prev.map((layer) =>
          layer.id === layerId
            ? { 
                ...layer, 
                style: { 
                  ...(layer.style || {}), 
                  ...styleUpdates 
                } 
              }
            : layer
        )
      );

      if (selectedLayer?.id === layerId) {
        setSelectedLayer({
          ...selectedLayer,
          style: { 
            ...(selectedLayer.style || {}), 
            ...styleUpdates 
          },
        });
      }
    } catch (err: any) {
      showMessage('Erreur lors de la mise à jour du style', 'error');
    }
  };

  // Page de connexion
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="bg-blue-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Map className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">SigWeb</h1>
            <p className="text-gray-600 mt-2">Système d'Information Géographique</p>
            <p className="text-sm text-gray-500 mt-1">Pour Cabinets d'Experts Géomètres</p>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom d'utilisateur
              </label>
              <input
                type="text"
                value={loginData.username}
                onChange={(e) =>
                  setLoginData({ ...loginData, username: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Entrez votre nom d'utilisateur"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe
              </label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({ ...loginData, password: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Entrez votre mot de passe"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>Version 1.0 - © 2026 SigWeb</p>
          </div>
        </div>
      </div>
    );
  }

  // Interface principale
  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Notifications */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-3 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
      {success && (
        <div className="bg-green-50 border-b border-green-200 px-4 py-3 flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-700">{success}</p>
        </div>
      )}

      {/* Header */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-blue-700 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <Map className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">SigWeb</h1>
              <p className="text-xs text-blue-200">Géomètre Expert</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-right mr-4">
              <p className="font-semibold">{user.username}</p>
              <p className="text-xs text-blue-200">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 bg-blue-700 px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Barre d'outils */}
        <div className="bg-blue-700 px-4 py-2 flex items-center space-x-2 overflow-x-auto">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".geojson,.json,.shp,.dxf,.kml,.csv,.gpkg"
            multiple
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="flex items-center space-x-2 bg-white text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>Importer Fichiers</span>
          </button>

          <button
            onClick={handleDbImport}
            disabled={loading}
            className="flex items-center space-x-2 bg-white text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <Database className="w-4 h-4" />
            <span>Importer BD</span>
          </button>

          <button
            onClick={handleDbExport}
            disabled={loading || layers.length === 0}
            className="flex items-center space-x-2 bg-white text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Exporter BD</span>
          </button>

          <button
            onClick={handleSave}
            disabled={loading || layers.length === 0}
            className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>Sauvegarder</span>
          </button>

          <div className="flex-1"></div>

          <select
            value={baseMap}
            onChange={(e) => setBaseMap(e.target.value)}
            className="bg-white text-blue-700 px-4 py-2 rounded-lg border-none outline-none"
          >
            <option value="satellite">Satellite</option>
            <option value="map">Plan</option>
            <option value="hybrid">Hybride</option>
            <option value="terrain">Terrain</option>
          </select>
        </div>
      </header>

      {/* Contenu principal */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-80 bg-white shadow-lg flex flex-col">
            {/* Tabs */}
            <div className="flex border-b">
              <button
                onClick={() => setActiveTab('layers')}
                className={`flex-1 px-4 py-3 font-semibold transition-colors ${
                  activeTab === 'layers'
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Layers className="w-4 h-4 inline mr-2" />
                Couches
              </button>
              <button
                onClick={() => setActiveTab('symbology')}
                className={`flex-1 px-4 py-3 font-semibold transition-colors ${
                  activeTab === 'symbology'
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Palette className="w-4 h-4 inline mr-2" />
                Symbologie
              </button>
            </div>

            {/* Contenu des tabs */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'layers' && (
                <div className="space-y-2">
                  {layers.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Layers className="w-16 h-16 mx-auto mb-4 opacity-30" />
                      <p>Aucune couche importée</p>
                      <p className="text-sm mt-2">Importez des fichiers pour commencer</p>
                    </div>
                  ) : (
                    layers.map((layer) => (
                      <div
                        key={layer.id}
                        className={`border rounded-lg p-3 cursor-pointer transition-all ${
                          selectedLayer?.id === layer.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                        onClick={() => setSelectedLayer(layer)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2 flex-1">
                            <div
                              className="w-4 h-4 rounded"
                              style={{
                                backgroundColor: layer.style?.color || '#3388ff',
                              }}
                            />
                            <span className="font-semibold text-sm truncate">
                              {layer.name}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLayerVisibility(layer.id);
                              }}
                              className="p-1 hover:bg-gray-200 rounded"
                            >
                              {layer.visible ? (
                                <Eye className="w-4 h-4 text-blue-600" />
                              ) : (
                                <EyeOff className="w-4 h-4 text-gray-400" />
                              )}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteLayer(layer.id);
                              }}
                              className="p-1 hover:bg-red-100 rounded text-red-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 space-y-1">
                          <p>Type: {layer.type?.toUpperCase() || 'UNKNOWN'}</p>
                          <p>Taille: {((layer.metadata?.size || 0) / 1024).toFixed(2)} KB</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'symbology' && (
                <div>
                  {selectedLayer ? (
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold mb-3">{selectedLayer.name}</h3>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Couleur
                        </label>
                        <input
                          type="color"
                          value={selectedLayer.style?.color || '#3388ff'}
                          onChange={(e) =>
                            updateLayerStyle(selectedLayer.id, {
                              color: e.target.value,
                            })
                          }
                          className="w-full h-10 rounded cursor-pointer"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Épaisseur du trait: {selectedLayer.style?.weight || 2}
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={selectedLayer.style?.weight || 2}
                          onChange={(e) =>
                            updateLayerStyle(selectedLayer.id, {
                              weight: parseInt(e.target.value),
                            })
                          }
                          className="w-full"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Opacité: {Math.round((selectedLayer.style?.opacity || 0.8) * 100)}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={(selectedLayer.style?.opacity || 0.8) * 100}
                          onChange={(e) =>
                            updateLayerStyle(selectedLayer.id, {
                              opacity: parseInt(e.target.value) / 100,
                            })
                          }
                          className="w-full"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Opacité de remplissage:{' '}
                          {Math.round((selectedLayer.style?.fillOpacity || 0.2) * 100)}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={(selectedLayer.style?.fillOpacity || 0.2) * 100}
                          onChange={(e) =>
                            updateLayerStyle(selectedLayer.id, {
                              fillOpacity: parseInt(e.target.value) / 100,
                            })
                          }
                          className="w-full"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <Palette className="w-16 h-16 mx-auto mb-4 opacity-30" />
                      <p>Sélectionnez une couche</p>
                      <p className="text-sm mt-2">pour modifier sa symbologie</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Zone carte */}
        <main className="flex-1 relative bg-gray-100">
          <div
            ref={mapRef}
            className="w-full h-full"
          />

          {/* Indicateur de chargement */}
          {loading && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="bg-white rounded-lg p-6 text-center">
                <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-700 font-semibold">Traitement en cours...</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white px-4 py-2 text-sm flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span>
            Couches actives: {layers.filter((l) => l.visible).length}/{layers.length}
          </span>
          <span>•</span>
          <span>Fond: {baseMap}</span>
        </div>
        <div>SigWeb v1.0 - © 2026</div>
      </footer>
    </div>
  );
}
