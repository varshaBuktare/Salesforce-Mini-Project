import { LightningElement, api, track } from 'lwc';

export default class FlowBase64Uploader extends LightningElement {
    // 🎛️ FLOW CONFIGURATION OUTPUTS
    @api filesJsonOutput = '[]'; 
    @api hasUploadedFiles = false; 

    // 🛑 ARTIFACT PLACEHOLDERS FOR OLD RUNNING TRANSACTIONS
    @api fileNamesCollection = [];
    @api base64DataCollection = [];

    @track fileSummaryList = [];
    @track rawFilesPayload = []; // Kept reactive via track annotation rules

    handleFileSelection(event) {
        const files = Array.from(event.target.files);
        if (!files.length) return;

        // Trace async reader loop updates safely
        let currentBatchHandled = 0;

        files.forEach(file => {
            // Check to prevent double adding the exact same name template
            if (this.fileSummaryList.includes(file.name)) {
                currentBatchHandled++;
                return;
            }

            // Instantly append new files to our visual grid tracker array
            this.fileSummaryList = [...this.fileSummaryList, file.name];

            const reader = new FileReader();
            reader.onload = () => {
                const base64String = reader.result.split(',')[1]; // Capture pure clean base64 string segment

                // 🔥 CRITICAL FIX: Creating a BRAND NEW array reference to force LWC update loops!
                this.rawFilesPayload = [...this.rawFilesPayload, {
                    fileName: file.name,
                    base64Data: base64String
                }];

                currentBatchHandled++;

                // Transmit data bundle back to Flow variables when processing completes
                if (currentBatchHandled === files.length) {
                    this.filesJsonOutput = JSON.stringify(this.rawFilesPayload);
                    this.hasUploadedFiles = this.rawFilesPayload.length > 0;
                }
            };
            reader.readAsDataURL(file);
        });
    }

    handleClearAll() {
        this.fileSummaryList = [];
        this.rawFilesPayload = [];
        this.filesJsonOutput = '[]';
        this.hasUploadedFiles = false;

        const input = this.template.querySelector('input[type="file"]');
        if (input) input.value = '';
    }
}
