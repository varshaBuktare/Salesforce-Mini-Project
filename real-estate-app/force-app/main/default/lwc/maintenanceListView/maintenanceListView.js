import { LightningElement,wire,track } from 'lwc';
import getMaintenanceRequests from '@salesforce/apex/PM_tenantVendorMRequestController.getVendorList';
export default class MaintenanceListView extends LightningElement 
{
     @track requestData;
    @track error;

    columns = [
        { label: 'Property Location', fieldName: 'propertyName', type: 'text' },
        { 
            label: 'Current Status', 
            fieldName: 'Status__c', 
            type: 'text',
            cellAttributes: { class: { fieldName: 'ticketStyleClass' } }
        },
        { label: 'Issue Description', fieldName: 'Description__c', type: 'text', wrapText: true },
        { label: 'Assigned Provider', fieldName: 'vendorName', type: 'text' }
    ];

    @wire(getMaintenanceRequests)
    wiredRequests({ error, data }) {
        if (data) {
            this.requestData = data.map(req => {
                let cssClass = 'mt-ticket-open';

                if (req.Status__c === 'In Progress') {
                    cssClass = 'mt-ticket-progress';
                } else if (req.Status__c === 'Completed') {
                    cssClass = 'mt-ticket-completed';
                } else if (req.Status__c === 'Cancelled') {
                    cssClass = 'mt-ticket-cancelled';
                }

                return {
                    Id: req.Id,
                    Status__c: req.Status__c,
                    Description__c: req.Description__c,
                    propertyName: req.Property__r ? req.Property__r.Name : 'Unassigned Property',
                    vendorName: req.Vendor__r ? req.Vendor__r.Name : 'Unassigned Vendor',
                    ticketStyleClass: cssClass
                };
            });
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.requestData = undefined;
        }
    }
}