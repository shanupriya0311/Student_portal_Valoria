/**
 * @description Service class for Applicant Case business logic and custom course-based Case ID sequencing.
 */
public with sharing class ApplicantCaseService {

    /**
     * @description Returns the 6-character prefix based on the enrolled course track
     * Salesforce -> 7178SF
     * SDE        -> 7178SD
     * AI PE      -> 7178FS
     */
    public static String getPrefixForTrack(String programTrack) {
        if (String.isBlank(programTrack)) {
            return '7178SD';
        }
        String upper = programTrack.toUpperCase();
        if (upper.contains('SALESFORCE') || upper.contains('SF')) {
            return '7178SF';
        } else if (upper.contains('AI') || upper.contains('PE') || upper.contains('PROMPT')) {
            return '7178FS';
        } else {
            return '7178SD';
        }
    }

    /**
     * @description Assigns incrementing course-specific Case IDs before insertion
     */
    public static void assignCaseNumbers(List<Applicant_Case__c> newCases) {
        Set<String> prefixes = new Set<String>();
        for (Applicant_Case__c c : newCases) {
            if (String.isBlank(c.Name) || c.Name.startsWith('CAS-')) {
                String prefix = getPrefixForTrack(c.Enrolled_Program_Track__c);
                prefixes.add(prefix);
            }
        }

        if (prefixes.isEmpty()) {
            return;
        }

        Map<String, Integer> prefixToMaxSeq = new Map<String, Integer>();
        for (String pfx : prefixes) {
            prefixToMaxSeq.put(pfx, 0);
        }

        // Query all existing cases starting with 7178 to find max sequence
        List<Applicant_Case__c> existing = [
            SELECT Name, Enrolled_Program_Track__c
            FROM Applicant_Case__c
            WHERE Name LIKE '7178%'
            WITH USER_MODE
        ];

        for (Applicant_Case__c rec : existing) {
            if (String.isNotBlank(rec.Name)) {
                for (String pfx : prefixes) {
                    if (rec.Name.startsWith(pfx)) {
                        String numPart = rec.Name.substring(pfx.length());
                        try {
                            Integer val = Integer.valueOf(numPart.trim());
                            if (val > prefixToMaxSeq.get(pfx)) {
                                prefixToMaxSeq.put(pfx, val);
                            }
                        } catch (Exception e) {
                            // ignore non-integer suffix
                        }
                    }
                }
            }
        }

        // Assign sequential IDs
        for (Applicant_Case__c c : newCases) {
            if (String.isBlank(c.Name) || c.Name.startsWith('CAS-')) {
                String prefix = getPrefixForTrack(c.Enrolled_Program_Track__c);
                Integer nextVal = prefixToMaxSeq.get(prefix) + 1;
                prefixToMaxSeq.put(prefix, nextVal);
                c.Name = prefix + String.valueOf(nextVal).leftPad(3, '0');
            }
        }
    }
}

