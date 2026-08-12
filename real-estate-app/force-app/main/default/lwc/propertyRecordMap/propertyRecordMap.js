import { LightningElement, api, wire } from 'lwc';
import getPropertyMapMarker from '@salesforce/apex/PropertyMapController.getPropertyMapMarker';

export default class PropertyRecordMap extends LightningElement {
    @api recordId; // Fully self-contained context injection logic layer
    mapMarkers = [];

    @wire(getPropertyMapMarker, { propertyId: '$recordId' })
    wiredPropertyLocation({ error, data }) {
        if (data) {
            this.mapMarkers = data;
        } else if (error) {
            this.mapMarkers = [];
            console.error('Error executing geolocation array assignment matrix:', error);
        }
    }
}
