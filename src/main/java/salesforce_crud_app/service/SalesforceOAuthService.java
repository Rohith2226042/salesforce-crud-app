package salesforce_crud_app.service;

import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;
import salesforce_crud_app.dto.OAuthTokenResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriComponentsBuilder;
import salesforce_crud_app.config.SalesforceConfig;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class SalesforceOAuthService {

    private static final String CODE_VERIFIER_SESSION =
            "salesforce_code_verifier";

    private final SalesforceConfig salesforceConfig;

    public SalesforceOAuthService(SalesforceConfig salesforceConfig) {
        this.salesforceConfig = salesforceConfig;
    }

    public String buildAuthorizationUrl(HttpSession session) {

        String codeVerifier = generateCodeVerifier();

        String codeChallenge = generateCodeChallenge(codeVerifier);

        // Store verifier so we can use it after Salesforce redirects back.
        session.setAttribute(CODE_VERIFIER_SESSION, codeVerifier);

        return UriComponentsBuilder
                .fromUriString(salesforceConfig.getAuthorizationUrl())
                .queryParam("response_type", "code")
                .queryParam("client_id", salesforceConfig.getClientId())
                .queryParam("redirect_uri", salesforceConfig.getRedirectUri())
                .queryParam("scope", "api refresh_token")
                .queryParam("code_challenge", codeChallenge)
                .queryParam("code_challenge_method", "S256")
                .build()
                .encode()
                .toUriString();
    }

    public String getCodeVerifier(HttpSession session) {

        Object verifier = session.getAttribute(CODE_VERIFIER_SESSION);

        if (verifier == null) {
            throw new IllegalStateException(
                    "OAuth code verifier not found in session"
            );
        }

        return verifier.toString();
    }

    private String generateCodeVerifier() {

        SecureRandom secureRandom = new SecureRandom();

        byte[] bytes = new byte[32];

        secureRandom.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    private String generateCodeChallenge(String codeVerifier) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash =
                    digest.digest(
                            codeVerifier.getBytes(StandardCharsets.US_ASCII)
                    );

            return Base64.getUrlEncoder()
                    .withoutPadding()
                    .encodeToString(hash);

        } catch (NoSuchAlgorithmException e) {

            throw new IllegalStateException(
                    "SHA-256 algorithm not available",
                    e
            );
        }
    }

    private String encode(String value) {

        return java.net.URLEncoder
                .encode(
                        value,
                        java.nio.charset.StandardCharsets.UTF_8
                );
    }

    public OAuthTokenResponse exchangeCodeForToken(
            String code,
            String codeVerifier) {

        RestClient restClient = RestClient.create();

        return restClient.post()
                .uri("https://login.salesforce.com/services/oauth2/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(
                        "grant_type=authorization_code"
                                + "&code=" + encode(code)
                                + "&client_id=" + encode(
                                salesforceConfig.getClientId())
                                + "&client_secret=" + encode(
                                salesforceConfig.getClientSecret())
                                + "&redirect_uri=" + encode(
                                salesforceConfig.getRedirectUri())
                                + "&code_verifier=" + encode(codeVerifier)
                )
                .retrieve()
                .body(OAuthTokenResponse.class);
    }
}