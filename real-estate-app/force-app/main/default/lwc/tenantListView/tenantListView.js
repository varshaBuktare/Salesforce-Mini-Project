import { LightningElement,wire,track } from 'lwc';
import getTenantList from '@salesforce/apex/PM_tenantVendorMRequestController.getTenantList';
export default class TenantListView extends LightningElement 
{
    @track tenantData;
    @track error;

    columns = [
        { 
            label: 'Tenant Name', 
            fieldName: 'Name', 
            type: 'text', 
            cellAttributes: { class: 'mt-tenant-name' } 
        },
        { label: 'Phone Number', fieldName: 'Phone__c', type: 'phone' },
        { label: 'Email Address', fieldName: 'Email__c', type: 'email' },
        { 
            label: 'Active Rentals', 
            fieldName: 'activeLeasesCount', 
            type: 'number', 
            cellAttributes: { 
                alignment: 'left',
                class: { fieldName: 'rentalStyleClass' } // Pulls variable flag value from data row mapping
            } 
        }
    ];

    @wire(getTenantList)
    wiredTenants({ error, data }) {
        if (data) {
            this.tenantData = data.map(tenant => {
                const count = tenant.Lease_Agreements__r ? tenant.Lease_Agreements__r.length : 0;
                
                return {
                    ...tenant,
                    activeLeasesCount: count,
                    // Simply passing our clean CSS class name string 
                    rentalStyleClass: (count >= 2) ? 'mt-badge-power-tenant' : 'mt-badge-neutral'
                };
            });
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.tenantData = undefined;
        }
    }
}