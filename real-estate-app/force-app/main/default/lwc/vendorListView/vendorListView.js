import { LightningElement,wire,track } from 'lwc';
import getVendorList from '@salesforce/apex/PM_tenantVendorMRequestController.getVendorList';
export default class VendorListView extends LightningElement 
{
    @track vendorData;
    @track error;

    columns = [
        { label: 'Vendor Name', fieldName: 'Name', type: 'text', cellAttributes: { class: 'slds-font-weight_bold' } },
        { label: 'Contact Phone', fieldName: 'Phone__c', type: 'phone' },
        { label: 'Email Address', fieldName: 'Email__c', type: 'email' },
        { 
            label: 'Assigned Workload', 
            fieldName: 'Active_Workload__c', 
            type: 'number', 
            cellAttributes: { 
                alignment: 'left',
                class: { fieldName: 'workloadStyleClass' }
            } 
        }
    ];

    @wire(getVendorList)
    wiredVendors({ error, data }) {
        if (data) {
            this.vendorData = data.map(vendor => {
                const workload = vendor.Active_Workload__c || 0;
                let cssClass = 'mt-vendor-avail-busy';

                if (workload === 0) {
                    cssClass = 'mt-vendor-avail-free';
                } else if (workload >= 3) {
                    cssClass = 'mt-vendor-avail-maxed';
                }

                return {
                    ...vendor,
                    workloadStyleClass: cssClass
                };
            });
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.vendorData = undefined;
        }
    }
}