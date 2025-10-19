import { Component, OnInit, inject } from '@angular/core';
import * as L from 'leaflet';
import { DataService } from '../data.service';
import { Router } from '@angular/router';

const iconRetinaUrl = 'assets/marker-icon-2x.png';
const iconUrl = 'assets/marker-icon.png';
const shadowUrl = 'assets/marker-shadow.png';
const iconDefault = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-maps',
  templateUrl: './maps.page.html',
  styleUrls: ['./maps.page.scss'],
  standalone: false,
})
export class MapsPage implements OnInit {
  private dataService = inject(DataService);
  private router = inject(Router);
  map!: L.Map;

  constructor() { }

  async loadPoints() {
    // clear existing markers
    this.map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        this.map.removeLayer(layer);
      }
    });

    const points: any = await this.dataService.getPoints();
    for (const key in points) {
      if (points.hasOwnProperty(key)) {
        const point = points[key];
        const coordinates = point.coordinates.split(',').map((c: string) => parseFloat(c));
        const marker = L.marker(coordinates as L.LatLngExpression).addTo(this.map);
        marker.bindPopup(`
          <div style="width: 130px;">
            <div style="text-align: center; margin-bottom: 5px;"><b>${point.name}</b></div>
            <div style="display: flex; justify-content: space-around;">
              <ion-button fill="clear" class="edit-button" data-point-id="${key}">
                <ion-icon name="create-outline" style="color: rgba(255, 165, 0, 0.7);"></ion-icon>
              </ion-button>
              <ion-button fill="clear" class="delete-button" data-point-id="${key}">
                <ion-icon name="trash-bin-outline" style="color: rgba(255, 0, 0, 0.7);"></ion-icon>
              </ion-button>
            </div>
          </div>
        `);
      }
    }
    this.map.on('popupopen', (e) => {
      const popup = e.popup;
      const deleteButton = popup.getElement()?.querySelector('.delete-button');
      if (deleteButton) {
        deleteButton.addEventListener('click', () => {
          const pointId = deleteButton.getAttribute('data-point-id');
          if (pointId) {
            this.deletePoint(pointId);
          }
        });
      }

      const editButton = popup.getElement()?.querySelector('.edit-button');
      if (editButton) {
        editButton.addEventListener('click', () => {
          const pointId = editButton.getAttribute('data-point-id');
          if (pointId) {
            this.editPoint(pointId);
          }
        });
      }
    });
  }

  async deletePoint(pointId: string) {
    await this.dataService.deletePoint(pointId);
    this.map.closePopup();
    this.loadPoints();
  }

  editPoint(pointId: string) {
    this.router.navigate(['/createpoint', pointId]);
  }

ngOnInit() {
  if (!this.map) {
    setTimeout(() => {
      this.map = L.map('map').setView([-7.7956, 110.3695], 13);

      var osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      });

      osm.addTo(this.map);

      L.marker([-7.7956, 110.3695]).addTo(this.map)
        .bindPopup('yogyakarta')
        .openPopup();

      // load points from firebase
      this.loadPoints();
    });
  }
}
}
