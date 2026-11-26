/**
 * @description Controller for Valoria Admissions Case Tracking & LWC Dashboard
 */
public with sharing class ValoriaCaseController {

    public class DashboardStatsWrapper {
        @AuraEnabled public Integer totalCases { get; set; }
        @AuraEnabled public Integer inReviewCases { get; set; }
        @AuraEnabled public Integer submittedCases { get; set; }
        @AuraEnabled public Integer approvedCases { get; set; }
        @AuraEnabled public Integer rejectedCases { get; set; }
        @AuraEnabled public Integer updatedCases { get; set; }

        public DashboardStatsWrapper() {
            this.totalCases = 0;
            this.inReviewCases = 0;
            this.submittedCases = 0;
            this.approvedCases = 0;
            this.rejectedCases = 0;
            this.updatedCases = 0;
        }
    }

    /**
     * @description Returns dashboard KPI counts for cases
     */
    @AuraEnabled(cacheable=true)
    public static DashboardStatsWrapper getDashboardStats() {
        DashboardStatsWrapper stats = new DashboardStatsWrapper();
        
        List<AggregateResult> results = [
            SELECT Status__c status, COUNT(Id) cnt
            FROM Applicant_Case__c
            WITH USER_MODE
            GROUP BY Status__c
        ];

        for (AggregateResult ar : results) {
            String status = (String) ar.get('status');
            Integer count = (Integer) ar.get('cnt');
            stats.totalCases += count;

            if (status == 'Submitted') {
                stats.submittedCases += count;
            } else if (status == 'In Review') {
                stats.inReviewCases += count;
            } else if (status == 'Approved') {
                stats.approvedCases += count;
            } else if (status == 'Rejected') {
                stats.rejectedCases += count;
            } else if (status == 'Record Updated') {
                stats.updatedCases += count;
            }
        }

        return stats;
    }

    /**
     * @description Returns all Applicant Cases without caching issues
     */
    @AuraEnabled
    public static List<Applicant_Case__c> getAllCases() {
        return [
            SELECT Id, Name, Applicant_Name__c, Applicant_Email__c, Applicant_Phone__c,
                   Enrolled_Program_Track__c, Changed_Fields__c, Status__c, Priority__c,
                   Reason_for_Change__c, Reviewer_Remarks__c, SF_Admin_Notes__c, Reviewed_Date__c,
                   Changes_JSON__c, CreatedDate
            FROM Applicant_Case__c
            WITH USER_MODE
            ORDER BY CreatedDate DESC
            LIMIT 500
        ];
    }

    /**
     * @description Returns filtered list of Applicant Cases (wired)
     */
    @AuraEnabled(cacheable=true)
    public static List<Applicant_Case__c> getCases(String statusFilter, String searchKey) {
        String query = 'SELECT Id, Name, Applicant_Name__c, Applicant_Email__c, Applicant_Phone__c, ' +
                       'Enrolled_Program_Track__c, Changed_Fields__c, Status__c, Priority__c, ' +
                       'Reason_for_Change__c, Reviewer_Remarks__c, SF_Admin_Notes__c, Reviewed_Date__c, ' +
                       'Changes_JSON__c, CreatedDate ' +
                       'FROM Applicant_Case__c ';

        List<String> conditions = new List<String>();

        if (String.isNotBlank(statusFilter) && statusFilter != 'All') {
            conditions.add('Status__c = :statusFilter');
        }

        if (String.isNotBlank(searchKey)) {
            String sanitizedKey = '%' + String.escapeSingleQuotes(searchKey.trim()) + '%';
            conditions.add('(Name LIKE :sanitizedKey OR Applicant_Name__c LIKE :sanitizedKey OR Applicant_Email__c LIKE :sanitizedKey OR Changed_Fields__c LIKE :sanitizedKey OR SF_Admin_Notes__c LIKE :sanitizedKey)');
        }

        if (!conditions.isEmpty()) {
            query += 'WHERE ' + String.join(conditions, ' AND ') + ' ';
        }

        query += 'WITH USER_MODE ORDER BY CreatedDate DESC LIMIT 200';

        return Database.query(query);
    }

    /**
     * @description Returns single case with all 11 current & requested fields
     */
    @AuraEnabled
    public static Applicant_Case__c getCaseDetails(Id caseId) {
        if (caseId == null) {
            return null;
        }

        return [
            SELECT Id, Name, Applicant_Name__c, Applicant_Email__c, Applicant_Phone__c,
                   Enrolled_Program_Track__c, Changed_Fields__c, Status__c, Priority__c,
                   Reason_for_Change__c, Reviewer_Remarks__c, SF_Admin_Notes__c, Reviewed_Date__c,
                   Changes_JSON__c, CreatedDate,
                   Current_First_Name__c, Requested_First_Name__c,
                   Current_Last_Name__c, Requested_Last_Name__c,
                   Current_Email__c, Requested_Email__c,
                   Current_Phone__c, Requested_Phone__c,
                   Current_Password__c, Requested_Password__c,
                   Current_College_Name__c, Requested_College_Name__c,
                   Current_Degree__c, Requested_Degree__c,
                   Current_Engineering_Track__c, Requested_Engineering_Track__c,
                   Current_Location_State__c, Requested_Location_State__c,
                   Current_Location_District__c, Requested_Location_District__c,
                   Current_Graduation_Year__c, Requested_Graduation_Year__c
            FROM Applicant_Case__c
            WHERE Id = :caseId
            WITH USER_MODE
            LIMIT 1
        ];
    }

    /**
     * @description Updates status, reviewer remarks, and optionally admin notes
     */
    @AuraEnabled
    public static Applicant_Case__c updateCaseStatus(Id caseId, String newStatus, String reviewerRemarks, String adminNotes) {
        if (caseId == null || String.isBlank(newStatus)) {
            throw new AuraHandledException('Case ID and New Status are required.');
        }

        Applicant_Case__c c = new Applicant_Case__c(
            Id = caseId,
            Status__c = newStatus,
            Reviewer_Remarks__c = reviewerRemarks,
            Reviewed_Date__c = System.now()
        );

        if (adminNotes != null) {
            c.SF_Admin_Notes__c = adminNotes;
        }

        if (Schema.sObjectType.Applicant_Case__c.isUpdateable()) {
            update c;
        } else {
            throw new AuraHandledException('Insufficient permissions to update Applicant Case.');
        }

        return getCaseDetails(caseId);
    }

    /**
     * @description Updates SF-ADMIN Notes alone for a record
     */
    @AuraEnabled
    public static Applicant_Case__c updateAdminNotes(Id caseId, String adminNotes) {
        if (caseId == null) {
            throw new AuraHandledException('Case ID is required.');
        }

        Applicant_Case__c c = new Applicant_Case__c(
            Id = caseId,
            SF_Admin_Notes__c = adminNotes
        );

        if (Schema.sObjectType.Applicant_Case__c.isUpdateable()) {
            update c;
        } else {
            throw new AuraHandledException('Insufficient permissions to update Admin Notes.');
        }

        return getCaseDetails(caseId);
    }

    /**
     * @description Creates a new Applicant Case
     */
    @AuraEnabled
    public static Applicant_Case__c createApplicantCase(
        String applicantEmail,
        String applicantName,
        String programTrack,
        String changedFields,
        String changesJson,
        String reason,
        String priority
    ) {
        Applicant_Case__c newCase = new Applicant_Case__c(
            Applicant_Email__c = applicantEmail,
            Applicant_Name__c = applicantName,
            Enrolled_Program_Track__c = programTrack,
            Changed_Fields__c = changedFields,
            Changes_JSON__c = changesJson,
            Reason_for_Change__c = reason,
            Priority__c = String.isNotBlank(priority) ? priority : 'Standard',
            Status__c = 'Submitted'
        );

        // Pre-assign sequential Name if trigger is not yet active
        ApplicantCaseService.assignCaseNumbers(new List<Applicant_Case__c>{ newCase });

        // Parse JSON to populate specific field columns
        if (String.isNotBlank(changesJson)) {
            try {
                Map<String, Object> changes = (Map<String, Object>) JSON.deserializeUntyped(changesJson);
                for (String key : changes.keySet()) {
                    Map<String, Object> item = (Map<String, Object>) changes.get(key);
                    String curVal = item.containsKey('current') ? String.valueOf(item.get('current')) : '';
                    String reqVal = item.containsKey('requested') ? String.valueOf(item.get('requested')) : '';

                    if (key == 'College / University Name' || key == 'college') {
                        newCase.Current_College_Name__c = curVal;
                        newCase.Requested_College_Name__c = reqVal;
                    } else if (key == 'Engineering Track (Dept)' || key == 'track') {
                        newCase.Current_Engineering_Track__c = curVal;
                        newCase.Requested_Engineering_Track__c = reqVal;
                    } else if (key == 'Degree (B.E / B.Tech)' || key == 'degree') {
                        newCase.Current_Degree__c = curVal;
                        newCase.Requested_Degree__c = reqVal;
                    } else if (key == 'Graduation Year (YOG)' || key == 'yog') {
                        newCase.Current_Graduation_Year__c = curVal;
                        newCase.Requested_Graduation_Year__c = reqVal;
                    } else if (key == 'First Name' || key == 'firstName') {
                        newCase.Current_First_Name__c = curVal;
                        newCase.Requested_First_Name__c = reqVal;
                    } else if (key == 'Last Name' || key == 'lastName') {
                        newCase.Current_Last_Name__c = curVal;
                        newCase.Requested_Last_Name__c = reqVal;
                    } else if (key == 'Phone Number' || key == 'phone') {
                        newCase.Current_Phone__c = curVal;
                        newCase.Requested_Phone__c = reqVal;
                    } else if (key == 'Location State' || key == 'state') {
                        newCase.Current_Location_State__c = curVal;
                        newCase.Requested_Location_State__c = reqVal;
                    } else if (key == 'Location District' || key == 'district') {
                        newCase.Current_Location_District__c = curVal;
                        newCase.Requested_Location_District__c = reqVal;
                    } else if (key == 'Password' || key == 'password') {
                        newCase.Current_Password__c = curVal;
                        newCase.Requested_Password__c = reqVal;
                    } else if (key == 'Email Address' || key == 'email') {
                        newCase.Current_Email__c = curVal;
                        newCase.Requested_Email__c = reqVal;
                    }
                }
            } catch (Exception e) {
                System.debug('JSON parse error: ' + e.getMessage());
            }
        }

        if (Schema.sObjectType.Applicant_Case__c.isCreateable()) {
            insert newCase;
        } else {
            throw new AuraHandledException('Insufficient permissions to create Applicant Case.');
        }

        return getCaseDetails(newCase.Id);
    }
}
