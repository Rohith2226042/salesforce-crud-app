package salesforce_crud_app.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;
import salesforce_crud_app.dto.SalesforceFieldDto;
import salesforce_crud_app.service.SalesforceMetadataService;

import java.util.List;

@RestController
@RequestMapping("/api/salesforce/metadata")
public class SalesforceMetadataController {

    private final SalesforceMetadataService metadataService;

    public SalesforceMetadataController(
            SalesforceMetadataService metadataService) {

        this.metadataService = metadataService;
    }

    @GetMapping("/{objectName}")
    public List<SalesforceFieldDto> getMetadata(
            @PathVariable String objectName,
            HttpSession session) {

        return metadataService.getFields(
                objectName,
                session
        );
    }
}