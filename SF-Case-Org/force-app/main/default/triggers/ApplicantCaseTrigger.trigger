trigger ApplicantCaseTrigger on Applicant_Case__c (before insert) {
    ApplicantCaseService.assignCaseNumbers(Trigger.new);
}

