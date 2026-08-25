package salesforce_crud_app.service;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import salesforce_crud_app.config.SalesforceConfig;

import java.util.Set;

@Service
public class SalesforceObjectService {

    // =========================================================
    // ALLOWED SALESFORCE OBJECTS
    // =========================================================

    private static final Set<String> ALLOWED_OBJECTS = Set.of(
            "Account",
            "Opportunity",
            "Lead",
            "Contact",
            "Case"
    );

    private final RestClient restClient;
    private final SalesforceConfig salesforceConfig;

    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public SalesforceObjectService(
            SalesforceConfig salesforceConfig) {

        this.salesforceConfig = salesforceConfig;

        this.restClient = RestClient.builder().build();
    }

    // =========================================================
    // READ
    // =========================================================

    public String getRecords(
            String objectName,
            HttpSession session,
            int offset) {

        validateObject(objectName);

        // Prevent invalid pagination values
        if (offset < 0) {
            throw new IllegalArgumentException(
                    "Offset cannot be negative"
            );
        }

        String accessToken =
                getAccessToken(session);

        String instanceUrl =
                getInstanceUrl(session);

        String apiVersion =
                salesforceConfig.getApiVersion();

        String soql =
                buildQuery(objectName, offset);

        System.out.println("====================================");
        System.out.println("Salesforce API Request");
        System.out.println("Object       : " + objectName);
        System.out.println("Offset       : " + offset);
        System.out.println("API Version  : " + apiVersion);
        System.out.println("Instance URL : " + instanceUrl);
        System.out.println("SOQL         : " + soql);
        System.out.println("====================================");

        return restClient
                .get()
                .uri(
                        instanceUrl
                                + "/services/data/v"
                                + apiVersion
                                + "/query",
                        uriBuilder -> uriBuilder
                                .queryParam("q", soql)
                                .build()
                )
                .header(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + accessToken
                )
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(String.class);
    }

    // =========================================================
    // CREATE
    // =========================================================

    public String createRecord(
            String objectName,
            String requestBody,
            HttpSession session) {

        validateObject(objectName);

        String accessToken =
                getAccessToken(session);

        String instanceUrl =
                getInstanceUrl(session);

        String apiVersion =
                salesforceConfig.getApiVersion();

        String url =
                instanceUrl
                        + "/services/data/v"
                        + apiVersion
                        + "/sobjects/"
                        + objectName;

        System.out.println("====================================");
        System.out.println("Salesforce CREATE Request");
        System.out.println("Object       : " + objectName);
        System.out.println("API Version  : " + apiVersion);
        System.out.println("URL          : " + url);
        System.out.println("Request Body : " + requestBody);
        System.out.println("====================================");

        return restClient
                .post()
                .uri(url)
                .header(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + accessToken
                )
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(String.class);
    }

    // =========================================================
    // UPDATE
    // =========================================================

    public String updateRecord(
            String objectName,
            String recordId,
            String requestBody,
            HttpSession session) {

        validateObject(objectName);

        validateRecordId(recordId);

        String accessToken =
                getAccessToken(session);

        String instanceUrl =
                getInstanceUrl(session);

        String apiVersion =
                salesforceConfig.getApiVersion();

        String url =
                instanceUrl
                        + "/services/data/v"
                        + apiVersion
                        + "/sobjects/"
                        + objectName
                        + "/"
                        + recordId;

        System.out.println("====================================");
        System.out.println("Salesforce UPDATE Request");
        System.out.println("Object       : " + objectName);
        System.out.println("Record ID    : " + recordId);
        System.out.println("API Version  : " + apiVersion);
        System.out.println("Instance URL : " + instanceUrl);
        System.out.println("URL          : " + url);
        System.out.println("METHOD       : PATCH");
        System.out.println("Request Body : " + requestBody);
        System.out.println("====================================");

        restClient
                .method(HttpMethod.PATCH)
                .uri(url)
                .header(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + accessToken
                )
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .toBodilessEntity();

        return """
                {
                    "success": true,
                    "message": "Record updated successfully",
                    "object": "%s",
                    "id": "%s"
                }
                """.formatted(
                objectName,
                recordId
        );
    }

    // =========================================================
    // DELETE
    // =========================================================

    public String deleteRecord(
            String objectName,
            String recordId,
            HttpSession session) {

        validateObject(objectName);

        validateRecordId(recordId);

        String accessToken =
                getAccessToken(session);

        String instanceUrl =
                getInstanceUrl(session);

        String apiVersion =
                salesforceConfig.getApiVersion();

        String url =
                instanceUrl
                        + "/services/data/v"
                        + apiVersion
                        + "/sobjects/"
                        + objectName
                        + "/"
                        + recordId;

        System.out.println("====================================");
        System.out.println("Salesforce DELETE Request");
        System.out.println("Object       : " + objectName);
        System.out.println("Record ID    : " + recordId);
        System.out.println("API Version  : " + apiVersion);
        System.out.println("URL          : " + url);
        System.out.println("====================================");

        restClient
                .delete()
                .uri(url)
                .header(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + accessToken
                )
                .retrieve()
                .toBodilessEntity();

        return """
                {
                    "success": true,
                    "message": "Record deleted successfully",
                    "object": "%s",
                    "id": "%s"
                }
                """.formatted(
                objectName,
                recordId
        );
    }

    // =========================================================
    // SOQL QUERY
    // =========================================================

    private String buildQuery(
            String objectName,
            int offset) {

        return switch (objectName) {

            case "Account" ->
                    """
                    SELECT Id, Name, Phone, Website, Industry
                    FROM Account
                    ORDER BY Name
                    LIMIT 20
                    OFFSET %d
                    """.formatted(offset);

            case "Opportunity" ->
                    """
                    SELECT Id, Name, Amount, StageName, CloseDate
                    FROM Opportunity
                    ORDER BY CloseDate DESC
                    LIMIT 20
                    OFFSET %d
                    """.formatted(offset);

            case "Lead" ->
                    """
                    SELECT Id, FirstName, LastName, Company, Email
                    FROM Lead
                    ORDER BY LastName
                    LIMIT 20
                    OFFSET %d
                    """.formatted(offset);

            case "Contact" ->
                    """
                    SELECT Id, FirstName, LastName, Email, Phone
                    FROM Contact
                    ORDER BY LastName
                    LIMIT 20
                    OFFSET %d
                    """.formatted(offset);

            case "Case" ->
                    """
                    SELECT Id, CaseNumber, Subject, Status, Priority
                    FROM Case
                    ORDER BY CreatedDate DESC
                    LIMIT 20
                    OFFSET %d
                    """.formatted(offset);

            default ->
                    throw new IllegalArgumentException(
                            "Unsupported Salesforce object: "
                                    + objectName
                    );
        };
    }

    // =========================================================
    // OBJECT VALIDATION
    // =========================================================

    private void validateObject(
            String objectName) {

        if (!ALLOWED_OBJECTS.contains(objectName)) {

            throw new IllegalArgumentException(
                    "Unsupported Salesforce object: "
                            + objectName
            );
        }
    }

    // =========================================================
    // RECORD ID VALIDATION
    // =========================================================

    private void validateRecordId(
            String recordId) {

        if (recordId == null ||
                recordId.isBlank()) {

            throw new IllegalArgumentException(
                    "Salesforce record ID cannot be empty"
            );
        }

        /*
         * Salesforce IDs are normally either:
         *
         * 15 characters
         * OR
         * 18 characters
         *
         * This prevents accidental malformed IDs
         * from being sent to Salesforce.
         */

        if (!recordId.matches(
                "[a-zA-Z0-9]{15}|[a-zA-Z0-9]{18}")) {

            throw new IllegalArgumentException(
                    "Invalid Salesforce record ID: "
                            + recordId
                            + ". Salesforce IDs must contain "
                            + "15 or 18 alphanumeric characters."
            );
        }
    }

    // =========================================================
    // SESSION - ACCESS TOKEN
    // =========================================================

    private String getAccessToken(
            HttpSession session) {

        Object token =
                session.getAttribute(
                        "salesforce_access_token"
                );

        if (token == null) {

            throw new IllegalStateException(
                    "Salesforce access token not found. "
                            + "Please login first."
            );
        }

        return token.toString();
    }

    // =========================================================
    // SESSION - INSTANCE URL
    // =========================================================

    private String getInstanceUrl(
            HttpSession session) {

        Object instance =
                session.getAttribute(
                        "salesforce_instance_url"
                );

        if (instance == null) {

            throw new IllegalStateException(
                    "Salesforce instance URL not found. "
                            + "Please login first."
            );
        }

        return instance.toString();
    }
}