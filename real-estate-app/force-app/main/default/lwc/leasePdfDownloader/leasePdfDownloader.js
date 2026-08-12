import { LightningElement,api,wire,track } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getLeaseDetails from '@salesforce/apex/PM_tenantVendorMRequestController.getLeaseDetails';
import JSPDF_RESOURCE from '@salesforce/resourceUrl/jsPdfLibrary';
export default class LeasePdfDownloader extends LightningElement 
{
    @api recordId; 
    @track isLibraryLoading = true;
    leaseRecord;

    @wire(getLeaseDetails, { leaseId: '$recordId' })
    wiredLease({ error, data }) {
        if (data) {
            this.leaseRecord = data;
        } else if (error) {
            this.showToast('Data Error', 'Could not read Lease Agreement fields', 'error');
        }
    }

    renderedCallback() {
        if (this.jsPdfInitialized) return;
        this.jsPdfInitialized = true;

        loadScript(this, JSPDF_RESOURCE)
            .then(() => {
                this.isLibraryLoading = false;
            })
            .catch(error => {
                this.showToast('Resource Error', 'Failed to load jsPDF core engine', 'error');
            });
    }

    handleDownload() {
        if (!this.leaseRecord) {
            this.showToast('Download Error', 'Lease record data is still loading. Try again.', 'warning');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });

        // 🏢 1. PRIMARY SYSTEM BRANDING HEADER
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text("MallowTech Property Management System", 20, 15);

        // 📄 2. DOCUMENT TYPE TITLE
        doc.setFontSize(22);
        doc.text("RESIDENTIAL LEASE AGREEMENT", 20, 25);
        
        // Visual Horizontal Divider Line
        doc.setLineWidth(0.5);
        doc.line(20, 30, 190, 30);

        // 📝 3. CONTRACT VARIABLES MAPPING
        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
        let currentY = 45;

        const details = [
            `Agreement Ref: ${this.leaseRecord.Name}`,
            `Assigned Property: ${this.leaseRecord.Property__r ? this.leaseRecord.Property__r.Name : 'N/A'}`,
            `Primary Tenant: ${this.leaseRecord.Tenant__r ? this.leaseRecord.Tenant__r.Name : 'N/A'}`,
            `Agreed Monthly Rent: $${this.leaseRecord.Agreed_Monthly_Rent__c || '0.00'}`,
            `Lease Term: ${this.leaseRecord.Start_Date__c || 'N/A'} to ${this.leaseRecord.End_Date__c || 'N/A'}`
        ];

        details.forEach(line => {
            doc.text(line, 20, currentY);
            currentY += 10;
        });

        // 🔒 4. LEASE TERMS BLOCK WITH AUTOWRAP
        currentY += 5;
        doc.setFont("helvetica", "bold");
        doc.text("Terms and Conditions:", 20, currentY);
        
        currentY += 8;
        doc.setFont("helvetica", "normal");
        
        const wrappedTerms = doc.splitTextToSize(
            this.leaseRecord.Terms__c || "No custom structural terms mapped to this instance.", 
            170
        );
        doc.text(wrappedTerms, 20, currentY);

        // 💾 5. TRIGGER FILE DOWNLOAD
        doc.save(`Lease_Agreement_${this.leaseRecord.Name}.pdf`);
        this.showToast('Success', 'Your document PDF generated and downloaded.', 'success');
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}