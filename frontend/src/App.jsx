import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

// =============================================================
// API CONFIGURATION
// =============================================================

const API_BASE = "";

// =============================================================
// PAGINATION
// =============================================================

const PAGE_SIZE = 20;

// =============================================================
// SALESFORCE OBJECTS
// =============================================================

const OBJECTS = [
    "Account",
    "Opportunity",
    "Lead",
    "Contact",
    "Case",
];

// =============================================================
// REQUIRED FIELDS
// =============================================================

const REQUIRED_FIELDS = {
    Account: ["Name"],
    Opportunity: ["Name", "CloseDate", "StageName"],
    Lead: ["LastName", "Company"],
    Contact: ["LastName"],
    Case: ["Subject"],
};

// =============================================================
// FIELD PRIORITY
// =============================================================

const FIELD_PRIORITY = {
    Account: [
        "Name",
        "Type",
        "Industry",
        "Phone",
        "Website",
        "AnnualRevenue",
        "NumberOfEmployees",
        "Ownership",
        "Rating",
        "Description",
    ],

    Opportunity: [
        "Name",
        "Amount",
        "CloseDate",
        "StageName",
        "Probability",
        "Type",
        "LeadSource",
        "NextStep",
        "Description",
        "AccountId",
    ],

    Lead: [
        "FirstName",
        "LastName",
        "Company",
        "Title",
        "Email",
        "Phone",
        "MobilePhone",
        "Website",
        "Industry",
        "LeadSource",
    ],

    Contact: [
        "FirstName",
        "LastName",
        "Email",
        "Phone",
        "MobilePhone",
        "Title",
        "Department",
        "AccountId",
        "MailingCity",
        "Description",
    ],

    Case: [
        "Subject",
        "Status",
        "Priority",
        "Origin",
        "Type",
        "Reason",
        "Description",
        "ContactId",
        "AccountId",
        "SuppliedEmail",
    ],
};

// =============================================================
// MAIN APP
// =============================================================

function App() {

    const [selectedObject, setSelectedObject] =
        useState("Account");

    const [records, setRecords] =
        useState([]);

    const [fields, setFields] =
        useState([]);

    const [loadingRecords, setLoadingRecords] =
        useState(false);

    const [loadingMore, setLoadingMore] =
        useState(false);

    const [loadingMetadata, setLoadingMetadata] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const [formData, setFormData] =
        useState({});

    const [editingId, setEditingId] =
        useState(null);

    const [searchText, setSearchText] =
        useState("");

    // =========================================================
    // PAGINATION STATE
    // =========================================================

    const [offset, setOffset] =
        useState(0);

    const [hasMore, setHasMore] =
        useState(true);

    const loadingMoreRef =
        useRef(false);

    // =========================================================
    // RESPONSE PARSER
    // =========================================================

    const parseResponse = async (response) => {

        const contentType =
            response.headers.get("content-type") || "";

        if (
            contentType.includes("application/json")
        ) {
            return await response.json();
        }

        const text =
            await response.text();

        return {
            message:
                text ||
                `Request failed with status ${response.status}`,
        };
    };

    // =========================================================
    // LOAD METADATA
    // =========================================================

    const loadMetadata = async (objectName) => {

        try {

            setLoadingMetadata(true);
            setError("");

            const response =
                await fetch(
                    `${API_BASE}/api/salesforce/metadata/${objectName}`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: {
                            Accept:
                                "application/json",
                        },
                    }
                );

            const data =
                await parseResponse(response);

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    data.error ||
                    `Metadata request failed with status ${response.status}`
                );
            }

            if (!Array.isArray(data)) {

                throw new Error(
                    "Salesforce metadata response is invalid."
                );
            }

            setFields(data);
            setFormData({});
            setEditingId(null);

        } catch (err) {

            console.error(
                "Metadata error:",
                err
            );

            setFields([]);

            setError(
                err.message ||
                "Unable to load Salesforce metadata. Make sure you are logged in."
            );

        } finally {

            setLoadingMetadata(false);
        }
    };

    // =========================================================
    // LOAD FIRST PAGE
    // =========================================================

    const loadRecords = async (
        objectName,
        reset = true
    ) => {

        try {

            if (reset) {

                setLoadingRecords(true);

                setOffset(0);

                setHasMore(true);

                loadingMoreRef.current =
                    false;
            }

            setError("");

            console.log(
                "=============================================="
            );

            console.log(
                "LOAD RECORDS"
            );

            console.log(
                "Object:",
                objectName
            );

            console.log(
                "Offset:",
                0
            );

            console.log(
                "Limit:",
                PAGE_SIZE
            );

            console.log(
                "=============================================="
            );

            const response =
                await fetch(
                    `${API_BASE}/api/salesforce/objects/${objectName}?offset=0`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: {
                            Accept:
                                "application/json",
                        },
                    }
                );

            const data =
                await parseResponse(response);

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    data.error ||
                    `Records request failed with status ${response.status}`
                );
            }

            const newRecords =
                Array.isArray(data.records)
                    ? data.records
                    : [];

            setRecords(newRecords);

            setOffset(
                newRecords.length
            );

            setHasMore(
                newRecords.length === PAGE_SIZE
            );

        } catch (err) {

            console.error(
                "Records error:",
                err
            );

            setRecords([]);

            setOffset(0);

            setHasMore(false);

            setError(
                err.message ||
                "Unable to load Salesforce records. Make sure you are logged in."
            );

        } finally {

            setLoadingRecords(false);
        }
    };

    // =========================================================
    // LOAD NEXT PAGE
    // =========================================================

    const loadMoreRecords = async () => {

        if (
            loadingMoreRef.current ||
            !hasMore ||
            loadingRecords ||
            loadingMore
        ) {
            return;
        }

        loadingMoreRef.current = true;

        try {

            setLoadingMore(true);

            setError("");

            console.log(
                "=============================================="
            );

            console.log(
                "LOAD NEXT PAGE"
            );

            console.log(
                "Object:",
                selectedObject
            );

            console.log(
                "Offset:",
                offset
            );

            console.log(
                "Limit:",
                PAGE_SIZE
            );

            console.log(
                "=============================================="
            );

            const response =
                await fetch(
                    `${API_BASE}/api/salesforce/objects/${selectedObject}?offset=${offset}`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: {
                            Accept:
                                "application/json",
                        },
                    }
                );

            const data =
                await parseResponse(response);

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    data.error ||
                    `Unable to load more ${selectedObject} records.`
                );
            }

            const newRecords =
                Array.isArray(data.records)
                    ? data.records
                    : [];

            if (
                newRecords.length === 0
            ) {

                setHasMore(false);

                return;
            }

            // -------------------------------------------------
            // APPEND NEXT PAGE
            // -------------------------------------------------

            setRecords(
                (previousRecords) => [
                    ...previousRecords,
                    ...newRecords,
                ]
            );

            setOffset(
                (previousOffset) =>
                    previousOffset +
                    newRecords.length
            );

            // -------------------------------------------------
            // If fewer than 20 arrived,
            // Salesforce has no more records.
            // -------------------------------------------------

            if (
                newRecords.length <
                PAGE_SIZE
            ) {

                setHasMore(false);
            }

        } catch (err) {

            console.error(
                "Load more error:",
                err
            );

            setError(
                err.message ||
                "Unable to load more records."
            );

        } finally {

            setLoadingMore(false);

            loadingMoreRef.current =
                false;
        }
    };

    // =========================================================
    // INFINITE SCROLL
    // =========================================================

    useEffect(() => {

        const handleScroll = () => {

            const scrollPosition =
                window.innerHeight +
                window.scrollY;

            const documentHeight =
                document.documentElement
                    .scrollHeight;

            const distanceFromBottom =
                documentHeight -
                scrollPosition;

            // Load the next 20 records
            // when approximately 500px
            // remains at the bottom.

            if (
                distanceFromBottom < 500 &&
                hasMore &&
                !loadingMoreRef.current &&
                !loadingRecords
            ) {

                loadMoreRecords();
            }
        };

        window.addEventListener(
            "scroll",
            handleScroll
        );

        return () => {

            window.removeEventListener(
                "scroll",
                handleScroll
            );
        };

    }, [
        selectedObject,
        offset,
        hasMore,
        loadingRecords,
    ]);

    // =========================================================
    // LOAD OBJECT
    // =========================================================

    const loadObject = async (
        objectName
    ) => {

        setSuccess("");

        setError("");

        setSearchText("");

        setFormData({});

        setEditingId(null);

        setRecords([]);

        setOffset(0);

        setHasMore(true);

        loadingMoreRef.current =
            false;

        await Promise.all([
            loadMetadata(objectName),
            loadRecords(
                objectName,
                true
            ),
        ]);
    };

    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {

        loadObject(
            selectedObject
        );

    }, [selectedObject]);

    // =========================================================
    // INPUT HANDLING
    // =========================================================

    const handleInputChange = (
        fieldName,
        value
    ) => {

        setFormData(
            (previous) => ({
                ...previous,
                [fieldName]:
                value,
            })
        );
    };

    // =========================================================
    // SELECT MAXIMUM 10 USEFUL FIELDS
    // =========================================================

    const displayFields =
        useMemo(() => {

            if (
                !Array.isArray(fields)
            ) {
                return [];
            }

            const validFields =
                fields.filter(
                    (field) =>
                        field &&
                        field.name &&
                        field.name !== "Id" &&
                        field.name !==
                        "attributes"
                );

            const priority =
                FIELD_PRIORITY[
                    selectedObject
                    ] || [];

            const selected = [];

            // -------------------------------------------------
            // Required fields first
            // -------------------------------------------------

            const required =
                REQUIRED_FIELDS[
                    selectedObject
                    ] || [];

            required.forEach(
                (fieldName) => {

                    const field =
                        validFields.find(
                            (item) =>
                                item.name ===
                                fieldName
                        );

                    if (
                        field &&
                        !selected.some(
                            (item) =>
                                item.name ===
                                field.name
                        )
                    ) {

                        selected.push(field);
                    }
                }
            );

            // -------------------------------------------------
            // Preferred fields
            // -------------------------------------------------

            priority.forEach(
                (fieldName) => {

                    if (
                        selected.length >=
                        10
                    ) {
                        return;
                    }

                    const field =
                        validFields.find(
                            (item) =>
                                item.name ===
                                fieldName
                        );

                    if (
                        field &&
                        !selected.some(
                            (item) =>
                                item.name ===
                                field.name
                        )
                    ) {

                        selected.push(field);
                    }
                }
            );

            // -------------------------------------------------
            // Fill remaining fields
            // -------------------------------------------------

            validFields.forEach(
                (field) => {

                    if (
                        selected.length >=
                        10
                    ) {
                        return;
                    }

                    if (
                        !selected.some(
                            (item) =>
                                item.name ===
                                field.name
                        )
                    ) {

                        selected.push(field);
                    }
                }
            );

            return selected.slice(
                0,
                10
            );

        }, [
            fields,
            selectedObject,
        ]);

    // =========================================================
    // EDITABLE FIELDS
    // =========================================================

    const editableFields =
        useMemo(() => {

            return displayFields.filter(
                (field) =>
                    editingId
                        ? field.updateable
                        : field.createable
            );

        }, [
            displayFields,
            editingId,
        ]);

    // =========================================================
    // VALIDATE CREATE DATA
    // =========================================================

    const validateCreateData =
        (data) => {

            const requiredFields =
                REQUIRED_FIELDS[
                    selectedObject
                    ] || [];

            for (
                const requiredFieldName
                of requiredFields
                ) {

                const field =
                    fields.find(
                        (item) =>
                            item.name ===
                            requiredFieldName
                    );

                if (!field) {
                    continue;
                }

                const value =
                    data[
                        requiredFieldName
                        ];

                if (
                    value === undefined ||
                    value === null ||
                    String(value).trim() ===
                    ""
                ) {

                    return (
                        field.label ||
                        requiredFieldName
                    );
                }
            }

            return null;
        };

    // =========================================================
    // CREATE
    // =========================================================

    const handleCreate =
        async (event) => {

            event.preventDefault();

            try {

                setError("");

                setSuccess("");

                const cleanedData =
                    cleanFormData(
                        formData
                    );

                const missingField =
                    validateCreateData(
                        cleanedData
                    );

                if (missingField) {

                    throw new Error(
                        `${missingField} is required.`
                    );
                }

                if (
                    Object.keys(
                        cleanedData
                    ).length === 0
                ) {

                    throw new Error(
                        `Please enter at least one value before creating the ${selectedObject} record.`
                    );
                }

                console.log(
                    "=============================================="
                );

                console.log(
                    "CREATE REQUEST"
                );

                console.log(
                    "Object:",
                    selectedObject
                );

                console.log(
                    "Data:",
                    cleanedData
                );

                console.log(
                    "=============================================="
                );

                const response =
                    await fetch(
                        `${API_BASE}/api/salesforce/objects/${selectedObject}`,
                        {
                            method:
                                "POST",

                            credentials:
                                "include",

                            headers: {
                                "Content-Type":
                                    "application/json",

                                Accept:
                                    "application/json",
                            },

                            body:
                                JSON.stringify(
                                    cleanedData
                                ),
                        }
                    );

                const data =
                    await parseResponse(
                        response
                    );

                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        data.error ||
                        `Unable to create ${selectedObject} record.`
                    );
                }

                if (
                    data.success ===
                    false
                ) {

                    throw new Error(
                        Array.isArray(
                            data.errors
                        )
                            ? data.errors.join(
                                ", "
                            )
                            : "Salesforce rejected the record."
                    );
                }

                setSuccess(
                    `${selectedObject} record created successfully. ID: ${
                        data.id ||
                        "N/A"
                    }`
                );

                setFormData({});

                await loadRecords(
                    selectedObject,
                    true
                );

            } catch (err) {

                console.error(
                    "Create error:",
                    err
                );

                setError(
                    err.message ||
                    "Unable to create record."
                );
            }
        };

    // =========================================================
    // START EDIT
    // =========================================================

    const startEdit = (
        record
    ) => {

        const editableData =
            {};

        editableFields.forEach(
            (field) => {

                if (
                    field.updateable &&
                    field.name !==
                    "Id" &&
                    record[
                        field.name
                        ] !== undefined
                ) {

                    editableData[
                        field.name
                        ] =
                        record[
                            field.name
                            ] ?? "";
                }
            }
        );

        setFormData(
            editableData
        );

        setEditingId(
            record.Id
        );

        setError("");

        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // =========================================================
    // UPDATE
    // =========================================================

    const handleUpdate =
        async (event) => {

            event.preventDefault();

            if (!editingId) {

                setError(
                    "No record selected for update."
                );

                return;
            }

            try {

                setError("");

                setSuccess("");

                const cleanedData =
                    cleanFormData(
                        formData
                    );

                if (
                    Object.keys(
                        cleanedData
                    ).length === 0
                ) {

                    throw new Error(
                        "Please change at least one field before updating."
                    );
                }

                console.log(
                    "=============================================="
                );

                console.log(
                    "UPDATE REQUEST"
                );

                console.log(
                    "Object:",
                    selectedObject
                );

                console.log(
                    "Record ID:",
                    editingId
                );

                console.log(
                    "Data:",
                    cleanedData
                );

                console.log(
                    "=============================================="
                );

                const response =
                    await fetch(
                        `${API_BASE}/api/salesforce/objects/${selectedObject}/${editingId}`,
                        {
                            method:
                                "PATCH",

                            credentials:
                                "include",

                            headers: {
                                "Content-Type":
                                    "application/json",

                                Accept:
                                    "application/json",
                            },

                            body:
                                JSON.stringify(
                                    cleanedData
                                ),
                        }
                    );

                const data =
                    await parseResponse(
                        response
                    );

                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        data.error ||
                        `Unable to update ${selectedObject} record.`
                    );
                }

                if (
                    data.success ===
                    false
                ) {

                    throw new Error(
                        Array.isArray(
                            data.errors
                        )
                            ? data.errors.join(
                                ", "
                            )
                            : "Salesforce rejected the update."
                    );
                }

                setSuccess(
                    data.message ||
                    `${selectedObject} record updated successfully.`
                );

                cancelEdit();

                await loadRecords(
                    selectedObject,
                    true
                );

            } catch (err) {

                console.error(
                    "Update error:",
                    err
                );

                setError(
                    err.message ||
                    "Unable to update record."
                );
            }
        };

    // =========================================================
    // DELETE
    // =========================================================

    const handleDelete =
        async (recordId) => {

            const confirmed =
                window.confirm(
                    `Are you sure you want to delete this ${selectedObject} record?`
                );

            if (!confirmed) {
                return;
            }

            try {

                setError("");

                setSuccess("");

                console.log(
                    "=============================================="
                );

                console.log(
                    "DELETE REQUEST"
                );

                console.log(
                    "Object:",
                    selectedObject
                );

                console.log(
                    "Record ID:",
                    recordId
                );

                console.log(
                    "=============================================="
                );

                const response =
                    await fetch(
                        `${API_BASE}/api/salesforce/objects/${selectedObject}/${recordId}`,
                        {
                            method:
                                "DELETE",

                            credentials:
                                "include",

                            headers: {
                                Accept:
                                    "application/json",
                            },
                        }
                    );

                const data =
                    await parseResponse(
                        response
                    );

                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        data.error ||
                        `Unable to delete ${selectedObject} record.`
                    );
                }

                if (
                    data.success ===
                    false
                ) {

                    throw new Error(
                        Array.isArray(
                            data.errors
                        )
                            ? data.errors.join(
                                ", "
                            )
                            : "Salesforce rejected the delete."
                    );
                }

                setSuccess(
                    data.message ||
                    `${selectedObject} record deleted successfully.`
                );

                if (
                    editingId ===
                    recordId
                ) {
                    cancelEdit();
                }

                await loadRecords(
                    selectedObject,
                    true
                );

            } catch (err) {

                console.error(
                    "Delete error:",
                    err
                );

                setError(
                    err.message ||
                    "Unable to delete record."
                );
            }
        };

    // =========================================================
    // CANCEL EDIT
    // =========================================================

    const cancelEdit = () => {

        setEditingId(null);

        setFormData({});
    };

    // =========================================================
    // SEARCH
    // =========================================================

    const filteredRecords =
        useMemo(() => {

            if (
                !searchText.trim()
            ) {

                return records;
            }

            const search =
                searchText.toLowerCase();

            return records.filter(
                (record) =>
                    Object.values(
                        record
                    ).some(
                        (value) =>
                            String(
                                value ?? ""
                            )
                                .toLowerCase()
                                .includes(
                                    search
                                )
                    )
            );

        }, [
            records,
            searchText,
        ]);

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <div className="app">

            {/* =================================================
                HEADER
            ================================================= */}

            <header className="header">

                <div>

                    <h1>
                        Salesforce CRUD Application
                    </h1>

                    <p>
                        Dynamic Salesforce Object Management
                    </p>

                </div>

                <div className="connection-status">

                    <span className="status-dot"></span>

                    Salesforce API

                </div>

            </header>

            {/* =================================================
                OBJECT SELECTOR
            ================================================= */}

            <section className="object-selector card">

                <div className="selector-group">

                    <label htmlFor="object">
                        Salesforce Object
                    </label>

                    <select
                        id="object"
                        value={
                            selectedObject
                        }
                        onChange={(
                            event
                        ) => {

                            setSelectedObject(
                                event.target.value
                            );
                        }}
                    >

                        {OBJECTS.map(
                            (objectName) => (

                                <option
                                    key={
                                        objectName
                                    }
                                    value={
                                        objectName
                                    }
                                >
                                    {objectName}
                                </option>

                            )
                        )}

                    </select>

                </div>

                <div className="object-info">

                    <strong>
                        {selectedObject}
                    </strong>

                    <span>

                        {records.length}

                        {" "}record
                        {records.length !==
                        1
                            ? "s"
                            : ""}

                    </span>

                </div>

            </section>

            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="message error">

                    <strong>
                        Error:
                    </strong>{" "}

                    {error}

                </div>

            )}

            {/* =================================================
                SUCCESS
            ================================================= */}

            {success && (

                <div className="message success">

                    {success}

                </div>

            )}

            {/* =================================================
                CREATE / UPDATE
            ================================================= */}

            <section className="card form-card">

                <div className="section-header">

                    <div>

                        <h2>

                            {editingId
                                ? `Update ${selectedObject}`
                                : `Create ${selectedObject}`}

                        </h2>

                        <p>
                            Fields are generated
                            dynamically from Salesforce
                            metadata.
                        </p>

                        <small>
                            Showing{" "}
                            {
                                editableFields.length
                            }{" "}
                            of maximum 10 fields.
                        </small>

                    </div>

                    {editingId && (

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={
                                cancelEdit
                            }
                        >
                            Cancel Edit
                        </button>

                    )}

                </div>

                {/* METADATA LOADING */}

                {loadingMetadata ? (

                    <div className="loading">

                        Loading Salesforce
                        metadata...

                    </div>

                ) : fields.length ===
                0 ? (

                    <div className="empty">

                        No editable metadata
                        fields available.

                    </div>

                ) : editableFields.length ===
                0 ? (

                    <div className="empty">

                        No editable fields
                        available for this
                        operation.

                    </div>

                ) : (

                    <form
                        onSubmit={
                            editingId
                                ? handleUpdate
                                : handleCreate
                        }
                    >

                        <div className="form-grid">

                            {editableFields.map(
                                (field) => (

                                    <DynamicField
                                        key={
                                            field.name
                                        }
                                        field={
                                            field
                                        }
                                        value={
                                            formData[
                                                field.name
                                                ]
                                        }
                                        onChange={
                                            handleInputChange
                                        }
                                        required={
                                            !editingId &&
                                            (
                                                REQUIRED_FIELDS[
                                                    selectedObject
                                                    ] ||
                                                []
                                            ).includes(
                                                field.name
                                            )
                                        }
                                    />

                                )
                            )}

                        </div>

                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                            >

                                {editingId
                                    ? "Update Record"
                                    : "Create Record"}

                            </button>

                            {editingId && (

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={
                                        cancelEdit
                                    }
                                >
                                    Cancel
                                </button>

                            )}

                        </div>

                    </form>

                )}

            </section>

            {/* =================================================
                RECORD TABLE
            ================================================= */}

            <section className="card records-card">

                <div className="section-header">

                    <div>

                        <h2>
                            {selectedObject} Records
                        </h2>

                        <p>
                            Records retrieved directly
                            from Salesforce.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={() =>
                            loadRecords(
                                selectedObject,
                                true
                            )
                        }
                        disabled={
                            loadingRecords ||
                            loadingMore
                        }
                    >

                        {loadingRecords
                            ? "Refreshing..."
                            : "Refresh"}

                    </button>

                </div>

                {/* SEARCH */}

                <div className="search-box">

                    <input
                        type="text"
                        placeholder={
                            `Search ${selectedObject} records...`
                        }
                        value={
                            searchText
                        }
                        onChange={(
                            event
                        ) =>
                            setSearchText(
                                event.target.value
                            )
                        }
                    />

                </div>

                {/* RECORDS */}

                {loadingRecords ? (

                    <div className="loading">

                        Loading Salesforce
                        records...

                    </div>

                ) : filteredRecords.length ===
                0 ? (

                    <div className="empty">

                        No {selectedObject}
                        records found.

                    </div>

                ) : (

                    <>

                        <div className="table-container">

                            <table>

                                <thead>

                                <tr>

                                    <th>
                                        Actions
                                    </th>

                                    <th>
                                        ID
                                    </th>

                                    {displayFields.map(
                                        (field) => (

                                            <th
                                                key={
                                                    field.name
                                                }
                                            >
                                                {
                                                    field.label
                                                }
                                            </th>

                                        )
                                    )}

                                </tr>

                                </thead>

                                <tbody>

                                {filteredRecords.map(
                                    (record) => (

                                        <tr
                                            key={
                                                record.Id
                                            }
                                        >

                                            <td>

                                                <div className="action-buttons">

                                                    <button
                                                        type="button"
                                                        className="edit-button"
                                                        onClick={() =>
                                                            startEdit(
                                                                record
                                                            )
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-button"
                                                        onClick={() =>
                                                            handleDelete(
                                                                record.Id
                                                            )
                                                        }
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

                                            </td>

                                            <td className="id-cell">

                                                {
                                                    record.Id
                                                }

                                            </td>

                                            {displayFields.map(
                                                (field) => (

                                                    <td
                                                        key={
                                                            field.name
                                                        }
                                                    >

                                                        {formatValue(
                                                            record[
                                                                field.name
                                                                ]
                                                        )}

                                                    </td>

                                                )
                                            )}

                                        </tr>

                                    )
                                )}

                                </tbody>

                            </table>

                        </div>

                        {/* =================================================
                            INFINITE SCROLL STATUS
                        ================================================= */}

                        {loadingMore && (

                            <div className="loading">

                                Loading more{" "}
                                {
                                    selectedObject
                                }{" "}
                                records...

                            </div>

                        )}

                        {!loadingMore &&
                            hasMore &&
                            records.length >=
                            PAGE_SIZE && (

                                <div className="loading">

                                    Scroll down to
                                    load more records.

                                </div>

                            )}

                        {!loadingMore &&
                            !hasMore &&
                            records.length >
                            0 && (

                                <div className="empty">

                                    All available{" "}
                                    {
                                        selectedObject
                                    }{" "}
                                    records have been
                                    loaded.

                                </div>

                            )}

                    </>

                )}

            </section>

            {/* =================================================
                FOOTER
            ================================================= */}

            <footer>

                <p>
                    Salesforce CRUD Application
                </p>

                <p>
                    Spring Boot + React +
                    Salesforce REST API
                </p>

            </footer>

        </div>
    );
}

// =============================================================
// DYNAMIC FIELD COMPONENT
// =============================================================

function DynamicField({
                          field,
                          value,
                          onChange,
                          required = false,
                      }) {

    const fieldValue =
        value === null ||
        value === undefined
            ? ""
            : value;

    // =========================================================
    // PICKLIST
    // =========================================================

    if (
        field.type ===
        "picklist"
    ) {

        return (

            <div className="form-group">

                <label
                    htmlFor={
                        field.name
                    }
                >

                    {field.label}

                    {required && (

                        <span className="required">
                            {" "}*
                        </span>

                    )}

                    <span className="field-api">
                        {field.name}
                    </span>

                </label>

                <input
                    id={
                        field.name
                    }
                    type="text"
                    value={
                        fieldValue
                    }
                    onChange={(
                        event
                    ) =>
                        onChange(
                            field.name,
                            event.target.value
                        )
                    }
                    placeholder={
                        `Enter ${field.label}`
                    }
                    required={
                        required
                    }
                />

                <small>
                    Type:{" "}
                    {field.type}
                </small>

            </div>

        );
    }

    // =========================================================
    // TEXTAREA
    // =========================================================

    if (
        field.type ===
        "textarea"
    ) {

        return (

            <div className="form-group">

                <label
                    htmlFor={
                        field.name
                    }
                >

                    {field.label}

                    {required && (

                        <span className="required">
                            {" "}*
                        </span>

                    )}

                    <span className="field-api">
                        {field.name}
                    </span>

                </label>

                <textarea
                    id={
                        field.name
                    }
                    value={
                        fieldValue
                    }
                    onChange={(
                        event
                    ) =>
                        onChange(
                            field.name,
                            event.target.value
                        )
                    }
                    rows="4"
                    required={
                        required
                    }
                />

                <small>
                    Type:{" "}
                    {field.type}
                </small>

            </div>

        );
    }

    // =========================================================
    // BOOLEAN
    // =========================================================

    if (
        field.type ===
        "boolean"
    ) {

        return (

            <div className="form-group">

                <label
                    htmlFor={
                        field.name
                    }
                >

                    {field.label}

                    {required && (

                        <span className="required">
                            {" "}*
                        </span>

                    )}

                    <span className="field-api">
                        {field.name}
                    </span>

                </label>

                <select
                    id={
                        field.name
                    }
                    value={
                        fieldValue ===
                        true
                            ? "true"
                            : fieldValue ===
                            false
                                ? "false"
                                : ""
                    }
                    onChange={(
                        event
                    ) => {

                        const value =
                            event.target
                                .value;

                        onChange(
                            field.name,
                            value ===
                            ""
                                ? ""
                                : value ===
                                "true"
                                    ? true
                                    : false
                        );

                    }}
                    required={
                        required
                    }
                >

                    <option value="">
                        Select
                    </option>

                    <option value="true">
                        True
                    </option>

                    <option value="false">
                        False
                    </option>

                </select>

                <small>
                    Type:{" "}
                    {field.type}
                </small>

            </div>

        );
    }

    // =========================================================
    // DEFAULT INPUT
    // =========================================================

    return (

        <div className="form-group">

            <label
                htmlFor={
                    field.name
                }
            >

                {field.label}

                {required && (

                    <span className="required">
                        {" "}*
                    </span>

                )}

                <span className="field-api">
                    {field.name}
                </span>

            </label>

            <input
                id={
                    field.name
                }
                type={
                    getInputType(
                        field.type
                    )
                }
                value={
                    fieldValue
                }
                onChange={(
                    event
                ) =>
                    onChange(
                        field.name,
                        event.target.value
                    )
                }
                required={
                    required
                }
            />

            <small>
                Type:{" "}
                {field.type}
            </small>

        </div>

    );
}

// =============================================================
// CLEAN FORM DATA
// =============================================================

function cleanFormData(
    data
) {

    const result = {};

    Object.entries(
        data
    ).forEach(
        ([key, value]) => {

            if (
                value !== "" &&
                value !== null &&
                value !== undefined
            ) {

                result[key] =
                    value;
            }

        }
    );

    return result;
}

// =============================================================
// INPUT TYPE
// =============================================================

function getInputType(
    type
) {

    switch (type) {

        case "email":
            return "email";

        case "url":
            return "url";

        case "phone":
            return "tel";

        case "int":
        case "double":
        case "currency":
            return "number";

        case "date":
            return "date";

        case "datetime":
            return "datetime-local";

        default:
            return "text";
    }
}

// =============================================================
// DISPLAY VALUE
// =============================================================

function formatValue(
    value
) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return "—";
    }

    if (
        typeof value ===
        "object"
    ) {

        return JSON.stringify(
            value
        );
    }

    return String(
        value
    );
}

// =============================================================
// EXPORT
// =============================================================

export default App;