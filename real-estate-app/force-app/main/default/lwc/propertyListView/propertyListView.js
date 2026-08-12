import { LightningElement,wire,track } from 'lwc';
import getProperties from '@salesforce/apex/PropertyManagementController.getProperties';

export default class PropertyListView extends LightningElement 
{
    @track properties = [];
    @track pageNumber = 1;
    totalPages = 1;
    pageSize = 0;
    totalRecordCount = 0;

    // Flat field bindings matching mapping logic down below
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

    @wire(getProperties, { pageNumber: '$pageNumber' })
    wiredProperties({ error, data }) {
        if (data) {
            this.totalPages = data.totalPages;
            this.pageSize = data.pageSize;
            this.totalRecordCount = data.totalRecordCount;
            
            // Unpack custom compound data layout cleanly with dual underscore variants (__c__Component__s)
            this.properties = data.properties.map(record => {
                return {
                    ...record,
                    Street: record.Property_Address__Street__s || '',
                    City: record.Property_Address__City__s || '',
                    State: record.Property_Address__State__s || record.Property_Address__StateCode__s || '',
                    PostalCode: record.Property_Address__PostalCode__s || '',
                    Country: record.Property_Address__Country__s || record.Property_Address__CountryCode__s || ''
                };
            });
        } else if (error) {
            this.properties = [];
            this.totalPages = 1;
            this.pageSize = 0;
            this.totalRecordCount = 0;
        }
    }

    get isFirstPage() {
        return this.pageNumber <= 1;
    }

    get isLastPage() {
        return this.pageNumber >= this.totalPages;
    }

    handlePrevious() {
        if (!this.isFirstPage) {
            this.pageNumber -= 1;
        }
    }

    handleNext() {
        if (!this.isLastPage) {
            this.pageNumber += 1;
        }
    }
}


