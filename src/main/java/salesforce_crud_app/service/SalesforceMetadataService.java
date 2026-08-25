package salesforce_crud_app.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import salesforce_crud_app.config.SalesforceConfig;
import salesforce_crud_app.dto.SalesforceFieldDto;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
public class SalesforceMetadataService {

    private static final Set<String> ALLOWED_OBJECTS = Set.of(
            "Account",
            "Opportunity",
            "Lead",
            "Contact",
            "Case"
    );

    private final RestClient restClient;
    private final SalesforceConfig salesforceConfig;
    private final ObjectMapper objectMapper;

    public SalesforceMetadataService(
            SalesforceConfig salesforceConfig,
            ObjectMapper objectMapper) {

        this.salesforceConfig = salesforceConfig;
        this.objectMapper = objectMapper;

        this.restClient = RestClient.builder().build();
    }

    public List<SalesforceFieldDto> getFields(
            String objectName,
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
                        + objectName
                        + "/describe";

        System.out.println("====================================");
        System.out.println("Salesforce Metadata Request");
        System.out.println("Object      : " + objectName);
        System.out.println("API Version : " + apiVersion);
        System.out.println("====================================");

        String response = restClient.get()
                .uri(url)
                .header(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + accessToken
                )
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(String.class);

        return extractFields(response);
    }

    private List<SalesforceFieldDto> extractFields(
            String response) {

        try {

            JsonNode root =
                    objectMapper.readTree(response);

            JsonNode fields =
                    root.get("fields");

            List<SalesforceFieldDto> result =
                    new ArrayList<>();

            if (fields == null || !fields.isArray()) {
                return result;
            }

            for (JsonNode field : fields) {

                String name =
                        field.path("name").asText();

                String label =
                        field.path("label").asText();

                String type =
                        field.path("type").asText();

                boolean createable =
                        field.path("createable").asBoolean();

                boolean updateable =
                        field.path("updateable").asBoolean();

                result.add(
                        new SalesforceFieldDto(
                                name,
                                label,
                                type,
                                createable,
                                updateable
                        )
                );
            }

            return result;

        } catch (Exception e) {

            throw new IllegalStateException(
                    "Unable to parse Salesforce metadata",
                    e
            );
        }
    }

    private void validateObject(
            String objectName) {

        if (!ALLOWED_OBJECTS.contains(objectName)) {

            throw new IllegalArgumentException(
                    "Unsupported Salesforce object: "
                            + objectName
            );
        }
    }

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