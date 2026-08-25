package salesforce_crud_app.service;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class SalesforceApiService {

    private final RestClient restClient;

    public SalesforceApiService() {
        this.restClient = RestClient.builder()
                .build();
    }

    public String getAccounts(HttpSession session) {

        String accessToken = getAccessToken(session);
        String instanceUrl = getInstanceUrl(session);

        String soql = """
                SELECT Id, Name, Phone, Website, Industry
                FROM Account
                ORDER BY Name
                LIMIT 20
                """;

        return restClient.get()
                .uri(instanceUrl + "/services/data/v66.0/query",
                        uriBuilder -> uriBuilder
                                .queryParam("q", soql)
                                .build())
                .header(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + accessToken
                )
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(String.class);
    }



    private String getAccessToken(HttpSession session) {

        System.out.println("====================================");
        System.out.println("SESSION ID: " + session.getId());
        System.out.println(
                "ACCESS TOKEN EXISTS: " +
                        (session.getAttribute("salesforce_access_token") != null)
        );
        System.out.println("====================================");

        Object token =
                session.getAttribute("salesforce_access_token");

        if (token == null) {
            throw new IllegalStateException(
                    "Salesforce access token not found. Please login first."
            );
        }

        return token.toString();
    }

    private String getInstanceUrl(HttpSession session) {

        Object instance =
                session.getAttribute("salesforce_instance_url");

        if (instance == null) {
            throw new IllegalStateException(
                    "Salesforce instance URL not found. Please login first."
            );
        }

        return instance.toString();
    }
}