sap.ui.define([
    "sap/ui/mdc/table/Column",
    "sap/m/Text"
], function (Column, Text) {
    "use strict";

    return {
        /**
         * Builds dynamic columns for MDC Table based on entity set data
         * @param {sap.ui.mdc.Table} oTable - The MDC Table instance
         * @param {sap.ui.model.odata.v4.ODataModel} oModel - The OData V4 model
         * @param {string} sEntitySetPath - The entity set path (e.g., "/Persons")
         */
        buildDynamicColumns: function (oTable, oModel, sEntitySetPath) {
            console.log("Building dynamic columns for:", sEntitySetPath);
            
            // Create a list binding to fetch one row
            const oListBinding = oModel.bindList(sEntitySetPath);
            
            // Request first context to get structure
            oListBinding.requestContexts(0, 1).then(aContexts => {
                if (aContexts.length === 0) {
                    console.warn(`No data available to build columns for ${sEntitySetPath}`);
                    return;
                }
                
                const oFirstRow = aContexts[0].getObject();
                const aColumnsMetadata = [];
                
                // Extract all properties from the first row
                for (const key in oFirstRow) {
                    if (oFirstRow.hasOwnProperty(key) && 
                        key !== "__metadata" && 
                        !key.startsWith("_") &&
                        typeof oFirstRow[key] !== 'object') {
                        
                        aColumnsMetadata.push({
                            key: key,
                            label: this._formatLabel(key),
                            dataType: this._getDataType(oFirstRow[key]),
                            width: "auto"
                        });
                    }
                }
                
                console.log("Columns metadata:", aColumnsMetadata);
                
                // Add columns dynamically to the table
                aColumnsMetadata.forEach(col => {
                    const oColumn = new Column({
                        id: oTable.getId() + "--col-" + col.key,
                        header: col.label,
                        dataProperty: col.key,
                        width: col.width,
                        template: new Text({
                            text: "{" + col.key + "}"
                        })
                    });
                    
                    oTable.addColumn(oColumn);
                });
                
                console.log("Dynamic columns added successfully");
                
            }).catch(err => {
                console.error(`Error fetching data for ${sEntitySetPath}:`, err);
            });
        },
        
        /**
         * Formats property name into human-readable label
         * @param {string} sPropertyName - The property name
         * @returns {string} Formatted label
         */
        _formatLabel: function (sPropertyName) {
            // Convert camelCase to Title Case with spaces
            return sPropertyName
                .replace(/([A-Z])/g, ' $1')
                .replace(/^./, function(str) { 
                    return str.toUpperCase(); 
                })
                .trim();
        },
        
        /**
         * Determines the data type from the value
         * @param {any} value - The value to check
         * @returns {string} The data type string
         */
        _getDataType: function (value) {
            if (typeof value === 'number') {
                return Number.isInteger(value) ? 
                    "sap.ui.model.type.Integer" : 
                    "sap.ui.model.type.Float";
            } else if (typeof value === 'boolean') {
                return "sap.ui.model.type.Boolean";
            } else if (value instanceof Date) {
                return "sap.ui.model.type.Date";
            }
            return "sap.ui.model.type.String";
        }
    };
});
 