import { LightningElement, track, wire } from 'lwc';
import getInquiries from '@salesforce/apex/ValoriaInquiryController.getInquiries';
import getInquiryMetrics from '@salesforce/apex/ValoriaInquiryController.getInquiryMetrics';
import updateInquiryStatus from '@salesforce/apex/ValoriaInquiryController.updateInquiryStatus';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';

export default class ValoriaInquiriesDashboard extends LightningElement {
    @track searchKey = '';
    @track selectedStatus = 'All';
    @track selectedInterest = 'All';
    @track selectedInquiry = null;
    @track modalStatus = '';
    @track modalNotes = '';
    @track isSaving = false;
    @track isLoading = false;
    @track viewMode = 'cards'; // 'cards' | 'table'

    // Metrics state
    @track metrics = {
        totalCount: 0,
        newCount: 0,
        inReviewCount: 0,
        contactedCount: 0,
        qualifiedCount: 0
    };

    rawInquiries = [];
    wiredInquiriesResult;
    wiredMetricsResult;

    statusOptions = [
        { label: 'All', value: 'All', pillClass: 'pill active' },
        { label: 'New', value: 'New', pillClass: 'pill' },
        { label: 'In Review', value: 'In Review', pillClass: 'pill' },
        { label: 'Contacted', value: 'Contacted', pillClass: 'pill' },
        { label: 'Qualified', value: 'Qualified', pillClass: 'pill' },
        { label: 'Closed', value: 'Closed', pillClass: 'pill' }
    ];

    interestOptions = [
        { label: 'All Tech Interests', value: 'All' },
        { label: 'Salesforce & Agentforce', value: 'Salesforce Ecosystem & Agentforce' },
        { label: 'Autonomous AI & LLM Systems', value: 'Autonomous AI & LLM Systems' },
        { label: 'Next-Gen Web & Mobile Platforms', value: 'Next-Gen Web & Mobile Platforms' },
        { label: 'Cloud Infrastructure & DevOps', value: 'Cloud Infrastructure & DevOps' },
        { label: 'Bespoke Enterprise Architecture', value: 'Bespoke Enterprise Architecture' }
    ];

    modalStatusOptions = [
        { label: 'New', value: 'New' },
        { label: 'In Review', value: 'In Review' },
        { label: 'Contacted', value: 'Contacted' },
        { label: 'Qualified', value: 'Qualified' },
        { label: 'Closed', value: 'Closed' }
    ];

    @wire(getInquiryMetrics)
    wiredMetrics(result) {
        this.wiredMetricsResult = result;
        if (result.data) {
            this.metrics = result.data;
        } else if (result.error) {
            console.error('Error fetching metrics:', result.error);
        }
    }

    @wire(getInquiries, {
        searchKey: '$searchKey',
        statusFilter: '$selectedStatus',
        interestFilter: '$selectedInterest'
    })
    wiredInquiries(result) {
        this.wiredInquiriesResult = result;
        this.isLoading = false;
        if (result.data) {
            this.rawInquiries = result.data;
        } else if (result.error) {
            console.error('Error fetching inquiries:', result.error);
            this.showToast('Error', 'Failed to retrieve inquiries.', 'error');
        }
    }

    get isCardView() {
        return this.viewMode === 'cards';
    }

    get isTableView() {
        return this.viewMode === 'table';
    }

    get cardViewBtnClass() {
        return this.viewMode === 'cards' ? 'view-switch-btn active' : 'view-switch-btn';
    }

    get tableViewBtnClass() {
        return this.viewMode === 'table' ? 'view-switch-btn active' : 'view-switch-btn';
    }

    setCardView() {
        this.viewMode = 'cards';
    }

    setTableView() {
        this.viewMode = 'table';
    }

    get hasInquiries() {
        return this.displayedInquiries && this.displayedInquiries.length > 0;
    }

    get displayedInquiries() {
        return (this.rawInquiries || []).map((inq) => {
            let statusBadgeClass = 'badge-status badge-new';
            if (inq.Status__c === 'In Review') statusBadgeClass = 'badge-status badge-review';
            else if (inq.Status__c === 'Contacted') statusBadgeClass = 'badge-status badge-contacted';
            else if (inq.Status__c === 'Qualified') statusBadgeClass = 'badge-status badge-qualified';
            else if (inq.Status__c === 'Closed') statusBadgeClass = 'badge-status badge-closed';

            const scope = inq.Project_Scope__c || 'No project description provided.';
            const scopeSnippet = scope.length > 180 ? scope.slice(0, 180) + '...' : scope;

            const initials = (inq.Full_Name__c || 'V')
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

            let formattedDate = 'Recently';
            if (inq.CreatedDate) {
                const d = new Date(inq.CreatedDate);
                formattedDate = d.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                });
            }

            return {
                ...inq,
                statusBadgeClass,
                scopeSnippet,
                initials,
                formattedDate,
                mailtoUrl: `mailto:${inq.Email__c}`,
                telUrl: inq.Phone__c ? `tel:${inq.Phone__c}` : null
            };
        });
    }

    handleSearchChange(event) {
        window.clearTimeout(this.delayTimeout);
        const val = event.target.value;
        this.delayTimeout = setTimeout(() => {
            this.searchKey = val;
            this.isLoading = true;
        }, 300);
    }

    handleStatusFilterClick(event) {
        const val = event.target.dataset.value;
        this.selectedStatus = val;
        this.statusOptions = this.statusOptions.map((opt) => ({
            ...opt,
            pillClass: opt.value === val ? 'pill active' : 'pill'
        }));
        this.isLoading = true;
    }

    handleInterestChange(event) {
        this.selectedInterest = event.detail.value;
        this.isLoading = true;
    }

    handleRefresh() {
        this.isLoading = true;
        Promise.all([
            refreshApex(this.wiredInquiriesResult),
            refreshApex(this.wiredMetricsResult)
        ]).finally(() => {
            this.isLoading = false;
            this.showToast('Updated', 'Inquiries refreshed successfully.', 'success');
        });
    }

    handleOpenDetail(event) {
        const inqId = event.target.dataset.id || event.currentTarget.dataset.id;
        const found = this.displayedInquiries.find((item) => item.Id === inqId);
        if (found) {
            this.selectedInquiry = found;
            this.modalStatus = found.Status__c;
            this.modalNotes = found.Admin_Notes__c || '';
        }
    }

    handleCloseDetail() {
        this.selectedInquiry = null;
    }

    handleModalStatusChange(event) {
        this.modalStatus = event.detail.value;
    }

    handleModalNotesChange(event) {
        this.modalNotes = event.detail.value;
    }

    async handleSaveStatus() {
        if (!this.selectedInquiry) return;
        this.isSaving = true;

        try {
            await updateInquiryStatus({
                inquiryId: this.selectedInquiry.Id,
                newStatus: this.modalStatus,
                adminNotes: this.modalNotes
            });

            this.showToast(
                'Status Updated',
                `Inquiry ${this.selectedInquiry.Name} marked as ${this.modalStatus}.`,
                'success'
            );

            await Promise.all([
                refreshApex(this.wiredInquiriesResult),
                refreshApex(this.wiredMetricsResult)
            ]);

            this.handleCloseDetail();
        } catch (error) {
            console.error('Save error:', error);
            this.showToast(
                'Update Failed',
                error?.body?.message || 'Could not update status.',
                'error'
            );
        } finally {
            this.isSaving = false;
        }
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
