/**
 * @description Apex REST Endpoint for Valoria Applicant Cases
 * URL Mapping: /services/apexrest/applicant-cases/*
 */
@RestResource(urlMapping='/applicant-cases/*')
global with sharing class ValoriaCaseRestService {

    global class CaseResponseWrapper {
        public Boolean success;
        public String message;
        public String caseNumber;
        public Id caseId;
        public List<Applicant_Case__c> cases;
        public Applicant_Case__c singleCase;
    }

    global class CaseCreateRequest {
        public String applicantEmail;
        public String applicantName;
        public String programTrack;
        public String changedFields;
        public String changesJson;
        public String reason;
        public String priority;
    }

    global class CaseUpdateRequest {
        public String caseId;
        public String status;
        public String reviewerRemarks;
        public String adminNotes;
    }

    @HttpGet
    global static void doGet() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        res.addHeader('Content-Type', 'application/json');

        CaseResponseWrapper resp = new CaseResponseWrapper();

        try {
            String path = req.requestURI.substringAfter('/applicant-cases/');
            String emailParam = req.params.get('email');

            if (String.isNotBlank(path)) {
                // Fetch by Case Number or Record Id
                List<Applicant_Case__c> found = [
                    SELECT Id, Name, Applicant_Name__c, Applicant_Email__c, Applicant_Phone__c,
                           Enrolled_Program_Track__c, Changed_Fields__c, Status__c, Priority__c,
                           Reason_for_Change__c, Reviewer_Remarks__c, SF_Admin_Notes__c, Reviewed_Date__c,
                           Changes_JSON__c, CreatedDate
                    FROM Applicant_Case__c
                    WHERE Id = :path OR Name = :path
                    WITH USER_MODE
                    LIMIT 1
                ];

                if (!found.isEmpty()) {
                    resp.success = true;
                    resp.singleCase = found[0];
                } else {
                    resp.success = false;
                    resp.message = 'Case not found: ' + path;
                    res.statusCode = 404;
                }
            } else if (String.isNotBlank(emailParam)) {
                // Fetch all cases by applicant email
                resp.cases = [
                    SELECT Id, Name, Applicant_Name__c, Applicant_Email__c, Applicant_Phone__c,
                           Enrolled_Program_Track__c, Changed_Fields__c, Status__c, Priority__c,
                           Reason_for_Change__c, Reviewer_Remarks__c, SF_Admin_Notes__c, Reviewed_Date__c,
                           Changes_JSON__c, CreatedDate
                    FROM Applicant_Case__c
                    WHERE Applicant_Email__c = :emailParam
                    WITH USER_MODE
                    ORDER BY CreatedDate DESC
                ];
                resp.success = true;
                resp.message = 'Retrieved ' + resp.cases.size() + ' cases for ' + emailParam;
            } else {
                // Return latest 100 cases
                resp.cases = [
                    SELECT Id, Name, Applicant_Name__c, Applicant_Email__c, Applicant_Phone__c,
                           Enrolled_Program_Track__c, Changed_Fields__c, Status__c, Priority__c,
                           Reason_for_Change__c, Reviewer_Remarks__c, SF_Admin_Notes__c, Reviewed_Date__c,
                           Changes_JSON__c, CreatedDate
                    FROM Applicant_Case__c
                    WITH USER_MODE
                    ORDER BY CreatedDate DESC
                    LIMIT 100
                ];
                resp.success = true;
            }
        } catch (Exception e) {
            resp.success = false;
            resp.message = 'Error retrieving cases: ' + e.getMessage();
            res.statusCode = 500;
        }

        res.responseBody = Blob.valueOf(JSON.serialize(resp));
    }

    @HttpPost
    global static void doPost() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        res.addHeader('Content-Type', 'application/json');

        CaseResponseWrapper resp = new CaseResponseWrapper();

        try {
            String body = req.requestBody.toString();
            CaseCreateRequest payload = (CaseCreateRequest) JSON.deserialize(body, CaseCreateRequest.class);

            Applicant_Case__c created = ValoriaCaseController.createApplicantCase(
                payload.applicantEmail,
                payload.applicantName,
                payload.programTrack,
                payload.changedFields,
                payload.changesJson,
                payload.reason,
                payload.priority
            );

            resp.success = true;
            resp.caseId = created.Id;
            resp.caseNumber = created.Name;
            resp.singleCase = created;
            resp.message = 'Applicant Case created successfully.';
            res.statusCode = 201;
        } catch (Exception e) {
            resp.success = false;
            resp.message = 'Error creating case: ' + e.getMessage();
            res.statusCode = 500;
        }

        res.responseBody = Blob.valueOf(JSON.serialize(resp));
    }

    @HttpPatch
    global static void doPatch() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        res.addHeader('Content-Type', 'application/json');

        CaseResponseWrapper resp = new CaseResponseWrapper();

        try {
            String body = req.requestBody.toString();
            CaseUpdateRequest payload = (CaseUpdateRequest) JSON.deserialize(body, CaseUpdateRequest.class);

            Applicant_Case__c updated = ValoriaCaseController.updateCaseStatus(
                (Id) payload.caseId,
                payload.status,
                payload.reviewerRemarks,
                payload.adminNotes
            );

            resp.success = true;
            resp.caseId = updated.Id;
            resp.caseNumber = updated.Name;
            resp.singleCase = updated;
            resp.message = 'Applicant Case updated successfully.';
        } catch (Exception e) {
            resp.success = false;
            resp.message = 'Error updating case: ' + e.getMessage();
            res.statusCode = 500;
        }

        res.responseBody = Blob.valueOf(JSON.serialize(resp));
    }
}
