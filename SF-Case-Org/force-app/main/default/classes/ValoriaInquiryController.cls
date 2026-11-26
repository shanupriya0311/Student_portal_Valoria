/**
 * @description Controller for the Valoria Client Inquiries LWC (Light Mode)
 * Provides methods for querying, filtering, updating, and computing KPI metrics for inbound client inquiries.
 */
public with sharing class ValoriaInquiryController {

    public class InquiryMetricsWrapper {
        @AuraEnabled public Integer totalCount { get; set; }
        @AuraEnabled public Integer newCount { get; set; }
        @AuraEnabled public Integer inReviewCount { get; set; }
        @AuraEnabled public Integer contactedCount { get; set; }
        @AuraEnabled public Integer qualifiedCount { get; set; }

        public InquiryMetricsWrapper() {
            this.totalCount = 0;
            this.newCount = 0;
            this.inReviewCount = 0;
            this.contactedCount = 0;
            this.qualifiedCount = 0;
        }
    }

    /**
     * @description Fetch inquiries matching optional search string and status / interest filters
     */
    @AuraEnabled(cacheable=true)
    public static List<Valoria_Inquiry__c> getInquiries(String searchKey, String statusFilter, String interestFilter) {
        String query = 'SELECT Id, Name, Full_Name__c, Email__c, Phone__c, Job_Title__c, ' +
                       'Company_Name__c, Company_Website__c, Company_Size__c, Industry__c, ' +
                       'Primary_Interest__c, Project_Timeline__c, Budget_Range__c, ' +
                       'Project_Scope__c, Existing_Tech_Stack__c, Preferred_Deployment__c, ' +
                       'Status__c, Priority__c, Source__c, Admin_Notes__c, Contacted_Date__c, CreatedDate ' +
                       'FROM Valoria_Inquiry__c ';

        List<String> conditions = new List<String>();

        if (String.isNotBlank(statusFilter) && statusFilter != 'All') {
            conditions.add('Status__c = :statusFilter');
        }

        if (String.isNotBlank(interestFilter) && interestFilter != 'All') {
            conditions.add('Primary_Interest__c = :interestFilter');
        }

        if (String.isNotBlank(searchKey)) {
            String wildcard = '%' + String.escapeSingleQuotes(searchKey.trim()) + '%';
            conditions.add('(Name LIKE :wildcard OR Full_Name__c LIKE :wildcard OR Company_Name__c LIKE :wildcard OR Email__c LIKE :wildcard OR Project_Scope__c LIKE :wildcard)');
        }

        if (!conditions.isEmpty()) {
            query += 'WHERE ' + String.join(conditions, ' AND ') + ' ';
        }

        query += 'ORDER BY CreatedDate DESC LIMIT 200';

        return Database.query(query);
    }

    /**
     * @description Retrieve real-time KPI counts across all inquiry lifecycle stages
     */
    @AuraEnabled(cacheable=true)
    public static InquiryMetricsWrapper getInquiryMetrics() {
        InquiryMetricsWrapper metrics = new InquiryMetricsWrapper();

        List<AggregateResult> results = [
            SELECT Status__c status, COUNT(Id) cnt
            FROM Valoria_Inquiry__c
            GROUP BY Status__c
        ];

        Integer total = 0;
        for (AggregateResult ar : results) {
            String st = (String) ar.get('status');
            Integer countVal = (Integer) ar.get('cnt');
            total += countVal;

            if (st == 'New') {
                metrics.newCount = countVal;
            } else if (st == 'In Review') {
                metrics.inReviewCount = countVal;
            } else if (st == 'Contacted') {
                metrics.contactedCount = countVal;
            } else if (st == 'Qualified') {
                metrics.qualifiedCount = countVal;
            }
        }
        metrics.totalCount = total;

        return metrics;
    }

    /**
     * @description Update the review status, admin notes, and contacted timestamp of an inquiry
     */
    @AuraEnabled
    public static Valoria_Inquiry__c updateInquiryStatus(Id inquiryId, String newStatus, String adminNotes) {
        if (inquiryId == null) {
            throw new AuraHandledException('Inquiry ID is required for status updates.');
        }

        Valoria_Inquiry__c inq = [
            SELECT Id, Status__c, Admin_Notes__c, Contacted_Date__c
            FROM Valoria_Inquiry__c
            WHERE Id = :inquiryId
            LIMIT 1
        ];

        inq.Status__c = newStatus;
        if (adminNotes != null) {
            inq.Admin_Notes__c = adminNotes;
        }

        if (newStatus == 'Contacted' && inq.Contacted_Date__c == null) {
            inq.Contacted_Date__c = System.now();
        }

        update inq;
        return inq;
    }
}
