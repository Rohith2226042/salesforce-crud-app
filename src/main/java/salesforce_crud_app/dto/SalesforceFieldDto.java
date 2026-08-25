package salesforce_crud_app.dto;

public class SalesforceFieldDto {

    private String name;
    private String label;
    private String type;
    private boolean createable;
    private boolean updateable;

    public SalesforceFieldDto() {
    }

    public SalesforceFieldDto(
            String name,
            String label,
            String type,
            boolean createable,
            boolean updateable) {

        this.name = name;
        this.label = label;
        this.type = type;
        this.createable = createable;
        this.updateable = updateable;
    }

    public String getName() {
        return name;
    }

    public String getLabel() {
        return label;
    }

    public String getType() {
        return type;
    }

    public boolean isCreateable() {
        return createable;
    }

    public boolean isUpdateable() {
        return updateable;
    }
}