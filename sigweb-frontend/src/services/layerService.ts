import apiClient from './apiClient';
import { Layer } from '@types/layer';

export const layerService = {
  /**
   * Récupérer toutes les couches de l'utilisateur
   */
  async getLayers(): Promise<Layer[]> {
    try {
      const response = await apiClient.get('/layers');
      return response.data.data || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des couches:', error);
      return [];
    }
  },

  /**
   * Importer un fichier
   */
  async uploadLayer(file: File, name?: string, description?: string): Promise<Layer> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (name) formData.append('name', name);
      if (description) formData.append('description', description);

      const response = await apiClient.post('/layers/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        return response.data.layer;
      }
      throw new Error(response.data.error);
    } catch (error: any) {
      console.error('Erreur lors du téléchargement du fichier:', error);
      throw error;
    }
  },

  /**
   * Importer depuis la base de données
   */
  async importFromDatabase(): Promise<Layer[]> {
    try {
      const response = await apiClient.get('/layers/import');
      return response.data.data || [];
    } catch (error: any) {
      console.error('Erreur lors de l\'importation depuis la base de données:', error);
      throw error;
    }
  },

  /**
   * Exporter vers la base de données
   */
  async exportToDatabase(layers: Layer[]): Promise<void> {
    try {
      await apiClient.post('/layers/export', { layers });
    } catch (error: any) {
      console.error('Erreur lors de l\'exportation vers la base de données:', error);
      throw error;
    }
  },

  /**
   * Sauvegarder les couches
   */
  async saveLayers(layers: Layer[]): Promise<void> {
    try {
      await apiClient.post('/layers/save', { layers });
    } catch (error: any) {
      console.error('Erreur lors de la sauvegarde:', error);
      throw error;
    }
  },

  /**
   * Mettre à jour le style d'une couche
   */
  async updateLayerStyle(layerId: number, style: any): Promise<void> {
    try {
      await apiClient.put(`/layers/${layerId}/style`, style);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du style:', error);
      throw error;
    }
  },

  /**
   * Changer la visibilité d'une couche
   */
  async updateLayerVisibility(layerId: number, visible: boolean): Promise<void> {
    try {
      await apiClient.patch(`/layers/${layerId}/visibility`, { visible });
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour de la visibilité:', error);
      throw error;
    }
  },

  /**
   * Supprimer une couche
   */
  async deleteLayer(layerId: number): Promise<void> {
    try {
      await apiClient.delete(`/layers/${layerId}`);
    } catch (error: any) {
      console.error('Erreur lors de la suppression de la couche:', error);
      throw error;
    }
  },
};
