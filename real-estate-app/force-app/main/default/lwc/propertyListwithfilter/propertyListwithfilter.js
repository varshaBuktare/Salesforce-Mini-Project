import { LightningElement,wire,track } from 'lwc';
import getPropertiesFiltered from '@salesforce/apex/PropertyManagementController.getPropertiesFiltered';

export default class PropertyListwithfilter extends LightningElement 
{
    @track properties = [];
    @track pageNumber = 1;
    totalPages = 1;
    totalRecordCount = 0;

    // Direct filter tracking elements connected to inputs
    @track maxRent = '';
    @track statusFilter = '';
    @track furnishingFilter = '';
    @track maxDistance = '';
    
    userLat = null;
    userLng = null;

    statusOptions = [
        { label: '-- All Statuses --', value: '' },
        { label: 'Available', value: 'Available' },
        { label: 'Occupied', value: 'Occupied' }
    ];

    furnishingOptions = [
        { label: '-- All Furnishing Types --', value: '' },
        { label: 'Furnished', value: 'Furnished' },
        { label: 'Semi-Furnished', value: 'Semi-Furnished' },
        { label: 'Unfurnished', value: 'Unfurnished' }
    ];

    columns = [
        { label: 'Property Name', fieldName: 'Name', type: 'text' },
        { label: 'Address', fieldName: 'Street', type: 'text' },
        { label: 'City', fieldName: 'City', type: 'text' },
        { label: 'State', fieldName: 'State', type: 'text' },
        { label: 'Postal Code', fieldName: 'PostalCode', type: 'text' },
        { label: 'Country', fieldName: 'Country', type: 'text' },
        { label: 'Type', fieldName: 'Type__c', type: 'text' },
        { label: 'Furnishing Status', fieldName: 'Furnishing_Status__c', type: 'text' },
        { label: 'Status', fieldName: 'Status__c', type: 'text' },
        { label: 'Rent', fieldName: 'Rent__c', type: 'currency' },
        { label: 'Description', fieldName: 'Description__c', type: 'text' }
    ];

    // Reactive wire loop feeding updated structural values straight to Apex parameters
    @wire(getPropertiesFiltered, { 
        pageNumber: '$pageNumber', 
        maxRent: '$targetMaxRent', 
        status: '$statusFilter', 
        furnishing: '$furnishingFilter',
        userLat: '$userLat',
        userLng: '$userLng',
        maxDistanceKm: '$targetMaxDistance'
    })
    wiredProperties({ error, data }) {
        if (data) {
            this.totalPages = data.totalPages;
            this.totalRecordCount = data.totalRecordCount;
            
            // Map your specific compound address tokens securely into the data-grid model
            this.properties = data.properties.map(record => {
                return {
                    ...record,
                    Street: record.Property_Address__Street__s || '',
                    City: record.Property_Address__City__s || '',
                    State: record.Property_Address__StateCode__s || '',
                    PostalCode: record.Property_Address__PostalCode__s || '',
                    Country: record.Property_Address__CountryCode__s || ''
                };
            });
        } else if (error) {
            this.properties = [];
            this.totalPages = 1;
            this.totalRecordCount = 0;
            console.error('Error loading properties:', JSON.stringify(error));
        }
    }

    // Explicit structural type casting to maintain clean parameter delivery blocks
    get targetMaxRent() { return (this.maxRent && !isNaN(this.maxRent)) ? parseFloat(this.maxRent) : null; }
    get targetMaxDistance() { return (this.maxDistance && !isNaN(this.maxDistance)) ? parseFloat(this.maxDistance) : null; }
    get isFirstPage() { return this.pageNumber <= 1; }
    get isLastPage() { return this.pageNumber >= this.totalPages; }

    // Change listeners updating the component filters
    handleRentChange(event) { this.maxRent = event.target.value; this.pageNumber = 1; }
    handleStatusChange(event) { this.statusFilter = event.target.value; this.pageNumber = 1; }
    handleFurnishingChange(event) { this.furnishingFilter = event.target.value; this.pageNumber = 1; }
    
    // Distance change monitoring that requests coordinates if missing
    handleDistanceChange(event) { 
        this.maxDistance = event.target.value; 
        this.pageNumber = 1; 
        if (this.maxDistance && !this.userLat) {
            this.getUserCoordinates();
        }
    }

    // Call browser's native location services window
    getUserCoordinates() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.userLat = position.coords.latitude;
                    this.userLng = position.coords.longitude;
                    this.pageNumber = 1;
                },
                (error) => {
                    console.error('Location detection permission denied or timed out:', error.message);
                }
            );
        }
    }

    handleClearFilters() {
        this.maxRent = '';
        this.statusFilter = '';
        this.furnishingFilter = '';
        this.maxDistance = '';
        this.userLat = null;
        this.userLng = null;
        this.pageNumber = 1;
    }

    handlePrevious() { if (!this.isFirstPage) this.pageNumber -= 1; }
    handleNext() { if (!this.isLastPage) this.pageNumber += 1; }
}