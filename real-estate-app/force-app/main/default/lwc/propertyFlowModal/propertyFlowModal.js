import { LightningElement, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class PropertyFlowModal extends LightningElement {
    @track isModalOpen = false;

    // Triggered explicitly on user button tap event interaction
    handleButtonClick() {
        this.isModalOpen = true;
    }

    // Explicit dismissal clean execution loop closure
    handleCloseModal() {
        this.isModalOpen = false;
    }

    // Active lifecycle step monitors pipeline status changes
    handleFlowStatusChange(event) {
        // Salesforce broadcasts 'FINISHED' the moment the flow pipeline ends successfully
        if (event.detail.status === 'FINISHED') {
            this.isModalOpen = false;
            
            // Dispatch native success alert to tell the operator everything saved correctly
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Property Tracked Successfully',
                    message: 'New record cluster data written to custom object ledger system.',
                    variant: 'success'
                })
            );
        }
    }
}
