import { LightningElement, wire, track } from 'lwc';
// 1. Import dynamic wire adapter elements
import { getPicklistValues } from 'lightning/uiObjectInfoApi';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';

// 2. Import explicit structural object references
import PROPERTY_OBJECT from '@salesforce/schema/Property__c';
import STATUS_FIELD from '@salesforce/schema/Property__c.Status__c';
import FURNISHING_FIELD from '@salesforce/schema/Property__c.Furnishing_Status__c';

// 3. Import Apex controller data logic layer
import getProperties from '@salesforce/apex/PropertyMapController.getProperties';
export default class LwcpopListTest1 extends NavigationMixin(LightningElement) 
{
     @track properties = [];
        @track pageNumber = 1;
        @track totalCount = 0;
        pageSize = 25;
    
        // Reactively Bound Filters
        @track maxPrice = '';
        @track statusFilter = '';
        @track furnishingFilter = '';
        @track distanceFilter = '';
    
        // Dynamic UI Option Picklists Arrays
        @track statusOptions = [{ label: '-- All States --', value: '' }];
        @track furnishingOptions = [{ label: '-- All Types --', value: '' }];
    
        // Geolocation States
        userLatitude = null;
        userLongitude = null;
        locationDisabled = true;
    
        // Structural table schema mapping definitions
        columns = [
            { 
                label: 'Property Name', 
                fieldName: 'id', 
                type: 'button', 
                typeAttributes: { 
                    label: { fieldName: 'name' }, 
                    name: 'view_details', 
                    variant: 'base' 
                }
            },
            { label: 'City', fieldName: 'city', type: 'text' },
            { label: 'Rent', fieldName: 'rent', type: 'currency', cellAttributes: { alignment: 'left' } },
            { label: 'Availability', fieldName: 'status', type: 'text' },
            { label: 'Furnishing Status', fieldName: 'furnishing', type: 'text' }
        ];
    
        connectedCallback() {
            this.fetchBrowserGeolocation();
        }
    
        fetchBrowserGeolocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        this.userLatitude = position.coords.latitude;
                        this.userLongitude = position.coords.longitude;
                        this.locationDisabled = false;
                    },
                    () => { console.warn('Browser geolocation access was declined by user.'); },
                    { enableHighAccuracy: true }
                );
            }
        }
    
        // STEP A: Fetch the master record type ID required by picklist wires
        @wire(getObjectInfo, { objectApiName: PROPERTY_OBJECT })
        propertyObjectInfo;
    
        // STEP B: Dynamically extract the Availability Status picklist values
        @wire(getPicklistValues, { recordTypeId: '$propertyObjectInfo.data.defaultRecordTypeId', fieldApiName: STATUS_FIELD })
        wiredStatusValues({ error, data }) {
            if (data) {
                this.statusOptions = [
                    { label: '-- All States --', value: '' },
                    ...data.values.map(item => ({ label: item.label, value: item.value }))
                ];
            }
        }
    
        // STEP C: Dynamically extract the Furnishing Status picklist values
        @wire(getPicklistValues, { recordTypeId: '$propertyObjectInfo.data.defaultRecordTypeId', fieldApiName: FURNISHING_FIELD })
        wiredFurnishingValues({ error, data }) {
            if (data) {
                this.furnishingOptions = [
                    { label: '-- All Types --', value: '' },
                    ...data.values.map(item => ({ label: item.label, value: item.value }))
                ];
            }
        }
    
        // STEP D: Run your primary data query engine with your clean reactive filters
        @wire(getProperties, {
            maxPrice: '$maxPrice',
            status: '$statusFilter',
            furnishing: '$furnishingFilter',
            userLat: '$userLatitude',
            userLng: '$userLongitude',
            distanceKm: '$distanceFilter',
            pageSize: '$pageSize',
            pageNumber: '$pageNumber'
        })
        wiredPropertiesResult({ error, data }) {
            if (data) {
                this.properties = data.records.map(record => ({
                    id: record.Id,
                    name: record.Name,
                    city: record.Property_Address__City__s, // Maps exactly to your custom address parameter variables
                    rent: record.Rent__c,
                    status: record.Status__c,
                    furnishing: record.Furnishing_Status__c
                }));
                this.totalCount = data.totalCount;
            } else if (error) {
                console.error('Data retrieval matrix failure:', error);
                this.properties = [];
                this.totalCount = 0;
            }
        }
    
        // Dynamic input change management tracking handlers
        handlePriceChange(event) { this.maxPrice = event.target.value; this.resetToFirstPage(); }
        handleStatusChange(event) { this.statusFilter = event.target.value; this.resetToFirstPage(); }
        handleFurnishingChange(event) { this.furnishingFilter = event.target.value; this.resetToFirstPage(); }
        handleDistanceChange(event) { this.distanceFilter = event.target.value; this.resetToFirstPage(); }
    
        resetToFirstPage() {
            this.pageNumber = 1;
        }
    
        handlePagePrevious() { if (this.pageNumber > 1) this.pageNumber--; }
        handlePageNext() { if (this.pageNumber < this.totalPageCount) this.pageNumber++; }
    
        get hasRecords() { return this.properties && this.properties.length > 0; }
        get totalPageCount() { return Math.ceil(this.totalCount / this.pageSize) || 1; }
        get isFirstPage() { return this.pageNumber <= 1; }
        get isLastPage() { return this.pageNumber >= this.totalPageCount; }
    
        handleRowAction(event) {
            if (event.detail.action.name === 'view_details') {
                this[NavigationMixin.Navigate]({
                    type: 'standard__recordPage',
                    attributes: {
                        recordId: event.detail.row.id,
                        actionName: 'view'
                    }
                });
            }
        }
}