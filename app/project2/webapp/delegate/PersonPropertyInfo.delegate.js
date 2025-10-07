sap.ui.define([], function () {
    "use strict";

    /**
     * Property information for Person entity
     * This is used by the delegate for filtering, sorting, etc.
     * The actual columns are built dynamically by TableHelper
     */
    const PersonPropertyInfo = [
        { 
            key: "ohrId", 
            path: "ohrId", 
            label: "OHR ID", 
            dataType: "sap.ui.model.type.String", 
            sortable: true,
            filterable: true
        },
        { 
            key: "firstName", 
            path: "firstName", 
            label: "First Name", 
            dataType: "sap.ui.model.type.String", 
            sortable: true,
            filterable: true
        },
        { 
            key: "lastName", 
            path: "lastName", 
            label: "Last Name", 
            dataType: "sap.ui.model.type.String", 
            sortable: true,
            filterable: true
        },
        { 
            key: "email", 
            path: "email", 
            label: "Email", 
            dataType: "sap.ui.model.type.String", 
            sortable: true,
            filterable: true
        },
        { 
            key: "age", 
            path: "age", 
            label: "Age", 
            dataType: "sap.ui.model.type.Integer", 
            sortable: true,
            filterable: true
        },
        {
            key: "$search",
            label: "Search",
            visible: true,
            maxConditions: 1,
            dataType: "sap.ui.model.type.String"
        }
    ];

    return PersonPropertyInfo;
}, /* bExport= */ false);
 