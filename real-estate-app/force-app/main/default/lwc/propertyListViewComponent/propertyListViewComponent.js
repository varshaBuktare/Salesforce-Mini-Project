import { LightningElement, wire, track, api } from 'lwc'; // ➕ UPDATED: Imported api decorator
import { refreshApex } from '@salesforce/apex';
import getPropertiesFiltered from '@salesforce/apex/PropertyManagementController.getPropertiesFiltered';

export default class PropertyListViewComponent extends LightningElement {
    // ➕ ADDED: Public reactive variable exposed to App Builder layout targets
    @api flowApiName; 

    @track properties = [];
    @track pageNumber = 1;
    pageSize = 25; 
    totalRecords = 0;

    @track maxRent = '';
    @track maxDistance = '';
    @track statusFilter = '';
    @track furnishingFilter = '';
    @track isModalOpen = false; 
    
    userLat = null;
    userLng = null;
    wiredPropertiesResult;

    @track statusOptions = [
        { label: 'Available', value: 'Available', isSelected: false, icon: 'utility:check' },
        { label: 'Occupied', value: 'Occupied', isSelected: false, icon: 'utility:close' }
    ];

    @track furnishingOptions = [
        { label: 'Furnished', value: 'Furnished', isSelected: false, icon: 'utility:layers' },
        { label: 'Semi-Furnished', value: 'Semi-Furnished', isSelected: false, icon: 'utility:choice' },
        { label: 'Unfurnished', value: 'Unfurnished', isSelected: false, icon: 'utility:steps' }
    ];

    columns = [
        { label: 'Property Name', fieldName: 'Name', type: 'text' },
        { label: 'City', fieldName: 'Property_Address__City__s', type: 'text' },
        { label: 'Rent', fieldName: 'Rent__c', type: 'currency' },
        { label: 'Status', fieldName: 'Status__c', type: 'text' },
        { label: 'Furnishing', fieldName: 'Furnishing_Status__c', type: 'text' }
    ];

    get targetMaxRent() { return (this.maxRent && !isNaN(this.maxRent)) ? parseFloat(this.maxRent) : null; }
    get targetStatus() { return this.statusFilter ? this.statusFilter : ''; }
    get targetFurnishing() { return this.furnishingFilter ? this.furnishingFilter : ''; }
    get targetMaxDistance() { return (this.maxDistance && !isNaN(this.maxDistance) && this.maxDistance > 0) ? parseFloat(this.maxDistance) : null; }
    get targetLat() { return this.targetMaxDistance ? this.userLat : null; }
    get targetLng() { return this.targetMaxDistance ? this.userLng : null; }

    @wire(getPropertiesFiltered, { 
        pageNumber: '$pageNumber', 
        pageSize: '$pageSize', 
        maxRent: '$targetMaxRent', 
        status: '$targetStatus', 
        furnishing: '$targetFurnishing',
        userLat: '$targetLat',      
        userLng: '$targetLng',      
        maxDistanceKm: '$targetMaxDistance' 
    })
    wiredData(result) {
        this.wiredPropertiesResult = result;
        const { error, data } = result;
        if (data) {
            this.properties = data.properties;
            this.totalRecords = data.totalRecordCount;
        } else if (error) {
            console.error('Error fetching data from server: ', error);
        }
    }

    get totalPages() { return Math.ceil(this.totalRecords / this.pageSize) || 1; }
    get isFirstPage() { return this.pageNumber === 1; }
    get isLastPage() { return this.pageNumber >= this.totalPages; }
    get hasActiveFilters() { return this.statusFilter || this.furnishingFilter || this.maxRent || this.maxDistance; }

    openCreationModal() { this.isModalOpen = true; }
    closeCreationModal() { this.isModalOpen = false; }

    handleFlowStatusChange(event) {
        if (event.detail.status === 'FINISHED') {
            this.isModalOpen = false;
            refreshApex(this.wiredPropertiesResult)
                .then(() => { this.pageNumber = 1; })
                .catch(err => { console.error('Error refreshing directory: ', err); });
        }
    }

    handleStatusSelect(event) {
        const selectedValue = event.detail.value;
        this.statusOptions = this.statusOptions.map(opt => {
            const isMatch = opt.value === selectedValue;
            opt.isSelected = isMatch ? !opt.isSelected : false;
            this.statusFilter = opt.isSelected && isMatch ? opt.value : '';
            return opt;
        });
        this.pageNumber = 1;
    }

    handleFurnishingSelect(event) {
        const selectedValue = event.detail.value;
        this.furnishingOptions = this.furnishingOptions.map(opt => {
            const isMatch = opt.value === selectedValue;
            opt.isSelected = isMatch ? !opt.isSelected : false;
            this.furnishingFilter = opt.isSelected && isMatch ? opt.value : '';
            return opt;
        });
        this.pageNumber = 1;
    }

    handleRentChange(event) { this.maxRent = event.target.value; this.pageNumber = 1; }
    handleDistanceChange(event) { this.maxDistance = event.target.value; this.pageNumber = 1; }
    clearStatusFilter() { this.statusFilter = ''; this.statusOptions = this.statusOptions.map(opt => ({ ...opt, isSelected: false })); this.pageNumber = 1; }
    clearFurnishingFilter() { this.furnishingFilter = ''; this.furnishingOptions = this.furnishingOptions.map(opt => ({ ...opt, isSelected: false })); this.pageNumber = 1; }
    handlePrevious() { if (this.pageNumber > 1) this.pageNumber--; }
    handleNext() { if (this.pageNumber < this.totalPages) this.pageNumber++; }
    handleClearFilters() { this.maxRent = ''; this.maxDistance = ''; this.clearStatusFilter(); this.clearFurnishingFilter(); }

    getUserCoordinates() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                this.userLat = position.coords.latitude;
                this.userLng = position.coords.longitude;
                this.pageNumber = 1;
            });
        }
    }
}
