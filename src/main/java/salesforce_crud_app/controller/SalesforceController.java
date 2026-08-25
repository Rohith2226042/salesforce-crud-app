package salesforce_crud_app.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import salesforce_crud_app.service.SalesforceApiService;

@RestController
public class SalesforceController {

    private final SalesforceApiService salesforceApiService;

    public SalesforceController(
            SalesforceApiService salesforceApiService) {

        this.salesforceApiService = salesforceApiService;
    }

    @GetMapping("/api/accounts")
    public String getAccounts(HttpSession session) {

        return salesforceApiService.getAccounts(session);
    }
}