package salesforce_crud_app.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;
import salesforce_crud_app.service.SalesforceObjectService;

@RestController
@RequestMapping("/api/salesforce/objects")
public class SalesforceObjectController {

    private final SalesforceObjectService objectService;

    public SalesforceObjectController(
            SalesforceObjectService objectService) {

        this.objectService = objectService;
    }

    // =========================================================
    // READ
    // =========================================================

    @GetMapping("/{objectName}")
    public String getRecords(
            @PathVariable String objectName,
            @RequestParam(defaultValue = "0") int offset,
            HttpSession session) {

        return objectService.getRecords(
                objectName,
                session,
                offset
        );
    }

    // =========================================================
    // CREATE
    // =========================================================

    @PostMapping("/{objectName}")
    public String createRecord(
            @PathVariable String objectName,
            @RequestBody String requestBody,
            HttpSession session) {

        return objectService.createRecord(
                objectName,
                requestBody,
                session
        );
    }

    // =========================================================
    // UPDATE
    // =========================================================

    @PatchMapping("/{objectName}/{recordId}")
    public String updateRecord(
            @PathVariable String objectName,
            @PathVariable String recordId,
            @RequestBody String requestBody,
            HttpSession session) {

        return objectService.updateRecord(
                objectName,
                recordId,
                requestBody,
                session
        );
    }

    // =========================================================
    // DELETE
    // =========================================================

    @DeleteMapping("/{objectName}/{recordId}")
    public String deleteRecord(
            @PathVariable String objectName,
            @PathVariable String recordId,
            HttpSession session) {

        return objectService.deleteRecord(
                objectName,
                recordId,
                session
        );
    }
}