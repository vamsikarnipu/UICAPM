sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "project2/utils/TableHelper"
], function (Controller, TableHelper) {
    "use strict";

    return Controller.extend("project2.controller.View1", {
        
        onInit: function () {
            // Get the default model (OData V4)
            const oModel = this.getOwnerComponent().getModel();
            
            
            // Get the table
            const oTable = this.byId("personTable");
            const oPayload = oTable.getPayload();
            const path = oPayload.collectionPath;
            
            // Wait for table to be initialized
            oTable.initialized().then(() => {
                // Build dynamic columns from entity set
                TableHelper.buildDynamicColumns(oTable, oModel,path);
            });
        }
    });
});
 