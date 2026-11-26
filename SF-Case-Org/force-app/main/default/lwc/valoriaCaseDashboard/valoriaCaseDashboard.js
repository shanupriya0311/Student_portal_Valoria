import { LightningElement, track, wire } from 'lwc';
import getAllCases from '@salesforce/apex/ValoriaCaseController.getAllCases';
import getCaseDetails from '@salesforce/apex/ValoriaCaseController.getCaseDetails';
import updateCaseStatus from '@salesforce/apex/ValoriaCaseController.updateCaseStatus';
import updateAdminNotes from '@salesforce/apex/ValoriaCaseController.updateAdminNotes';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class ValoriaCaseDashboard extends LightningElement {
    @track allCases = [];
    @track isLoading = true;
    @track isProcessing = false;

    // Filters & Sorting state
    @track statusFilter = 'All';
    @track courseFilter = 'All';
    @track priorityFilter = 'All';
    @track searchKey = '';
    @track sortBy = 'date-desc';

    // Detailed Review Modal
    @track selectedCase = null;
    @track parsedChanges = [];
    @track reviewerRemarks = '';
    @track currentAdminNotes = '';

    // Quick SF-ADMIN Notes Modal
    @track notesModalCase = null;
    @track quickNotesValue = '';

    connectedCallback() {
        this.loadCases();
    }

    async loadCases() {
        this.isLoading = true;
        try {
            const data = await getAllCases();
            this.allCases = (data || []).map((c) => this.formatCase(c));
        } catch (error) {
            console.error('Error fetching cases:', error);
            this.showToast('Error', 'Unable to retrieve cases: ' + (error.body ? error.body.message : error.message), 'error');
            this.allCases = [];
        } finally {
            this.isLoading = false;
        }
    }

    formatCase(c) {
        return {
            ...c,
            formattedDate: this.formatDate(c.CreatedDate),
            statusClass: this.computeStatusClass(c.Status__c),
            priorityClass: this.computePriorityClass(c.Priority__c),
            courseCode: this.computeCourseCode(c.Enrolled_Program_Track__c, c.Name),
            hasAdminNotes: Boolean(c.SF_Admin_Notes__c && c.SF_Admin_Notes__c.trim())
        };
    }

    // Dynamic Live Stats computed directly from all loaded cases
    get computedStats() {
        const stats = {
            total: this.allCases.length,
            submitted: 0,
            inReview: 0,
            approved: 0,
            updated: 0,
            rejected: 0
        };

        for (const c of this.allCases) {
            const s = (c.Status__c || '').trim();
            if (s === 'Submitted') stats.submitted++;
            else if (s === 'In Review') stats.inReview++;
            else if (s === 'Approved') stats.approved++;
            else if (s === 'Record Updated') stats.updated++;
            else if (s === 'Rejected') stats.rejected++;
        }

        return stats;
    }

    // Filter Options for status pills with live counts
    get filterOptions() {
        const stats = this.computedStats;
        const list = [
            { label: 'All', value: 'All', count: stats.total },
            { label: 'Submitted', value: 'Submitted', count: stats.submitted },
            { label: 'In Review', value: 'In Review', count: stats.inReview },
            { label: 'Approved', value: 'Approved', count: stats.approved },
            { label: 'Rejected', value: 'Rejected', count: stats.rejected },
            { label: 'Record Updated', value: 'Record Updated', count: stats.updated }
        ];

        return list.map((opt) => ({
            ...opt,
            cssClass: `filter-pill ${this.statusFilter === opt.value ? 'is-active' : ''}`
        }));
    }

    // Filtered & Sorted Cases
    get filteredCases() {
        let list = [...this.allCases];

        // 1. Status Filter
        if (this.statusFilter !== 'All') {
            list = list.filter((c) => c.Status__c === this.statusFilter);
        }

        // 2. Course Track Filter
        if (this.courseFilter !== 'All') {
            const cf = this.courseFilter.toLowerCase();
            list = list.filter((c) => {
                const track = (c.Enrolled_Program_Track__c || '').toLowerCase();
                const name = (c.Name || '').toLowerCase();
                if (cf === 'salesforce') return track.includes('salesforce') || name.startsWith('7178sf');
                if (cf === 'sde') return track.includes('sde') || track.includes('software') || name.startsWith('7178sd');
                if (cf === 'ai pe') return track.includes('ai') || track.includes('prompt') || name.startsWith('7178fs');
                return true;
            });
        }

        // 3. Priority Filter
        if (this.priorityFilter !== 'All') {
            list = list.filter((c) => c.Priority__c === this.priorityFilter);
        }

        // 4. Search Filter
        if (this.searchKey && this.searchKey.trim()) {
            const query = this.searchKey.trim().toLowerCase();
            list = list.filter((c) => {
                const name = (c.Name || '').toLowerCase();
                const appName = (c.Applicant_Name__c || '').toLowerCase();
                const email = (c.Applicant_Email__c || '').toLowerCase();
                const phone = (c.Applicant_Phone__c || '').toLowerCase();
                const fields = (c.Changed_Fields__c || '').toLowerCase();
                const notes = (c.SF_Admin_Notes__c || '').toLowerCase();
                const reason = (c.Reason_for_Change__c || '').toLowerCase();
                return (
                    name.includes(query) ||
                    appName.includes(query) ||
                    email.includes(query) ||
                    phone.includes(query) ||
                    fields.includes(query) ||
                    notes.includes(query) ||
                    reason.includes(query)
                );
            });
        }

        // 5. Sorting
        if (this.sortBy === 'date-desc') {
            list.sort((a, b) => new Date(b.CreatedDate) - new Date(a.CreatedDate));
        } else if (this.sortBy === 'date-asc') {
            list.sort((a, b) => new Date(a.CreatedDate) - new Date(b.CreatedDate));
        } else if (this.sortBy === 'case-id') {
            list.sort((a, b) => (a.Name || '').localeCompare(b.Name || ''));
        } else if (this.sortBy === 'priority') {
            const pMap = { Urgent: 3, High: 2, Standard: 1 };
            list.sort((a, b) => (pMap[b.Priority__c] || 0) - (pMap[a.Priority__c] || 0));
        }

        return list;
    }

    get hasCases() {
        return this.filteredCases && this.filteredCases.length > 0;
    }

    get filteredCasesCount() {
        return this.filteredCases ? this.filteredCases.length : 0;
    }

    get totalCasesCount() {
        return this.allCases.length;
    }

    get hasActiveFilters() {
        return (
            this.statusFilter !== 'All' ||
            this.courseFilter !== 'All' ||
            this.priorityFilter !== 'All' ||
            Boolean(this.searchKey && this.searchKey.trim()) ||
            this.sortBy !== 'date-desc'
        );
    }

    // Filter Handlers
    handleSelectStatusFilter(event) {
        this.statusFilter = event.currentTarget.dataset.value;
    }

    handleFilterAll() {
        this.statusFilter = 'All';
    }

    handleFilterSubmitted() {
        this.statusFilter = 'Submitted';
    }

    handleFilterInReview() {
        this.statusFilter = 'In Review';
    }

    handleFilterApproved() {
        this.statusFilter = 'Approved';
    }

    handleFilterUpdated() {
        this.statusFilter = 'Record Updated';
    }

    handleCourseFilterChange(event) {
        this.courseFilter = event.target.value;
    }

    handlePriorityFilterChange(event) {
        this.priorityFilter = event.target.value;
    }

    handleSortChange(event) {
        this.sortBy = event.target.value;
    }

    handleSearchChange(event) {
        this.searchKey = event.target.value;
    }

    handleClearSearch() {
        this.searchKey = '';
    }

    handleResetFilters() {
        this.statusFilter = 'All';
        this.courseFilter = 'All';
        this.priorityFilter = 'All';
        this.searchKey = '';
        this.sortBy = 'date-desc';
    }

    async handleRefresh() {
        await this.loadCases();
        this.showToast('Refreshed', 'Cases freshly synchronized from database.', 'success');
    }

    // Quick SF-ADMIN Notes Modal
    handleOpenNotesModal(event) {
        event.stopPropagation();
        const caseId = event.currentTarget.dataset.id;
        const found = this.allCases.find((c) => c.Id === caseId);
        if (found) {
            this.notesModalCase = found;
            this.quickNotesValue = found.SF_Admin_Notes__c || '';
        }
    }

    handleCloseNotesModal() {
        this.notesModalCase = null;
        this.quickNotesValue = '';
    }

    handleQuickNotesInput(event) {
        this.quickNotesValue = event.target.value;
    }

    async handleSaveQuickNotes() {
        if (!this.notesModalCase) return;
        this.isProcessing = true;
        try {
            await updateAdminNotes({
                caseId: this.notesModalCase.Id,
                adminNotes: this.quickNotesValue
            });

            // Update in-memory
            this.allCases = this.allCases.map((c) => {
                if (c.Id === this.notesModalCase.Id) {
                    return this.formatCase({
                        ...c,
                        SF_Admin_Notes__c: this.quickNotesValue
                    });
                }
                return c;
            });

            this.showToast('Saved', `SF-ADMIN Notes updated for ${this.notesModalCase.Name}`, 'success');
            this.handleCloseNotesModal();
        } catch (error) {
            this.showToast('Save Failed', error.body ? error.body.message : error.message, 'error');
        } finally {
            this.isProcessing = false;
        }
    }

    // Review Request Detailed Modal
    async handleOpenReviewModal(event) {
        const caseId = event.currentTarget.dataset.id;
        this.isLoading = true;
        try {
            const caseData = await getCaseDetails({ caseId });
            this.selectedCase = this.formatCase(caseData);
            this.reviewerRemarks = caseData.Reviewer_Remarks__c || '';
            this.currentAdminNotes = caseData.SF_Admin_Notes__c || '';
            this.parsedChanges = this.buildChangesList(caseData);
        } catch (error) {
            this.showToast('Error', 'Unable to retrieve case details: ' + (error.body ? error.body.message : error.message), 'error');
        } finally {
            this.isLoading = false;
        }
    }

    handleCloseModal() {
        this.selectedCase = null;
        this.parsedChanges = [];
        this.reviewerRemarks = '';
        this.currentAdminNotes = '';
    }

    stopPropagation(event) {
        event.stopPropagation();
    }

    handleRemarksChange(event) {
        this.reviewerRemarks = event.target.value;
    }

    handleAdminNotesChange(event) {
        this.currentAdminNotes = event.target.value;
    }

    async handleSaveNotesOnly() {
        if (!this.selectedCase) return;
        this.isProcessing = true;
        try {
            await updateAdminNotes({
                caseId: this.selectedCase.Id,
                adminNotes: this.currentAdminNotes
            });

            this.allCases = this.allCases.map((c) => {
                if (c.Id === this.selectedCase.Id) {
                    return this.formatCase({
                        ...c,
                        SF_Admin_Notes__c: this.currentAdminNotes
                    });
                }
                return c;
            });

            this.showToast('Saved', `SF-ADMIN Notes saved for ${this.selectedCase.Name}`, 'success');
        } catch (error) {
            this.showToast('Error', error.body ? error.body.message : error.message, 'error');
        } finally {
            this.isProcessing = false;
        }
    }

    async handleUpdateStatus(event) {
        const targetStatus = event.target.dataset.status;
        if (!this.selectedCase || !targetStatus) return;

        this.isProcessing = true;
        try {
            const updated = await updateCaseStatus({
                caseId: this.selectedCase.Id,
                newStatus: targetStatus,
                reviewerRemarks: this.reviewerRemarks,
                adminNotes: this.currentAdminNotes
            });

            this.showToast(
                'Case Updated',
                `Case ${this.selectedCase.Name} status changed to "${targetStatus}".`,
                'success'
            );

            // Update in-memory record directly so filtering reflects instantly
            this.allCases = this.allCases.map((c) => {
                if (c.Id === this.selectedCase.Id) {
                    return this.formatCase({
                        ...c,
                        Status__c: targetStatus,
                        Reviewer_Remarks__c: this.reviewerRemarks,
                        SF_Admin_Notes__c: this.currentAdminNotes,
                        Reviewed_Date__c: new Date().toISOString()
                    });
                }
                return c;
            });

            this.handleCloseModal();
            // Also trigger background server sync
            this.loadCases();
        } catch (error) {
            this.showToast(
                'Update Failed',
                error.body ? error.body.message : error.message,
                'error'
            );
        } finally {
            this.isProcessing = false;
        }
    }

    buildChangesList(c) {
        const list = [];

        if (c.Changes_JSON__c) {
            try {
                const parsed = JSON.parse(c.Changes_JSON__c);
                for (const [key, val] of Object.entries(parsed)) {
                    list.push({
                        fieldName: key,
                        currentVal: val.current || 'Not recorded',
                        requestedVal: val.requested || 'None specified'
                    });
                }
                if (list.length > 0) return list;
            } catch (e) {
                // fallback
            }
        }

        const mapping = [
            { label: 'College / University Name', cur: c.Current_College_Name__c, req: c.Requested_College_Name__c },
            { label: 'Engineering Track (Dept)', cur: c.Current_Engineering_Track__c, req: c.Requested_Engineering_Track__c },
            { label: 'Degree (B.E / B.Tech)', cur: c.Current_Degree__c, req: c.Requested_Degree__c },
            { label: 'Graduation Year (YOG)', cur: c.Current_Graduation_Year__c, req: c.Requested_Graduation_Year__c },
            { label: 'First Name', cur: c.Current_First_Name__c, req: c.Requested_First_Name__c },
            { label: 'Last Name', cur: c.Current_Last_Name__c, req: c.Requested_Last_Name__c },
            { label: 'Phone Number', cur: c.Current_Phone__c, req: c.Requested_Phone__c },
            { label: 'Location State', cur: c.Current_Location_State__c, req: c.Requested_Location_State__c },
            { label: 'Location District', cur: c.Current_Location_District__c, req: c.Requested_Location_District__c },
            { label: 'Password', cur: c.Current_Password__c, req: c.Requested_Password__c },
            { label: 'Email Address', cur: c.Current_Email__c, req: c.Requested_Email__c }
        ];

        for (const m of mapping) {
            if (m.req) {
                list.push({
                    fieldName: m.label,
                    currentVal: m.cur || '—',
                    requestedVal: m.req
                });
            }
        }

        if (list.length === 0 && c.Changed_Fields__c) {
            list.push({
                fieldName: c.Changed_Fields__c,
                currentVal: '—',
                requestedVal: 'See case notes'
            });
        }

        return list;
    }

    computeCourseCode(track, name) {
        if (name) {
            const upper = name.toUpperCase();
            if (upper.startsWith('7178SF')) return 'SF';
            if (upper.startsWith('7178SD')) return 'SDE';
            if (upper.startsWith('7178FS')) return 'AI PE';
        }
        if (!track) return 'SDE';
        const t = track.toUpperCase();
        if (t.includes('SALESFORCE') || t.includes('SF')) return 'SF';
        if (t.includes('AI') || t.includes('PE') || t.includes('PROMPT')) return 'AI PE';
        return 'SDE';
    }

    formatDate(isoString) {
        if (!isoString) return '—';
        const d = new Date(isoString);
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    computeStatusClass(status) {
        if (status === 'Submitted') return 'status-pill pill-blue';
        if (status === 'In Review') return 'status-pill pill-amber';
        if (status === 'Approved') return 'status-pill pill-green';
        if (status === 'Record Updated') return 'status-pill pill-gold';
        if (status === 'Rejected') return 'status-pill pill-red';
        return 'status-pill';
    }

    computePriorityClass(priority) {
        if (priority === 'Urgent') return 'priority-badge badge-urgent';
        if (priority === 'High') return 'priority-badge badge-high';
        return 'priority-badge';
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
