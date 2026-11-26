/**
 * @description Apex REST Endpoint for Valoria Client Inquiries & Partnership Proposals
 * URL Mapping: /services/apexrest/valoria-inquiries/*
 */
@RestResource(urlMapping='/valoria-inquiries/*')
global without sharing class ValoriaInquiryRestService {

    global class InquiryResponseWrapper {
        public Boolean success;
        public String message;
        public String inquiryNumber;
        public Id inquiryId;
        public List<Valoria_Inquiry__c> inquiries;
        public Valoria_Inquiry__c singleInquiry;
    }

    global class InquiryCreateRequest {
        public String fullName;
        public String email;
        public String phone;
        public String jobTitle;
        public String companyName;
        public String companyWebsite;
        public String companySize;
        public String industry;
        public String primaryInterest;
        public String projectTimeline;
        public String budgetRange;
        public String projectScope;
        public String existingTechStack;
        public String preferredDeployment;
        public String source;
    }

    @HttpGet
    global static void doGet() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        res.addHeader('Content-Type', 'application/json');

        InquiryResponseWrapper resp = new InquiryResponseWrapper();

        try {
            String path = req.requestURI.substringAfter('/valoria-inquiries/');
            String emailParam = req.params.get('email');

            if (String.isNotBlank(path)) {
                // Fetch by Inquiry Number or Id
                List<Valoria_Inquiry__c> found = [
                    SELECT Id, Name, Full_Name__c, Email__c, Phone__c, Job_Title__c,
                           Company_Name__c, Company_Website__c, Company_Size__c, Industry__c,
                           Primary_Interest__c, Project_Timeline__c, Budget_Range__c,
                           Project_Scope__c, Existing_Tech_Stack__c, Preferred_Deployment__c,
                           Status__c, Priority__c, Source__c, Admin_Notes__c, Contacted_Date__c, CreatedDate
                    FROM Valoria_Inquiry__c
                    WHERE Id = :path OR Name = :path
                    LIMIT 1
                ];

                if (!found.isEmpty()) {
                    resp.success = true;
                    resp.singleInquiry = found[0];
                } else {
                    resp.success = false;
                    resp.message = 'Inquiry not found: ' + path;
                    res.statusCode = 404;
                }
            } else if (String.isNotBlank(emailParam)) {
                resp.inquiries = [
                    SELECT Id, Name, Full_Name__c, Email__c, Phone__c, Job_Title__c,
                           Company_Name__c, Company_Website__c, Company_Size__c, Industry__c,
                           Primary_Interest__c, Project_Timeline__c, Budget_Range__c,
                           Project_Scope__c, Existing_Tech_Stack__c, Preferred_Deployment__c,
                           Status__c, Priority__c, Source__c, Admin_Notes__c, Contacted_Date__c, CreatedDate
                    FROM Valoria_Inquiry__c
                    WHERE Email__c = :emailParam
                    ORDER BY CreatedDate DESC
                ];
                resp.success = true;
            } else {
                // Return latest 100 inquiries
                resp.inquiries = [
                    SELECT Id, Name, Full_Name__c, Email__c, Phone__c, Job_Title__c,
                           Company_Name__c, Company_Website__c, Company_Size__c, Industry__c,
                           Primary_Interest__c, Project_Timeline__c, Budget_Range__c,
                           Project_Scope__c, Existing_Tech_Stack__c, Preferred_Deployment__c,
                           Status__c, Priority__c, Source__c, Admin_Notes__c, Contacted_Date__c, CreatedDate
                    FROM Valoria_Inquiry__c
                    ORDER BY CreatedDate DESC
                    LIMIT 100
                ];
                resp.success = true;
            }
        } catch (Exception ex) {
            resp.success = false;
            resp.message = 'Error fetching inquiries: ' + ex.getMessage();
            res.statusCode = 500;
        }

        res.responseBody = Blob.valueOf(JSON.serialize(resp));
    }

    @HttpPost
    global static void doPost() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        res.addHeader('Content-Type', 'application/json');

        InquiryResponseWrapper resp = new InquiryResponseWrapper();

        try {
            String requestBody = req.requestBody != null ? req.requestBody.toString() : '{}';
            InquiryCreateRequest payload = (InquiryCreateRequest) JSON.deserialize(
                requestBody,
                InquiryCreateRequest.class
            );

            if (String.isBlank(payload.fullName) || String.isBlank(payload.email) || String.isBlank(payload.companyName)) {
                resp.success = false;
                resp.message = 'Missing required fields: fullName, email, and companyName are required.';
                res.statusCode = 400;
                res.responseBody = Blob.valueOf(JSON.serialize(resp));
                return;
            }

            Valoria_Inquiry__c inq = new Valoria_Inquiry__c();
            inq.Full_Name__c = payload.fullName;
            inq.Email__c = payload.email;
            inq.Phone__c = payload.phone;
            inq.Job_Title__c = payload.jobTitle;
            inq.Company_Name__c = payload.companyName;
            inq.Company_Website__c = payload.companyWebsite;
            inq.Company_Size__c = payload.companySize;
            inq.Industry__c = payload.industry;
            inq.Primary_Interest__c = payload.primaryInterest;
            inq.Project_Timeline__c = payload.projectTimeline;
            inq.Budget_Range__c = payload.budgetRange;
            inq.Project_Scope__c = payload.projectScope;
            inq.Existing_Tech_Stack__c = payload.existingTechStack;
            inq.Preferred_Deployment__c = payload.preferredDeployment;
            inq.Status__c = 'New';
            inq.Priority__c = 'Standard';
            inq.Source__c = String.isNotBlank(payload.source) ? payload.source : 'Website - Lets Connect';

            insert inq;

            // Re-query to fetch generated AutoNumber Name
            Valoria_Inquiry__c inserted = [
                SELECT Id, Name, Full_Name__c, Email__c, Company_Name__c, Status__c, CreatedDate
                FROM Valoria_Inquiry__c
                WHERE Id = :inq.Id
                LIMIT 1
            ];

            resp.success = true;
            resp.message = 'Inquiry submitted successfully to Valoria Enterprise Desk.';
            resp.inquiryId = inserted.Id;
            resp.inquiryNumber = inserted.Name;
            resp.singleInquiry = inserted;
            res.statusCode = 201;

        } catch (Exception ex) {
            resp.success = false;
            resp.message = 'Error submitting inquiry: ' + ex.getMessage() + ' | Line: ' + ex.getLineNumber() + ' | Stack: ' + ex.getStackTraceString();
            res.statusCode = 500;
        }

        res.responseBody = Blob.valueOf(JSON.serialize(resp));
    }
}
