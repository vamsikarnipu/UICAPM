sap.ui.define([], function () {
    "use strict";
 
    return [
        { key: "ohrId", label: "OHR ID", visible: true, path: "ohrId", dataType: "sap.ui.model.type.String" },
        { key: "firstName", label: "First Name", visible: true, path: "firstName", dataType: "sap.ui.model.type.String" },
        { key: "lastName", label: "Last Name", visible: true, path: "lastName", dataType: "sap.ui.model.type.String" },
        { key: "email", label: "Email", visible: true, path: "email", dataType: "sap.ui.model.type.String" },
        { key: "age", label: "Age", visible: true, path: "age", dataType: "sap.ui.model.type.Integer" }
    ];
});