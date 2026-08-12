import { LightningElement,wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import getPropertiesPaged from '@salesforce/apex/PropertyPaginationController.getPropertiesPaged';
export default class LwcpropertyListView extends NavigationMixin(LightningElement)  
{
     // Primitive reactive filter bindings
    maxPrice = null;
    availabilityStatus = '';
    furnishingStatus = '';

    // Pagination Parameters
    pageNumber = 1;
    pageSize = 25; 

    // Operational Framework Flags
    isLoading = true;
    error = undefined;
    isModalOpen = false;
    selectedProperty = null;

    // FIX 1: Pre-initialize with safe structural layout defaults so template evaluations don't break during connect phase
    propertiesResult = { 
        totalRecordCount: 0, 
        currentPageNumber: 1, 
        properties: [] 
    };

    get availabilityOptions() {
        return [
            { label: '-- All Statuses --', value: '' },
            { label: 'Available', value: 'Available' },
            { label: 'Occupied', value: 'Occupied' }
        ];
    }

    get furnishingOptions() {
        return [
            { label: '-- All Types --', value: '' },
            { label: 'Furnished', value: 'Furnished' },
            { label: 'Semi-Furnished', value: 'Semi-Furnished' },
            { label: 'Unfurnished', value: 'Unfurnished' }
        ];
    }

    // Secure Reactive Data Link Layer
    @wire(getPropertiesPaged, {
        pageNumber: '$pageNumber',
        pageSize: '$pageSize',
        maxPrice: '$maxPrice',
        availabilityStatus: '$availabilityStatus',
        furnishingStatus: '$furnishingStatus'
    })
    wiredProperties({ error, data }) {
        if (data) {
            this.error = undefined;
            
            // Map table badges into an isolated array context
            const processedProps = (data.properties || []).map(item => {
                let badgeClass = 'slds-badge ';
                if (item.record && item.record.Status__c === 'Available') {
                    badgeClass += 'slds-theme_success';
                } else if (item.record && item.record.Status__c === 'Occupied') {
                    badgeClass += 'slds-theme_warning';
                } else {
                    badgeClass += 'slds-theme_light';
                }
                
                return {
                    ...item,
                    statusBadgeClass: badgeClass
                };
            });

            // Update entire property node atomically
            this.propertiesResult = {
                totalRecordCount: data.totalRecordCount || 0,
                currentPageNumber: data.currentPageNumber || 1,
                properties: processedProps
            };
            this.isLoading = false;
        } else if (error) {
            this.error = error.body ? error.body.message : 'Unknown communication failure';
            this.propertiesResult = { totalRecordCount: 0, currentPageNumber: 1, properties: [] };
            this.isLoading = false;
        }
    }

    // Fast Computed Logic Getters backed by strict Optional Chaining syntax
    get hasRecords() {
        return this.propertiesResult && 
               this.propertiesResult.properties && 
               this.propertiesResult.properties.length > 0;
    }

    get totalExpectedPages() {
        if (!this.propertiesResult || !this.propertiesResult.totalRecordCount) return 1;
        return Math.ceil(this.propertiesResult.totalRecordCount / this.pageSize) || 1;
    }

    get isFirstPage() {
        return this.pageNumber <= 1;
    }

    get isLastPage() {
        return this.pageNumber >= this.totalExpectedPages;
    }

    get hasImages() {
        return this.selectedProperty && 
               this.selectedProperty.imageUrls && 
               this.selectedProperty.imageUrls.length > 0;
    }

    // Non-Loop Filtering Event Handlers
    handlePriceChange(event) {
        const targetValue = event.target.value ? parseFloat(event.target.value) : null;
        if (this.maxPrice !== targetValue) {
            this.isLoading = true;
            this.maxPrice = targetValue;
            this.pageNumber = 1; 
        }
    }

    handleAvailabilityChange(event) {
        const targetValue = event.target.value;
        if (this.availabilityStatus !== targetValue) {
            this.isLoading = true;
            this.availabilityStatus = targetValue;
            this.pageNumber = 1;
        }
    }

    handleFurnishingChange(event) {
        const targetValue = event.target.value;
        if (this.furnishingStatus !== targetValue) {
            this.isLoading = true;
            this.furnishingStatus = targetValue;
            this.pageNumber = 1;
        }
    }

    handleResetFilters() {
        if (this.maxPrice !== null || this.availabilityStatus !== '' || this.furnishingStatus !== '') {
            this.isLoading = true;
            this.maxPrice = null;
            this.availabilityStatus = '';
            this.furnishingStatus = '';
            this.pageNumber = 1;
        }
    }

    // Pagination Navigation Mappers
    handlePreviousPage() {
        if (!this.isFirstPage) {
            this.isLoading = true;
            this.pageNumber -= 1;
        }
    }

    handleNextPage() {
        if (!this.isLastPage) {
            this.isLoading = true;
            this.pageNumber += 1;
        }
    }

    // Modal Control Workflows
    handleOpenQuickView(event) {
        const targetId = event.target.dataset.id;
        const matchedProp = this.propertiesResult?.properties?.find(item => item.record?.Id === targetId);
        
        if (matchedProp) {
            let urls = [];
            if (matchedProp.imageVersionIds && matchedProp.imageVersionIds.length > 0) {
                urls = matchedProp.imageVersionIds.map(vId => `/s_thumbnail_profile/ContentVersion/${vId}`);
            }
            
            this.selectedProperty = {
                ...matchedProp,
                imageUrls: urls
            };
            this.isModalOpen = true;
        }
    }

    handleCloseModal() {
        this.isModalOpen = false;
        this.selectedProperty = null;
    }

    navigateToRecord(event) {
        const recordId = event.target.dataset.id;
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: recordId,
                objectApiName: 'Property__c',
                actionName: 'view'
            }
        });
    }
}