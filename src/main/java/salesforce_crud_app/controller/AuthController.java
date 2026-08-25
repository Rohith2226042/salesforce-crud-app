package salesforce_crud_app.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.view.RedirectView;
import salesforce_crud_app.dto.OAuthTokenResponse;
import salesforce_crud_app.service.SalesforceOAuthService;

@RestController
public class AuthController {

    private final SalesforceOAuthService salesforceOAuthService;

    public AuthController(
            SalesforceOAuthService salesforceOAuthService) {

        this.salesforceOAuthService = salesforceOAuthService;
    }

    @GetMapping("/auth/login")
    public RedirectView login(HttpSession session) {

        String authorizationUrl =
                salesforceOAuthService.buildAuthorizationUrl(session);

        return new RedirectView(authorizationUrl);
    }

    @GetMapping("/oauth/callback")
    public RedirectView callback(
            @RequestParam String code,
            HttpSession session) {

        try {

            String codeVerifier =
                    salesforceOAuthService.getCodeVerifier(session);

            OAuthTokenResponse token =
                    salesforceOAuthService.exchangeCodeForToken(
                            code,
                            codeVerifier
                    );

            // Store Salesforce credentials in THIS browser session
            session.setAttribute(
                    "salesforce_access_token",
                    token.getAccessToken()
            );

            session.setAttribute(
                    "salesforce_refresh_token",
                    token.getRefreshToken()
            );


            session.setAttribute(
                    "salesforce_instance_url",
                    token.getInstanceUrl()
            );

            // Force session to be committed before redirect
            session.setMaxInactiveInterval(30 * 60);

            return new RedirectView("/api/accounts");

        } catch (Exception e) {

            e.printStackTrace();

            return new RedirectView(
                    "/auth/error?message=" +
                            java.net.URLEncoder.encode(
                                    e.getMessage(),
                                    java.nio.charset.StandardCharsets.UTF_8
                            )
            );
        }
    }

    @GetMapping("/auth/error")
    public String error(@RequestParam String message) {

        return """
                <html>
                <head>
                    <title>Salesforce OAuth Error</title>
                </head>
                <body>
                    <h1>Salesforce Login Failed ❌</h1>
                    <pre>%s</pre>
                </body>
                </html>
                """.formatted(message);
    }
}